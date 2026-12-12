import { createFileRoute } from '@tanstack/react-router'

async function accessRecords({ request }: { request: Request }) {
  const { handleRecords } = await import('../lib/records.server')
  return handleRecords(request)
}

export const Route = createFileRoute('/api/records')({
  server: { handlers: { GET: accessRecords, POST: accessRecords, DELETE: accessRecords } },
})
