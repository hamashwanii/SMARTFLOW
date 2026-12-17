import { CONFIG } from '../sim/config'
import { APPROACHES } from '../sim/types'
import type { Approach, SignalColor } from '../sim/types'
import { ROAD_HALF, enterRoadFrame } from './frame'
import { MAP } from './palette'

const LAMPS: Array<{ state: SignalColor; on: string }> = [
  { state: 'red', on: MAP.sigRed },
  { state: 'yellow', on: MAP.sigAmber },
  { state: 'green', on: MAP.sigGreen },
]

/**
 * One signal head per approach on the near-side sidewalk just before the stop line.
 * Drawn "laid down" toward the junction: the lamp faces point back at oncoming traffic,
 * red at the far (junction) end, green nearest the approaching driver.
 * `scale` = CSS px per metre; the head grows at small sizes so the lamps stay legible.
 */
export function drawSignals(
  ctx: CanvasRenderingContext2D,
  signals: Record<Approach, SignalColor>,
  scale: number,
) {
  const k = Math.max(1, 6 / scale)
  const px = 1 / scale
  for (const a of APPROACHES) {
    ctx.save()
    enterRoadFrame(ctx, a)
    const w = ROAD_HALF + 1.25 * k // centre line of the head, on the sidewalk
    const u0 = CONFIG.stopOffset + 0.5 // junction end of the head
    const lampR = 0.46 * k
    const pitch = 1.2 * k
    const len = pitch * 3 + 0.2 * k
    const wid = 1.4 * k

    // Pole foot and short bracket on the kerb-far side.
    ctx.fillStyle = MAP.pole
    ctx.beginPath()
    ctx.arc(u0 + len + 0.45 * k, w, 0.3 * k, 0, Math.PI * 2)
    ctx.fill()

    // Housing with a thin backplate rim.
    ctx.beginPath()
    ctx.roundRect(u0 - 0.12 * k, w - wid / 2 - 0.12 * k, len + 0.24 * k, wid + 0.24 * k, 0.45 * k)
    ctx.fillStyle = '#2b2e33'
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(u0, w - wid / 2, len, wid, 0.35 * k)
    ctx.fillStyle = MAP.housing
    ctx.fill()

    const state = signals[a]
    LAMPS.forEach((lamp, i) => {
      const cu = u0 + 0.1 * k + pitch * (i + 0.5)
      const lit = lamp.state === state
      ctx.beginPath()
      ctx.arc(cu, w, lampR, 0, Math.PI * 2)
      ctx.fillStyle = lit ? lamp.on : MAP.lampOff
      ctx.fill()
      if (lit) {
        // A faint same-colour ring, no blur.
        ctx.beginPath()
        ctx.arc(cu, w, lampR + 0.22 * k, 0, Math.PI * 2)
        ctx.globalAlpha = 0.3
        ctx.lineWidth = Math.max(px, 0.14 * k)
        ctx.strokeStyle = lamp.on
        ctx.stroke()
        ctx.globalAlpha = 1
      }
    })
    ctx.restore()
  }
}
