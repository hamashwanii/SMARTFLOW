import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'
import { Simulation } from './simulation'

describe('Simulation configuration', () => {
  it.each([
    [5, 10],
    [30, 30],
    [100, CONFIG.maxGreen],
  ])(
    'clamps fixed green time from %i to %i seconds',
    (requested, expected) => {
      const simulation = new Simulation()

      simulation.fixedGreen = requested

      expect(simulation.fixedGreen).toBe(expected)
      expect(simulation.fixed.fixedGreen).toBe(expected)
      expect(simulation.adaptive.fixedGreen).toBe(expected)
    },
  )

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'rejects non-finite fixed green duration %s without changing either controller',
    (invalidDuration) => {
      const simulation = new Simulation()
      const validDuration = 42
      simulation.fixedGreen = validDuration

      expect(simulation.fixedGreen).toBe(validDuration)
      expect(simulation.fixed.fixedGreen).toBe(validDuration)
      expect(simulation.adaptive.fixedGreen).toBe(validDuration)

      expect(() => {
        simulation.fixedGreen = invalidDuration
      }).toThrow(RangeError)

      expect(simulation.fixedGreen).toBe(validDuration)
      expect(simulation.fixed.fixedGreen).toBe(validDuration)
      expect(simulation.adaptive.fixedGreen).toBe(validDuration)
    },
  )
}) 
it('adds the same number of vehicles to both controllers', () => {
  const simulation = new Simulation()

  simulation.randomArrivals = false
  simulation.addCars('A', 2)

  expect(simulation.adaptive.stats.generated).toBe(2)
  expect(simulation.fixed.stats.generated).toBe(2)

  expect(simulation.adaptive.waitingNow).toBe(2)
  expect(simulation.fixed.waitingNow).toBe(2)
})

it('clears waiting vehicles from both controllers', () => {
  const simulation = new Simulation()

  simulation.randomArrivals = false
  simulation.addCars('B', 3)
  simulation.clear('B')

  expect(simulation.adaptive.waitingNow).toBe(0)
  expect(simulation.fixed.waitingNow).toBe(0)

  expect(simulation.adaptive.stats.generated).toBe(3)
  expect(simulation.fixed.stats.generated).toBe(3)

  expect(simulation.adaptive.stats.removed).toBe(3)
  expect(simulation.fixed.stats.removed).toBe(3)
})
