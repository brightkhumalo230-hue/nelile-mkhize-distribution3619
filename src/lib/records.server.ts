import { getUser, verifyRequestOrigin } from '@netlify/identity'
import { and, desc, eq } from 'drizzle-orm'
import { db } from '../../db'
import { records } from '../../db/schema'
import { parseRecord } from './records'

const pageSize = 25
const fields = {
  id: records.id,
  title: records.title,
  kind: records.kind,
  recordDate: records.recordDate,
  amountCents: records.amountCents,
}

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'Netlify-CDN-Cache-Control': 'no-store', Vary: 'Cookie' },
  })
}

export async function handleRecords(request: Request) {
  if (request.method !== 'GET') {
    try { verifyRequestOrigin(request) } catch { return json({ error: 'Request origin is not allowed.' }, 403) }
  }

  const user = await getUser()
  if (!user?.confirmedAt) return json({ error: 'Sign in with a confirmed Nelile account to access private records.' }, 401)

  const params = new URL(request.url).searchParams
  const owned = eq(records.ownerId, user.id)

  try {
    if (request.method === 'GET') {
      const page = Number(params.get('page') ?? '0')
      if (!Number.isInteger(page) || page < 0 || page > 10_000) return json({ error: 'Invalid page.' }, 400)
      const rows = await db.select(fields).from(records).where(owned)
        .orderBy(desc(records.createdAt), desc(records.id)).limit(pageSize + 1).offset(page * pageSize)
      return json({ records: rows.slice(0, pageSize), hasMore: rows.length > pageSize })
    }

    if (request.method === 'POST') {
      if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
        return json({ error: 'Send records as JSON.' }, 415)
      }
      const raw = await request.text()
      if (raw.length > 2_048) return json({ error: 'Record is too large.' }, 413)
      let body: unknown
      try { body = JSON.parse(raw) } catch { return json({ error: 'Invalid record.' }, 400) }
      const input = parseRecord(body)
      if (!input) return json({ error: 'Enter a title, a valid date, a record type, and an amount greater than zero.' }, 400)
      const [row] = await db.insert(records).values({ ...input, ownerId: user.id }).returning(fields)
      return json({ record: row }, 201)
    }

    if (request.method === 'DELETE') {
      const id = params.get('id')
      if (!id || !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id)) {
        return json({ error: 'Invalid record ID.' }, 400)
      }
      const [removed] = await db.delete(records).where(and(owned, eq(records.id, id))).returning({ id: records.id })
      return removed ? json({ id: removed.id }) : json({ error: 'Record not found.' }, 404)
    }

    return json({ error: 'Method not allowed.' }, 405)
  } catch {
    return json({ error: 'Private records are temporarily unavailable. Try again shortly.' }, 503)
  }
}
