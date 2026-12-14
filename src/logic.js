export const STEP = 50000
export const lac = n => `${+(n / 100000).toFixed(2)} LAC`
export const newTeams = (names, budget) => names.map(name => ({ name, budget, spent: 0, count: 0 }))
export const nextBid = (s, p) => (s.leader === null ? p.base : s.bid + STEP)

export function bidError(s, p, i) {
  const t = s.teams[i]
  if (!p || s.current !== p.id || p.status === 'sold') return 'No live player'
  if (s.leader === i) return 'Already leading'
  if (t.count >= s.maxSquad) return 'Squad full'
  if (nextBid(s, p) > t.budget - t.spent) return 'Over budget'
  return ''
}

// Picks the next player; moves to round 2 (unsold only), then to finished (round 3).
function advance(s) {
  let { round, queue, unsold } = s
  if (!queue.length && round === 1 && unsold.length) [round, queue, unsold] = [2, unsold, []]
  const [current = null, ...rest] = queue
  return { ...s, round: current ? round : 3, queue: rest, unsold, current, bid: 0, leader: null }
}

export function start(players, teams, maxSquad) {
  if (!players.length) throw Error('Register players first')
  if (teams.length !== 5 || teams.some(t => !t.name.trim() || !(t.budget > 0))) throw Error('Five named teams with a budget are required')
  if (!(maxSquad >= 1)) throw Error('Squad size must be at least 1')
  const queue = [...players].sort((a, b) => a.number - b.number).map(p => p.id)
  return advance({ round: 1, queue, unsold: [], teams, maxSquad })
}

export function placeBid(s, p, i) {
  const error = bidError(s, p, i)
  if (error) throw Error(error)
  return { ...s, bid: nextBid(s, p), leader: i }
}

export function closeLot(s, p, sold) {
  if (s.current !== p.id || p.status === 'sold') throw Error('This player is not up for auction')
  if (sold && s.leader === null) throw Error('No bids to sell on')
  if (!sold && s.leader !== null) throw Error('A player with a bid must be sold')
  const teams = s.teams.map((t, i) => sold && i === s.leader ? { ...t, spent: t.spent + s.bid, count: t.count + 1 } : t)
  const result = sold ? 'sold' : 'unsold'
  const team = sold ? s.leader : null, price = sold ? s.bid : 0
  const player = { status: result, team, price, history: [...(p.history || []), { round: s.round, result, team, price, at: Date.now() }] }
  return { state: advance({ ...s, teams, unsold: sold ? s.unsold : [...s.unsold, p.id] }), player }
}
