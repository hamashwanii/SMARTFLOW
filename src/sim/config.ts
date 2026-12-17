import type { Approach, TrafficLevel } from './types'

/** Physical and controller constants. Units: metres, seconds, m/s. */
export const CONFIG = {
  laneWidth: 3.5,
  /** Distance from junction centre to the stop line. */
  stopOffset: 13,
  /** Length of approach road from spawn point to stop line. */
  approachLength: 110,
  /** Length of exit road after the junction before a vehicle leaves. */
  exitLength: 80,
  /** Radius of the visible map around the centre (renderer hint). */
  viewRadius: 62,
  /** Detector zone measured back from the stop line. */
  detectionZone: 60,

  // Intelligent Driver Model (Treiber 2000)
  idm: {
    desiredSpeed: 13.9, // 50 km/h urban limit
    turnSpeedLeft: 7.5,
    turnSpeedRight: 5.5,
    maxAccel: 2.0,
    comfortDecel: 3.0,
    minGap: 2.0,
    headway: 1.3,
    delta: 4,
    maxBrake: 9,
  },
  /** A driver facing amber stops if the required deceleration is below this. */
  amberStopDecel: 4.5,
  /** Drivers stopping for a red light aim to halt this far behind the stop line, metres. */
  stopLineMargin: 1.0,
  stoppedSpeed: 1.0,
  queuedSpeed: 2.5,

  // Signal timing
  yellow: 3,
  allRed: 2,
  minGreen: 6,
  maxGreen: 60,
  /** Assumed saturation headway used to plan an adaptive green, s/vehicle/lane. */
  plannedHeadway: 2.1,
  startupLoss: 2.5,
  /** Any approach whose oldest vehicle has waited this long is served next. */
  starvationLimit: 90,

  /** Adaptive score weights: P = wQ·Q + wA·A + wD·D + wW·W + wR·R. */
  /** Density is an ordinal tier from 0 (empty) to 4 (jammed); its maximum term equals one queued-car score. */
  weights: { queue: 6, approaching: 2, density: 1.5, wait: 0.8, red: 0.3 },

  fixedGreenDefault: 30,
}

/** Total arrivals per hour across the junction. */
export const DEMAND: Record<TrafficLevel, number> = {
  low: 500,
  medium: 1000,
  high: 1500,
  extreme: 2000,
}

/** Share of total demand per approach — deliberately unbalanced, like a real junction. */
export const DEMAND_SHARE: Record<Approach, number> = { A: 0.35, B: 0.18, C: 0.29, D: 0.18 }

export const TURN_SHARE = { left: 0.2, straight: 0.6, right: 0.2 }

export const APPROACH_INFO: Record<Approach, { compass: 'North' | 'East' | 'South' | 'West'; short: string }> = {
  A: { compass: 'North', short: 'N' },
  B: { compass: 'East', short: 'E' },
  C: { compass: 'South', short: 'S' },
  D: { compass: 'West', short: 'W' },
}

export const SPEEDS = [0.5, 1, 2, 5, 10] as const
