import { APPROACH_INFO } from '../sim/config'
import { APPROACHES } from '../sim/types'
import type { Approach, ApproachState } from '../sim/types'
import { ROAD_HALF, VIEW } from './frame'
import { FONT, MAP } from './palette'

const H = 20 // chip height, CSS px
const PAD = 7
const EDGE = 10 // inset from the canvas edge
const GAP = 4 // between stacked chips
const ROAD_GAP = 6 // between chip and the kerb

interface ChipStyle {
  color: string
  weight: number
}

// Getters so a theme change is picked up on the next frame.
const MAIN: ChipStyle = { get color() { return MAP.ink }, weight: 600 }
const SUB: ChipStyle = { get color() { return MAP.ink2 }, weight: 500 }

function setFont(ctx: CanvasRenderingContext2D, s: ChipStyle) {
  ctx.font = `${s.weight} 11.5px ${FONT}`
}

function chipWidth(ctx: CanvasRenderingContext2D, text: string, s: ChipStyle) {
  setFont(ctx, s)
  return Math.ceil(ctx.measureText(text).width) + PAD * 2
}

function chip(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, s: ChipStyle) {
  const w = chipWidth(ctx, text, s)
  const rx = Math.round(x) + 0.5
  const ry = Math.round(y) + 0.5
  ctx.beginPath()
  ctx.roundRect(rx, ry, w, H, 6)
  ctx.fillStyle = MAP.card
  ctx.fill()
  ctx.lineWidth = 1
  ctx.strokeStyle = MAP.line
  ctx.stroke()
  ctx.fillStyle = s.color
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(text, rx + PAD - 0.5, ry + H / 2 + 0.5)
}

/**
 * Approach labels and backlog chips in screen space (CSS px; caller sets the dpr transform).
 * Each label sits on the sidewalk next to the inbound lanes, at the road's outer edge.
 */
export function drawLabels(
  ctx: CanvasRenderingContext2D,
  size: number,
  approaches: Record<Approach, ApproachState>,
  caption: string | undefined,
) {
  const scale = size / (2 * VIEW)
  const c = size / 2
  const kerb = ROAD_HALF * scale + ROAD_GAP

  for (const a of APPROACHES) {
    const lines: Array<[string, ChipStyle]> = [[`${a} · ${APPROACH_INFO[a].compass}`, MAIN]]
    const backlog = approaches[a]?.backlog ?? 0
    if (backlog > 0) lines.push([`+${backlog} beyond view`, SUB])

    lines.forEach(([text, style], i) => {
      const w = chipWidth(ctx, text, style)
      const step = i * (H + GAP)
      let x = 0
      let y = 0
      switch (a) {
        case 'A': // north road, inbound on the west half: chips left of the road, top edge
          x = c - kerb - w
          y = EDGE + step
          break
        case 'C': // south road, inbound on the east half: right of the road, bottom edge
          x = c + kerb
          y = size - EDGE - H - step
          break
        case 'B': // east road, inbound on the north half: above the road, right edge
          x = size - EDGE - w
          y = c - kerb - H - step
          break
        case 'D': // west road, inbound on the south half: below the road, left edge
          x = EDGE
          y = c + kerb + step
          break
      }
      chip(ctx, x, y, text, style)
    })
  }

  if (caption) chip(ctx, EDGE, EDGE, caption, MAIN)
}
