import { useState } from 'react'
import { ArrowRight, Bell, Check, ChevronRight, Send, TrendingUp } from 'lucide-react'
import { Avatar } from './ui.jsx'
import { deadline, initialsOf, lastRound, me, rankOf, roundCount, standings, submitted, verdict, waiting } from './data.js'
import { useCountdown } from './useCountdown.js'
import './Dashboard.css'

const RING = 2 * Math.PI * 34
const verdictClass = { Voltreffer: 'is-hit', 'Toto goed': 'is-toto', Mis: 'is-miss' }

export default function Dashboard({ go, openStats }) {
  const time = useCountdown()
  const [nudged, setNudged] = useState([])
  const mine = standings.find((player) => player.name === me)
  const ranks = Array.from({ length: roundCount }, (_, index) => rankOf(me, index + 1))
  const others = waiting.filter((name) => name !== me)
  const iSubmitted = submitted.includes(me)
  return (
    <div className="cockpit">
      <button className="tile tile-deadline" style={{ '--i': 0 }} onClick={() => go('Voorspellen')}>
        <span className="tile-label">Speelronde 4 · deadline</span>
        <strong className="tile-big">{time.days}d {time.hours}u {String(time.minutes).padStart(2, '0')}m</strong>
        <span className="tile-sub">{deadline.label} · {iSubmitted ? 'ingestuurd' : '0 van 3 ingevuld'}</span>
        <span className="tile-go">Voorspellen <ArrowRight size={16} /></span>
      </button>

      <button className="tile tile-rank" style={{ '--i': 1 }} onClick={() => go('Ranglijst')}>
        <span className="tile-label">Jouw positie</span>
        <strong className="tile-big">#{mine.rank}{mine.move > 0 && <em><TrendingUp size={15} /> +{mine.move}</em>}</strong>
        <span className="tile-sub">{mine.total} punten · {standings[0].total - mine.total} achter {standings[0].name}</span>
        <span className="tile-ranks" aria-label={`Positie per ronde: ${ranks.join(', ')}`}>{ranks.map((rank, index) => <i key={index} style={{ height: `${((16 - rank) / 15) * 100}%` }}><b>{rank}</b></i>)}</span>
      </button>

      <button className="tile tile-group" style={{ '--i': 2 }} onClick={() => go('Ranglijst')}>
        <span className="tile-label">Ingestuurd</span>
        <svg viewBox="0 0 80 80" className="tile-ring" aria-hidden="true"><circle cx="40" cy="40" r="34" /><circle cx="40" cy="40" r="34" className="on" style={{ strokeDasharray: `${RING * (submitted.length / standings.length)} ${RING}` }} /></svg>
        <strong className="tile-ring-value">{submitted.length}<small>/{standings.length}</small></strong>
        <span className="tile-sub">{iSubmitted ? 'Jij bent klaar' : 'Jij nog niet'}</span>
      </button>

      <section className="tile tile-last" style={{ '--i': 3 }}>
        <span className="tile-label">Terugblik ronde {roundCount} · jij pakte {mine.last} punten</span>
        <ul>
          {lastRound.map((match) => {
            const outcome = verdict(match)
            return <li key={match.home}><span className="tile-match">{match.home} – {match.away}</span><span className="tile-score"><b>{match.result.join('–')}</b><small>jij {match.mine.join('–')}</small></span><span className={`tile-verdict ${verdictClass[outcome]}`}>{outcome}</span></li>
          })}
        </ul>
      </section>

      <section className="tile tile-top" style={{ '--i': 4 }}>
        <span className="tile-label">Kopgroep</span>
        {standings.slice(0, 5).map((player) => <div className={`tile-row ${player.name === me ? 'is-me' : ''}`} key={player.name}><span>{player.rank}</span><Avatar initials={player.initials} /><b>{player.name}</b><strong>{player.total}</strong></div>)}
        <button className="text-button" onClick={() => go('Ranglijst')}>Volledige ranglijst <ChevronRight size={15} /></button>
      </section>

      <button className="tile tile-award" style={{ '--i': 5 }} onClick={() => openStats('Prijzenkast')}>
        <span className="tile-label">Prijs van de week</span>
        <strong className="tile-award-title">Hemelbestormer</strong>
        <span className="tile-sub">Noor klom 3 plekken in ronde {roundCount}.</span>
        <span className="tile-go">Prijzenkast <ArrowRight size={16} /></span>
      </button>

      <section className="tile tile-nudge" style={{ '--i': 6 }}>
        <span className="tile-label tile-label--icon">Nog niet ingestuurd <Bell size={15} /></span>
        <strong className="tile-nudge-title">Even porren?</strong>
        {others.map((name) => {
          const done = nudged.includes(name)
          return (
            <div className="nudge-row" key={name}>
              <Avatar initials={initialsOf(name)} waiting /><span>{name}</span>
              <button className={done ? 'is-done' : ''} disabled={done} onClick={() => setNudged((current) => [...current, name])}>{done ? <><Check size={14} /> Gepord</> : <><Send size={13} /> Por</>}</button>
            </div>
          )
        })}
      </section>
    </div>
  )
}
