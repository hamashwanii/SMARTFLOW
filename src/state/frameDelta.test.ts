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

  it('recovers on the next valid frame after an invalid timestamp', () => {
    let last = 100
    expect(simulationFrameDelta(116, last)).toBeCloseTo(0.016, 5)
    last = 116

    expect(simulationFrameDelta(Number.NaN, last)).toBe(0)
    // The loop deliberately does not assign NaN to last.
    expect(simulationFrameDelta(132, last)).toBeCloseTo(0.016, 5)
  })
})
