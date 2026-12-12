import { useId, useState } from 'react'
import { ArrowDownLeft, ArrowRight, ArrowUpRight, ChartNoAxesCombined, CircleHelp, Layers, Wallet } from 'lucide-react'
import { assetMix, exampleActivity, formatDate, formatRand, performance, periods, sampleChange, sampleChangePercent, sampleValue, snapshotDate, type Period } from '../lib/portfolio'

function PerformanceChart() {
  const [period, setPeriod] = useState<Period>('1Y')
  const gradientId = useId()
  const { labels, values } = performance[period]
  const min = Math.floor((Math.min(...values) - 2500) / 5000) * 5000
  const max = Math.ceil((Math.max(...values) + 2500) / 5000) * 5000
  const chartWidth = 700
  const chartHeight = 220
  const points = values.map((value, index) => [index * chartWidth / (values.length - 1), 14 + (max - value) * (chartHeight - 28) / (max - min)])
  const line = points.map(([horizontal, vertical], index) => `${index === 0 ? 'M' : 'L'}${horizontal},${vertical}`).join(' ')
  const [, lastY] = points[points.length - 1]
  const labelIndexes = new Set([0, Math.round((values.length - 1) / 3), Math.round((values.length - 1) * 2 / 3), values.length - 1])

  return (
    <section className="panel performance">
      <div className="panel-heading chart-heading">
        <div><h2>Portfolio performance</h2><p>Fictional portfolio value over time</p></div>
        <div className="periods" role="group" aria-label="Chart period">
          {periods.map((value) => <button key={value} aria-pressed={period === value} onClick={() => setPeriod(value)}>{value}</button>)}
        </div>
      </div>
      <div className="graph" role="img" aria-label={`${period} fictional portfolio performance, from ${formatRand(values[0])} to ${formatRand(values[values.length - 1])}. Exact values follow in the chart data table.`}>
        <div className="graph-scale" aria-hidden="true">
          {[max, (max + min) / 2, min].map((value) => <span key={value}>R{Number((value / 1000).toFixed(2))}k</span>)}
        </div>
        <div className="graph-main" aria-hidden="true">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
            <defs><linearGradient id={gradientId} x2="0" y2="100%"><stop stopColor="#d6af6d" stopOpacity=".27" /><stop offset="100%" stopColor="#d6af6d" stopOpacity=".015" /></linearGradient></defs>
            {[14, 110, 206].map((position) => <line key={position} x1="0" y1={position} x2={chartWidth} y2={position} stroke="#2a3548" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />)}
            <path d={`${line} L${chartWidth},206 L0,206 Z`} fill={`url(#${gradientId})`} />
            <path d={line} fill="none" stroke="#dfb979" strokeWidth="2.4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <circle cx={chartWidth} cy={lastY} r="4" fill="#f1ce8e" />
          </svg>
          <div className="graph-labels">{labels.map((label, index) => labelIndexes.has(index) && <span key={label}>{label}</span>)}</div>
        </div>
      </div>
      <details className="chart-details">
        <summary>View chart data</summary>
        <table><caption className="sr-only">Fictional samples for {period}</caption><thead><tr><th scope="col">Date</th><th scope="col">Value</th></tr></thead><tbody>
          {labels.map((label, index) => <tr key={label}><td>{label}</td><td>{formatRand(values[index])}</td></tr>)}
        </tbody></table>
      </details>
    </section>
  )
}

function Allocation() {
  let offset = 0
  const segments = assetMix.map((asset) => {
    const from = offset
    offset += asset.share
    return `${asset.color} ${from}% ${offset - 1.1}%, var(--panel) ${offset - 1.1}% ${offset}%`
  })

  return (
    <section className="panel allocation">
      <div className="panel-heading"><div><h2>Asset allocation</h2><p>Fictional asset mix</p></div><span className="panel-icon"><Layers size={17} /></span></div>
      <div className="allocation-ring" style={{ backgroundImage: `conic-gradient(${segments.join(', ')})` }} aria-hidden="true"><div><strong>{assetMix.length}</strong><span>ASSET CLASSES</span></div></div>
      <ul className="asset-list">
        {assetMix.map((asset) => <li key={asset.label}><span className="asset-key"><i style={{ background: asset.color }} />{asset.label}</span><strong>{asset.share}%</strong></li>)}
      </ul>
    </section>
  )
}

export function ExampleActivity({ full = false, onViewAll }: { full?: boolean; onViewAll?: () => void }) {
  return (
    <section className="panel activity-panel">
      <div className="panel-heading">
        <div><h2>{full ? 'Example activity ledger' : 'Recent example activity'}</h2><p>Illustrative entries only. No transactions took place.</p></div>
        {!full && <button className="text-button" onClick={onViewAll}>View all <ArrowRight size={15} /></button>}
      </div>
      <ul className="activity-list">
        {exampleActivity.slice(0, full ? exampleActivity.length : 3).map((item) => (
          <li className="activity-row" key={item.title}>
            <div className="activity-name"><span className="activity-icon">{item.kind.includes('distribution') ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span><div><strong>{item.title}</strong><small>{item.kind}</small></div></div>
            <time dateTime={item.date}>{formatDate(item.date)}</time><strong>{formatRand(item.amount)}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function PortfolioOverview({ onViewAll }: { onViewAll: () => void }) {
  return (
    <>
      <section className="portfolio-hero" aria-label="Fictional portfolio value">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-kicker"><Wallet size={15} /> MODEL PORTFOLIO VALUE</div>
          <div className="hero-value">{formatRand(sampleValue)}</div>
          <div className="hero-caption"><span className="positive"><ArrowUpRight size={15} />{sampleChangePercent.toFixed(2)}%</span><span>Illustrative change in 2025</span></div>
        </div>
        <div className="hero-edition" aria-hidden="true"><span>MODEL / 001</span><strong>ZAR</strong><span>{snapshotDate.toUpperCase()}</span></div>
      </section>
      <div className="summary-grid">
        <div className="panel summary"><span className="panel-icon"><ChartNoAxesCombined size={18} /></span><div><p>Fictional value change</p><strong>+{formatRand(sampleChange)}</strong><small>January to December 2025</small></div></div>
        <div className="panel summary"><span className="panel-icon"><Layers size={18} /></span><div><p>Largest asset class</p><strong>{assetMix[0].label} <em>{assetMix[0].share}%</em></strong><small>Share of the model portfolio</small></div></div>
        <div className="panel summary"><span className="panel-icon"><CircleHelp size={18} /></span><div><p>Data source</p><strong>Fictional demo</strong><small>No live market or bank data</small></div></div>
      </div>
      <div className="analysis-grid"><PerformanceChart /><Allocation /></div>
      <ExampleActivity onViewAll={onViewAll} />
    </>
  )
}
