import { lac } from './logic'
const rank = p => ({ manager: 2, captain: 1 })[p.role] || 0
export default function Results({ state: s, players }) {
  if (!s?.round) return <p className="box">Results appear once the auction starts.</p>
  const sold = players.filter(p => p.status === 'sold').sort((a, b) => b.price - a.price)
  const total = sold.reduce((n, p) => n + p.price, 0)
  const stats = [['Players', players.filter(p => !p.role).length], ['Sold', sold.length], ['Unsold', players.filter(p => p.status === 'unsold').length],
    ['Total spent', lac(total)], ['Average price', lac(sold.length ? total / sold.length : 0)], ['Top buy', sold[0] ? `${sold[0].name}, ${lac(sold[0].price)}` : 'None']]
  return (
    <div className="grid gap-4">
      <h2 className="text-3xl">{s.round === 4 ? 'Final results' : 'Live standings'}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{stats.map(([k, v]) => <div key={k} className="box">{k}<p className="font-display text-2xl text-ice">{v}</p></div>)}</div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{s.teams.map((t, i) => <div key={i} className="box">
        <h3 className="text-2xl">{t.name}</h3><p className="text-ice">Spent {lac(t.spent)} · Left {lac(t.budget - t.spent)}</p>
        {players.filter(p => p.team === i).sort((a, b) => rank(b) - rank(a) || b.price - a.price).map(p => <p key={p.id} className="flex items-center gap-2 border-t border-ice/20 py-1">
          <img src={p.photoURL} alt="" className="size-8 rounded-full object-cover" /><span className="flex-1">{p.name}{p.role && <em className="ml-1 text-sm text-ice">({p.role})</em>}</span><b>{p.role ? '' : lac(p.price)}</b></p>)}
      </div>)}</div>
      <div className="box overflow-x-auto"><h3 className="text-2xl">Player price history</h3>
        <table className="w-full text-left"><thead><tr><th>Player</th><th>Round</th><th>Result</th><th>Team</th><th>Price</th></tr></thead>
          <tbody>{players.flatMap(p => (p.history || []).map(h => ({ ...h, p }))).sort((a, b) => a.at - b.at).map(h =>
            <tr key={h.p.id + h.round} className="border-t border-ice/20"><td>{h.p.name}</td><td>{h.round}</td><td>{h.result}</td><td>{s.teams[h.team]?.name || '—'}</td><td>{h.price ? lac(h.price) : '—'}</td></tr>)}</tbody></table>
      </div>
    </div>
  )
}
