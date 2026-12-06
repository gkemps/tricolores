export const logoUrl = (id) => `https://images.fotmob.com/image_resources/logo/teamlogo/${id}.png`
export const clubIds = { 'Willem II': 8632, Ajax: 8593, PSV: 8640 }
export const roundCount = 3
export const me = 'Geert'

// rounds = points per speelronde, hits = voltreffers (exact scores).
export const players = [
  ['Sophie', 'SV', 'PSV', [33, 32, 22], 6], ['Opa Jan', 'OJ', 'Willem II', [40, 27, 17], 5], ['Geert', 'GK', 'Willem II', [31, 28, 20], 5],
  ['Annemarie', 'AN', 'Ajax', [35, 26, 15], 4], ['Lieke', 'LV', 'PSV', [30, 24, 17], 4], ['Mark', 'MB', 'Ajax', [26, 30, 12], 3],
  ['Noor', 'NB', 'Willem II', [25, 21, 20], 4], ['Thomas', 'TK', 'PSV', [29, 23, 10], 3], ['Kim', 'KD', 'Ajax', [22, 22, 15], 2],
  ['Bart', 'BJ', 'Willem II', [27, 23, 5], 2], ['Peter', 'PV', 'PSV', [26, 22, 4], 2], ['Marieke', 'MD', 'Willem II', [24, 16, 9], 1],
  ['Joris', 'JS', 'Ajax', [15, 18, 14], 2], ['Els', 'EV', 'Willem II', [21, 17, 6], 1], ['Finn', 'FB', 'PSV', [12, 17, 11], 1],
].map(([name, initials, club, rounds, hits]) => ({ name, initials, club, rounds, hits }))

export const totalAfter = (player, round) => player.rounds.slice(0, round).reduce((sum, points) => sum + points, 0)
const orderAfter = (round) => [...players].sort((a, b) => totalAfter(b, round) - totalAfter(a, round) || b.hits - a.hits)

// total = points after `round`, last = points scored in `round`, move = places gained since the previous round.
export function standingsAfter(round = roundCount) {
  const previous = round > 1 ? orderAfter(round - 1) : orderAfter(round)
  return orderAfter(round).map((player, index) => ({ ...player, rank: index + 1, total: totalAfter(player, round), last: player.rounds[round - 1], move: previous.indexOf(player) - index }))
}
export const standings = standingsAfter()
export const rankOf = (name, round) => standingsAfter(round).find((player) => player.name === name).rank

export const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length
export const fmt = (value) => value.toLocaleString('nl-NL', { maximumFractionDigits: 1 })

export const deadline = { label: 'za 5 sep, 18:30', days: 6, hours: 8 }
export const matches = [
  { date: 'Zat 5 sep · 18:45', home: 'Willem II', homeId: 8632, away: 'FC Utrecht', awayId: 9908, venue: 'Koning Willem II Stadion' },
  { date: 'Zat 5 sep · 20:00', home: 'PEC Zwolle', homeId: 8614, away: 'Ajax', awayId: 8593, venue: 'MAC³PARK stadion' },
  { date: 'Zon 6 sep · 14:30', home: 'PSV', homeId: 8640, away: 'N.E.C.', awayId: 8464, venue: 'Philips Stadion' },
]

// Round 3 as Geert played it: his prediction against the final score.
export const lastRound = [
  { home: 'Willem II', away: 'Heracles', result: [2, 1], mine: [2, 1] },
  { home: 'AZ', away: 'Ajax', result: [1, 1], mine: [1, 2] },
  { home: 'PSV', away: 'Feyenoord', result: [3, 1], mine: [2, 0] },
]
export const verdict = ({ result, mine }) => {
  if (result[0] === mine[0] && result[1] === mine[1]) return 'Voltreffer'
  return Math.sign(result[0] - result[1]) === Math.sign(mine[0] - mine[1]) ? 'Toto goed' : 'Mis'
}

export const submitted = ['Annemarie', 'Opa Jan', 'Sophie', 'Mark', 'Lieke', 'Thomas', 'Kim', 'Bart', 'Noor', 'Peter']
export const waiting = players.map((player) => player.name).filter((name) => !submitted.includes(name))
export const initialsOf = (name) => players.find((player) => player.name === name).initials
