import { describe, expect, it } from 'vitest'
import { Engine } from './engine'
import { Simulation } from './simulation'
import { APPROACHES, type TrafficLevel } from './types'

/**
 * Part B acceptance-oriented unit tests of the simulation model. These tests
 * verify source-level behavior and do not substitute for browser black-box
 * acceptance evidence.
 *
 * Prepared with ChatGPT assistance; teammate review and local execution pending.
 */
describe('Part B acceptance checks: controller, roads and reset', () => {
  it('routes requested control modes to their matching engine instances', () => {
    const sim = new Simulation()

    expect(sim.engine('adaptive')).toBe(sim.adaptive)
    expect(sim.engine('fixed')).toBe(sim.fixed)
    expect(sim.engine('adaptive')).not.toBe(sim.engine('fixed'))
  })

  it.each(['low', 'medium', 'high', 'extreme'] as TrafficLevel[])(
    'accepts the traffic level %s without advancing the simulation',
    (level) => {
      const sim = new Simulation()
      sim.setTraffic(level)

      expect(sim.trafficLevel).toBe(level)
      expect(sim.time).toBe(0)
      expect(sim.adaptive.stats.generated).toBe(0)
      expect(sim.fixed.stats.generated).toBe(0)
    },
  )

  it('adds identical manual demand to both controllers on the selected approach', () => {
    const sim = new Simulation()
    sim.randomArrivals = false
    sim.addCars('A', 3)

    expect(sim.adaptive.stats.generated).toBe(3)
    expect(sim.fixed.stats.generated).toBe(3)
    for (const engine of [sim.adaptive, sim.fixed]) {
      expect(engine.approaches.A.queue).toBe(3)
      for (const approach of APPROACHES.filter((a) => a !== 'A')) {
        expect(engine.approaches[approach].queue).toBe(0)
      }
    }
  })

  it('clears only the selected approach and keeps queue totals nonnegative', () => {
    const sim = new Simulation()
    sim.randomArrivals = false
    sim.addCars('A', 2)
    sim.addCars('B', 4)
    sim.clear('A')

    for (const engine of [sim.adaptive, sim.fixed]) {
      expect(engine.approaches.A.queue).toBe(0)
      expect(engine.approaches.B.queue).toBe(4)
      expect(engine.stats.removed).toBe(2)
      expect(engine.waitingNow).toBe(4)
      for (const approach of APPROACHES) {
        expect(engine.approaches[approach].queue).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('holds every signal red while the adaptive engine has no demand', () => {
    const engine = new Engine('adaptive')
    for (let i = 0; i < 20; i++) engine.step(0.05)

    expect(engine.phase).toBe('idle')
    expect(engine.active).toBeNull()
    expect(APPROACHES.map((approach) => engine.signals[approach])).toEqual([
      'red',
      'red',
      'red',
      'red',
    ])
    expect(engine.averageWait).toBeNull()
  })

  it('resets manual traffic and history without changing the selected traffic level', () => {
    const sim = new Simulation()
    sim.setTraffic('high')
    sim.randomArrivals = false
    sim.addCars('C', 3)
    sim.advance(1)
    expect(sim.time).toBeGreaterThan(0)

    sim.reset()

    expect(sim.time).toBe(0)
    expect(sim.trafficLevel).toBe('high')
    expect(sim.history).toEqual([])
    expect(sim.adaptive.stats.generated).toBe(0)
    expect(sim.fixed.stats.generated).toBe(0)
    expect(sim.adaptive.waitingNow).toBe(0)
    expect(sim.fixed.waitingNow).toBe(0)
    expect(sim.adaptive.averageWait).toBeNull()
    expect(sim.fixed.averageWait).toBeNull()
  })
})
