import { useEffect, useRef } from 'react'
import { SPEEDS } from '../sim/config'
import type { MapView, SimulationController } from '../state/useSimulation'

const VIEWS: MapView[] = ['adaptive', 'fixed', 'split']

/**
 * Optional URL switches for presenting and for screenshots:
 * `?autoplay=1` starts running on load, `?view=split|fixed`, `?speed=5`.
 */
export function useUrlOptions(ctl: SimulationController) {
  const applied = useRef(false)

  useEffect(() => {
    // StrictMode runs effects twice in development; apply once.
    if (applied.current) return
    applied.current = true

    const params = new URLSearchParams(window.location.search)
    const view = params.get('view') as MapView | null
    if (view && VIEWS.includes(view)) ctl.setView(view)
    const speed = Number(params.get('speed'))
    if ((SPEEDS as readonly number[]).includes(speed)) ctl.setSpeed(speed)
    if (params.get('autoplay') === '1' && !ctl.running) ctl.toggleRunning()
  }, [ctl])
}
