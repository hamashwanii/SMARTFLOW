import { CONFIG } from '../sim/config'
import { TRAVEL_DIR, rightOf } from '../sim/geometry'
import type { Approach } from '../sim/types'

/** Half width of one road (two lanes each way → 2 lanes from centre line to kerb). */
export const ROAD_HALF = 2 * CONFIG.laneWidth // 7 m
export const SIDEWALK = 4 // m
export const KERB_RADIUS = 5 // m, large enough that right-turning vehicles clear the corner
export const CROSS_NEAR = 7.5
export const CROSS_FAR = 11.5
export const VIEW = CONFIG.viewRadius

/**
 * Switch the context into an approach's road frame (on top of the world transform):
 * local +x = outward along the road (u, away from the centre),
 * local +y = the inbound vehicles' right-hand side (w). Inbound lanes are w ∈ [0, 7].
 */
export function enterRoadFrame(ctx: CanvasRenderingContext2D, a: Approach) {
  const d = TRAVEL_DIR[a]
  const r = rightOf(d)
  ctx.transform(-d.x, -d.y, r.x, r.y, 0, 0)
}

/** World point for road coordinates (u outward, w toward inbound right side). */
export function roadPoint(a: Approach, u: number, w: number) {
  const d = TRAVEL_DIR[a]
  const r = rightOf(d)
  return { x: -d.x * u + r.x * w, y: -d.y * u + r.y * w }
}
