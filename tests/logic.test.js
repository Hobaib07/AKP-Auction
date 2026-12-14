import test from 'node:test'
import assert from 'node:assert/strict'
import { start, placeBid, closeLot, bidError, newTeams } from '../src/logic.js'

const make = () => [1, 2, 3].map(n => ({ id: 'p' + n, number: n, base: 100000, status: 'pending', history: [] }))
const teams = budget => newTeams(['A', 'B', 'C', 'D', 'E'], budget)

test('two rounds, budgets, prices and history', () => {
  const [p1, p2, p3] = make()
  let s = start([p3, p1, p2], teams(300000), 2)
  s = placeBid(s, p1, 0); assert.equal(s.bid, 100000)
  s = placeBid(s, p1, 1); assert.equal(s.bid, 150000)
  let r = closeLot(s, p1, true); Object.assign(p1, r.player); s = r.state
  assert.deepEqual([s.teams[1].spent, s.teams[1].count, p1.price, s.current], [150000, 1, 150000, 'p2'])
  assert.throws(() => closeLot(s, p1, true))
  r = closeLot(s, p2, false); Object.assign(p2, r.player); s = r.state
  r = closeLot(s, p3, false); Object.assign(p3, r.player); s = r.state
  assert.deepEqual([s.round, s.current, s.queue], [2, 'p2', ['p3']])
  s = placeBid(s, p2, 1)
  r = closeLot(s, p2, true); Object.assign(p2, r.player); s = r.state
  assert.equal(s.teams[1].spent, 250000)
  assert.equal(bidError(s, p3, 1), 'Squad full')
  r = closeLot(s, p3, false); s = r.state
  assert.deepEqual([s.round, s.current], [3, null])
  assert.equal(p2.history.length, 2)
})

test('invalid bids are rejected', () => {
  const [p1] = make()
  let s = start([p1], teams(100000), 5)
  assert.throws(() => closeLot(s, p1, true), /No bids/)
  s = placeBid(s, p1, 0)
  assert.throws(() => placeBid(s, p1, 0), /Already leading/)
  assert.throws(() => placeBid(s, p1, 1), /Over budget/)
  assert.throws(() => closeLot(s, p1, false), /must be sold/)
})
