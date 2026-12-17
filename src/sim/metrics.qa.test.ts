import { expect, it } from 'vitest'
import { clock, seconds } from '../ui/format'
import { Engine } from './engine'

it.each([
  [2, 1, 0, 0, 3],
  [13, 0, 4, 4, 21],
  [9, 3, 1, 0, 13],
])('US-17: waiting total for N=%i E=%i S=%i W=%i is %i', (north, east, south, west, total) => {
  const engine = new Engine('adaptive')

  engine.approaches.A.queue = north
  engine.approaches.B.queue = east
  engine.approaches.C.queue = south
  engine.approaches.D.queue = west

  expect(engine.waitingNow).toBe(total)
})

it('US-17: no completed trips displays a dash and avoids division by zero', () => {
  const engine = new Engine('adaptive')

  expect(engine.averageWait).toBeNull()
  expect(seconds(engine.averageWait)).toBe('—')
})

it('US-17: average wait counts only completed trips', () => {
  const engine = new Engine('fixed')

  engine.stats.generated = 5
  engine.stats.processed = 2
  engine.stats.completedWaitSum = 17

  expect(engine.averageWait).toBe(8.5)
})

it('US-17: a negative time displays as 00:00', () => {
  expect(clock(-1)).toBe('00:00')
})
