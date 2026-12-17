import { describe, expect, it } from 'vitest'
import { MAX_FRAME_DELTA_SECONDS, simulationFrameDelta } from './frameDelta'

describe('simulationFrameDelta', () => {
  it('uses the documented default cap', () => {
    expect(simulationFrameDelta(500, 0)).toBe(MAX_FRAME_DELTA_SECONDS)
  })

  it.each([
    { now: 99, last: 100, expected: 0 },
    { now: 100, last: 100, expected: 0 },
    { now: 116.67, last: 100, expected: 0.01667 },
    { now: 500, last: 0, expected: 0.1 },
  ])('clamps frame timestamps safely: $now - $last', ({ now, last, expected }) => {
    expect(simulationFrameDelta(now, last)).toBeCloseTo(expected, 5)
  })

  it.each([
    [Number.NaN, 100, 0.1],
    [100, Number.POSITIVE_INFINITY, 0.1],
    [100, 90, Number.NaN],
    [100, 90, 0],
  ])('returns a no-op for invalid frame inputs: %s, %s, %s', (now, last, maxSeconds) => {
    expect(simulationFrameDelta(now, last, maxSeconds)).toBe(0)
  })
})
