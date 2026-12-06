import { useState } from 'react'
import { ArrowUp, Swords } from 'lucide-react'
import { average, fmt, me, players, rankOf, roundCount, standingsAfter } from '../data.js'

const rounds = Array.from({ length: roundCount }, (_, i) => i + 1)
const groupAvg = rounds.map((r) => average(players.map((p) => p.rounds[r - 1])))
const MAX = 40

function RankLine({ ranks, otherRanks }) {
  const w = 260, h = 120, pad = 18
  const x = (i) => pad + (i * (w - pad * 2)) / (ranks.length - 1)
  const y = (rank) => pad + ((rank - 1) * (h - pad * 2)) / 14
  const path = (rs) => rs.map((r, i) => `${i ? 'L' : 'M'}${x(i)},${y(r)}`).join(' ')
  return (
    <svg className="season-rankline" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Jouw positie per ronde: ${ranks.join(', ')}`}>
      {[1, 5, 10, 15].map((r) => <g key={r}><line x1={pad} x2={w - pad} y1={y(r)} y2={y(r)} /><text x={2} y={y(r) + 3}>{r}</text></g>)}
      <path className="season-other" d={path(otherRanks)} />
      <path className="season-mine" d={path(ranks)} />
      {ranks.map((r, i) => <g key={i}><circle cx={x(i)} cy={y(r)} r={4.5} /><text className="season-dot-label" x={x(i)} y={y(r) - 9}>{r}</text></g>)}
    </svg>
  )
}

export default function Season() {
  const others = standingsAfter().filter((p) => p.name !== me)
  const [rival, setRival] = useState(others[0].name)
  const you = players.find((p) => p.name === me)
  const them = players.find((p) => p.name === rival)
  const mine = standingsAfter().find((p) => p.name === me)
  const myRanks = rounds.map((r) => rankOf(me, r))
  const theirRanks = rounds.map((r) => rankOf(rival, r))
  const wins = rounds.filter((r) => you.rounds[r - 1] > them.rounds[r - 1]).length
  const losses = rounds.filter((r) => you.rounds[r - 1] < them.rounds[r - 1]).length
  const diff = you.rounds.reduce((a, b) => a + b, 0) - them.rounds.reduce((a, b) => a + b, 0)

  return (
    <div className="season">
      <div className="page-header"><p className="eyebrow">JOUW SEIZOEN</p><h1>Geert, op stoom</h1><p>Drie rondes, drie keer boven het familiegemiddelde.</p></div>
      <div className="season-kpis">
        <div className="season-kpi season-kpi--dark"><small>Positie</small><strong>{mine.rank}<em><ArrowUp size={13} />{mine.move}</em></strong><span>van 15</span></div>
        <div className="season-kpi"><small>Punten</small><strong>{mine.total}</strong><span>{standingsAfter()[0].total - mine.total} achter de kop</span></div>
        <div className="season-kpi"><small>Voltreffers</small><strong>{you.hits}</strong><span>gedeeld 2e van de familie</span></div>
        <div className="season-kpi"><small>Per ronde</small><strong>{fmt(average(you.rounds))}</strong><span>familie: {fmt(average(groupAvg))}</span></div>
      </div>
      <div className="season-grid">
        <section className="panel season-chart">
          <div className="section-heading"><div><p className="eyebrow">PUNTEN PER RONDE</p><h2>Jij tegen {rival}</h2></div></div>
          <div className="season-bars">
            {rounds.map((r) => (
              <div className="season-round" key={r}>
                <div className="season-round-bars">
                  {[['mine', you.rounds[r - 1]], ['other', them.rounds[r - 1]], ['avg', groupAvg[r - 1]]].map(([kind, v]) => (
                    <span key={kind} className={`season-bar season-bar--${kind}`}><i style={{ transform: `scaleY(${v / MAX})` }} /><b>{fmt(Math.round(v))}</b></span>
                  ))}
                </div>
                <small>Ronde {r}</small>
              </div>
            ))}
          </div>
          <div className="season-legend"><span className="mine">Jij</span><span className="other">{rival}</span><span className="avg">Familiegemiddelde</span></div>
        </section>
        <aside className="season-side">
          <section className="panel season-h2h">
            <div className="section-heading"><div><p className="eyebrow">ONDERLING</p><h2>{wins}–{losses}{rounds.length - wins - losses ? `–${rounds.length - wins - losses}` : ''}</h2></div><Swords /></div>
            <p>{wins > losses ? `Je wint het onderlinge duel van ${rival}.` : wins < losses ? `${rival} heeft vaker gewonnen dan jij.` : 'Gelijk opgaand.'} {diff > 0 ? `Je staat ${diff} punten voor.` : diff < 0 ? `Je staat ${-diff} punten achter.` : 'Precies gelijk in punten.'}</p>
            <label className="field-label">Vergelijk met
              <select value={rival} onChange={(e) => setRival(e.target.value)}>
                {others.map((p) => <option key={p.name} value={p.name}>{p.rank}. {p.name}</option>)}
              </select>
            </label>
          </section>
          <section className="panel season-rank">
            <p className="eyebrow">POSITIE PER RONDE</p>
            <RankLine ranks={myRanks} otherRanks={theirRanks} />
          </section>
        </aside>
      </div>
    </div>
  )
}
