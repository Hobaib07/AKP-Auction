import { lac } from './logic'
// role/team (optional): shows the role in place of the base price, used for managers and captains.
export default function PlayerCard({ p, role, team }) {
  return (
    <article className="box mx-auto w-full max-w-md border-2 text-center">
      <header className="flex items-start justify-between gap-2 text-left">
        <div><span className="tag text-sm">Official player auction • 2026</span>
          <h3 className="text-2xl">Accord Kazemi Palace</h3><p className="font-bold text-ice">INTRA FOOTBALL TOURNAMENT 2026</p></div>
        <img src="/logo.png" alt="Annihilator FC, Accord Brothers" className="w-16 rounded-full" />
      </header>
      <div className="relative mx-auto my-4 w-4/5">
        <img src={p.photoURL} alt={p.name} className="aspect-square w-full rounded-full border-8 border-ice/70 object-cover object-top" />
        <span className="absolute bottom-3 right-0 grid size-16 place-items-center rounded-full border-4 border-ice bg-night font-display text-2xl">{p.number}</span>
      </div>
      <span className="tag">{p.age <= 18 ? 'Rising stars' : 'Prime players'} • Age {p.age}</span>
      <h2 className="text-4xl break-words">{p.name}</h2>
      <div className="my-3 grid grid-cols-2 gap-2 font-bold uppercase">
        {[p.pos1, p.pos2].filter(Boolean).map(x => <span key={x} className="rounded-lg border border-ice bg-panel py-2">{x}</span>)}
      </div>
      <div className="flex items-center justify-between rounded-lg border-2 border-ice p-2 text-2xl font-bold">
        {role ? <>{team}<span className="tag font-display">{role}</span></> : <>FIXED BASE PRICE<span className="tag font-display">{lac(p.base)}</span></>}
      </div>
    </article>
  )
}
