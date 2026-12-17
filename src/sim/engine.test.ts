import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'
import { Engine } from './engine'
import { getPath } from './geometry'
import { DEMO_STAGES, DEMO_STAGE_SECONDS, Simulation } from './simulation'
import { APPROACHES, type Approach, type TrafficLevel, type Turn, type Vehicle, type VehicleSpec } from './types'

const DT = 0.05
const EMERGENCY_BRAKE = 6
const LEVELS: TrafficLevel[] = ['low', 'medium', 'high', 'extreme']

let nextId = 1
function spec(approach: Approach, turn: Turn = 'straight'): VehicleSpec {
  return { id: nextId++, approach, turn, kind: 'car', length: 4.4, width: 1.8, color: '#ccc', temper: 1 }
}

/** Every vehicle's own desired cruising speed (see Engine: v0 = desiredSpeed · (2 − temper)). */
const cruise = (v: Vehicle) => CONFIG.idm.desiredSpeed * (2 - v.temper)

const hasDemand = (e: Engine, a: Approach) => e.approaches[a].queue + e.approaches[a].approaching > 0

/** Body overlap check for vehicles that share a lane. Two vehicles on different paths only conflict until the leader has split off. */
function laneOverlaps(e: Engine): string[] {
  const problems: string[] = []
  for (const [key, lane] of Object.entries(e.lanes)) {
    for (let i = 0; i < lane.length; i++) {
      for (let j = 0; j < lane.length; j++) {
        if (i === j) continue
        const lead = lane[j]
        const fol = lane[i]
        if (lead.s < fol.s) continue
        const leadPath = getPath(lead.approach, lead.lane, lead.turn)
        const sharing = lead.turn === fol.turn || lead.s - lead.length < Math.min(leadPath.splitS, getPath(fol.approach, fol.lane, fol.turn).splitS)
        if (sharing && fol.s > lead.s - lead.length + 1e-9) {
          problems.push(`${key}: #${fol.id}(${fol.turn}) s=${fol.s.toFixed(2)} overlaps #${lead.id}(${lead.turn}) rear=${(lead.s - lead.length).toFixed(2)}`)
        }
      }
    }
  }
  return problems
}

interface RunLog {
  greens: Array<{ approach: Approach; start: number; end?: number; mode: string }>
  redCrossings: string[]
  overlaps: string[]
  speed: string[]
  braking: string[]
  signals: string[]
  maxGreenViolations: string[]
  decisionViolations: string[]
}

/** Step a simulation tick by tick and check the safety invariants on both engines after every tick. */
function runChecked(sim: Simulation, seconds: number, log?: RunLog): RunLog {
  const out: RunLog = log ?? { greens: [], redCrossings: [], overlaps: [], speed: [], braking: [], signals: [], maxGreenViolations: [], decisionViolations: [] }
  const steps = Math.round(seconds / DT)
  for (let k = 0; k < steps; k++) {
    const before = [sim.adaptive, sim.fixed].map((e) => ({
      signals: { ...e.signals },
      phase: e.phase,
      lastServed: e.lastServed,
      uncrossed: new Set(e.vehicles.filter((v) => !v.crossed).map((v) => v.id)),
    }))
    sim.advance(DT, DT)
    ;[sim.adaptive, sim.fixed].forEach((e, idx) => {
      const b = before[idx]
      // Red-light running: crossing the line in a step that started on red.
      for (const v of e.vehicles) {
        if (v.crossed && b.uncrossed.has(v.id) && b.signals[v.approach] === 'red') {
          out.redCrossings.push(`${e.mode} t=${e.time.toFixed(2)} #${v.id} ${v.approach} v=${v.v.toFixed(2)}`)
        }
        if (!Number.isFinite(v.v) || !Number.isFinite(v.s) || v.v < 0 || v.v > cruise(v) + 0.05) {
          out.speed.push(`${e.mode} t=${e.time.toFixed(2)} #${v.id} v=${v.v} s=${v.s}`)
        }
        // No emergency stops: amber/red stops and queue approaches stay below ~6 m/s².
        if (v.acc < -EMERGENCY_BRAKE) out.braking.push(`${e.mode} t=${e.time.toFixed(2)} #${v.id} ${v.approach}${v.lane}${v.turn} a=${v.acc.toFixed(2)} sig=${b.signals[v.approach]}`)
      }
      for (const p of laneOverlaps(e)) out.overlaps.push(`${e.mode} t=${e.time.toFixed(2)} ${p}`)
      // Signal consistency.
      const nonRed = APPROACHES.filter((a) => e.signals[a] !== 'red')
      if (nonRed.length > 1) out.signals.push(`${e.mode} t=${e.time.toFixed(2)} two non-red: ${nonRed}`)
      if ((e.phase === 'allred' || e.phase === 'idle') && nonRed.length > 0) out.signals.push(`${e.mode} ${e.phase} shows ${nonRed}`)
      if (e.phase === 'green' && e.signals[e.active!] !== 'green') out.signals.push(`${e.mode} green phase but ${e.active} not green`)
      // Green start / end bookkeeping.
      if (e.phase === 'green' && b.phase !== 'green') {
        out.greens.push({ approach: e.active!, start: e.time, mode: e.mode })
        if (e.mode === 'adaptive') {
          const a = e.active!
          if (!hasDemand(e, a)) out.decisionViolations.push(`t=${e.time.toFixed(2)} served ${a} with zero demand`)
          const starving = APPROACHES.filter((x) => x !== b.lastServed && hasDemand(e, x) && e.approaches[x].oldestWait >= CONFIG.starvationLimit)
          if (starving.length > 0 && !starving.includes(a)) {
            out.decisionViolations.push(`t=${e.time.toFixed(2)} ${starving} starving but served ${a}`)
          }
        }
      }
      if (e.phase === 'yellow' && b.phase === 'green') {
        const g = [...out.greens].reverse().find((x) => x.mode === e.mode)!
        g.end = e.time
      }
      // Adaptive may run past maxGreen only when nobody else wants the junction.
      if (e.mode === 'adaptive' && e.phase === 'green' && e.phaseElapsed > CONFIG.maxGreen + DT + 1e-6) {
        const others = APPROACHES.filter((x) => x !== e.active && hasDemand(e, x))
        if (others.length > 0) out.maxGreenViolations.push(`t=${e.time.toFixed(2)} ${e.active} green ${e.phaseElapsed.toFixed(2)}s while ${others} wait`)
      }
    })
  }
  return out
}

const first = (xs: string[]) => xs.slice(0, 5)

/** Conservation: every arrival is processed, on the map, waiting off-map, or was removed by clear(). */
function conservation(e: Engine) {
  const backlog = APPROACHES.reduce((s, a) => s + e.approaches[a].backlog, 0)
  return e.stats.processed + e.vehicles.length + backlog + e.stats.removed - e.stats.generated
}

describe('safety invariants over long randomized runs', () => {
  for (const level of LEVELS) {
    it(`${level}: no collisions, no red-light running, consistent signals, sane speeds, no emergency braking, every car accounted for`, () => {
      const sim = new Simulation()
      sim.setTraffic(level)
      const log = runChecked(sim, 1200)
      expect(first(log.overlaps)).toEqual([])
      expect(first(log.redCrossings)).toEqual([])
      expect(first(log.signals)).toEqual([])
      expect(first(log.speed)).toEqual([])
      expect(first(log.braking)).toEqual([])
      for (const e of [sim.adaptive, sim.fixed]) {
        expect(e.stats.processed).toBeGreaterThan(0)
        expect(conservation(e)).toBe(0)
      }
    })
  }

  it('clear() keeps the books balanced and both engines see the same arrivals', () => {
    const sim = new Simulation()
    sim.setTraffic('high')
    const log = runChecked(sim, 120)
    sim.clear('A')
    sim.addCars('B', 8)
    runChecked(sim, 60, log)
    sim.clear('B')
    sim.clear('C')
    runChecked(sim, 120, log)
    expect(sim.adaptive.stats.generated).toBe(sim.fixed.stats.generated)
    for (const e of [sim.adaptive, sim.fixed]) {
      expect(conservation(e)).toBe(0)
      expect(e.stats.removed).toBeGreaterThan(0)
    }
    expect(first(log.overlaps)).toEqual([])
    expect(first(log.redCrossings)).toEqual([])
  })
})

/** Step a bare engine, checking lane overlaps and red-light running every step. */
function stepChecked(e: Engine, seconds: number, each?: () => void) {
  for (let k = 0; k < Math.round(seconds / DT); k++) {
    const signals = { ...e.signals }
    const uncrossed = new Set(e.vehicles.filter((v) => !v.crossed).map((v) => v.id))
    e.step(DT)
    expect(laneOverlaps(e)).toEqual([])
    for (const v of e.vehicles) if (v.crossed && uncrossed.has(v.id)) expect(signals[v.approach]).not.toBe('red')
    each?.()
  }
}

describe('vehicle interactions', () => {
  it('a straight car in the shared inner lane is held behind a left-turner only until their paths split', () => {
    const place = (turn: Turn, s: number, v: number): Vehicle => ({ ...spec('B', turn), lane: 0, s, v, acc: 0, waited: 0, crossed: s >= CONFIG.approachLength })
    const leftPath = getPath('B', 0, 'left')
    const followerAcc = (leftRear: number) => {
      const e = new Engine('adaptive')
      // A slow left-turner in the junction and a faster straight-on car 4 m behind its rear bumper.
      const turner = place('left', leftRear + 4.4, 3)
      const follower = place('straight', leftRear - 4, 10)
      e.lanes.B0 = [turner, follower]
      e.step(DT)
      return follower.acc
    }
    // Rear still in the shared lane: the follower must brake hard.
    expect(followerAcc(leftPath.splitS - 1)).toBeLessThan(-3)
    // Rear has swung out of the lane: the turner is no longer in the way, the follower accelerates.
    expect(followerAcc(leftPath.splitS + 0.5)).toBeGreaterThan(0)
  })

  it('queued turner and straight-on follower in one lane discharge without overlap', () => {
    // Both queue on red at B (fixed: A has the first green), left-turner first in the inner lane.
    const e = new Engine('fixed')
    e.enqueue(spec('B', 'left')) // lane 0
    e.enqueue(spec('B')) // straight → lane 1 (shorter)
    e.enqueue(spec('B')) // straight → lane 0, behind the left-turner
    stepChecked(e, 90)
    expect(e.stats.processed).toBe(3)
  })

  it('a car past the stop line no longer counts as demand', () => {
    const e = new Engine('adaptive')
    e.enqueue(spec('C'))
    let checked = false
    stepChecked(e, 30, () => {
      const car = e.vehicles[0]
      if (car?.crossed) {
        expect(e.approaches.C.queue + e.approaches.C.approaching).toBe(0)
        checked = true
      }
    })
    expect(checked).toBe(true)
  })

  it('spill-back: a full lane releases its backlog only when there is room, and everyone gets through', () => {
    const e = new Engine('fixed')
    e.fixedGreen = 20
    for (let i = 0; i < 40; i++) e.enqueue(spec('D', 'right')) // all in the kerb lane of D, served last
    stepChecked(e, 70)
    // Before D's first green the lane is packed back to the map edge and the rest wait off-map.
    expect(e.signals.D).toBe('red')
    expect(e.approaches.D.backlog).toBeGreaterThan(0)
    const tail = e.lanes.D1[e.lanes.D1.length - 1]
    expect(tail.s).toBeLessThan(15)
    stepChecked(e, 600)
    expect(e.stats.processed).toBe(40)
    expect(e.approaches.D.backlog).toBe(0)
  })

  it('a driver who stops for amber stops before the line without emergency braking', () => {
    // Fixed: A green for fixedGreen, then amber. Release a car so it is ~30 m out at 50 km/h when amber starts.
    const e = new Engine('fixed')
    e.fixedGreen = 10
    stepChecked(e, 4.3)
    const car = spec('A')
    e.enqueue(car)
    let minAcc = 0
    stepChecked(e, 16, () => {
      for (const v of e.vehicles) minAcc = Math.min(minAcc, v.acc)
    })
    // t ≈ 20 s: amber came at 10 s, now B has green and our car waits at the line.
    const v = e.vehicles.find((x) => x.id === car.id)!
    expect(e.signals.A).toBe('red')
    expect(v.crossed).toBe(false)
    expect(v.v).toBe(0)
    const dist = getPath('A', v.lane, 'straight').stopS - v.s
    expect(dist).toBeGreaterThan(0.5)
    expect(dist).toBeLessThan(CONFIG.stopLineMargin + 0.5)
    expect(minAcc).toBeGreaterThan(-CONFIG.amberStopDecel - 0.5)
    stepChecked(e, 120)
    expect(e.stats.processed).toBe(1)
  })
})

describe('fixed-time controller', () => {
  it('rotates A → B → C → D with exactly fixedGreen seconds of green', () => {
    const sim = new Simulation()
    sim.fixedGreen = 25
    const log = runChecked(sim, 600)
    const greens = log.greens.filter((g) => g.mode === 'fixed')
    expect(greens.length).toBeGreaterThanOrEqual(15)
    greens.forEach((g, i) => {
      expect(g.approach).toBe(APPROACHES[i % 4])
      if (g.end !== undefined) expect(Math.abs(g.end - g.start - 25)).toBeLessThanOrEqual(DT + 1e-6)
    })
    // Cycle = 4 × (green + yellow + all-red).
    expect(greens[4].start - greens[0].start).toBeCloseTo(4 * (25 + CONFIG.yellow + CONFIG.allRed), 0)
  })

  it('serves an empty road anyway (that is what fixed time means)', () => {
    const e = new Engine('fixed')
    for (let t = 0; t < 200; t += DT) e.step(DT)
    expect(e.stats.greenCycles).toBeGreaterThanOrEqual(5)
  })
})

describe('adaptive controller', () => {
  it.each([
    [0, 'empty', 0],
    [1, 'light', 1],
    [3, 'light', 1],
    [4, 'moderate', 2],
    [8, 'moderate', 2],
    [9, 'heavy', 3],
    [15, 'heavy', 3],
    [16, 'jammed', 4],
  ] as const)('includes the %s-car density tier (%s) in the score', (count, density, tier) => {
    const e = new Engine('adaptive')
    for (let i = 0; i < count; i++) e.enqueue(spec('A'))

    expect(e.approaches.A.density).toBe(density)
    expect(e.approaches.A.score).toBe(CONFIG.weights.queue * count + CONFIG.weights.density * tier)
  })

  it('keeps an empty approach at density empty and score zero', () => {
    const e = new Engine('adaptive')

    expect(e.approaches.A.density).toBe('empty')
    expect(e.approaches.A.score).toBe(0)
  })

  it('lets the density term change the selected road when the non-density scores are close', () => {
    const e = new Engine('adaptive')
    const a = e.approaches.A
    const b = e.approaches.B
    a.queue = 3
    a.density = 'light'
    a.redTime = 21.3
    a.score = CONFIG.weights.queue * a.queue + CONFIG.weights.density + CONFIG.weights.red * a.redTime
    b.queue = 4
    b.density = 'moderate'
    b.score = CONFIG.weights.queue * b.queue + CONFIG.weights.density * 2

    // Exercise the controller's decision boundary with a coherent measured-state fixture:
    // without density A scores 24.39 vs B's 24, while density raises B to 27.
    ;(e as unknown as { decide: () => void }).decide()

    const densityScores = e.decisions[0].scores
    const withoutDensity = (approach: Approach) => densityScores[approach] - CONFIG.weights.density * ({ empty: 0, light: 1, moderate: 2, heavy: 3, jammed: 4 }[e.approaches[approach].density])
    expect(withoutDensity('A')).toBeGreaterThan(withoutDensity('B'))
    expect(densityScores.A).toBeLessThan(densityScores.B)
    expect(e.decisions[0].approach).toBe('B')
    expect(e.decisions[0].reason).toBe('highest-score')
  })

  for (const level of LEVELS) {
    it(`${level}: only serves roads with demand, honours starvation guard and maxGreen`, () => {
      const sim = new Simulation()
      sim.setTraffic(level)
      const log = runChecked(sim, 1200)
      expect(first(log.decisionViolations)).toEqual([])
      expect(first(log.maxGreenViolations)).toEqual([])
      for (const g of log.greens.filter((x) => x.mode === 'adaptive' && x.end !== undefined)) {
        expect(g.end! - g.start).toBeGreaterThanOrEqual(CONFIG.minGreen - 1e-6)
      }
    })
  }

  it('shows all red while idle with no demand', () => {
    const e = new Engine('adaptive')
    for (let t = 0; t < 60; t += DT) e.step(DT)
    expect(e.phase).toBe('idle')
    expect(e.active).toBeNull()
    expect(Object.values(e.signals)).toEqual(['red', 'red', 'red', 'red'])
    expect(e.stats.lightChanges).toBe(0)
    // Serve one car, then it must go back to all red.
    e.enqueue(spec('B'))
    for (let t = 0; t < 60; t += DT) e.step(DT)
    expect(e.stats.processed).toBe(1)
    expect(e.phase).toBe('idle')
    expect(Object.values(e.signals)).toEqual(['red', 'red', 'red', 'red'])
  })

  it('keeps serving the only demanded road without needless switching', () => {
    const e = new Engine('adaptive')
    let greens = 0
    for (let k = 0; k < 300 / DT; k++) {
      if (k % Math.round(2 / DT) === 0) e.enqueue(spec('A', k % 3 === 0 ? 'left' : 'straight'))
      const was = e.phase
      e.step(DT)
      if (e.phase === 'green' && was !== 'green') greens++
      if (e.phase !== 'idle') expect(e.active).toBe('A')
    }
    expect(greens).toBe(1)
    expect(e.phase).toBe('green')
    expect(e.phaseElapsed).toBeGreaterThan(CONFIG.maxGreen)
  })

  it('serves a starving road next even when its score is lower', () => {
    const e = new Engine('adaptive')
    // A and C have huge queues, B has one patient car.
    for (let i = 0; i < 60; i++) {
      e.enqueue(spec('A'))
      e.enqueue(spec('C'))
    }
    e.enqueue(spec('B'))
    let servedStarving = false
    for (let k = 0; k < 400 / DT && !servedStarving; k++) {
      // keep A and C saturated
      if (k % 20 === 0) {
        e.enqueue(spec('A'))
        e.enqueue(spec('C'))
      }
      const wasGreen = e.phase === 'green'
      const bWait = e.approaches.B.oldestWait
      e.step(DT)
      if (e.phase === 'green' && !wasGreen) {
        if (bWait >= CONFIG.starvationLimit) {
          expect(e.active).toBe('B')
          expect(e.decisions[0].reason).toBe('starvation-guard')
          servedStarving = true
        } else {
          expect(e.active).not.toBe('B')
        }
      }
    }
    expect(servedStarving).toBe(true)
    // It waited a while but not absurdly long: limit + one max green + clearance.
    expect(e.stats.maxWait).toBeLessThanOrEqual(CONFIG.starvationLimit + CONFIG.maxGreen + CONFIG.yellow + CONFIG.allRed + 1)
  })

  it('plans green from queue length within [minGreen, maxGreen]', () => {
    const e = new Engine('adaptive')
    for (let i = 0; i < 10; i++) e.enqueue(spec('D'))
    e.step(DT)
    expect(e.active).toBe('D')
    // 10 cars over 2 lanes → 5 per lane → 2.5 + 5 × 2.1 ≈ 13 s
    expect(e.plannedGreen).toBe(Math.round(CONFIG.startupLoss + 5 * CONFIG.plannedHeadway))
    const big = new Engine('adaptive')
    for (let i = 0; i < 200; i++) big.enqueue(spec('D'))
    big.step(DT)
    expect(big.plannedGreen).toBe(CONFIG.maxGreen)
  })
})

describe('paired demand and determinism', () => {
  it('both engines always receive the same arrivals', () => {
    const sim = new Simulation()
    sim.setTraffic('extreme')
    for (let i = 0; i < 30; i++) {
      sim.advance(10)
      if (i === 10) sim.clear('A')
      if (i === 20) sim.addCars('D', 12)
      expect(sim.adaptive.stats.generated).toBe(sim.fixed.stats.generated)
    }
  })

  it('reset() reproduces the identical run', () => {
    const snap = (s: Simulation) => JSON.stringify([s.adaptive.stats, s.fixed.stats, s.adaptive.vehicles, s.fixed.vehicles, s.history])
    const sim = new Simulation()
    sim.setTraffic('high')
    sim.advance(300)
    const a = snap(sim)
    sim.reset()
    sim.setTraffic('high')
    sim.advance(300)
    expect(snap(sim)).toBe(a)
    const fresh = new Simulation()
    fresh.setTraffic('high')
    fresh.advance(300)
    expect(snap(fresh)).toBe(a)
  })
})

describe('outcomes', () => {
  for (const level of ['medium', 'high'] as const) {
    it(`${level}: adaptive beats fixed on average wait over 20 minutes`, () => {
      const sim = new Simulation()
      sim.setTraffic(level)
      sim.advance(1200)
      expect(sim.adaptive.averageWait!).toBeLessThan(sim.fixed.averageWait!)
    })
  }

  it('discharges a standing queue at a realistic saturation flow (1500–2200 veh/h/lane)', () => {
    // Fixed controller with 60 s greens: C turns green at 2 × (60 + 5) = 130 s, so 30 cars queue on red first.
    const e = new Engine('fixed')
    e.fixedGreen = 60
    for (let i = 0; i < 30; i++) e.enqueue(spec('C'))
    const crossTimes: Record<number, number[]> = { 0: [], 1: [] }
    let greenAt = -1
    for (let t = 0; t < 200; t += DT) {
      const before = new Set(e.vehicles.filter((v) => !v.crossed).map((v) => v.id))
      e.step(DT)
      if (greenAt < 0 && e.signals.C === 'green') greenAt = e.time
      for (const v of e.vehicles) if (v.crossed && before.has(v.id)) crossTimes[v.lane].push(e.time)
    }
    expect(greenAt).toBeCloseTo(130, 0)
    for (const lane of [0, 1]) {
      const times = crossTimes[lane]
      expect(times.length).toBe(15)
      // Queue was standing before green, about a metre behind the line: the first car needs time to pull away.
      expect(times[0] - greenAt).toBeGreaterThan(0.5)
      expect(times[0] - greenAt).toBeLessThan(3)
      // Saturation headway from the 5th car on (startup losses are over by then).
      const steady = times.slice(4)
      const headway = (steady[steady.length - 1] - steady[0]) / (steady.length - 1)
      const flow = 3600 / headway
      expect(headway).toBeGreaterThan(1.6)
      expect(headway).toBeLessThan(2.4)
      expect(flow).toBeGreaterThan(1500)
      expect(flow).toBeLessThan(2250)
    }
  })
})

describe('guided demo', () => {
  it('runs every stage in order and then returns to random arrivals', () => {
    const sim = new Simulation()
    sim.startDemo()
    expect(sim.randomArrivals).toBe(false)
    const seen: number[] = []
    const log = runChecked(sim, 0)
    for (let t = 0; t < DEMO_STAGES.length * DEMO_STAGE_SECONDS + 2; t += 1) {
      if (sim.demo && seen[seen.length - 1] !== sim.demo.stage) seen.push(sim.demo.stage)
      runChecked(sim, 1, log)
    }
    expect(seen).toEqual(DEMO_STAGES.map((_, i) => i))
    expect(sim.demo).toBeNull()
    expect(sim.randomArrivals).toBe(true)
    expect(sim.adaptive.stats.generated).toBe(sim.fixed.stats.generated)
    expect(first(log.overlaps)).toEqual([])
    expect(first(log.redCrossings)).toEqual([])
    const before = sim.adaptive.stats.generated
    sim.advance(120)
    expect(sim.adaptive.stats.generated).toBeGreaterThan(before)
  })
})
