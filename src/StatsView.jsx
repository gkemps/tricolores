import Analysis from './stats/Analysis.jsx'
import Awards from './stats/Awards.jsx'
import Season from './stats/Season.jsx'
import './stats/stats.css'

const pages = { Prijzenkast: Awards, 'Mijn seizoen': Season, Analyse: Analysis }

export default function StatsView({ tabs, tab, onTab }) {
  const Page = pages[tab]
  return (
    <div className="view-wrap">
      <nav className="stats-tabs" aria-label="Statistieken">
        {tabs.map((name) => <button key={name} className={tab === name ? 'is-active' : ''} aria-current={tab === name ? 'page' : undefined} onClick={() => onTab(name)}>{name}</button>)}
      </nav>
      <div className="stats-page" key={tab}><Page /></div>
    </div>
  )
}
