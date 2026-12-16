import { getPath } from '../sim/geometry'
import type { Vehicle } from '../sim/types'
import { VIEW } from './frame'
import { MAP, luminance, shade } from './palette'

const MARGIN = 8 // metres beyond the view edge we still draw (long buses)
const INDICATE_BEFORE = 35 // metres before the stop line the indicator comes on

export interface VehicleDrawOpts {
  /** Size of one CSS pixel in metres. */
  px: number
  /** Simulation time, seconds (drives the blink). */
  time: number
  reducedMotion: boolean
}

interface Placed {
  v: Vehicle
  x: number
  y: number
  h: number
  indicate: boolean
}

const scratch: Placed[] = []

/** Draw every visible vehicle. Expects the world transform (metres) to be active. */
export function drawVehicles(ctx: CanvasRenderingContext2D, vehicles: readonly Vehicle[], o: VehicleDrawOpts) {
  scratch.length = 0
  const lim = VIEW + MARGIN
  for (const v of vehicles) {
    const path = getPath(v.approach, v.lane, v.turn)
    const p = path.pose(v.s - v.length / 2)
    if (p.x < -lim || p.x > lim || p.y < -lim || p.y > lim) continue
    const indicate = v.turn !== 'straight' && v.s > path.stopS - INDICATE_BEFORE && v.s - v.length < path.exitBoxS
    scratch.push({ v, x: p.x, y: p.y, h: p.heading, indicate })
  }
  if (scratch.length === 0) return

  const base = ctx.getTransform()
  const k = base.a // device px per metre (the world transform has no rotation)
  if (k !== spriteScale) {
    sprites.clear()
    spriteScale = k
  }

  // Soft drop shadows first; light from the top-left so they fall down-right in world space.
  for (const it of scratch) {
    const v = it.v
    const sh = getShadow(v, k)
    const c = Math.cos(it.h) * k
    const s = Math.sin(it.h) * k
    ctx.setTransform(c, s, -s, c, base.e + (it.x + 0.3) * k, base.f + (it.y + 0.45) * k)
    const pw = v.length / 2 + SPAD
    const ph = v.width / 2 + SPAD
    ctx.drawImage(sh, -pw, -ph, pw * 2, ph * 2)
  }

  // Bodies come from a sprite cache (one bitmap per look), stamped with a single
  // setTransform + drawImage each, so 250 vehicles stay cheap.
  const blinkOn = o.reducedMotion || Math.floor(o.time * 3) % 2 === 0
  for (const it of scratch) {
    const v = it.v
    const braking = v.acc < -0.8 || v.v < 0.3
    const ind = it.indicate && blinkOn ? (v.turn === 'left' ? -1 : 1) : 0
    const sprite = getSprite(v, braking, ind, k, o.px)
    const c = Math.cos(it.h) * k
    const s = Math.sin(it.h) * k
    ctx.setTransform(c, s, -s, c, base.e + it.x * k, base.f + it.y * k)
    const pw = v.length / 2 + PAD
    const ph = v.width / 2 + PAD
    ctx.drawImage(sprite, -pw, -ph, pw * 2, ph * 2)
  }
  ctx.setTransform(base)
}

const PAD = 0.3 // metres of transparent margin round each sprite (mirrors, outline)
const sprites = new Map<string, HTMLCanvasElement>()
let spriteScale = 0

function getSprite(v: Vehicle, braking: boolean, ind: number, k: number, px: number): HTMLCanvasElement {
  const key = `${v.kind}${v.color}${v.length}${v.width}${braking ? 1 : 0}${ind}`
  const hit = sprites.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil((v.length + PAD * 2) * k))
  c.height = Math.max(1, Math.ceil((v.width + PAD * 2) * k))
  const g = c.getContext('2d')
  if (g) {
    g.setTransform(c.width / (v.length + PAD * 2), 0, 0, c.height / (v.width + PAD * 2), c.width / 2, c.height / 2)
    if (v.kind === 'bus') drawBus(g, v, px)
    else drawCar(g, v, px)
    lamps(g, v, braking, ind)
  }
  if (sprites.size > 400) sprites.clear()
  sprites.set(key, c)
  return c
}

const SPAD = 0.6 // shadow sprite margin, metres

/** A soft shadow silhouette for a vehicle size: two stacked low-alpha rounded rects. */
function getShadow(v: Vehicle, k: number): HTMLCanvasElement {
  const key = `shadow${v.length}${v.width}`
  const hit = sprites.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  const Lp = v.length + SPAD * 2
  const Wp = v.width + SPAD * 2
  c.width = Math.max(1, Math.ceil(Lp * k))
  c.height = Math.max(1, Math.ceil(Wp * k))
  const g = c.getContext('2d')
  if (g) {
    g.setTransform(c.width / Lp, 0, 0, c.height / Wp, c.width / 2, c.height / 2)
    g.fillStyle = 'rgba(12,14,18,0.11)'
    for (const grow of [0.42, 0.14]) {
      g.beginPath()
      g.roundRect(-v.length / 2 - grow, -v.width / 2 - grow, v.length + grow * 2, v.width + grow * 2, 0.5 + grow)
      g.fill()
    }
  }
  sprites.set(key, c)
  return c
}

function drawCar(ctx: CanvasRenderingContext2D, v: Vehicle, px: number) {
  const L = v.length
  const W = v.width
  const hl = L / 2
  const hw = W / 2
  const suv = v.kind === 'suv'
  const dark = luminance(v.color) < 0.3
  const f = L / 4.4

  // Body
  ctx.beginPath()
  ctx.roundRect(-hl, -hw, L, W, [0.62, 0.62, 0.5, 0.5].map((r) => r * (suv ? 0.8 : 1)))
  ctx.fillStyle = v.color
  ctx.fill()
  ctx.lineWidth = px
  ctx.strokeStyle = shade(v.color, dark ? 0.14 : -0.22)
  ctx.stroke()

  // Mirrors
  ctx.fillStyle = shade(v.color, -0.12)
  const mx = hl - 1.55 * f
  ctx.fillRect(mx, -hw - 0.16, 0.2, 0.18)
  ctx.fillRect(mx, hw - 0.02, 0.2, 0.18)

  // Glasshouse: windscreen, side glass, rear window in one dark shape.
  const gFront = hl - (suv ? 1.0 : 1.1) * f
  const gRear = -hl + (suv ? 0.35 : 0.62) * f
  const gw = W * 0.8
  ctx.beginPath()
  ctx.roundRect(gRear, -gw / 2, gFront - gRear, gw, [0.35, 0.5, 0.5, 0.35])
  ctx.fillStyle = MAP.glass
  ctx.fill()

  // Roof panel in body colour, a touch lighter so it reads as the highest surface.
  const rFront = gFront - 0.72 * f
  const rRear = gRear + (suv ? 0.35 : 0.48) * f
  const rw = W * 0.68
  ctx.beginPath()
  ctx.roundRect(rRear, -rw / 2, rFront - rRear, rw, 0.28)
  ctx.fillStyle = shade(v.color, dark ? 0.08 : 0.06)
  ctx.fill()
  if (suv) {
    // Roof rails
    ctx.fillStyle = shade(v.color, dark ? 0.25 : -0.3)
    ctx.fillRect(rRear + 0.15, -rw / 2 + 0.06, rFront - rRear - 0.3, 0.09)
    ctx.fillRect(rRear + 0.15, rw / 2 - 0.15, rFront - rRear - 0.3, 0.09)
  }
}

function drawBus(ctx: CanvasRenderingContext2D, v: Vehicle, px: number) {
  const L = v.length
  const W = v.width
  const hl = L / 2
  const hw = W / 2

  ctx.beginPath()
  ctx.roundRect(-hl, -hw, L, W, 0.4)
  ctx.fillStyle = v.color
  ctx.fill()
  ctx.lineWidth = px
  ctx.strokeStyle = shade(v.color, -0.25)
  ctx.stroke()

  // Side window bands and the wide windscreen.
  ctx.fillStyle = MAP.glass
  ctx.fillRect(-hl + 0.9, -hw + 0.08, L - 1.6, 0.22)
  ctx.fillRect(-hl + 0.9, hw - 0.3, L - 1.6, 0.22)
  ctx.beginPath()
  ctx.roundRect(hl - 0.55, -hw + 0.12, 0.42, W - 0.24, 0.12)
  ctx.fill()

  // Light roof with two AC units.
  ctx.beginPath()
  ctx.roundRect(-hl + 0.35, -hw + 0.36, L - 1.05, W - 0.72, 0.25)
  ctx.fillStyle = MAP.busRoof
  ctx.fill()
  ctx.lineWidth = px
  ctx.strokeStyle = shade(MAP.busRoof, -0.1)
  ctx.stroke()
  for (const ax of [hl * 0.35, -hl * 0.45]) {
    ctx.beginPath()
    ctx.roundRect(ax - 0.85, -0.62, 1.7, 1.24, 0.18)
    ctx.fillStyle = MAP.busAc
    ctx.fill()
    ctx.strokeStyle = MAP.busAcEdge
    ctx.stroke()
    // Fan grille lines
    ctx.fillStyle = MAP.busAcEdge
    ctx.fillRect(ax - 0.5, -0.3, 1.0, 0.07)
    ctx.fillRect(ax - 0.5, 0.23, 1.0, 0.07)
  }
  // Rear engine grille
  ctx.fillStyle = shade(v.color, -0.3)
  ctx.fillRect(-hl + 0.12, -0.7, 0.14, 1.4)
}

/** Headlights, tail/brake lights and the indicator, in the vehicle's local frame. */
function lamps(ctx: CanvasRenderingContext2D, v: Vehicle, braking: boolean, indicatorSide: number) {
  const hl = v.length / 2
  const hw = v.width / 2
  const inset = v.kind === 'bus' ? 0.28 : 0.2
  // Headlights
  ctx.fillStyle = MAP.headlight
  ctx.fillRect(hl - 0.16, -hw + inset, 0.14, 0.42)
  ctx.fillRect(hl - 0.16, hw - inset - 0.42, 0.14, 0.42)
  // Tail lights
  ctx.fillStyle = braking ? MAP.tailBrake : MAP.tailOff
  const tw = braking ? 0.2 : 0.14
  ctx.fillRect(-hl + 0.02, -hw + inset, tw, 0.46)
  ctx.fillRect(-hl + 0.02, hw - inset - 0.46, tw, 0.46)
  // Indicator on the turn side (left = −y in the local frame, right-hand traffic).
  if (indicatorSide !== 0) {
    const y = indicatorSide < 0 ? -hw - 0.04 : hw - 0.26
    ctx.fillStyle = MAP.indicator
    ctx.fillRect(hl - 0.42, y, 0.34, 0.3)
    ctx.fillRect(-hl + 0.06, y, 0.34, 0.3)
  }
}
