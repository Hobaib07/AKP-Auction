import { slide } from './store'
import PlayerCard from './PlayerCard'

// The card is laid out at 28rem wide; zoom shrinks it so several fit on one landscape screen.
const Zoom = ({ z, children }) => <div className="w-[28rem] shrink-0" style={{ zoom: z }}>{children}</div>

const Person = ({ p, label, cls = 'size-28 md:size-44' }) => (
  <div className="grid justify-items-center gap-2 text-center">
    <img src={p?.photoURL} alt={p?.name} className={`${cls} rounded-full border-4 border-ice object-cover object-top`} />
    <p className="font-display text-2xl uppercase md:text-3xl">{p?.name}</p>
    {label && <p className="text-xl text-ice">{label}</p>}
  </div>
)

export default function Intro({ state: s, players, isAdmin, run, busy }) {
  const T = s.teams.length, i = s.slide, who = id => players.find(p => p.id === id)
  let body
  if (i < 2) {
    const k = i ? 'captain' : 'manager'
    body = <><h2 className="text-4xl md:text-6xl">{k} list</h2>
      <div className="flex flex-wrap justify-center gap-4">{s.teams.map(t => <Zoom key={t.name} z={Math.min(0.8, 2.4 / T)}><PlayerCard p={who(t[k])} role={k} team={t.name} /></Zoom>)}</div></>
  } else if (i < T + 2) {
    const t = s.teams[i - 2]
    body = <><h2 className="text-5xl md:text-7xl">{t.name}</h2>
      <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8">
        <div className="from-l"><Zoom z={0.7}><PlayerCard p={who(t.manager)} role="manager" team={t.name} /></Zoom></div>
        <span className="bond grid size-16 place-items-center rounded-full border-2 border-ice bg-night text-4xl" role="img" aria-label="bonded together">🤝</span>
        <div className="from-r"><Zoom z={0.7}><PlayerCard p={who(t.captain)} role="captain" team={t.name} /></Zoom></div>
        <p className="fade-up w-full text-center text-2xl text-ice">One team, one bond: {t.name}</p>
      </div></>
  } else {
    body = <><h2 className="text-4xl md:text-6xl">All teams</h2>
      <div className="flex flex-wrap justify-center gap-4">{s.teams.map(t => <div key={t.name} className="box grid gap-2 p-4 text-center">
        <h3 className="text-2xl md:text-3xl">{t.name}</h3>
        <div className="flex justify-center gap-4"><Person p={who(t.manager)} label="Manager" cls="size-16 md:size-24" /><Person p={who(t.captain)} label="Captain" cls="size-16 md:size-24" /></div>
      </div>)}</div></>
  }
  return (
    <div className="grid gap-3">
      <div key={i} className="animate-pop grid min-h-[70vh] content-center justify-items-center gap-6 rounded-xl border-2 border-ice/40 bg-night/80 p-4 text-center">{body}</div>
      {isAdmin && <div className="flex justify-center gap-3">
        <button className="btn" disabled={busy || i === 0} onClick={() => run(() => slide(s, -1))}>Back</button>
        <button className="btn" disabled={busy} onClick={() => run(() => slide(s, 1))}>{i === T + 2 ? 'Start auction' : 'Next'}</button>
      </div>}
    </div>
  )
}
