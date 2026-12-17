import { CONFIG } from './config'
import { getPath, lanesFor } from './geometry'
import {
  APPROACHES,
  type Approach,
  type ApproachState,
  type ControlMode,
  type Decision,
  type EngineStats,
  type Phase,
  type SignalColor,
  type Vehicle,
  type VehicleSpec,
} from './types'

type LaneKey = `${Approach}${0 | 1}`
const LANE_KEYS: LaneKey[] = APPROACHES.flatMap((a) => [`${a}0`, `${a}1`] as LaneKey[])

interface BacklogItem {
  spec: VehicleSpec
  lane: 0 | 1
  waited: number
}

const blankApproach = (approach: Approach): ApproachState => ({
  approach,
  signal: 'red',
  queue: 0,
  approaching: 0,
  backlog: 0,
  oldestWait: 0,
  redTime: 0,
  score: 0,
  density: 'empty',
})

function densityOf(queue: number): ApproachState['density'] {
  if (queue <= 0) return 'empty'
  if (queue <= 3) return 'light'
  if (queue <= 8) return 'moderate'
  if (queue <= 15) return 'heavy'
  return 'jammed'
}

function densityTier(density: ApproachState['density']): number {
  return { empty: 0, light: 1, moderate: 2, heavy: 3, jammed: 4 }[density]
}

/**
 * One junction + one signal controller. The simulation runs two of these side by side
 * (adaptive and fixed) and feeds them the exact same arrivals.
 */
export class Engine {
  readonly mode: ControlMode
  time = 0
  phase: Phase = 'idle'
  /** Approach currently holding (or just released) right of way. */
  active: Approach | null = null
  phaseElapsed = 0
  /** Planned length of the current green (adaptive: estimated clearance time). */
  plannedGreen = 0
  fixedGreen: number = CONFIG.fixedGreenDefault
  lastServed: Approach | null = null
  private fixedIndex = 0

  signals: Record<Approach, SignalColor> = { A: 'red', B: 'red', C: 'red', D: 'red' }
  approaches: Record<Approach, ApproachState> = {
    A: blankApproach('A'),
    B: blankApproach('B'),
    C: blankApproach('C'),
    D: blankApproach('D'),
  }
  /** Vehicles per lane, ordered front (largest s) to back. */
  lanes: Record<LaneKey, Vehicle[]> = Object.fromEntries(LANE_KEYS.map((k) => [k, []])) as unknown as Record<
    LaneKey,
    Vehicle[]
  >
  private backlog: Record<LaneKey, BacklogItem[]> = Object.fromEntries(LANE_KEYS.map((k) => [k, []])) as unknown as Record<
    LaneKey,
    BacklogItem[]
  >

  decisions: Decision[] = []
  stats: EngineStats = {
    generated: 0,
    processed: 0,
    removed: 0,
    completedWaitSum: 0,
    maxWait: 0,
    lightChanges: 0,
    greenCycles: 0,
    greenTimeSum: 0,
  }

  constructor(mode: ControlMode) {
    this.mode = mode
  }

  // ───────────────────────── public API ─────────────────────────

  /** Every vehicle currently drawn on the map. */
  get vehicles(): Vehicle[] {
    return LANE_KEYS.flatMap((k) => this.lanes[k])
  }

  get waitingNow(): number {
    return APPROACHES.reduce((sum, a) => sum + this.approaches[a].queue, 0)
  }

  get averageWait(): number | null {
    return this.stats.processed === 0 ? null : this.stats.completedWaitSum / this.stats.processed
  }

  get averageGreen(): number | null {
    return this.stats.greenCycles === 0 ? null : this.stats.greenTimeSum / this.stats.greenCycles
  }

  /** Seconds left in the current phase (green uses the planned length). */
  get phaseRemaining(): number {
    if (this.phase === 'green') return Math.max(0, this.plannedGreen - this.phaseElapsed)
    if (this.phase === 'yellow') return Math.max(0, CONFIG.yellow - this.phaseElapsed)
    if (this.phase === 'allred') return Math.max(0, CONFIG.allRed - this.phaseElapsed)
    return 0
  }

  /** Queue a new arrival. Lane is chosen like a driver would: turn lane, else the shorter queue. */
  enqueue(spec: VehicleSpec) {
    const options = lanesFor(spec.turn)
    const lane =
      options.length === 1
        ? options[0]
        : options.reduce((best, l) => (this.laneLoad(spec.approach, l) < this.laneLoad(spec.approach, best) ? l : best))
    this.backlog[`${spec.approach}${lane}`].push({ spec, lane, waited: 0 })
    this.stats.generated += 1
    this.measure() // keep queue counts correct even while the simulation is paused
  }

  /**
   * Remove every vehicle that has not yet crossed the stop line on one approach.
   * `generated` stays untouched (both engines must keep identical arrival counts even though
   * they remove different numbers of cars); the removals are booked in `removed` instead.
   */
  clear(approach: Approach) {
    for (const lane of [0, 1] as const) {
      const key: LaneKey = `${approach}${lane}`
      const removed = this.lanes[key].filter((v) => !v.crossed).length + this.backlog[key].length
      this.lanes[key] = this.lanes[key].filter((v) => v.crossed)
      this.backlog[key] = []
      this.stats.removed += removed
    }
    this.approaches[approach].redTime = 0
    this.measure()
  }

  step(dt: number) {
    this.time += dt
    this.releaseBacklog(dt)
    this.moveVehicles(dt)
    this.measure(dt)
    this.control(dt)
  }

  // ───────────────────────── vehicles ─────────────────────────

  private laneLoad(approach: Approach, lane: 0 | 1) {
    const key: LaneKey = `${approach}${lane}`
    return this.lanes[key].filter((v) => !v.crossed).length + this.backlog[key].length
  }

  private releaseBacklog(dt: number) {
    for (const key of LANE_KEYS) {
      const queue = this.backlog[key]
      for (const item of queue) item.waited += dt
      if (queue.length === 0) continue
      const lane = this.lanes[key]
      const last = lane[lane.length - 1]
      const room = last ? last.s - last.length : Infinity
      const { minGap, headway } = CONFIG.idm
      if (room < minGap + 6) continue
      const item = queue.shift()!
      // Enter at the driver's own cruise speed, but no faster than the gap to the car ahead allows.
      const cruise = desiredSpeedOf(item.spec)
      const v = last ? Math.max(0, Math.min(cruise, last.v, (room - minGap) / headway)) : cruise
      lane.push({
        ...item.spec,
        lane: item.lane,
        s: 0,
        v,
        acc: 0,
        waited: item.waited,
        crossed: false,
      })
    }
  }

  private moveVehicles(dt: number) {
    const { idm, amberStopDecel, stoppedSpeed } = CONFIG
    for (const key of LANE_KEYS) {
      const lane = this.lanes[key]
      const approach = key[0] as Approach
      const signal = this.signals[approach]
      const survivors: Vehicle[] = []
      // Lane is ordered front to back, so every leader has already moved this step.
      for (let i = 0; i < lane.length; i++) {
        const car = lane[i]
        const path = getPath(car.approach, car.lane, car.turn)
        const leader = findLeader(lane, i)

        let v0 = desiredSpeedOf(car)
        if (car.turn !== 'straight' && car.s < path.exitBoxS) {
          // Turning: drivers brake comfortably (comfortDecel) so they reach the turn speed at the
          // stop line, instead of slamming on the brakes when the turn starts: v² = vTurn² + 2·b·d.
          const vTurn = car.turn === 'left' ? idm.turnSpeedLeft : idm.turnSpeedRight
          const d = Math.max(0, path.stopS - car.s)
          v0 = Math.min(v0, Math.sqrt(vTurn * vTurn + 2 * idm.comfortDecel * d))
        }

        let acc = idmAccel(car.v, v0, car.temper, leader ? leader.s - leader.length - car.s : Infinity, leader ? car.v - leader.v : 0)

        // Signal: treat the stop line as a stopped obstacle when we must stop.
        if (!car.crossed) {
          const dist = path.stopS - car.s
          let mustStop = signal === 'red'
          if (signal === 'yellow') {
            // Amber dilemma: stop only if that needs no more than amberStopDecel (v² / 2d).
            mustStop = stoppingDecel(car.v, dist) <= amberStopDecel
          }
          if (mustStop) acc = Math.min(acc, stopLineAccel(car, v0, dist, dt))
        }

        acc = Math.max(-idm.maxBrake, acc)
        // Ballistic update; if the car comes to rest inside the step it stops after v²/(2|a|), not later.
        let v = car.v + acc * dt
        let s = v >= 0 ? car.s + car.v * dt + 0.5 * acc * dt * dt : car.s - (car.v * car.v) / (2 * acc)
        v = Math.max(0, v)
        // Never drive into the leader.
        if (leader) {
          const maxS = leader.s - leader.length - 0.5
          if (s > maxS) {
            s = Math.max(car.s, maxS)
            v = Math.min(v, leader.v)
          }
        }
        car.acc = acc
        car.v = v
        car.s = s
        if (!car.crossed && car.v < stoppedSpeed) car.waited += dt
        if (!car.crossed && car.s >= path.stopS) car.crossed = true

        if (car.s >= path.length) {
          this.stats.processed += 1
          this.stats.completedWaitSum += car.waited
        } else {
          survivors.push(car)
        }
      }
      // A straight car may overtake a turner once their paths have split: keep front-to-back order.
      survivors.sort((a, b) => b.s - a.s)
      this.lanes[key] = survivors
    }
  }

  // ───────────────────────── measurement ─────────────────────────

  private measure(dt = 0) {
    const { detectionZone, queuedSpeed, weights } = CONFIG
    for (const a of APPROACHES) {
      const st = this.approaches[a]
      let queue = 0
      let approaching = 0
      let oldest = 0
      let backlog = 0
      for (const lane of [0, 1] as const) {
        const key: LaneKey = `${a}${lane}`
        for (const car of this.lanes[key]) {
          if (car.crossed) continue
          const dist = getPath(car.approach, car.lane, car.turn).stopS - car.s
          if (car.v < queuedSpeed) queue += 1
          else if (dist <= detectionZone) approaching += 1
          oldest = Math.max(oldest, car.waited)
          this.stats.maxWait = Math.max(this.stats.maxWait, car.waited)
        }
        for (const item of this.backlog[key]) {
          backlog += 1
          oldest = Math.max(oldest, item.waited)
          this.stats.maxWait = Math.max(this.stats.maxWait, item.waited)
        }
      }
      st.signal = this.signals[a]
      st.queue = queue + backlog
      st.backlog = backlog
      st.approaching = approaching
      st.oldestWait = oldest
      st.density = densityOf(st.queue)
      const hasDemand = st.queue + st.approaching > 0
      if (!hasDemand) st.redTime = 0
      else if (st.signal !== 'green') st.redTime += dt
      st.score = hasDemand
        ? Math.round(
            (weights.queue * st.queue + weights.approaching * st.approaching + weights.density * densityTier(st.density) + weights.wait * st.oldestWait + weights.red * st.redTime) *
              10,
          ) / 10
        : 0
    }
  }

  private hasDemand(a: Approach) {
    const st = this.approaches[a]
    return st.queue + st.approaching > 0
  }

  // ───────────────────────── signal controller ─────────────────────────

  private setSignal(a: Approach, color: SignalColor) {
    if (this.signals[a] === color) return
    this.signals[a] = color
    this.approaches[a].signal = color
    this.stats.lightChanges += 1
  }

  private control(dt: number) {
    this.phaseElapsed += dt
    switch (this.phase) {
      case 'idle':
        this.decide()
        return
      case 'green': {
        const a = this.active!
        if (this.shouldEndGreen(a)) {
          this.stats.greenCycles += 1
          this.stats.greenTimeSum += this.phaseElapsed
          this.phase = 'yellow'
          this.phaseElapsed = 0
          this.setSignal(a, 'yellow')
        }
        return
      }
      case 'yellow':
        if (this.phaseElapsed >= CONFIG.yellow) {
          this.setSignal(this.active!, 'red')
          this.phase = 'allred'
          this.phaseElapsed = 0
        }
        return
      case 'allred':
        if (this.phaseElapsed >= CONFIG.allRed) {
          this.phase = 'idle'
          this.phaseElapsed = 0
          this.decide()
        }
    }
  }

  private shouldEndGreen(a: Approach): boolean {
    const t = this.phaseElapsed
    if (this.mode === 'fixed') return t >= this.fixedGreen
    if (t < CONFIG.minGreen) return false
    const others = APPROACHES.some((o) => o !== a && this.hasDemand(o))
    if (t >= CONFIG.maxGreen) return others
    // Gap-out: nothing left to serve on this road.
    if (!this.hasDemand(a)) return others || t >= this.plannedGreen
    // Max-out of the planned green, only if someone else is waiting.
    if (t >= this.plannedGreen) return others
    return false
  }

  private decide() {
    if (this.mode === 'fixed') {
      const a = APPROACHES[this.fixedIndex % 4]
      this.fixedIndex += 1
      this.startGreen(a, this.fixedGreen, 'fixed-rotation')
      return
    }

    const candidates = APPROACHES.filter((a) => this.hasDemand(a))
    if (candidates.length === 0) {
      this.phase = 'idle'
      this.active = null
      return
    }

    let choice: Approach
    let reason: Decision['reason']
    // Starvation guard. The road we just served is not starving (it just had green, even if its
    // overflow queue is old), and among starving roads the one denied green longest (redTime) goes
    // first — ranking by oldestWait would let two oversaturated roads keep out-ranking a quiet one.
    const starving = candidates
      .filter((a) => a !== this.lastServed && this.approaches[a].oldestWait >= CONFIG.starvationLimit)
      .sort((x, y) => this.approaches[y].redTime - this.approaches[x].redTime)
    if (starving.length > 0) {
      choice = starving[0]
      reason = 'starvation-guard'
    } else if (candidates.length === 1) {
      choice = candidates[0]
      reason = 'only-demand'
    } else {
      // Don't immediately re-serve the road we just served; tie-break in rotation order.
      const pool = candidates.filter((a) => a !== this.lastServed)
      const startIdx = this.lastServed ? APPROACHES.indexOf(this.lastServed) + 1 : 0
      const order = [...APPROACHES.slice(startIdx), ...APPROACHES.slice(0, startIdx)]
      pool.sort((x, y) => {
        const diff = this.approaches[y].score - this.approaches[x].score
        return Math.abs(diff) > 0.01 ? diff : order.indexOf(x) - order.indexOf(y)
      })
      choice = pool[0]
      reason = 'highest-score'
    }
    this.startGreen(choice, this.planGreen(choice), reason)
  }

  /** Estimated time to discharge the longest lane queue, clamped to [minGreen, maxGreen]. */
  private planGreen(a: Approach): number {
    const { plannedHeadway, startupLoss, minGreen, maxGreen } = CONFIG
    const perLane = ([0, 1] as const).map((lane) => {
      const key: LaneKey = `${a}${lane}`
      return this.lanes[key].filter((v) => !v.crossed).length + this.backlog[key].length
    })
    const longest = Math.max(...perLane)
    const raw = startupLoss + longest * plannedHeadway
    return Math.round(Math.min(maxGreen, Math.max(minGreen, raw)))
  }

  private startGreen(a: Approach, planned: number, reason: Decision['reason']) {
    const scores = {} as Record<Approach, number>
    const queues = {} as Record<Approach, number>
    for (const x of APPROACHES) {
      scores[x] = this.approaches[x].score
      queues[x] = this.approaches[x].queue
    }
    this.decisions.unshift({ time: this.time, approach: a, reason, plannedGreen: planned, scores, queues })
    if (this.decisions.length > 12) this.decisions.length = 12

    this.active = a
    this.lastServed = a
    this.plannedGreen = planned
    this.phase = 'green'
    this.phaseElapsed = 0
    this.approaches[a].redTime = 0
    this.setSignal(a, 'green')
  }
}

/** Free-road cruising speed of one driver: calm drivers (temper > 1) cruise a little slower. */
function desiredSpeedOf(spec: VehicleSpec) {
  return CONFIG.idm.desiredSpeed * (2 - spec.temper)
}

/**
 * The nearest vehicle ahead in the same lane that is physically in the way. Cars on the same path
 * always are; a car on a different path (turner vs straight-on) only until its rear has split off.
 */
function findLeader(lane: Vehicle[], i: number): Vehicle | undefined {
  const car = lane[i]
  for (let j = i - 1; j >= 0; j--) {
    const ahead = lane[j]
    if (ahead.turn === car.turn) return ahead
    const shared = Math.min(getPath(ahead.approach, ahead.lane, ahead.turn).splitS, getPath(car.approach, car.lane, car.turn).splitS)
    if (ahead.s - ahead.length < shared) return ahead
  }
  return undefined
}

/** Constant deceleration v²/2d that brings a car at speed v to rest at its stop point (`dist` = metres to the line). */
function stoppingDecel(v: number, dist: number): number {
  const room = Math.max(dist - CONFIG.stopLineMargin, 0.1)
  return (v * v) / (2 * room)
}

/**
 * Braking for a red (or amber) stop line, seen as a standing obstacle at the driver's stop point.
 * Plain IDM over-reacts when it first "sees" the line close up at speed (e.g. at the start of
 * amber) and brakes near the 9 m/s² limit. A real driver brakes just hard enough to stop at the
 * stop point — the constant deceleration v²/2d — so we never brake harder than that; it is by
 * definition enough to stop in time. On the stop point itself the car simply comes to rest.
 */
function stopLineAccel(car: Vehicle, v0: number, dist: number, dt: number): number {
  const room = dist - CONFIG.stopLineMargin
  if (room <= 0.01) return -Math.min(CONFIG.idm.maxBrake, car.v / dt)
  const idm = idmAccel(car.v, v0, car.temper, room, car.v)
  return Math.max(idm, -(car.v * car.v) / (2 * room))
}

/** Intelligent Driver Model acceleration. */
function idmAccel(v: number, v0: number, temper: number, gap: number, dv: number): number {
  const { maxAccel: a, comfortDecel: b, minGap: s0, headway, delta } = CONFIG.idm
  const T = headway * temper
  const free = 1 - Math.pow(v / Math.max(v0, 0.1), delta)
  if (!Number.isFinite(gap)) return a * free
  const sStar = s0 + Math.max(0, v * T + (v * dv) / (2 * Math.sqrt(a * b)))
  return a * (free - Math.pow(sStar / Math.max(gap, 0.01), 2))
}
