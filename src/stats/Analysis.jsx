import { useState } from 'react'
import { Crest } from '../ui.jsx'
import { average, clubIds, fmt, me, players, roundCount } from '../data.js'

const bins = [['0–9', 0, 9], ['10–19', 10, 19], ['20–29', 20, 29], ['30–40', 30, 40]]
const filters = [['seizoen', 'Seizoen'], ...Array.from({ length: roundCount }, (_, i) => [String(i + 1), `Ronde ${i + 1}`])]

export default function Analysis() {
  const [filter, setFilter] = useState('seizoen')
  const pick = (p) => (filter === 'seizoen' ? p.rounds : [p.rounds[Number(filter) - 1]])
  const scores = players.flatMap(pick)
  const sorted = [...scores].sort((a, b) => a - b)
  const median = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
  const hist = bins.map(([label, lo, hi]) => ({ label, count: scores.filter((s) => s >= lo && s <= hi).length }))
  const histMax = Math.max(...hist.map((h) => h.count))
  const clubRows = Object.keys(clubIds).map((club) => ({ club, avg: average(players.filter((p) => p.club === club).flatMap(pick)) })).sort((a, b) => b.avg - a.avg)
  const clubMax = Math.max(...clubRows.map((c) => c.avg))
  const perPlayer = players.map((p) => ({ ...p, avg: average(pick(p)) })).sort((a, b) => b.avg - a.avg)
  const myIndex = perPlayer.findIndex((p) => p.name === me)
  const hits = [...players].sort((a, b) => b.hits - a.hits).slice(0, 6)
  const holder = (value) => players.find((p) => pick(p).includes(value)).name
  const high = Math.max(...scores)
  const low = Math.min(...scores)

  return (
    <div className="analysis">
      <div className="analysis-titlebar">
        <div><p className="eyebrow">ANALYSE · 15 SPELERS</p><h2>{filter === 'seizoen' ? `Seizoen na ${roundCount} rondes` : `Speelronde ${filter}`}</h2></div>
        <div className="segmented" role="radiogroup" aria-label="Periode">{filters.map(([key, label]) => <button key={key} role="radio" aria-checked={filter === key} className={filter === key ? 'is-active' : ''} onClick={() => setFilter(key)}>{label}</button>)}</div>
      </div>
      <div className="analysis-kpis">
        {[['Gemiddelde', fmt(average(scores)), 'punten per ronde'], ['Mediaan', fmt(median), 'de middelste score'], ['Hoogste', high, holder(high)], ['Laagste', low, holder(low)], ['Jij', fmt(perPlayer[myIndex].avg), `${myIndex + 1}e van 15`]].map(([label, value, sub]) => (
          <div className={`analysis-kpi ${label === 'Jij' ? 'is-me' : ''}`} key={label}><small>{label}</small><strong>{value}</strong><span>{sub}</span></div>
        ))}
      </div>
      <div className="analysis-grid">
        <section className="panel analysis-hist">
          <div className="section-heading"><div><p className="eyebrow">VERDELING</p><h2>Rondescores</h2></div><span className="analysis-n">{scores.length} scores</span></div>
          <div className="analysis-hist-bars">
            {hist.map((h) => <div key={h.label}><span className="analysis-col"><i style={{ transform: `scaleY(${histMax ? h.count / histMax : 0})` }} /></span><strong>{h.count}</strong><small>{h.label}</small></div>)}
          </div>
        </section>
        <section className="panel analysis-clubs">
          <div className="section-heading"><div><p className="eyebrow">PER CLUBVOORKEUR</p><h2>Gemiddelde score</h2></div></div>
          {clubRows.map((c) => (
            <div className="analysis-hrow" key={c.club}><span className="analysis-hlabel"><Crest id={clubIds[c.club]} team={c.club} size={20} />{c.club}</span><span className="analysis-track"><i style={{ transform: `scaleX(${c.avg / clubMax})` }} /></span><strong>{fmt(c.avg)}</strong></div>
          ))}
        </section>
        <section className="panel analysis-hits">
          <div className="section-heading"><div><p className="eyebrow">HELE SEIZOEN</p><h2>Voltreffers</h2></div></div>
          {hits.map((p) => (
            <div className={`analysis-hrow ${p.name === me ? 'is-me' : ''}`} key={p.name}><span className="analysis-hlabel">{p.name}</span><span className="analysis-dots" aria-label={`${p.hits} voltreffers`}>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < p.hits ? 'on' : ''} />)}</span><strong>{p.hits}</strong></div>
          ))}
        </section>
      </div>
    </div>
  )
}
