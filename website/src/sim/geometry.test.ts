import { describe, expect, it } from 'vitest'
import { CONFIG } from './config'
import { getPath, laneOffset, lanesFor, rightOf, TRAVEL_DIR, type Vec } from './geometry'
import { APPROACHES, type Approach, type Turn } from './types'

const TURNS: Turn[] = ['left', 'straight', 'right']
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y
const angleDiff = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
const allPaths = () =>
  APPROACHES.flatMap((approach) => TURNS.flatMap((turn) => lanesFor(turn).map((lane) => ({ approach, turn, lane }))))

/**
 * Where each movement must end up, worked out by hand for right-hand traffic with +y = south.
 * `side` is the half of the outbound road the car must be on.
 */
const EXPECTED: Record<Approach, Record<Exclude<Turn, 'straight'>, { heading: Vec; road: 'N' | 'E' | 'S' | 'W'; side: Vec }>> = {
  // A arrives from the north, driving south (+y). Its lanes are on the west half of the north road.
  A: {
    right: { heading: { x: -1, y: 0 }, road: 'W', side: { x: 0, y: -1 } }, // west, on the north half
    left: { heading: { x: 1, y: 0 }, road: 'E', side: { x: 0, y: 1 } }, // east, on the south half
  },
  // B arrives from the east, driving west.
  B: {
    right: { heading: { x: 0, y: -1 }, road: 'N', side: { x: 1, y: 0 } }, // north, on the east half
    left: { heading: { x: 0, y: 1 }, road: 'S', side: { x: -1, y: 0 } }, // south, on the west half
  },
  // C arrives from the south, driving north (-y).
  C: {
    right: { heading: { x: 1, y: 0 }, road: 'E', side: { x: 0, y: 1 } }, // east, on the south half
    left: { heading: { x: -1, y: 0 }, road: 'W', side: { x: 0, y: -1 } }, // west, on the north half
  },
  // D arrives from the west, driving east.
  D: {
    right: { heading: { x: 0, y: 1 }, road: 'S', side: { x: -1, y: 0 } }, // south, on the west half
    left: { heading: { x: 0, y: -1 }, road: 'N', side: { x: 1, y: 0 } }, // north, on the east half
  },
}
const ROAD_DIR: Record<'N' | 'E' | 'S' | 'W', Vec> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } }

describe('geometry', () => {
  it('drives on the right: every approach lane sits on the right-hand half of its road', () => {
    // A (southbound) must be on the west half, C (northbound) on the east half, etc.
    expect(getPath('A', 0, 'straight').pose(0).x).toBeLessThan(0)
    expect(getPath('C', 0, 'straight').pose(0).x).toBeGreaterThan(0)
    expect(getPath('B', 0, 'straight').pose(0).y).toBeLessThan(0)
    expect(getPath('D', 0, 'straight').pose(0).y).toBeGreaterThan(0)
  })

  it.each(allPaths())('$approach lane $lane $turn: pose is continuous in position and heading', ({ approach, lane, turn }) => {
    const path = getPath(approach, lane, turn)
    expect(path.exitBoxS).toBeGreaterThan(path.stopS)
    expect(path.length).toBeGreaterThan(path.exitBoxS)
    for (let s = 0; s + 0.5 <= path.length; s += 0.5) {
      const p = path.pose(s)
      const q = path.pose(s + 0.5)
      expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.heading)).toBe(true)
      expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeLessThanOrEqual(0.6)
      expect(angleDiff(p.heading, q.heading)).toBeLessThan(0.1)
    }
  })

  it.each(allPaths())('$approach lane $lane $turn: stop line is stopOffset from the centre in its lane', ({ approach, lane, turn }) => {
    const path = getPath(approach, lane, turn)
    const d = TRAVEL_DIR[approach]
    const p = path.pose(path.stopS)
    expect(dot(p, d)).toBeCloseTo(-CONFIG.stopOffset, 6)
    expect(dot(p, rightOf(d))).toBeCloseTo(laneOffset(lane), 6)
    expect(angleDiff(p.heading, Math.atan2(d.y, d.x))).toBeLessThan(1e-6)
    expect(path.stopS).toBeCloseTo(CONFIG.approachLength, 6)
  })

  it.each(APPROACHES.flatMap((a) => ([0, 1] as const).map((lane) => ({ approach: a, lane }))))(
    '$approach lane $lane straight: stays in its lane end to end',
    ({ approach, lane }) => {
      const path = getPath(approach, lane, 'straight')
      const d = TRAVEL_DIR[approach]
      for (let s = 0; s <= path.length; s += 1) {
        const p = path.pose(s)
        expect(dot(p, rightOf(d))).toBeCloseTo(laneOffset(lane), 6)
        expect(angleDiff(p.heading, Math.atan2(d.y, d.x))).toBeLessThan(1e-9)
      }
      // Leaves the box on the far side of the junction.
      expect(dot(path.pose(path.exitBoxS), d)).toBeCloseTo(CONFIG.stopOffset, 6)
    },
  )

  it.each(APPROACHES.flatMap((a) => (['left', 'right'] as const).map((turn) => ({ approach: a, turn }))))(
    '$approach $turn turn: arc starts at the stop line and ends on the correct outbound lane',
    ({ approach, turn }) => {
      const lane = lanesFor(turn)[0]
      const path = getPath(approach, lane, turn)
      const want = EXPECTED[approach][turn]
      const end = path.pose(path.exitBoxS)
      const last = path.pose(path.length)
      // Heading at the end of the arc and on the exit road.
      expect(angleDiff(end.heading, Math.atan2(want.heading.y, want.heading.x))).toBeLessThan(1e-6)
      expect(angleDiff(last.heading, Math.atan2(want.heading.y, want.heading.x))).toBeLessThan(1e-6)
      // Arc ends at the edge of the junction box on the outbound road...
      expect(dot(end, ROAD_DIR[want.road])).toBeCloseTo(CONFIG.stopOffset, 6)
      expect(dot(last, ROAD_DIR[want.road])).toBeCloseTo(CONFIG.stopOffset + CONFIG.exitLength, 6)
      // ...on the half of that road that is on the driver's right, in the matching lane.
      expect(dot(end, want.side)).toBeCloseTo(laneOffset(lane), 6)
      expect(dot(last, want.side)).toBeCloseTo(laneOffset(lane), 6)
      // Right turns hug the near corner, so they are shorter than left turns.
      if (turn === 'right') expect(path.exitBoxS - path.stopS).toBeLessThan(getPath(approach, 0, 'left').exitBoxS - path.stopS)
    },
  )

  it('turning paths leave the shared lane after splitS, straight ones never do', () => {
    for (const { approach, lane, turn } of allPaths()) {
      const path = getPath(approach, lane, turn)
      if (turn === 'straight') {
        expect(path.splitS).toBe(Infinity)
        continue
      }
      expect(path.splitS).toBeGreaterThan(path.stopS)
      expect(path.splitS).toBeLessThan(path.exitBoxS)
      // At splitS the turning path is at least ~one car width sideways from the straight path in the same lane.
      const straight = getPath(approach, lane, 'straight').pose(path.splitS)
      const p = path.pose(path.splitS)
      const d = TRAVEL_DIR[approach]
      expect(Math.abs(dot({ x: p.x - straight.x, y: p.y - straight.y }, rightOf(d)))).toBeGreaterThanOrEqual(2.4)
    }
  })
})
