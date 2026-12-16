import test from 'node:test'
import assert from 'node:assert/strict'
import { fixtures, start, moveSlide, proceed, undoBid, placeBid, closeLot, bidError, newTeams } from '../src/logic.js'

const mk = n => ({ id: 'p' + n, number: n, age: n === 7 ? 45 : 20, base: 100000, status: 'pending', history: [] })
const ps = [1, 2, 3, 4, 5, 6, 7].map(mk), f = id => ps.find(p => p.id === id)
const teams = (b = 300000) => newTeams([{ name: 'A', manager: 'p1', captain: 'p2' }, { name: 'B', manager: 'p3', captain: 'p4' }], b)
const sell = (s, p, sold) => { const r = closeLot(s, p, sold); Object.assign(p, r.player); return r.state }

test('round 1, round 2, then seniors last with a reserve', () => {
  let s = start(ps, teams(), 4, 100000)
  assert.deepEqual([s.queue, s.rest, s.seniors, s.reserve], [[], ['p5', 'p6'], ['p7'], 100000])
  for (let i = 0; i < 5; i++) s = moveSlide(s, 1)
  assert.deepEqual([s.wait, s.current, s.round], ['spin', null, 1])
  s = proceed(s)
  assert.deepEqual([s.current, ...s.queue].sort(), ['p5', 'p6'])
  const a = f(s.current)
  s = placeBid(s, a, 0); s = placeBid(s, a, 1); s = placeBid(s, a, 0)
  assert.equal(s.bid, 200000)
  assert.equal(bidError(s, a, 1), 'Reserve for seniors')
  s = sell(s, a, true)
  assert.deepEqual([s.teams[0].spent, s.teams[0].count], [200000, 3])
  const b = f(s.current)
  s = sell(s, b, false)
  assert.deepEqual([s.round, s.wait, s.queue], [2, 'round2', [b.id]])
  s = proceed(s)
  assert.throws(() => closeLot(s, b, false), /must be sold/)
  s = sell(placeBid(s, b, 1), b, true)
  assert.deepEqual([s.round, s.wait, s.queue, s.current], [3, 'seniors', ['p7'], null])
  s = proceed(s)
  const sen = f('p7')
  assert.throws(() => closeLot(s, sen, false), /must be sold/)
  assert.equal(bidError(s, sen, 0), '')
  s = placeBid(s, sen, 0)
  s = sell(s, sen, true)
  assert.deepEqual([s.round, s.current, s.teams[0].spent, s.teams[0].count], [4, null, 300000, 4])
  assert.equal(b.history.length, 2)
})

test('team setup is validated', () => {
  const t = (...r) => newTeams([{ name: 'A', manager: r[0], captain: r[1] }, { name: 'B', manager: r[2], captain: r[3] }], 100000)
  assert.throws(() => start(ps, t('p1', 'p1', 'p3', 'p4'), 4), /only be one/)
  assert.throws(() => start(ps, t('p1', '', 'p3', 'p4'), 4), /manager and a captain/)
  assert.throws(() => start(ps, t('p1', 'p2', 'p3', 'p4'), 3), /too small/)
  assert.throws(() => start(ps, newTeams(['A'], 100000), 4), /between 2 and 12/)
  assert.throws(() => start(ps, t('p1', 'p2', 'p3', 'p4'), 4, 100000), /reserve/)
})

test('fixtures: every pair once', () => {
  for (const n of [2, 3, 4, 5, 6, 8]) {
    const x = fixtures(n)
    assert.equal(x.length, n * (n - 1) / 2)
    assert.equal(new Set(x.map(([a, b]) => `${a}-${b}`)).size, x.length)
  }
})

test('spin order is random and bids can be undone', () => {
  const q = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ ...mk(n), age: n === 9 ? 45 : 20 }))
  let s = start(q, teams(), 6, 100000)
  for (let i = 0; i < 5; i++) s = moveSlide(s, 1)
  const firsts = new Set()
  for (let i = 0; i < 400; i++) firsts.add(proceed(s).current)
  assert.deepEqual([...firsts].sort(), ['p5', 'p6', 'p7', 'p8'])
  s = proceed(s)
  const a = q.find(p => p.id === s.current)
  s = placeBid(placeBid(s, a, 0), a, 1)
  s = undoBid(s)
  assert.deepEqual([s.leader, s.bid], [0, 100000])
  s = undoBid(s)
  assert.deepEqual([s.leader, s.bid], [null, 0])
  assert.throws(() => undoBid(s), /No bid/)
  assert.ok(sell(s, a, false))
})
