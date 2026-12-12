export const recordKinds = ['Contribution', 'Distribution', 'Valuation', 'Adjustment'] as const
export type RecordKind = (typeof recordKinds)[number]

export type RecordInput = {
  title: string
  kind: RecordKind
  recordDate: string
  amountCents: number
}

export type PrivateRecord = RecordInput & { id: string }
export type RecordPage = { records: PrivateRecord[]; hasMore: boolean }

export function parseRand(value: string): number | null {
  const amount = value.trim()
  if (!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(amount)) return null
  const [whole, fraction = ''] = amount.split(/[.,]/)
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return cents > 0 ? cents : null
}

export function parseRecord(input: unknown): RecordInput | null {
  if (!input || typeof input !== 'object') return null
  const { title, kind, recordDate, amountCents } = input as Record<string, unknown>
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 80 || /[\x00-\x1f\x7f]/.test(title)) return null
  if (typeof kind !== 'string' || !recordKinds.some((value) => value === kind)) return null
  if (typeof amountCents !== 'number' || !Number.isInteger(amountCents) || amountCents < 1 || amountCents > 999_999_999) return null
  if (typeof recordDate !== 'string' || !/^(?:19|20)\d{2}-\d{2}-\d{2}$/.test(recordDate)) return null
  const date = new Date(`${recordDate}T00:00:00Z`)
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== recordDate) return null
  return { title: title.trim(), kind: kind as RecordKind, amountCents, recordDate }
}
