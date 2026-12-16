export type Approach = 'A' | 'B' | 'C' | 'D'
export const APPROACHES: Approach[] = ['A', 'B', 'C', 'D']

export type Turn = 'left' | 'straight' | 'right'
export type SignalColor = 'red' | 'yellow' | 'green'
export type Phase = 'idle' | 'green' | 'yellow' | 'allred'
export type ControlMode = 'adaptive' | 'fixed'
export type TrafficLevel = 'low' | 'medium' | 'high' | 'extreme'
export type VehicleKind = 'car' | 'suv' | 'bus'

/** Everything both controllers receive identically for one arriving vehicle. */
export interface VehicleSpec {
  id: number
  approach: Approach
  turn: Turn
  kind: VehicleKind
  length: number // metres
  width: number // metres
  color: string // body paint
  /** Driver reaction variation, 0.9..1.1 multiplier on desired headway. */
  temper: number
}

export interface Vehicle extends VehicleSpec {
  lane: 0 | 1 // 0 = inner lane (next to centre line), 1 = outer (kerb) lane
  /** Distance of the FRONT bumper along the vehicle's own path, metres. */
  s: number
  /** Speed, m/s. */
  v: number
  /** Acceleration in the last step, m/s². Negative = braking (brake lights). */
  acc: number
  /** Seconds spent stopped (v < 1 m/s) before the stop line. */
  waited: number
  /** True once the front bumper has crossed the stop line. */
  crossed: boolean
}

export interface ApproachState {
  approach: Approach
  signal: SignalColor
  /** Vehicles stopped or crawling before the stop line, plus spill-back beyond the map. */
  queue: number
  /** Moving vehicles inside the 60 m detection zone that are not yet queued. */
  approaching: number
  /** Vehicles that could not enter the map yet because the lane is full. */
  backlog: number
  /** Longest stopped time of any vehicle still waiting on this approach, seconds. */
  oldestWait: number
  /** Seconds this approach has had demand while showing red. */
  redTime: number
  /** Adaptive priority score (0 when there is no demand). */
  score: number
  density: 'empty' | 'light' | 'moderate' | 'heavy' | 'jammed'
}

export interface Decision {
  time: number
  approach: Approach
  reason: 'highest-score' | 'starvation-guard' | 'only-demand' | 'fixed-rotation'
  plannedGreen: number
  scores: Record<Approach, number>
  queues: Record<Approach, number>
}

export interface EngineStats {
  /** Every arrival ever handed to this engine (identical for both engines). */
  generated: number
  processed: number
  /** Vehicles taken off the road by clear() before they crossed the stop line. */
  removed: number
  completedWaitSum: number
  maxWait: number
  lightChanges: number
  greenCycles: number
  greenTimeSum: number
}

export interface HistoryPoint {
  t: number
  waitingAdaptive: number
  waitingFixed: number
  avgWaitAdaptive: number | null
  avgWaitFixed: number | null
  processedAdaptive: number
  processedFixed: number
}
