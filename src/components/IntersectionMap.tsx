import { useEffect, useRef } from 'react'
import type { Engine } from '../sim/engine'
import { renderStaticLayer } from '../render/background'
import { mapTheme } from '../render/palette'
import { VIEW } from '../render/frame'
import { drawLabels } from '../render/labels'
import { drawSignals } from '../render/signals'
import { drawVehicles } from '../render/vehicles'

export interface IntersectionMapProps {
  /** Junction to draw. The map animates itself with requestAnimationFrame by reading this object. */
  engine: Engine
  /** Optional caption drawn in the corner, e.g. "Adaptive" in split view. */
  caption?: string
  className?: string
}

/**
 * Top-down 2D canvas of the junction. Static scenery is cached offscreen and rebuilt only
 * on resize; vehicles, signals and labels are redrawn every animation frame straight from
 * the (mutable) engine object.
 */
export function IntersectionMap({ engine, caption, className }: IntersectionMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef(engine)
  const captionRef = useRef(caption)

  useEffect(() => {
    engineRef.current = engine
    captionRef.current = caption
  }, [engine, caption])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!wrap || !canvas || !ctx) return

    let size = 0
    let dpr = 1
    let bg: HTMLCanvasElement | null = null
    let bgTheme = mapTheme.version
    let raf = 0

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motion.matches
    const onMotion = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches
    }
    motion.addEventListener('change', onMotion)

    const resize = () => {
      const w = Math.floor(wrap.clientWidth)
      const r = window.devicePixelRatio || 1
      if (w === size && r === dpr && bg) return
      size = w
      dpr = r
      if (size <= 0) return
      canvas.width = Math.round(size * dpr)
      canvas.height = canvas.width
      bg = renderStaticLayer(size, dpr)
      bgTheme = mapTheme.version
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    resize()

    const frame = () => {
      raf = requestAnimationFrame(frame)
      if ((window.devicePixelRatio || 1) !== dpr) resize()
      if (size <= 0 || !bg) return
      if (bgTheme !== mapTheme.version) {
        bg = renderStaticLayer(size, dpr)
        bgTheme = mapTheme.version
      }
      const eng = engineRef.current
      const scale = size / (2 * VIEW) // CSS px per metre
      const k = scale * dpr

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(bg, 0, 0)

      ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2)
      drawVehicles(ctx, eng.vehicles, { px: 1 / scale, time: eng.time, reducedMotion })
      drawSignals(ctx, eng.signals, scale)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawLabels(ctx, size, eng.approaches, captionRef.current)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      motion.removeEventListener('change', onMotion)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', overflow: 'hidden' }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Top-down view of the junction${caption ? `, ${caption}` : ''}`}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  )
}
