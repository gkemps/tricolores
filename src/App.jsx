import { useState } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bell, CalendarClock, ChartNoAxesColumnIncreasing, Check, ChevronRight,
  Home, Mail, Minus, Pencil, Plus, Send, Settings, SlidersHorizontal, Target, Trophy, Users, X,
} from 'lucide-react'
import './App.css'
import { clubIds, matches, me, players, roundCount, standings, waiting } from './data.js'
import { Avatar, Crest } from './ui.jsx'
import Dashboard from './Dashboard.jsx'
import StatsView from './StatsView.jsx'

const navItems = [
  { label: 'Dashboard', icon: Home }, { label: 'Voorspellen', icon: Target },
  { label: 'Ranglijst', icon: Trophy }, { label: 'Statistieken', icon: ChartNoAxesColumnIncreasing },
]
const statsTabs = ['Prijzenkast', 'Mijn seizoen', 'Analyse']
const admin = 'Annemarie'
const listNames = (names) => names.length > 1 ? `${names.slice(0, -1).join(', ')} en ${names[names.length - 1]}` : names[0]

function PageHeader({ eyebrow, title, copy }) { return <div className="page-header"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{copy && <p>{copy}</p>}</div> }

const outcome = ([home, away]) => (home > away ? 'Thuiswinst voor' : home < away ? 'Uitwinst voor' : 'Gelijkspel')

function PredictSide({ team, id, value, onChange }) {
  return <div className="predict-side"><Crest id={id} team={team} size={76} /><strong className="predict-team-name">{team}</strong><div className="predict-counter"><button aria-label={`Minder doelpunten voor ${team}`} disabled={value === 0} onClick={() => onChange(value - 1)}><Minus size={20} /></button><span className="predict-value" key={value}>{value}</span><button aria-label={`Meer doelpunten voor ${team}`} disabled={value === 9} onClick={() => onChange(value + 1)}><Plus size={20} /></button></div></div>
}

function PredictView() {
  const [scores, setScores] = useState([[1, 1], [0, 2], [2, 0]])
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [confirmed, setConfirmed] = useState(false)
  const go = (to) => { setDirection(to > step ? 1 : -1); setStep(to) }
  const setGoals = (side, value) => { setConfirmed(false); setScores((current) => current.map((score, index) => index === step ? score.map((goals, s) => s === side ? value : goals) : score)) }
  const isRecap = step === matches.length
  const match = matches[step]
  return <div className="view-wrap predict">
    <div className="predict-head"><p className="eyebrow">SPEELRONDE 4 · DEADLINE ZA 5 SEP 18:30</p><div className="predict-steps" role="tablist" aria-label="Wedstrijden">{matches.map((m, index) => <button key={m.home} role="tab" aria-selected={index === step} className={`predict-step ${index === step ? 'is-current' : ''} ${index < step || isRecap ? 'is-done' : ''}`} onClick={() => go(index)}><span />{m.home}</button>)}<button role="tab" aria-selected={isRecap} className={`predict-step ${isRecap ? 'is-current' : ''}`} onClick={() => go(matches.length)}><span />Bevestigen</button></div></div>
    <section className="predict-card" key={step} style={{ '--dir': direction }}>
      {!isRecap ? <>
        <p className="predict-meta"><strong>Wedstrijd {step + 1} van {matches.length}</strong> · {match.date} · {match.venue}</p>
        <div className="predict-duel"><PredictSide team={match.home} id={match.homeId} value={scores[step][0]} onChange={(value) => setGoals(0, value)} /><span className="predict-dash">–</span><PredictSide team={match.away} id={match.awayId} value={scores[step][1]} onChange={(value) => setGoals(1, value)} /></div>
        <p className="predict-outcome">{outcome(scores[step])}{scores[step][0] === scores[step][1] ? '' : ` ${scores[step][0] > scores[step][1] ? match.home : match.away}`}</p>
        <div className="predict-actions"><button className="predict-back" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft size={17} /> Vorige</button><button className="primary-button" onClick={() => go(step + 1)}>{step === matches.length - 1 ? 'Naar overzicht' : 'Volgende wedstrijd'} <ArrowRight size={17} /></button></div>
      </> : <>
        <h2 className="predict-recap-title">{confirmed ? 'Je staat erop.' : 'Klopt dit?'}</h2>
        <p className="predict-recap-copy">{confirmed ? 'Niemand ziet je voorspellingen tot de deadline. Aanpassen kan nog tot zaterdag 18:30.' : 'Drie uitslagen. Na bevestigen kun je ze tot de deadline nog aanpassen.'}</p>
        <ul className="predict-recap">{matches.map((m, index) => <li key={m.home}><span className="predict-recap-team"><Crest id={m.homeId} team={m.home} size={26} />{m.home}</span><strong>{scores[index][0]} – {scores[index][1]}</strong><span className="predict-recap-team predict-recap-away">{m.away}<Crest id={m.awayId} team={m.away} size={26} /></span><button aria-label={`Wijzig ${m.home} – ${m.away}`} onClick={() => go(index)}><Pencil size={15} /></button></li>)}</ul>
        <button className={`primary-button predict-confirm ${confirmed ? 'is-confirmed' : ''}`} onClick={() => setConfirmed(true)}><Check size={18} /> {confirmed ? 'Bevestigd' : 'Voorspellingen bevestigen'}</button>
      </>}
    </section>
  </div>
}

function Move({ value }) {
  if (value === 0) return <span className="ranking-move is-flat" aria-label="Gelijk gebleven"><Minus size={12} /></span>
  return <span className={`ranking-move ${value > 0 ? 'is-up' : 'is-down'}`} aria-label={`${Math.abs(value)} ${value > 0 ? 'omhoog' : 'omlaag'}`}>{value > 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}{Math.abs(value)}</span>
}

function RankingView() {
  const [mode, setMode] = useState('totaal')
  const rows = mode === 'totaal' ? standings : [...standings].sort((a, b) => b.last - a.last || a.rank - b.rank)
  const leader = standings[0].total
  const best = Math.max(...standings.map((player) => player.last))
  return <div className="view-wrap">
    <div className="ranking-titlebar"><div><p className="eyebrow">NA {roundCount} SPEELRONDEN · {standings.length} SPELERS</p><h2>Stand</h2></div><div className="segmented" role="radiogroup" aria-label="Sorteer op">{[['totaal', 'Totaal'], ['ronde', `Ronde ${roundCount}`]].map(([key, label]) => <button key={key} role="radio" aria-checked={mode === key} className={mode === key ? 'is-active' : ''} onClick={() => setMode(key)}>{label}</button>)}</div></div>
    <section className="panel ranking-table">
      <div className="ranking-row ranking-head"><span>#</span><span /><span>Speler</span><span>Vorm</span><span className="ranking-num">Voltr.</span><span className="ranking-num">Ronde {roundCount}</span><span className="ranking-num">Achter</span><span className="ranking-num">Punten</span></div>
      {rows.map((player) => <div className={`ranking-row ${player.name === me ? 'is-me' : ''}`} key={player.name}><strong className="ranking-rank">{player.rank}</strong><Move value={player.move} /><span className="ranking-player"><Avatar initials={player.initials} /><strong>{player.name}</strong><Crest id={clubIds[player.club]} team={player.club} size={16} /></span><span className="ranking-form" aria-label={`Rondes: ${player.rounds.join(', ')}`}>{player.rounds.map((points, index) => <i key={index} style={{ height: `${(points / 40) * 100}%` }} />)}</span><span className="ranking-num">{player.hits}</span><span className={`ranking-num ${player.last === best ? 'is-best' : ''}`}>{player.last}</span><span className="ranking-num ranking-gap">{player.total === leader ? '—' : `−${leader - player.total}`}</span><strong className="ranking-num ranking-points">{player.total}</strong></div>)}
    </section>
    <p className="ranking-legend">Gelijke stand? Dan beslist het aantal voltreffers. Rood = hoogste score van ronde {roundCount}.</p>
  </div>
}

function AdminView() { return <div className="view-wrap"><PageHeader eyebrow="ALLEEN VOOR BEHEERDERS" title="Beheer speelronde 4" copy="Wedstrijden, deadline en deelnemers op één plek." /><div className="admin-grid"><section className="panel"><div className="section-heading"><div><p className="eyebrow">PLANNING</p><h2>Deadline</h2></div><CalendarClock /></div><label className="field-label">Datum en tijd<input type="datetime-local" defaultValue="2026-09-05T18:30" /></label><p className="field-note">Standaard: 15 minuten voor de eerste wedstrijd.</p><button className="wide-button"><Check size={16} /> Deadline opslaan</button></section><section className="panel"><div className="section-heading"><div><p className="eyebrow">HERINNERING</p><h2>{waiting.length} spelers missen nog</h2></div><Mail /></div><p className="admin-copy">Stuur {listNames(waiting)} nu een extra e-mail.</p><button className="primary-button"><Send size={16} /> Extra reminder sturen</button></section><section className="panel admin-participants"><div className="section-heading"><div><p className="eyebrow">DEELNEMERS</p><h2>{players.length} familieleden</h2></div><Users /></div>{players.slice(0, 5).map(({ name, initials }) => <div className="admin-person" key={name}><Avatar initials={initials} /><strong>{name}</strong><span>{name === admin ? 'Beheerder' : 'Deelnemer'}</span><button aria-label={`Instellingen voor ${name}`}><SlidersHorizontal size={17} /></button></div>)}</section></div></div> }

function ProfileModal({ onClose }) {
  const [enabled, setEnabled] = useState(true)
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="modal" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose} aria-label="Sluiten"><X /></button><Avatar initials="GK" /><h2>Jouw profiel</h2><label className="field-label">Naam<input defaultValue="Geert" /></label><label className="field-label">Clubvoorkeur<select defaultValue="Willem II"><option>Willem II</option><option>Ajax</option><option>PSV</option><option>Geen voorkeur</option></select></label><div className="toggle-row"><div><strong>E-mailreminders</strong><small>Standaard 24 uur en 2 uur voor de deadline</small></div><button className={`toggle ${enabled ? 'on' : ''}`} onClick={() => setEnabled(!enabled)} aria-label="E-mailreminders aan- of uitzetten"><span /></button></div><button className="primary-button" onClick={onClose}>Instellingen opslaan</button></section></div>
}

function App() {
  const [active, setActive] = useState('Dashboard')
  const [statsTab, setStatsTab] = useState(statsTabs[0])
  const [profileOpen, setProfileOpen] = useState(false)
  const openStats = (tab) => { setStatsTab(tab); setActive('Statistieken') }
  const views = { Voorspellen: <PredictView />, Ranglijst: <RankingView />, Statistieken: <StatsView tabs={statsTabs} tab={statsTab} onTab={setStatsTab} />, Beheer: <AdminView /> }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark" aria-label="Tricolores"><span className="brand-stripes" aria-hidden="true"><i /><i /><i /></span><div><strong>TRICOLORES</strong><small>Familiepoule · 26/27</small></div></div>
        <nav className="main-nav" aria-label="Hoofdnavigatie">{navItems.map(({ label, icon: Icon }) => <div key={label}><button className={active === label ? 'active' : ''} onClick={() => setActive(label)}><Icon size={19} /><span>{label}</span></button>{label === 'Statistieken' && active === label && <div className="sub-nav">{statsTabs.map((tab) => <button key={tab} className={statsTab === tab ? 'active' : ''} aria-current={statsTab === tab ? 'page' : undefined} onClick={() => openStats(tab)}>{tab}</button>)}</div>}</div>)}</nav>
        <div className="sidebar-bottom"><button onClick={() => setActive('Beheer')}><Settings size={19} /><span>Beheer</span><span className="admin-pill">Admin</span></button><button className="profile-mini" onClick={() => setProfileOpen(true)}><Avatar initials="GK" /><div><strong>Geert</strong><small>Willem II</small></div><ChevronRight size={17} /></button></div>
      </aside>
      <header className="mobile-header"><div className="brand-mark"><span className="brand-stripes"><i /><i /><i /></span><strong>TRICOLORES</strong></div><div className="mobile-header-actions"><button className="icon-button" onClick={() => setActive('Beheer')} aria-label="Beheer"><Settings size={18} /></button><button className="avatar-button" onClick={() => setProfileOpen(true)} aria-label="Open profiel"><Avatar initials="GK" /></button></div></header>
      <main>
        <div className="topbar"><div><p className="eyebrow">ZATERDAG 29 AUGUSTUS</p><h1>{active === 'Dashboard' ? 'Goedemorgen, Geert' : active}</h1></div><div className="topbar-actions"><button className="icon-button" aria-label="Meldingen"><Bell size={20} /><span /></button><button className="avatar-button" onClick={() => setProfileOpen(true)}><Avatar initials="GK" /></button></div></div>
        {active === 'Dashboard' ? <Dashboard go={setActive} openStats={openStats} /> : views[active]}
      </main>
      <nav className="bottom-nav" aria-label="Mobiele navigatie">{navItems.map(({ label, icon: Icon }) => <button key={label} className={active === label ? 'active' : ''} onClick={() => setActive(label)}><Icon size={20} /><span>{label === 'Statistieken' ? 'Stats' : label}</span></button>)}</nav>
      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  )
}

export default App
