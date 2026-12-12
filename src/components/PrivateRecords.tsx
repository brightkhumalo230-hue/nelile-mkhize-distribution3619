import { useEffect, useState, type FormEvent } from 'react'
import { getUser } from '@netlify/identity'
import { ChevronLeft, ChevronRight, ClipboardList, Plus, ShieldCheck, Trash2, X } from 'lucide-react'
import { formatDate, formatRand } from '../lib/portfolio'
import { parseRand, parseRecord, recordKinds, type PrivateRecord, type RecordPage } from '../lib/records'

class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message) }
}

async function recordsRequest(query: string, init?: RequestInit) {
  if (!await getUser()) throw new ApiError('Sign in again to open your private records.', 401)
  const response = await fetch(`/api/records${query}`, { ...init, cache: 'no-store' })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(data?.error ?? 'Could not access private records. Try again.', response.status)
  if (data === null || typeof data !== 'object') throw new ApiError('Unexpected response from the private ledger. Try again.', 502)
  return data
}

function readPage(data: { records?: unknown; hasMore?: unknown }): RecordPage {
  if (!Array.isArray(data.records) || typeof data.hasMore !== 'boolean') {
    throw new ApiError('Could not read the private ledger. Try again.', 502)
  }
  const entries: PrivateRecord[] = data.records.map((entry: unknown) => {
    const record = parseRecord(entry)
    const id = (entry as { id?: unknown } | null)?.id
    if (!record || typeof id !== 'string') throw new ApiError('Could not read a private record.', 502)
    return { ...record, id }
  })
  return { records: entries, hasMore: data.hasMore }
}

export function PrivateRecords({ onSessionExpired }: { onSessionExpired: () => void }) {
  const [result, setResult] = useState<RecordPage | null>(null)
  const [page, setPage] = useState(0)
  const [version, setVersion] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setLoadError('')
    recordsRequest(`?page=${page}`, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult(readPage(data))
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      if (error instanceof ApiError && error.status === 401) onSessionExpired()
      else setLoadError(error instanceof ApiError ? error.message : 'Could not load private records. Try again.')
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [page, version, onSessionExpired])

  async function addRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const record = parseRecord({
      title: fields.get('title'),
      kind: fields.get('kind'),
      recordDate: fields.get('recordDate'),
      amountCents: parseRand(String(fields.get('amount') ?? '')),
    })
    if (!record) {
      setFormError('Enter a title, a valid date, and an amount greater than zero with up to two decimal places.')
      return
    }
    setFormError('')
    setMessage('')
    setSaving(true)
    try {
      const saved = await recordsRequest('', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record) })
      if (typeof saved.record?.id !== 'string') throw new ApiError('Could not confirm that the record was saved. Refresh the ledger before trying again.', 502)
      form.reset()
      setShowForm(false)
      setPage(0)
      setVersion((value) => value + 1)
      setMessage('Record saved to your private ledger.')
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onSessionExpired()
      else setFormError(error instanceof ApiError ? error.message : 'Could not save the record. Try again.')
    } finally { setSaving(false) }
  }

  async function removeRecord(id: string) {
    if (deleting) return
    setDeleting(true)
    setMessage('')
    try {
      const removed = await recordsRequest(`?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (removed.id !== id) throw new ApiError('Could not confirm that the record was deleted. Refresh the ledger before trying again.', 502)
      setMessage('Record deleted.')
      setConfirming(null)
      if (result?.records.length === 1 && !result.hasMore) setPage((value) => Math.max(0, value - 1))
      setVersion((value) => value + 1)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onSessionExpired()
      else setMessage(error instanceof ApiError ? error.message : 'Could not delete the record. Try again.')
    } finally { setDeleting(false) }
  }

  return (
    <div className="records-stack">
      <aside className="privacy-banner"><ShieldCheck size={21} /><div><strong>Private, manually entered data</strong><p>Entries are not verified by a financial institution and never change the demo. Use short labels, not account numbers or other sensitive information.</p></div></aside>
      {!showForm && <button className="button primary add-record" onClick={() => { setShowForm(true); setFormError('') }}><Plus size={17} /> Add record</button>}
      {showForm && <section className="panel record-editor">
        <div className="panel-heading"><div><h2>Add a manual record</h2><p>This logs an entry; it does not move any money.</p></div><button className="icon-button" aria-label="Close record form" disabled={saving} onClick={() => setShowForm(false)}><X size={19} /></button></div>
        <form method="post" onSubmit={addRecord}>
          <fieldset disabled={saving}>
            <div className="record-fields">
              <label>Record label<input name="title" placeholder="e.g. Monthly contribution" maxLength={80} required /></label>
              <label>Entry type<select name="kind">{recordKinds.map((kind) => <option key={kind}>{kind}</option>)}</select></label>
              <label>Date<input name="recordDate" type="date" min="1900-01-01" max="2099-12-31" required /></label>
              <label>Amount (ZAR)<input name="amount" inputMode="decimal" placeholder="0.00" maxLength={10} required /></label>
            </div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <button className="button primary" type="submit">{saving ? 'Saving…' : 'Save record'}</button>
          </fieldset>
        </form>
      </section>}
      <section className="panel record-ledger" aria-busy={loading}>
        <div className="panel-heading"><div><h2>Private ledger</h2><p>Showing your most recently added entries first.</p></div><span className="panel-icon"><ClipboardList size={19} /></span></div>
        {message && <p className="form-message" role="status">{message}</p>}
        {loading ? <div className="record-placeholder" role="status">Loading your records…</div>
          : loadError ? <div className="record-placeholder"><p role="alert">{loadError}</p><button className="button secondary" onClick={() => setVersion((value) => value + 1)}>Try again</button></div>
          : result && result.records.length > 0 ? <ul className="activity-list private-list">
            {result.records.map((record) => <li className="activity-row" key={record.id}>
              <div className="activity-name"><span className="activity-icon"><ClipboardList size={16} /></span><div><strong>{record.title}</strong><small>{record.kind}</small></div></div>
              <time dateTime={record.recordDate}>{formatDate(record.recordDate)}</time><strong>{formatRand(record.amountCents / 100)}</strong>
              {confirming === record.id ? <div className="delete-actions"><button className="text-button danger" disabled={deleting} onClick={() => void removeRecord(record.id)}>{deleting ? 'Deleting…' : 'Delete record'}</button><button className="text-button" disabled={deleting} onClick={() => setConfirming(null)}>Cancel</button></div> : <button className="icon-button" aria-label={`Delete ${record.title}`} disabled={deleting} onClick={() => setConfirming(record.id)}><Trash2 size={16} /></button>}
            </li>)}
          </ul> : <div className="record-placeholder"><span className="panel-icon"><ClipboardList size={20} /></span><strong>{page ? 'No more entries' : 'No records yet'}</strong><p>{page ? 'Return to an earlier page to see your records.' : 'Add a manual record to start your private ledger.'}</p></div>}
        {!loading && !loadError && (page > 0 || result?.hasMore) && <nav className="pagination" aria-label="Record pages"><button className="text-button" disabled={page === 0} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={16} /> Previous</button><span>Page {page + 1}</span><button className="text-button" disabled={!result?.hasMore} onClick={() => setPage((value) => value + 1)}>Next <ChevronRight size={16} /></button></nav>}
      </section>
    </div>
  )
}
