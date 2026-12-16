import { useState } from 'react'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from './firebase'
import { addPlayer, removePlayer, startAuction, resetAuction } from './store'
import { newTeams, lac } from './logic'

const POS = ['Goalkeeper', 'Defense', 'Midfielder', 'Striker']
const form = e => Object.fromEntries(new FormData(e.target))

export default function Admin({ user, isAdmin, players, state, run, busy }) {
  const [file, setFile] = useState(null)
  const [T, setT] = useState(5)
  if (!user) return (
    <form className="box mx-auto grid max-w-sm gap-3" onSubmit={e => { e.preventDefault(); const f = form(e); run(() => signInWithEmailAndPassword(auth, f.email, f.password)) }}>
      <h2 className="text-3xl">Admin sign in</h2>
      <input className="field" name="email" type="email" placeholder="Email" required />
      <input className="field" name="password" type="password" placeholder="Password" required />
      <button className="btn" disabled={busy}>Sign in</button>
    </form>)
  const out = <button className="btn" onClick={() => signOut(auth)}>Sign out</button>
  if (!isAdmin) return <div className="box">This account is not an admin. Add the document <b>admins/{user.uid}</b> in Firestore. {out}</div>
  const open = !state?.round

  const register = e => {
    e.preventDefault()
    const el = e.target, f = form(e)
    const data = { name: f.name.trim(), age: +f.age, number: +f.number, pos1: f.pos1, pos2: f.pos2 === f.pos1 ? '' : f.pos2, base: +f.base }
    run(async () => {
      if (!data.name) throw Error('Enter the player name')
      if (players.some(p => p.name.toLowerCase() === data.name.toLowerCase() && p.age === data.age)) throw Error('This player is already registered')
      await addPlayer(data, file); el.reset(); setFile(null)
    })
  }
  const begin = e => {
    e.preventDefault()
    const f = form(e)
    const teams = newTeams([...Array(T).keys()].map(i => ({ name: f['t' + i].trim(), manager: f['m' + i], captain: f['c' + i] })), +f.budget)
    if (confirm('Start the auction? Registration, teams and budgets will be locked.')) run(() => startAuction(players, teams, +f.max, +f.reserve))
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex justify-between md:col-span-2"><h2 className="text-3xl">Admin dashboard</h2>{out}</div>
      {open ? <>
        <form className="box grid content-start gap-2" onSubmit={register}>
          <h3 className="text-2xl">Register player</h3>
          <input className="field" name="name" placeholder="Full name" maxLength="40" required />
          <input className="field" name="age" type="number" min="5" max="70" placeholder="Age" required />
          <input className="field" name="number" type="number" min="1" max="999" placeholder="Jersey number" required />
          {['pos1', 'pos2'].map((n, i) => <select key={n} className="field" name={n} aria-label={`Position ${i + 1}`} defaultValue={POS[i + 1]}>{POS.map(x => <option key={x}>{x}</option>)}</select>)}
          <label>Base price (taka)<input className="field" name="base" type="number" min="50000" step="50000" defaultValue="100000" required /></label>
          <label>Photo<input className="field" type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} required /></label>
          <button className="btn" disabled={busy}>Register player</button>
        </form>
        <form className="box grid content-start gap-2" onSubmit={begin}>
          <h3 className="text-2xl">Teams and auction</h3>
          <label>Number of teams<input className="field" type="number" min="2" max="12" value={T} onChange={e => setT(Math.min(12, Math.max(2, +e.target.value || 2)))} /></label>
          {[...Array(T).keys()].map(i => <fieldset key={i} className="grid gap-1 rounded-lg border border-ice/30 p-2">
            <input className="field" name={'t' + i} defaultValue={`Team ${i + 1}`} aria-label={`Team ${i + 1} name`} required />
            {['m', 'c'].map(k => <select key={k} className="field" name={k + i} defaultValue="" required aria-label={`Team ${i + 1} ${k === 'm' ? 'manager' : 'captain'}`}>
              <option value="" disabled>{k === 'm' ? 'Select manager' : 'Select captain'}</option>
              {players.map(p => <option key={p.id} value={p.id}>#{p.number} {p.name}</option>)}
            </select>)}
          </fieldset>)}
          <label>Budget per team (taka)<input className="field" name="budget" type="number" min="100000" step="50000" defaultValue="2000000" required /></label>
          <label>Maximum squad size<input className="field" name="max" type="number" min="1" defaultValue="11" required /></label>
          <label>Kept for senior (40+) round, per team (taka)<input className="field" name="reserve" type="number" min="0" step="50000" defaultValue="500000" required /></label>
          <button className="btn" disabled={busy || !players.length}>Start auction</button>
        </form>
      </> : <p className="box md:col-span-2">The auction has started. Run it from the Auction tab.</p>}
      <ul className="box md:col-span-2">
        <h3 className="text-2xl">Registered players ({players.length})</h3>
        {players.map(p => <li key={p.id} className="flex items-center gap-3 border-t border-ice/20 py-2">
          <img src={p.photoURL} alt="" className="size-10 rounded-full object-cover" />
          <span className="flex-1">#{p.number} {p.name}, {p.age} · {lac(p.base)} · {p.status}</span>
          {open && <button className="btn" disabled={busy} onClick={() => confirm(`Remove ${p.name}?`) && run(() => removePlayer(p.id))}>Remove</button>}
        </li>)}
      </ul>
      <div className="box md:col-span-2">
        <h3 className="text-2xl">Reset auction</h3>
        <p>Use after a rehearsal or before a new auction. This cannot be undone.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[[false, 'Reset auction, keep players'], [true, 'Delete everything']].map(([wipe, label]) =>
            <button key={label} className="btn" disabled={busy} onClick={() => prompt(`Type RESET to confirm: ${label}`) === 'RESET' && run(() => resetAuction(wipe))}>{label}</button>)}
        </div>
      </div>
    </div>
  )
}
