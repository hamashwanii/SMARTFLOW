import { CONFIG } from '../sim/config'
import { APPROACHES } from '../sim/types'
import { CROSS_FAR, CROSS_NEAR, KERB_RADIUS, ROAD_HALF, SIDEWALK, VIEW, enterRoadFrame } from './frame'
import { MAP } from './palette'

const EDGE = VIEW + 12 // draw a little past the visible square
const LW = CONFIG.laneWidth
const STOP = CONFIG.stopOffset

/** Per-quadrant layout so the four corners don't look stamped. Coordinates are in the
 *  SE-quadrant frame (x, y ≥ block start), rotated into place. */
const LOTS: Array<{ buildings: Array<[number, number, number, number]>; trees: number[][] }> = [
  {
    buildings: [[13, 13, 16, 12], [31, 13, 14, 12], [13, 27, 12, 22], [47, 13, 20, 16]],
    trees: [[24, 1], [36, 1], [48, 1], [26, 0], [40, 0]],
  },
  {
    buildings: [[13, 13, 22, 10], [37, 13, 12, 18], [13, 25, 10, 14], [51, 13, 16, 12]],
    trees: [[22, 1], [34, 1], [46, 1], [24, 0], [36, 0], [48, 0]],
  },
  {
    buildings: [[13, 13, 12, 18], [27, 13, 18, 10], [13, 33, 12, 14], [47, 13, 18, 20]],
    trees: [[28, 1], [42, 1], [22, 0], [34, 0], [46, 0]],
  },
  {
    buildings: [[13, 13, 18, 14], [33, 13, 12, 12], [13, 29, 14, 16], [47, 13, 20, 12]],
    trees: [[23, 1], [37, 1], [24, 0], [38, 0], [50, 0]],
  },
]

/**
 * Draws the static scene (ground, blocks, asphalt, markings) in world coordinates.
 * The caller must already have set the world transform (metres → device pixels).
 * `px` = size of one CSS pixel in metres, for hairlines.
 */
export function drawStatic(ctx: CanvasRenderingContext2D, px: number) {
  ctx.fillStyle = MAP.ground
  ctx.fillRect(-EDGE, -EDGE, EDGE * 2, EDGE * 2)

  const H = ROAD_HALF
  const R = KERB_RADIUS
  const B = H + SIDEWALK // block starts here

  // City blocks + street trees, one quadrant at a time (SE frame rotated by k·90°).
  for (let k = 0; k < 4; k++) {
    ctx.save()
    ctx.rotate((k * Math.PI) / 2)
    ctx.fillStyle = MAP.block
    ctx.strokeStyle = MAP.kerb
    ctx.lineWidth = Math.max(0.2, px)
    ctx.beginPath()
    ctx.roundRect(B, B, EDGE - B, EDGE - B, [2.2, 0, 0, 0])
    ctx.fill()
    ctx.stroke()

    const lot = LOTS[k]
    ctx.fillStyle = MAP.building
    ctx.lineWidth = px
    for (const [x, y, w, h] of lot.buildings) {
      ctx.beginPath()
      ctx.rect(x, y, w, h)
      ctx.fill()
      ctx.stroke()
    }

    // Street trees on the sidewalk: [distance along road, which side road (0 = x-axis road, 1 = y-axis road)].
    for (const [along, side] of lot.trees) {
      const tx = side === 1 ? H + SIDEWALK / 2 + 0.2 : along
      const ty = side === 1 ? along : H + SIDEWALK / 2 + 0.2
      ctx.beginPath()
      ctx.arc(tx, ty, 1.45, 0, Math.PI * 2)
      ctx.fillStyle = MAP.tree
      ctx.fill()
      ctx.lineWidth = px
      ctx.strokeStyle = MAP.treeEdge
      ctx.stroke()
    }
    ctx.restore()
  }

  // Asphalt: the two road strips plus a fillet in each corner.
  ctx.fillStyle = MAP.asphalt
  ctx.fillRect(-H, -EDGE, H * 2, EDGE * 2)
  ctx.fillRect(-EDGE, -H, EDGE * 2, H * 2)
  for (let k = 0; k < 4; k++) {
    ctx.save()
    ctx.rotate((k * Math.PI) / 2)
    ctx.beginPath()
    ctx.moveTo(H, H + R)
    ctx.lineTo(H, H)
    ctx.lineTo(H + R, H)
    ctx.arc(H + R, H + R, R, -Math.PI / 2, Math.PI, true)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  // Junction box, a shade lighter.
  ctx.fillStyle = MAP.box
  ctx.fillRect(-H, -H, H * 2, H * 2)

  // Kerb line along every road edge, round the corners.
  ctx.strokeStyle = MAP.kerb
  ctx.lineWidth = 0.32
  for (let k = 0; k < 4; k++) {
    ctx.save()
    ctx.rotate((k * Math.PI) / 2)
    ctx.beginPath()
    ctx.moveTo(H + 0.16, EDGE)
    ctx.lineTo(H + 0.16, H + R)
    ctx.arc(H + R, H + R, R - 0.16, Math.PI, -Math.PI / 2, false)
    ctx.lineTo(EDGE, H + 0.16)
    ctx.stroke()
    ctx.restore()
  }

  // Markings, approach by approach in its own road frame.
  for (const a of APPROACHES) {
    ctx.save()
    enterRoadFrame(ctx, a)
    drawApproachMarkings(ctx)
    ctx.restore()
  }
}

function drawApproachMarkings(ctx: CanvasRenderingContext2D) {
  const H = ROAD_HALF
  ctx.fillStyle = MAP.marking

  // Stop line across the inbound half, right in front of where vehicles stop.
  ctx.fillRect(STOP - 0.45, 0.25, 0.45, H - 0.45)

  // Double solid centre line.
  ctx.fillRect(STOP, -0.28, EDGE - STOP, 0.13)
  ctx.fillRect(STOP, 0.15, EDGE - STOP, 0.13)

  // Inbound divider: solid on the approach to the stop line, dashed further out.
  const solidTo = STOP + 18
  ctx.fillRect(STOP, LW - 0.07, solidTo - STOP, 0.14)
  for (let u = solidTo + 3; u < EDGE; u += 9) ctx.fillRect(u, LW - 0.07, 3, 0.14)
  // Outbound divider: dashed all the way from the crosswalk.
  for (let u = CROSS_FAR + 1.5; u < EDGE; u += 9) ctx.fillRect(u, -LW - 0.07, 3, 0.14)

  // Zebra crosswalk spanning the whole carriageway.
  const stripe = 0.55
  const gap = 0.6
  for (let w = -H + 0.45; w + stripe <= H - 0.3; w += stripe + gap) {
    ctx.fillRect(CROSS_NEAR, w, CROSS_FAR - CROSS_NEAR, stripe)
  }

  // Lane arrows: lane 0 = left + straight, lane 1 = straight + right.
  ctx.globalAlpha = 0.85
  drawArrow(ctx, STOP + 7, LW * 0.5, -1)
  drawArrow(ctx, STOP + 7, LW * 1.5, 1)
  ctx.globalAlpha = 1
}

/**
 * A combined straight + turn arrow painted on the lane, head toward the junction (−u).
 * side = −1 for left (−w), +1 for right (+w).
 */
function drawArrow(ctx: CanvasRenderingContext2D, u0: number, w: number, side: number) {
  const stemW = 0.26
  const head = u0
  const tail = u0 + 5.4
  // Straight stem and head.
  ctx.fillRect(head + 1.4, w - stemW / 2, tail - head - 1.4, stemW)
  ctx.beginPath()
  ctx.moveTo(head, w)
  ctx.lineTo(head + 1.5, w - 0.6)
  ctx.lineTo(head + 1.5, w + 0.6)
  ctx.closePath()
  ctx.fill()
  // Turn branch: leaves the stem behind the head and bends toward the turn side.
  const bu = head + 2.2 // u of the sideways head
  ctx.strokeStyle = MAP.marking
  ctx.lineWidth = stemW
  ctx.lineCap = 'butt'
  ctx.beginPath()
  ctx.moveTo(head + 4.0, w)
  ctx.quadraticCurveTo(bu, w, bu, w + side * 0.55)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(bu, w + side * 1.35)
  ctx.lineTo(bu - 0.55, w + side * 0.5)
  ctx.lineTo(bu + 0.55, w + side * 0.5)
  ctx.closePath()
  ctx.fill()
}

/** Render the static layer into an offscreen canvas at device resolution. */
export function renderStaticLayer(cssSize: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(cssSize * dpr))
  c.height = c.width
  const ctx = c.getContext('2d')
  if (!ctx) return c
  const scale = cssSize / (2 * VIEW) // CSS px per metre
  const k = scale * dpr
  ctx.setTransform(k, 0, 0, k, c.width / 2, c.height / 2)
  drawStatic(ctx, 1 / scale)
  return c
}
