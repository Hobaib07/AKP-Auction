export const STEP = 50000
export const lac = n => `${+(n / 100000).toFixed(2)} LAC`
// Each team: { name, manager, captain } (player ids). Manager and captain are already in the squad.
export const newTeams = (list, budget) => list.map(t => ({ ...(typeof t === 'string' ? { name: t } : t), budget, spent: 0, count: t.manager ? 2 : 0 }))
export const nextBid = (s, p) => (s.leader === null ? p.base : s.bid + STEP)
export const mustSell = (s, p) => s.round >= 2

const rand = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32
export function shuffle(a) {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

export function bidError(s, p, i) {
  const t = s.teams[i]
  if (!p || s.current !== p.id || p.status === 'sold') return 'No live player'
  if (s.leader === i) return 'Already leading'
  if (t.count >= s.maxSquad) return 'Squad full'
  const left = t.budget - t.spent, keep = s.round < 3 ? s.reserve || 0 : 0
  if (nextBid(s, p) > left) return 'Over budget'
  if (nextBid(s, p) > left - keep) return 'Reserve for seniors'
  return ''
}

// Order: round 1 (spin, random) -> round 2 (unsold, random) -> senior splash + senior round 3 -> finished (round 4).
function advance(s) {
  const base = { ...s, current: null, bid: 0, leader: null, wait: null, log: [] }
  if (!s.queue.length) {
    if (s.round === 1 && s.rest.length) return { ...base, wait: 'spin' }
    if (s.round === 1 && s.unsold.length) return { ...base, round: 2, queue: shuffle(s.unsold), unsold: [], wait: 'round2' }
    if (s.round <= 2 && s.seniors.length) return { ...base, round: 3, queue: shuffle(s.seniors), seniors: [], wait: 'seniors' }
    return { ...base, round: 4 }
  }
  const [current, ...queue] = s.queue
  return { ...base, current, queue }
}

// reserve: money every team must keep for the senior (40+) round, so rounds 1 and 2 cannot use it.
export function start(players, teams, maxSquad, reserve = 0) {
  if (teams.length < 2 || teams.length > 12) throw Error('Use between 2 and 12 teams')
  if (teams.some(t => !t.name.trim() || !(t.budget > 0))) throw Error('Every team needs a name and a budget')
  if (new Set(teams.map(t => t.name.trim().toLowerCase())).size !== teams.length) throw Error('Team names must be different')
  if (teams.some(t => !t.manager || !t.captain)) throw Error('Choose a manager and a captain for every team')
  const roles = teams.flatMap(t => [t.manager, t.captain])
  if (new Set(roles).size !== roles.length) throw Error('A player can only be one manager or captain')
  if (roles.some(id => !players.some(p => p.id === id))) throw Error('Manager or captain not found')
  if (!(maxSquad >= 2)) throw Error('Squad size must be at least 2')
  if (teams.length * maxSquad < players.length) throw Error('Squads are too small for all players')
  const pool = players.filter(p => !roles.includes(p.id)).sort((a, b) => a.number - b.number)
  if (!pool.length) throw Error('No players left to auction')
  const seniors = pool.filter(p => p.age >= 40), rest = pool.filter(p => p.age < 40)
  if (!(reserve >= 0) || (seniors.length && teams.some(t => t.budget <= reserve))) throw Error('Every budget must be more than the senior reserve')
  const ids = list => list.map(p => p.id)
  return { round: 1, slide: 0, slides: teams.length + 3, queue: [], rest: ids(rest), seniors: ids(seniors), reserve: seniors.length ? reserve : 0,
    unsold: [], teams, maxSquad, current: null, bid: 0, leader: null, wait: null }
}

export function moveSlide(s, d) {
  const i = s.slide + d
  if (!(s.slide < s.slides) || i < 0) throw Error('No more slides')
  return i === s.slides ? advance({ ...s, slide: i }) : { ...s, slide: i }
}

export function proceed(s) {
  if (s.wait === 'spin') return advance({ ...s, queue: shuffle(s.rest), rest: [], wait: null })
  if (s.wait === 'round2' || s.wait === 'seniors') return advance({ ...s, wait: null })
  throw Error('Nothing to start right now')
}

export function placeBid(s, p, i) {
  const error = bidError(s, p, i)
  if (error) throw Error(error)
  return { ...s, bid: nextBid(s, p), leader: i, log: [...(s.log || []), { team: i, bid: nextBid(s, p) }] }
}

// Takes back the latest bid (a mis-tap), so the player can be bid on again or marked unsold.
export function undoBid(s) {
  if (!s.current || s.leader === null) throw Error('No bid to undo')
  const log = (s.log || []).slice(0, -1), prev = log[log.length - 1]
  return { ...s, log, bid: prev ? prev.bid : 0, leader: prev ? prev.team : null }
}

export function closeLot(s, p, sold) {
  if (!p || s.current !== p.id || p.status === 'sold') throw Error('This player is not up for auction')
  if (sold && s.leader === null) throw Error('No bids to sell on')
  if (!sold && s.leader !== null) throw Error('A player with a bid must be sold')
  if (!sold && mustSell(s, p)) throw Error('This player must be sold')
  const teams = s.teams.map((t, i) => sold && i === s.leader ? { ...t, spent: t.spent + s.bid, count: t.count + 1 } : t)
  const result = sold ? 'sold' : 'unsold'
  const team = sold ? s.leader : null, price = sold ? s.bid : 0
  const player = { status: result, team, price, history: [...(p.history || []), { round: s.round, result, team, price, at: Date.now() }] }
  return { state: advance({ ...s, teams, unsold: sold ? s.unsold : [...s.unsold, p.id] }), player }
}

// League fixtures: every team plays every other team once. Greedy order gives teams a rest between their matches.
export function fixtures(n) {
  const left = []
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) left.push([i, j])
  const played = Array(n).fill(0), out = []
  let last = []
  while (left.length) {
    const score = ([a, b]) => (last.includes(a) + last.includes(b)) * 1000 + played[a] + played[b]
    left.sort((x, y) => score(x) - score(y))
    const m = left.shift()
    out.push(m); played[m[0]]++; played[m[1]]++; last = m
  }
  return out
}
