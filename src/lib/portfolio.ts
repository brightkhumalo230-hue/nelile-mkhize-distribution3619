export const snapshotDate = '31 Dec 2025'

const yearValues = [395820, 400100, 398250, 414920, 410460, 424510, 437900, 432750, 451600, 445980, 462300, 478650] as const

export const periods = ['1W', '1M', '3M', '1Y'] as const
export type Period = (typeof periods)[number]

export const performance: Record<Period, { labels: readonly string[]; values: readonly number[] }> = {
  '1W': { labels: ['24 Dec', '25 Dec', '26 Dec', '27 Dec', '28 Dec', '29 Dec', '30 Dec', '31 Dec'], values: [471220, 472500, 470870, 473650, 475100, 474430, 476790, 478650] },
  '1M': { labels: ['1 Dec', '5 Dec', '9 Dec', '13 Dec', '17 Dec', '21 Dec', '25 Dec', '31 Dec'], values: [463110, 462780, 466100, 464200, 469500, 470700, 472500, 478650] },
  '3M': { labels: ['1 Oct', '15 Oct', '31 Oct', '14 Nov', '30 Nov', '10 Dec', '20 Dec', '31 Dec'], values: [451600, 448300, 445980, 455250, 462300, 465100, 470200, 478650] },
  '1Y': { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: yearValues },
}

export const assetMix = [
  { label: 'Equities', share: 46, color: '#d6af6d' },
  { label: 'Fixed income', share: 28, color: '#8194c0' },
  { label: 'Property', share: 16, color: '#75b9a9' },
  { label: 'Cash & equivalents', share: 10, color: '#63708a' },
] as const

export const exampleActivity = [
  { date: '2025-12-29', title: 'Global Equity Fund', kind: 'Illustrative purchase', amount: 12500 },
  { date: '2025-12-22', title: 'Income Fund', kind: 'Illustrative distribution', amount: 1840 },
  { date: '2025-12-16', title: 'Cash allocation', kind: 'Illustrative rebalancing', amount: 6500 },
  { date: '2025-12-09', title: 'Listed Property Fund', kind: 'Illustrative purchase', amount: 7250 },
] as const

export const sampleValue = yearValues[yearValues.length - 1]
export const sampleChange = sampleValue - yearValues[0]
export const sampleChangePercent = (sampleChange / yearValues[0]) * 100

const currency = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function formatRand(amount: number) {
  return `R ${currency.format(amount)}`
}

export function formatDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`))
}
