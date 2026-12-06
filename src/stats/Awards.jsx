import { useState } from 'react'
import { Flame, Lamp, Rocket, Ruler, Sparkles, Target, TrendingUp, Shield } from 'lucide-react'
import { Crest } from '../ui.jsx'
import { average, clubIds, fmt, me, players, roundCount, standingsAfter } from '../data.js'

const table = standingsAfter()
const top = (list, value, format) => [...list].sort((a, b) => value(b) - value(a)).slice(0, 3).map((p) => ({ name: p.name, initials: p.initials, value: format(p) }))
const bestRounds = players.flatMap((p) => p.rounds.map((points, i) => ({ ...p, points, round: i + 1 })))
const spread = (p) => Math.max(...p.rounds) - Math.min(...p.rounds)
const spreadOf = (name) => spread(players.find((p) => p.name === name))
const clubTable = Object.keys(clubIds).map((club) => {
  const fans = table.filter((p) => p.club === club)
  return { name: club, club, fans: fans.length, avg: average(fans.map((p) => p.total)) }
}).sort((a, b) => b.avg - a.avg)

const awards = [
  { id: 'orakel', icon: Target, tone: 'red', title: 'Het Orakel', fact: 'Meeste voltreffers', ranking: top(players, (p) => p.hits, (p) => `${p.hits}×`), copy: (w) => `${w.name} zat er ${w.value.replace('×', '')} keer precies goed op.` },
  { id: 'raket', icon: Rocket, tone: 'blue', title: 'De Raket', fact: 'Beste speelronde', ranking: top(bestRounds, (p) => p.points, (p) => `${p.points} pt · R${p.round}`), copy: (w) => `${w.name} knalde ${w.value.split(' ')[0]} punten in één ronde.` },
  { id: 'eindsprint', icon: Flame, tone: 'light', title: 'Eindsprint', fact: `Beste in ronde ${roundCount}`, ranking: top(table, (p) => p.last, (p) => `${p.last} pt`), copy: (w) => `${w.name} pakte de meeste punten van het afgelopen weekend.` },
  { id: 'stijger', icon: TrendingUp, tone: 'light', title: 'Hemelbestormer', fact: 'Grootste stijger', ranking: top(table, (p) => p.move, (p) => `+${p.move}`), copy: (w) => `${w.name} klom ${w.value.slice(1)} plekken in één ronde.` },
  { id: 'constant', icon: Ruler, tone: 'light', title: 'Mr. Constant', fact: 'Kleinste schommeling', ranking: top(players, (p) => -spread(p), (p) => `±${spread(p)} pt`), copy: (w) => `${w.name} scoort als een metronoom: nooit meer dan ${spreadOf(w.name)} punten verschil.` },
  { id: 'lantaarn', icon: Lamp, tone: 'light', title: 'Rode lantaarn', fact: 'Hekkensluiter', ranking: [...table].reverse().slice(0, 3).map((p) => ({ name: p.name, initials: p.initials, value: `${p.total} pt` })), copy: (w) => `${w.name} houdt de rest scherp. Nog 31 ronden te gaan.` },
]

function Award({ award, open, onToggle }) {
  const Icon = award.icon
  const winner = award.ranking[0]
  return (
    <button className={`awards-award awards-award--${award.tone} ${open ? 'is-open' : ''}`} aria-expanded={open} onClick={onToggle}>
      <span className="awards-award-top"><Icon size={20} /><small>{award.fact}</small></span>
      <span className="awards-face" key={open ? 'list' : 'hero'}>
        {!open ? (
          <>
            <strong className="awards-title">{award.title}</strong>
            <span className="awards-winner"><span className="avatar">{winner.initials}</span><span><b>{winner.name}{winner.name === me ? ' (jij)' : ''}</b><em>{winner.value}</em></span></span>
            <span className="awards-copy">{award.copy(winner)}</span>
          </>
        ) : (
          <ol className="awards-runners">
            {award.ranking.map((r, i) => <li key={r.name}><span>{i + 1}</span><b>{r.name}</b><em>{r.value}</em></li>)}
          </ol>
        )}
      </span>
      <span className="awards-hint">{open ? 'Terug' : 'Bekijk top 3'}</span>
    </button>
  )
}

export default function Awards() {
  const [open, setOpen] = useState(null)
  return (
    <div className="awards">
      <div className="page-header"><p className="eyebrow">NA {roundCount} SPEELRONDEN</p><h1>De prijzenkast</h1><p>Wie verdient na drie rondes een (denkbeeldige) beker? Tik een prijs voor de top 3.</p></div>
      <div className="awards-grid">
        {awards.map((a, i) => <div key={a.id} className="awards-cell" style={{ '--i': i }}><Award award={a} open={open === a.id} onToggle={() => setOpen(open === a.id ? null : a.id)} /></div>)}
      </div>
      <section className="panel awards-clubs">
        <div className="section-heading"><div><p className="eyebrow">CLUBTROUW</p><h2>Welke supporters voorspellen het best?</h2></div><Shield /></div>
        {clubTable.map((c, i) => (
          <div className="awards-club" key={c.name}>
            <span className="awards-club-name"><Crest id={clubIds[c.club]} team={c.club} size={26} /><b>{c.name}</b><small>{c.fans} fans</small></span>
            <span className="awards-club-bar"><i style={{ transform: `scaleX(${c.avg / clubTable[0].avg})`, '--i': i }} /></span>
            <strong>{fmt(c.avg)}</strong>
          </div>
        ))}
        <p className="awards-club-note"><Sparkles size={14} /> Gemiddeld aantal punten per fan. Het verschil tussen nummer 1 en 3: {fmt(clubTable[0].avg - clubTable[2].avg)} punt.</p>
      </section>
    </div>
  )
}
