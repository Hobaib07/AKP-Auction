import PlayerCard from './PlayerCard'
import { bid, close } from './store'
import { bidError, nextBid, lac } from './logic'

export default function Auction({ state: s, players, isAdmin, run, busy }) {
  if (!s?.round) return <p className="box">The auction has not started yet.</p>
  if (s.round === 3) return <p className="box text-2xl">Auction complete. See the Results tab.</p>
  const p = players.find(x => x.id === s.current)
  if (!p) return <p className="box">Loading player…</p>
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <PlayerCard p={p} />
      <div className="grid content-start gap-3">
        <div className="box text-center" aria-live="polite">
          <h2 className="text-2xl">Round {s.round}{s.round === 2 && ': unsold players'}</h2>
          <p className="font-display text-6xl text-ice">{lac(s.leader === null ? p.base : s.bid)}</p>
          <p className="text-2xl">{s.leader === null ? 'Waiting for first bid' : `Leading: ${s.teams[s.leader].name}`}</p>
          <p>{s.queue.length} more in this round</p>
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
          <button className="btn text-2xl" disabled={busy || s.leader !== null} onClick={() => confirm(`Mark ${p.name} unsold?`) && run(() => close(s, false))}>UNSOLD</button>
        </div>}
      </div>
    </div>
  )
}
