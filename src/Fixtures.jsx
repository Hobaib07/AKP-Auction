import { useState } from 'react'
import { fixtures } from './logic'

const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const num = (v, min, max) => Math.min(max, Math.max(min, +v || min))

export default function Fixtures({ state: s }) {
  const [dur, setDur] = useState(14)
  const [gap, setGap] = useState(2)
  const [start, setStart] = useState('00:00')
  if (s?.round !== 3) return <p className="box">Fixtures appear after the auction ends.</p>
  const [h, m] = start.split(':').map(Number)
  const base = (h || 0) * 60 + (m || 0)
  const rows = fixtures(s.teams.length).map(([a, b]) => ({ a: s.teams[a].name, b: s.teams[b].name }))
  const matches = rows.length
  if (s.teams.length > 2) rows.push({ final: true })
  const total = rows.length * dur + (rows.length - 1) * gap
  return (
    <div className="mx-auto grid max-w-4xl gap-4">
      <h2 className="text-4xl">League fixtures</h2>
      <p className="text-xl text-ice">{s.teams.length} teams · {matches} league matches{s.teams.length > 2 && ' + final'} · total {Math.floor(total / 60)}h {total % 60}m</p>
      <div className="box flex flex-wrap items-end gap-3">
        <label>Match (min)<input className="field w-28" type="number" value={dur} onChange={e => setDur(num(e.target.value, 1, 120))} /></label>
        <label>Break (min)<input className="field w-28" type="number" value={gap} onChange={e => setGap(num(e.target.value, 0, 60))} /></label>
        <label>Start time<input className="field w-36" type="time" value={start} onChange={e => setStart(e.target.value || '00:00')} /></label>
      </div>
      <div className="grid gap-2">
        {rows.map((r, k) => {
          const t0 = base + k * (dur + gap)
          return (
            <div key={k} className={`box grid items-center gap-1 text-center sm:grid-cols-[10rem_1fr_6rem] ${r.final ? 'border-2 bg-ice/15' : ''}`}>
              <span className="font-display text-2xl text-ice">{clock(t0)}–{clock(t0 + dur)}</span>
              {r.final
                ? <span className="font-display text-3xl">🏆 FINAL<small className="block font-body text-lg text-ice">Top 2 teams of the league</small></span>
                : <span className="font-display text-2xl md:text-3xl">{r.a}<span className="mx-3 text-ice">VS</span>{r.b}</span>}
              <span className="text-lg text-white/70">{r.final ? '' : `Match ${k + 1}`}</span>
            </div>)
        })}
      </div>
    </div>
  )
}
