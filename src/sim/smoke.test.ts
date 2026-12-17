import { describe, expect, it } from 'vitest'
import { Simulation } from './simulation'
import { APPROACHES } from './types'

describe('smoke', () => {
  for (const level of ['low', 'medium', 'high', 'extreme'] as const) {
    it(`runs 15 min at ${level}`, () => {
      const sim = new Simulation()
      sim.setTraffic(level)
      sim.advance(900)
      const row = (e: typeof sim.adaptive) =>
        `gen=${e.stats.generated} done=${e.stats.processed} waiting=${e.waitingNow} avg=${e.averageWait?.toFixed(1)} max=${e.stats.maxWait.toFixed(0)} changes=${e.stats.lightChanges} avgGreen=${e.averageGreen?.toFixed(1)}`
      console.log(level, '\n  adaptive', row(sim.adaptive), '\n  fixed   ', row(sim.fixed))
      for (const e of [sim.adaptive, sim.fixed]) {
        for (const v of e.vehicles) {
          expect(Number.isFinite(v.s)).toBe(true)
          expect(v.v).toBeGreaterThanOrEqual(0)
        }
      }
      expect(sim.adaptive.stats.processed).toBeGreaterThan(0)
      expect(APPROACHES.length).toBe(4)
    })
  }
})
