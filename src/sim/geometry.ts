import { CONFIG } from './config'
import type { Approach, Turn } from './types'

/**
 * World coordinates in metres. Origin = junction centre, +x = east, +y = SOUTH
 * (screen convention). Right-hand traffic.
 */
export interface Vec { x: number; y: number }
export interface Pose { x: number; y: number; /** radians, direction of travel */ heading: number }

/** Unit direction of travel for vehicles arriving on each approach. */
export const TRAVEL_DIR: Record<Approach, Vec> = {
  A: { x: 0, y: 1 }, // from the north, driving south
  B: { x: -1, y: 0 }, // from the east, driving west
  C: { x: 0, y: -1 }, // from the south, driving north
  D: { x: 1, y: 0 }, // from the west, driving east
}

const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y })
const mul = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k })
/** Right-hand side of a direction (screen coords, y down). */
export const rightOf = (d: Vec): Vec => ({ x: -d.y, y: d.x })

export const laneOffset = (lane: 0 | 1) => (lane + 0.5) * CONFIG.laneWidth

/** Which lane a vehicle uses for a given turn (straight may use either). */
export function lanesFor(turn: Turn): Array<0 | 1> {
  return turn === 'left' ? [0] : turn === 'right' ? [1] : [0, 1]
}

export interface Path {
  /** Total path length, metres. */
  length: number
  /** Distance of the stop line along the path. */
  stopS: number
  /** Distance at which the vehicle leaves the junction box. */
  exitBoxS: number
  /**
   * Where this path has moved a full car width sideways from the straight-ahead line of its lane.
   * A turning car whose REAR bumper is past splitS no longer blocks a straight-on follower in the
   * same lane (and vice versa). Infinity for straight paths, which never leave the lane.
   */
  splitS: number
  pose(s: number): Pose
}

/** Sideways offset (m) at which a turning car is clear of the straight-on lane: widest vehicle + margin. */
const SPLIT_CLEARANCE = 2.5

const cache = new Map<string, Path>()

export function getPath(approach: Approach, lane: 0 | 1, turn: Turn): Path {
  const key = `${approach}${lane}${turn}`
  const hit = cache.get(key)
  if (hit) return hit
  const path = buildPath(approach, lane, turn)
  cache.set(key, path)
  return path
}

function buildPath(approach: Approach, lane: 0 | 1, turn: Turn): Path {
  const { stopOffset: S, approachLength: L, exitLength: X } = CONFIG
  const d = TRAVEL_DIR[approach]
  const r = rightOf(d)
  const off = laneOffset(lane)
  const heading = (v: Vec) => Math.atan2(v.y, v.x)

  // Approach leg: from spawn to stop line.
  const stopPoint = add(mul(r, off), mul(d, -S))
  const approachPose = (s: number): Pose => {
    const p = add(stopPoint, mul(d, s - L))
    return { ...p, heading: heading(d) }
  }

  if (turn === 'straight') {
    const box = 2 * S
    const length = L + box + X
    return {
      length,
      stopS: L,
      exitBoxS: L + box,
      splitS: Infinity,
      pose(s) {
        if (s <= L) return approachPose(s)
        const p = add(stopPoint, mul(d, s - L))
        return { ...p, heading: heading(d) }
      },
    }
  }

  // Turning: quarter circle around the corner point C.
  const outDir = turn === 'right' ? r : mul(r, -1)
  const outRight = rightOf(outDir)
  const exitStart = add(mul(outRight, off), mul(outDir, S))
  const corner = turn === 'right' ? add(mul(r, S), mul(d, -S)) : add(mul(r, -S), mul(d, -S))
  const a = { x: stopPoint.x - corner.x, y: stopPoint.y - corner.y }
  const b = { x: exitStart.x - corner.x, y: exitStart.y - corner.y }
  const radius = Math.hypot(a.x, a.y)
  const arc = (Math.PI / 2) * radius
  const length = L + arc + X
  // Sideways drift after travelling x along the arc is radius·(1 − cos(x/radius)); solve for SPLIT_CLEARANCE.
  const splitS = L + radius * Math.acos(1 - Math.min(1, SPLIT_CLEARANCE / radius))
  return {
    length,
    stopS: L,
    exitBoxS: L + arc,
    splitS,
    pose(s) {
      if (s <= L) return approachPose(s)
      if (s <= L + arc) {
        const phi = ((s - L) / arc) * (Math.PI / 2)
        const c = Math.cos(phi)
        const sn = Math.sin(phi)
        const p = { x: corner.x + a.x * c + b.x * sn, y: corner.y + a.y * c + b.y * sn }
        const t = { x: -a.x * sn + b.x * c, y: -a.y * sn + b.y * c }
        return { ...p, heading: heading(t) }
      }
      const p = add(exitStart, mul(outDir, s - L - arc))
      return { ...p, heading: heading(outDir) }
    },
  }
}
