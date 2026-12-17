import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'
import { Engine } from './engine'
import { Simulation } from './simulation'
import { APPROACHES, type Approach } from './types'

const car = (approach: Approach, id: number) => ({
  id,
  approach,
  turn: 'straight' as const,
  kind: 'car' as const,
  length: 4.4,
  width: 1.8,
  color: '#ccc',
  temper: 1,
})

describe('Ibrahim — vehicle and signal acceptance regression', () => {
  it.each(APPROACHES)('vehicle enters the %s backlog and then the visible road', (approach) => {
    const engine = new Engine('adaptive')
    engine.enqueue(car(approach, 1))
    expect(engine.stats.generated).toBe(1)
    expect(engine.approaches[approach].backlog).toBe(1)
    engine.step(0.05)
    expect(engine.vehicles.some((vehicle) => vehicle.id === 1)).toBe(true)
    expect(engine.approaches[approach].backlog).toBe(0)
  })

  it('vehicle moves forward and eventually leaves the road', () => {
    const engine = new Engine('adaptive')
    engine.enqueue(car('A', 2))
    engine.step(0.05)
    const initialPosition = engine.vehicles[0].s
    for (let i = 0; i < 3000 && engine.stats.processed === 0; i++) engine.step(0.05)
    expect(initialPosition).toBeGreaterThanOrEqual(0)
    expect(engine.stats.processed).toBe(1)
    expect(engine.vehicles).toHaveLength(0)
  })

  it('traffic signal transitions green -> yellow -> all red before next green', () => {
    const engine = new Engine('fixed')
    engine.fixedGreen = 10
    engine.step(0.05)
    expect(engine.phase).toBe('green')
    expect(engine.signals.A).toBe('green')
    for (let i = 0; i < 220 && engine.phase !== 'yellow'; i++) engine.step(0.05)
    expect(engine.phase).toBe('yellow')
    expect(engine.signals.A).toBe('yellow')
    for (let i = 0; i < 70 && engine.phase !== 'allred'; i++) engine.step(0.05)
    expect(engine.phase).toBe('allred')
    expect(APPROACHES.every((approach) => engine.signals[approach] === 'red')).toBe(true)
    for (let i = 0; i < 50 && engine.phase !== 'green'; i++) engine.step(0.05)
    expect(engine.active).toBe('B')
    expect(engine.signals.B).toBe('green')
  })

  it('fixed cycle rotates A -> B -> C -> D and returns to A', () => {
    const engine = new Engine('fixed')
    engine.fixedGreen = 10
    engine.step(0.05)
    for (const expected of ['A', 'B', 'C', 'D', 'A'] as const) {
      expect(engine.active).toBe(expected)
      expect(engine.signals[expected]).toBe('green')
      engine.step(0.05)
      for (let i = 0; i < 320 && engine.phase !== 'green'; i++) engine.step(0.05)
      expect(engine.phase).toBe('green')
    }
  })

  it('simulation reset clears vehicles, stats, history and time in both engines', () => {
    const sim = new Simulation()
    sim.randomArrivals = false
    sim.addCars('C', 3)
    sim.advance(2)
    expect(sim.adaptive.stats.generated).toBe(3)
    expect(sim.fixed.stats.generated).toBe(3)
    sim.reset()
    expect(sim.time).toBe(0)
    expect(sim.history).toEqual([])
    for (const engine of [sim.adaptive, sim.fixed]) {
      expect(engine.stats.generated).toBe(0)
      expect(engine.vehicles).toEqual([])
      expect(engine.waitingNow).toBe(0)
    }
  })

  it('adaptive controller serves demand while the fixed controller follows its rotation', () => {
    const sim = new Simulation()
    sim.randomArrivals = false
    sim.addCars('D', 2)
    sim.advance(0.05)
    expect(sim.adaptive.active).toBe('D')
    expect(sim.adaptive.signals.D).toBe('green')
    expect(sim.fixed.active).toBe('A')
    expect(sim.fixed.signals.A).toBe('green')
  })

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid simulation advance interval %s', (interval) => {
    const sim = new Simulation()
    expect(() => sim.advance(interval)).toThrow(RangeError)
    expect(sim.time).toBe(0)
  })

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid step size %s', (stepSize) => {
    const sim = new Simulation()
    expect(() => sim.advance(1, stepSize)).toThrow(RangeError)
    expect(sim.time).toBe(0)
  })

  it.each([0, -2, 1.5, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid manual vehicle count %s', (count) => {
    const sim = new Simulation()
    expect(() => sim.addCars('A', count)).toThrow(RangeError)
    expect(sim.adaptive.stats.generated).toBe(0)
    expect(sim.fixed.stats.generated).toBe(0)
  })
})
