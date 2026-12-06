import { logoUrl } from './data.js'

export function Crest({ id, team, size }) {
  return <img className="crest" src={logoUrl(id)} alt={`${team} logo`} style={size ? { width: size, height: size } : undefined} />
}

export function Avatar({ initials, waiting = false }) {
  return <span className={`avatar ${waiting ? 'avatar--muted' : ''}`}>{initials}</span>
}
