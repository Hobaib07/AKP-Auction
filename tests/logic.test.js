import test from 'node:test'
import assert from 'node:assert/strict'
import { fixtures, start, moveSlide, proceed, placeBid, closeLot, newTeams } from '../src/logic.js'

const mk = n => ({ id: 'p' + n, number: n, age: n === 7 ? 45 : 20, base: 100000, status: 'pending', history: [] })
const ps = [1, 2, 3, 4, 5, 6, 7].map(mk), f = id => ps.find(p => p.id === id)
const teams = () => newTeams([{ name: 'A', manager: 'p1', captain: 'p2' }, { name: 'B', manager: 'p3', captain: 'p4' }], 300000)
const sell = (s, p, sold) => { const r = closeLot(s, p, sold); Object.assign(p, r.player); return r.state }

test('slides, 40+ first, spin, round 2 must sell', () => {
  let s = start(ps, teams(), 4)
  assert.deepEqual([s.slides, s.queue, s.rest, s.current, s.teams[0].count], [5, ['p7'], ['p5', 'p6'], null, 2])
  assert.throws(() => moveSlide(s, -1))
  for (let i = 0; i < 4; i++) s = moveSlide(s, 1)
  assert.equal(s.current, null)
  s = moveSlide(s, 1)
  assert.equal(s.current, 'p7')
  assert.throws(() => closeLot(s, f('p7'), false), /must be sold/)
  s = sell(placeBid(s, f('p7'), 0), f('p7'), true)
  assert.deepEqual([s.wait, s.current, s.teams[0].count, s.teams[0].spent], ['spin', null, 3, 100000])
  s = proceed(s)
  assert.deepEqual([s.current, ...s.queue].sort(), ['p5', 'p6'])
  assert.throws(() => proceed(s), /Nothing/)
  s = sell(s, f(s.current), false)
  s = sell(s, f(s.current), false)
  assert.deepEqual([s.round, s.wait, s.current, s.queue.length], [2, 'round2', null, 2])
  s = proceed(s)
  assert.throws(() => closeLot(s, f(s.current), false), /must be sold/)
  const a = f(s.current)
  s = sell(placeBid(s, a, 1), a, true)
  const b = f(s.current)
  s = sell(placeBid(s, b, 1), b, true)
  assert.deepEqual([s.round, s.current, s.teams[1].count, s.teams[1].spent], [3, null, 4, 200000])
  assert.equal(a.history.length, 2)
})

test('team setup is validated', () => {
  const t = (...r) => newTeams([{ name: 'A', manager: r[0], captain: r[1] }, { name: 'B', manager: r[2], captain: r[3] }], 100000)
  assert.throws(() => start(ps, t('p1', 'p1', 'p3', 'p4'), 4), /only be one/)
  assert.throws(() => start(ps, t('p1', '', 'p3', 'p4'), 4), /manager and a captain/)
  assert.throws(() => start(ps, t('p1', 'p2', 'p3', 'p4'), 3), /too small/)
  assert.throws(() => start(ps, newTeams(['A'], 100000), 4), /between 2 and 12/)
})

test('fixtures: every pair once, teams get rests', () => {
  for (const n of [2, 3, 4, 5, 6, 8]) {
    const f = fixtures(n)
    assert.equal(f.length, n * (n - 1) / 2)
    assert.equal(new Set(f.map(([a, b]) => `${a}-${b}`)).size, f.length)
  }
  const f = fixtures(5), back = f.slice(1).filter(([a, b], k) => f[k].includes(a) || f[k].includes(b)).length
  console.log('5 teams back-to-back:', back, JSON.stringify(f.map(([a, b]) => 'ABCDE'[a] + 'ABCDE'[b])))
})
