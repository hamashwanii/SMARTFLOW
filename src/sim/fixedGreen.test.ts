import { describe, expect, it } from 'vitest'
import { Simulation } from './simulation'

describe('fixed-cycle duration configuration', () => {
  it('clamps durations below the slider minimum to ten seconds', () => {
    const sim = new Simulation()
    sim.fixedGreen = -10
    expect(sim.fixedGreen).toBe(10)
  })

  it('clamps durations above the slider maximum to sixty seconds', () => {
    const sim = new Simulation()
    sim.fixedGreen = 100
    expect(sim.fixedGreen).toBe(60)
  })

  it('rounds a fractional duration to a whole second', () => {
    const sim = new Simulation()
    sim.fixedGreen = 24.6
    expect(sim.fixedGreen).toBe(25)
  })

  it('applies an accepted duration to both controller engines', () => {
    const sim = new Simulation()
    sim.fixedGreen = 42
    expect(sim.fixed.fixedGreen).toBe(42)
    expect(sim.adaptive.fixedGreen).toBe(42)
  })

  it('preserves the selected duration when the simulation resets', () => {
    const sim = new Simulation()
    sim.fixedGreen = 45
    sim.addCars('A', 3)
    sim.reset()
    expect(sim.fixedGreen).toBe(45)
    expect(sim.fixed.stats.generated).toBe(0)
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'rejects non-finite duration %s without changing the previous value',
    (invalid) => {
      const sim = new Simulation()
      sim.fixedGreen = 40
      expect(() => { sim.fixedGreen = invalid }).toThrow(RangeError)
      expect(sim.fixed.fixedGreen).toBe(40)
      expect(sim.adaptive.fixedGreen).toBe(40)
    },
  )
})
