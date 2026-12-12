import { describe, expect, it } from 'vitest'
import { parseRand, parseRecord } from './records'

describe('manual record validation', () => {
  it('accepts rand amounts with exact cents and rejects invalid formats', () => {
    expect(parseRand(' 1250.07 ')).toBe(125007)
    expect(parseRand('8,4')).toBe(840)
    for (const amount of ['0', '-20', '1e4', '2.001', '9,000.00', '10000000']) {
      expect(parseRand(amount)).toBeNull()
    }
  })

  it('keeps only valid record fields and excludes a client-supplied owner', () => {
    const input = { title: ' Example record ', kind: 'Valuation', recordDate: '2024-02-29', amountCents: 2520 }
    expect(parseRecord({ ...input, ownerId: 'ignored' })).toEqual({ ...input, title: 'Example record' })
    expect(parseRecord({ ...input, recordDate: '2025-02-29' })).toBeNull()
    expect(parseRecord({ ...input, kind: 'Unknown' })).toBeNull()
    expect(parseRecord({ ...input, amountCents: 1.5 })).toBeNull()
  })
})
