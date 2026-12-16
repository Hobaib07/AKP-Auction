import { collection, doc, getDocs, runTransaction, writeBatch } from 'firebase/firestore'
import { db } from './firebase'
import { start, placeBid, closeLot, moveSlide, proceed, undoBid } from './logic'

const stateRef = () => doc(db, 'state', 'auction')
const playerRef = id => doc(db, 'players', id)
const locked = snap => snap.exists() && snap.data().round > 0

// Photos are resized in the browser and saved inside the player document,
// so Firebase Storage (and the Blaze plan) is not needed.
async function shrink(file) {
  const img = await createImageBitmap(file).catch(() => { throw Error('This image could not be read. Use a JPG or PNG.') })
  const scale = Math.min(1, 600 / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  const g = canvas.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.drawImage(img, 0, 0, canvas.width, canvas.height)
  for (let q = 0.85; q > 0.3; q -= 0.1) {
    const url = canvas.toDataURL('image/jpeg', q)
    if (url.length < 150000) return url
  }
  throw Error('This photo is too detailed. Crop it and try again.')
}

export async function addPlayer(data, file) {
  if (!file?.type.startsWith('image/')) throw Error('Choose an image file')
  const photoURL = await shrink(file)
  await runTransaction(db, async tx => {
    if (locked(await tx.get(stateRef()))) throw Error('Registration is closed: the auction has started')
    tx.set(doc(collection(db, 'players')), { ...data, photoURL, status: 'pending', team: null, price: 0, history: [] })
  })
}

export const removePlayer = id => runTransaction(db, async tx => {
  if (locked(await tx.get(stateRef()))) throw Error('Players cannot be removed after the auction starts')
  tx.delete(playerRef(id))
})

export const startAuction = (players, teams, maxSquad, reserve) => runTransaction(db, async tx => {
  if (locked(await tx.get(stateRef()))) throw Error('Auction already started')
  tx.set(stateRef(), start(players, teams, maxSquad, reserve))
  teams.forEach((t, i) => [['manager', t.manager], ['captain', t.captain]].forEach(([role, id]) =>
    tx.update(playerRef(id), { team: i, role, status: 'assigned', price: 0 })))
})

// `seen` is what the auctioneer had on screen. A stale click or second tab is rejected.
async function act(seen, apply) {
  await runTransaction(db, async tx => {
    const s = (await tx.get(stateRef())).data()
    if (!s || s.current !== seen.current || s.bid !== seen.bid || s.leader !== seen.leader || s.round !== seen.round || s.slide !== seen.slide || s.wait !== seen.wait)
      throw Error('The auction changed. Check the screen and try again.')
    const snap = s.current ? await tx.get(playerRef(s.current)) : null
    apply(tx, s, snap && { id: snap.id, ...snap.data() })
  })
}
export const go = seen => act(seen, (tx, s) => tx.set(stateRef(), proceed(s)))
export const slide = (seen, d) => act(seen, (tx, s) => tx.set(stateRef(), moveSlide(s, d)))
export const undo = seen => act(seen, (tx, s) => tx.set(stateRef(), undoBid(s)))
export const bid = (seen, i) => act(seen, (tx, s, p) => tx.set(stateRef(), placeBid(s, p, i)))
export const close = (seen, sold) => act(seen, (tx, s, p) => {
  const next = closeLot(s, p, sold)
  tx.set(stateRef(), next.state)
  tx.update(playerRef(p.id), next.player)
})

// Clears the auction. wipePlayers=false keeps the players and makes them available again.
export async function resetAuction(wipePlayers) {
  const snap = await getDocs(collection(db, 'players'))
  const b = writeBatch(db)
  snap.docs.forEach(d => wipePlayers ? b.delete(d.ref) : b.update(d.ref, { status: 'pending', team: null, role: null, price: 0, history: [] }))
  b.delete(stateRef())
  await b.commit()
}
