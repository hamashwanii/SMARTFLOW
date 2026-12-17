import { describe, expect, it } from 'vitest'
import { Engine } from './engine'
import { Simulation } from './simulation'
import { APPROACHES, type TrafficLevel } from './types'

/** Regression checks for the paired-junction simulation model. */
describe('Part B road and controller acceptance regressions', () => {
  it('selects independent adaptive and fixed engines', () => {
    const sim = new Simulation()

    expect(sim.engine('adaptive')).toBe(sim.adaptive)
    expect(sim.engine('fixed')).toBe(sim.fixed)
    expect(sim.adaptive).not.toBe(sim.fixed)
  })

  it.each(['low', 'medium', 'high', 'extreme'] as TrafficLevel[])(
    'accepts the %s demand setting without starting the clock',
    (level) => {
      const sim = new Simulation()
      sim.setTraffic(level)

      expect(sim.trafficLevel).toBe(level)
      expect(sim.time).toBe(0)
      expect(sim.adaptive.stats.generated).toBe(0)
      expect(sim.fixed.stats.generated).toBe(0)
    },
  )

  it('adds the same three vehicles to North in both controller models', () => {
    const sim = new Simulation()
    sim.randomArrivals = false
    sim.addCars('A', 3)

    for (const engine of [sim.adaptive, sim.fixed]) {
      expect(engine.stats.generated).toBe(3)
      expect(engine.approaches.A.queue).toBe(3)
      for (const approach of APPROACHES) {
        if (approach !== 'A') expect(engine.approaches[approach].queue).toBe(0)
      }
    }
  })

  it('clears only North and preserves the East queue', () => {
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
    }
  })

  it('keeps all four lights red when adaptive control has no demand', () => {
    const engine = new Engine('adaptive')
    for (let step = 0; step < 20; step += 1) engine.step(0.05)

    expect(engine.phase).toBe('idle')
    expect(engine.active).toBeNull()
    expect(APPROACHES.map((approach) => engine.signals[approach])).toEqual([
      'red', 'red', 'red', 'red',
    ])
    expect(engine.averageWait).toBeNull()
  })

  it('resets counters, roads and history after manual traffic', () => {
    const sim = new Simulation()
    sim.randomArrivals = false
    sim.addCars('C', 3)
    sim.advance(1)
    expect(sim.time).toBeGreaterThan(0)

    sim.reset()

    expect(sim.time).toBe(0)
    expect(sim.history).toEqual([])
    for (const engine of [sim.adaptive, sim.fixed]) {
      expect(engine.stats.generated).toBe(0)
      expect(engine.waitingNow).toBe(0)
      expect(engine.averageWait).toBeNull()
    }
  })

  it('reports road density from queued traffic rather than an unrelated road', () => {
    const engine = new Engine('adaptive')
    engine.enqueue({
      id: 1,
      approach: 'D',
      turn: 'straight',
      kind: 'car',
      length: 4.4,
      width: 1.8,
      color: '#bbbbbb',
      temper: 1,
    })

    expect(engine.approaches.D.queue).toBe(1)
    expect(engine.approaches.D.density).toBe('light')
    expect(engine.approaches.A.density).toBe('empty')
    expect(engine.approaches.B.density).toBe('empty')
    expect(engine.approaches.C.density).toBe('empty')
  })
  it('rejects NaN fixed green without altering either controller', () => {
    const sim = new Simulation()
    const previous = sim.fixedGreen
    expect(() => { sim.fixedGreen = Number.NaN }).toThrow(RangeError)
    expect(sim.adaptive.fixedGreen).toBe(previous)
    expect(sim.fixed.fixedGreen).toBe(previous)
  })

  it('shares vehicle IDs and turns between controllers', () => {
    const sim = new Simulation()
    sim.randomArrivals = false
    sim.addCars('A', 1)
    sim.advance(0.1)
    const specs = (engine: Engine) => engine.vehicles.map(({ id, turn }) => ({ id, turn }))
    expect(specs(sim.adaptive)).toHaveLength(1)
    expect(specs(sim.fixed)).toEqual(specs(sim.adaptive))
  })
})
