import { expect, it } from 'vitest'
import { Simulation } from './simulation'

it('US-01: reset clears elapsed time and chart history', () => {
  const sim = new Simulation()
  sim.advance(2)
  expect(sim.time).toBeGreaterThan(0)
  expect(sim.history.length).toBeGreaterThan(0)

  sim.reset()

  expect(sim.time).toBe(0)
  expect(sim.history).toEqual([])
})

it('US-01: reset clears queued cars and counters on both controllers', () => {
  const sim = new Simulation()
  sim.addCars('A', 3)
  sim.addCars('C', 2)
  for (const engine of [sim.adaptive, sim.fixed]) {
    expect(engine.waitingNow).toBe(5)
    expect(engine.stats.generated).toBe(5)
  }

  sim.reset()

  for (const engine of [sim.adaptive, sim.fixed]) {
    expect(engine.waitingNow).toBe(0)
    expect(engine.stats.generated).toBe(0)
    expect(engine.vehicles).toHaveLength(0)
  }
})
