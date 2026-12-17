import { CONFIG, DEMAND, DEMAND_SHARE, TURN_SHARE } from './config'
import { Engine } from './engine'
import { createRng, type Rng } from './rng'
import { APPROACHES, type Approach, type ControlMode, type HistoryPoint, type TrafficLevel, type Turn, type VehicleKind, type VehicleSpec } from './types'

const PAINT = ['#f4f4f2', '#f4f4f2', '#c9ccd1', '#c9ccd1', '#2b2e33', '#2b2e33', '#5d636b', '#1f3a5f', '#8a1f24', '#d8cfbd', '#3d5a45', '#e8e3d6']

export interface DemoStage {
  title: string
  detail: string
  run(sim: Simulation): void
}

/** A scripted story that shows the controller's behaviour step by step. */
export const DEMO_STAGES: DemoStage[] = [
  { title: 'Balanced traffic', detail: 'A light flow arrives on all four roads.', run: (s) => APPROACHES.forEach((a) => s.addCars(a, 3)) },
  { title: 'North fills up', detail: 'Twelve cars queue on North — its score climbs above the others.', run: (s) => s.addCars('A', 12) },
  { title: 'East gets a burst', detail: 'East receives a sudden wave of ten cars.', run: (s) => s.addCars('B', 10) },
  { title: 'South is empty', detail: 'South is cleared. The adaptive controller skips it; the fixed one still gives it green.', run: (s) => s.clear('C') },
  { title: 'West jams', detail: 'The heaviest burst hits West. Watch the green stretch to clear it.', run: (s) => s.addCars('D', 16) },
  { title: 'Mixed rush hour', detail: 'Uneven queues compete on every road at once.', run: (s) => { s.addCars('A', 4); s.addCars('B', 2); s.addCars('C', 8); s.addCars('D', 5) } },
]
export const DEMO_STAGE_SECONDS = 20

const SEED = 918273

/**
 * Runs the adaptive and fixed controllers side by side on identical demand:
 * every arrival (approach, turn, vehicle type, colour) is generated once and given to both.
 */
export class Simulation {
  adaptive = new Engine('adaptive')
  fixed = new Engine('fixed')
  time = 0
  trafficLevel: TrafficLevel = 'medium'
  /** When false, only manual and demo cars arrive. */
  randomArrivals = true
  history: HistoryPoint[] = []
  demo: { stage: number; remaining: number } | null = null

  private rng: Rng = createRng(SEED)
  private nextId = 1
  private nextArrival: Record<Approach, number> = { A: 0, B: 0, C: 0, D: 0 }
  private sampleClock = 0

  constructor() {
    this.scheduleAll()
  }

  engine(mode: ControlMode): Engine {
    return mode === 'adaptive' ? this.adaptive : this.fixed
  }

  get fixedGreen() {
    return this.fixed.fixedGreen
  }
  set fixedGreen(seconds: number) {
    if (!Number.isFinite(seconds)) {
      throw new RangeError('Fixed-cycle green duration must be a finite number')
    }
    const v = Math.round(Math.min(CONFIG.maxGreen, Math.max(10, seconds)))
    this.fixed.fixedGreen = v
    this.adaptive.fixedGreen = v
  }

  setTraffic(level: TrafficLevel) {
    this.trafficLevel = level
    this.scheduleAll()
  }

  reset() {
    const fixedGreen = this.fixedGreen
    this.adaptive = new Engine('adaptive')
    this.fixed = new Engine('fixed')
    this.fixedGreen = fixedGreen
    this.time = 0
    this.history = []
    this.demo = null
    this.randomArrivals = true
    this.rng = createRng(SEED)
    this.nextId = 1
    this.sampleClock = 0
    this.scheduleAll()
  }

  startDemo() {
    this.reset()
    this.randomArrivals = false
    this.demo = { stage: 0, remaining: DEMO_STAGE_SECONDS }
    DEMO_STAGES[0].run(this)
  }

  stopDemo() {
    this.demo = null
    this.randomArrivals = true
    this.scheduleAll()
  }

  addCars(approach: Approach, count: number) {
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new RangeError('Vehicle count must be a non-negative safe integer')
    }
    for (let i = 0; i < count; i++) {
      const spec = this.makeSpec(approach)
      this.adaptive.enqueue(spec)
      this.fixed.enqueue(spec)
    }
  }

  clear(approach: Approach) {
    this.adaptive.clear(approach)
    this.fixed.clear(approach)
  }

  /** Advance both junctions by `seconds` of simulated time using fixed sub-steps. */
  advance(seconds: number, stepSize = 0.05) {
    if (!Number.isFinite(seconds) || seconds < 0 || !Number.isFinite(stepSize) || stepSize <= 0) {
      throw new RangeError('Simulation duration must be non-negative and step size must be positive and finite')
    }
    let remaining = seconds
    while (remaining > 1e-9) {
      const dt = Math.min(stepSize, remaining)
      this.tick(dt)
      remaining -= dt
    }
  }

  private tick(dt: number) {
    this.time += dt

    if (this.demo) {
      this.demo.remaining -= dt
      if (this.demo.remaining <= 0) {
        const next = this.demo.stage + 1
        if (next >= DEMO_STAGES.length) {
          this.stopDemo()
        } else {
          this.demo = { stage: next, remaining: DEMO_STAGE_SECONDS }
          DEMO_STAGES[next].run(this)
        }
      }
    }

    if (this.randomArrivals) {
      for (const a of APPROACHES) {
        while (this.time >= this.nextArrival[a]) {
          this.addCars(a, 1)
          this.nextArrival[a] += this.rng.exp(this.rate(a))
        }
      }
    }

    this.adaptive.step(dt)
    this.fixed.step(dt)

    this.sampleClock += dt
    if (this.sampleClock >= 1) {
      this.sampleClock -= 1
      this.history.push({
        t: this.time,
        waitingAdaptive: this.adaptive.waitingNow,
        waitingFixed: this.fixed.waitingNow,
        avgWaitAdaptive: this.adaptive.averageWait,
        avgWaitFixed: this.fixed.averageWait,
        processedAdaptive: this.adaptive.stats.processed,
        processedFixed: this.fixed.stats.processed,
      })
      if (this.history.length > 600) this.history.splice(0, this.history.length - 600)
    }
  }

  /** Arrivals per second on one approach. */
  private rate(a: Approach) {
    return (DEMAND[this.trafficLevel] * DEMAND_SHARE[a]) / 3600
  }

  private scheduleAll() {
    for (const a of APPROACHES) this.nextArrival[a] = this.time + this.rng.exp(this.rate(a))
  }

  private makeSpec(approach: Approach): VehicleSpec {
    const r = this.rng.next()
    const turn: Turn = r < TURN_SHARE.left ? 'left' : r < TURN_SHARE.left + TURN_SHARE.straight ? 'straight' : 'right'
    const k = this.rng.next()
    const kind: VehicleKind = k < 0.04 ? 'bus' : k < 0.3 ? 'suv' : 'car'
    const dims = kind === 'bus' ? { length: 11, width: 2.5 } : kind === 'suv' ? { length: 4.9, width: 1.95 } : { length: 4.4, width: 1.8 }
    return {
      id: this.nextId++,
      approach,
      turn,
      kind,
      ...dims,
      color: kind === 'bus' ? '#e9e4d4' : this.rng.pick(PAINT),
      temper: 0.9 + this.rng.next() * 0.2,
    }
  }
}

