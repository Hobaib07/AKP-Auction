import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, doc, onSnapshot } from 'firebase/firestore'
import { auth, db, configured } from './firebase'
import Home from './Home'
import Admin from './Admin'
import Auction from './Auction'
import Results from './Results'
import Fixtures from './Fixtures'
import PlayerCard from './PlayerCard'

const TABS = ['home', 'players', 'auction', 'results', 'fixtures', 'admin']
const current = () => TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home'

export default function App() {
  const [tab, setTab] = useState(current)
  const [players, setPlayers] = useState([])
  const [state, setState] = useState(null)
  const [user, setUser] = useState(null)
  const [isAdmin, setAdmin] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onHash = () => setTab(current())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    if (!configured) return
    const fail = e => setError(e.message)
    const subs = [
      onSnapshot(collection(db, 'players'), q => setPlayers(q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.number - b.number)), fail),
      onSnapshot(doc(db, 'state', 'auction'), d => setState(d.data() || null), fail),
      onAuthStateChanged(auth, setUser),
    ]
    return () => subs.forEach(off => off())
  }, [])
  useEffect(() => {
    setAdmin(false)
    if (user) return onSnapshot(doc(db, 'admins', user.uid), d => setAdmin(d.exists()), e => setError(e.message))
  }, [user])

  const run = async action => {
    setBusy(true); setError('')
    try { await action() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  const props = { state, players, user, isAdmin, run, busy }
  return (
    <div className="mx-auto max-w-6xl p-3">
      <nav className="mb-4 flex flex-wrap gap-2">{TABS.filter(t => t !== 'fixtures' || state?.round === 4).map(t => <a key={t} href={'#' + t} className={`rounded-lg border border-ice/40 px-4 py-1 font-bold capitalize ${tab === t ? 'bg-ice text-night' : ''}`}>{t}</a>)}</nav>
      {!configured && <p role="alert" className="box mb-4">Firebase is not configured. Copy .env.example to .env, add your keys, then restart. See README.md.</p>}
      {error && <p role="alert" className="box mb-4 border-red-400 text-red-200">{error}</p>}
      {tab === 'home' && <Home />}
      {configured && <>
        {tab === 'players' && <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{players.length ? players.map(p => <PlayerCard key={p.id} p={p} />) : <p className="box">No players registered yet.</p>}</div>}
        {tab === 'auction' && <Auction {...props} />}
        {tab === 'results' && <Results {...props} />}
        {tab === 'fixtures' && <Fixtures {...props} />}
        {tab === 'admin' && <Admin {...props} />}
      </>}
    </div>
  )
}
