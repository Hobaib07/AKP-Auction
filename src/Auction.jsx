import PlayerCard from './PlayerCard'
import Intro from './Intro'
import { bid, close, go } from './store'
import { bidError, nextBid, mustSell, lac } from './logic'

export default function Auction({ state: s, players, isAdmin, run, busy }) {
  if (!s?.round) return <p className="box">The auction has not started yet.</p>
  if (s.slide < s.slides) return <Intro state={s} players={players} isAdmin={isAdmin} run={run} busy={busy} />
  if (s.round === 3) return (
    <div className="box animate-pop mx-auto max-w-xl text-center">
      <p className="text-6xl">🏆</p><h2 className="text-5xl">Bidding successfully ended</h2>
      <p className="my-3 text-xl">Every player has a team. Congratulations to all squads!</p>
      <div className="flex flex-wrap justify-center gap-3"><a href="#results" className="btn">Squads and results</a><a href="#fixtures" className="btn">Fixtures</a></div>
    </div>)
  if (s.wait) return (
    <div className="box animate-pop mx-auto max-w-xl text-center">
      <h2 className="text-5xl">{s.wait === 'spin' ? 'Spin for the order' : 'Round 2'}</h2>
      <p className="my-3 text-xl">{s.wait === 'spin' ? `${s.rest.length} players are ready. SPIN to bring them in a random order.` : `${s.queue.length} unsold players return. All of them must be sold.`}</p>
      {isAdmin ? <button className="btn text-3xl" disabled={busy} onClick={() => run(() => go(s))}>{s.wait === 'spin' ? 'SPIN' : 'START ROUND 2'}</button> : <p>Waiting for the admin…</p>}
    </div>)
  const p = players.find(x => x.id === s.current)
  if (!p) return <p className="box">Loading player…</p>
  const must = mustSell(s, p)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <PlayerCard p={p} />
      <div className="grid content-start gap-3">
        <div className="box text-center" aria-live="polite">
          <h2 className="text-2xl">Round {s.round}{s.round === 2 ? ': unsold players' : p.age >= 40 ? ': senior players (40+)' : ''}</h2>
          <p className="font-display text-6xl text-ice">{lac(s.leader === null ? p.base : s.bid)}</p>
          <p className="text-2xl">{s.leader === null ? 'Waiting for first bid' : `Leading: ${s.teams[s.leader].name}`}</p>
          <p>{s.queue.length + s.rest.length} more waiting{must && ' · this player must be sold'}</p>
        </div>
        {s.teams.map((t, i) => {
          const why = bidError(s, p, i)
          return <div key={i} className="box flex items-center justify-between gap-2">
            <div><h3 className="text-xl">{t.name}</h3><p>{lac(t.budget - t.spent)} left · {t.count}/{s.maxSquad} players</p></div>
            {isAdmin && <button className="btn" disabled={busy || !!why} onClick={() => run(() => bid(s, i))}>{why || `Bid ${lac(nextBid(s, p))}`}</button>}
          </div>
        })}
        {isAdmin && <div className="grid grid-cols-2 gap-3">
          <button className="btn text-2xl" disabled={busy || s.leader === null} onClick={() => confirm(`Sell ${p.name} to ${s.teams[s.leader].name} for ${lac(s.bid)}?`) && run(() => close(s, true))}>SOLD</button>
          <button className="btn text-2xl" disabled={busy || s.leader !== null || must} onClick={() => confirm(`Mark ${p.name} unsold?`) && run(() => close(s, false))}>UNSOLD</button>
        </div>}
      </div>
    </div>
  )
}
