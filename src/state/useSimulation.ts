import { useCallback, useEffect, useState } from 'react'
import { Simulation } from '../sim/simulation'
import type { Approach, ControlMode, TrafficLevel } from '../sim/types'
import { simulationFrameDelta } from './frameDelta'

export type MapView = ControlMode | 'split'

/**
 * Owns the single Simulation instance and the animation loop.
 * The canvas reads `sim` directly every frame; React panels re-render on `version`
 * (bumped ~8 times per second) so the DOM never re-renders at 60 fps.
 */
export function useSimulation() {
  // One Simulation for the lifetime of the page (lazy useState initialiser runs once).
  const [sim] = useState(() => new Simulation())

  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [view, setView] = useState<MapView>('adaptive')
  const [version, setVersion] = useState(0)
  const bump = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    if (!running) return
    let last = performance.now()
    let lastUi = 0
    let raf = 0
    const loop = (now: number) => {
      const realDt = simulationFrameDelta(now, last)
      // Keep the last valid clock value so one invalid browser timestamp does
      // not poison every later frame.
      if (Number.isFinite(now)) last = now
      // Some browsers can deliver an initial frame with no elapsed time. Do not
      // send a zero/invalid delta into the simulation's positive-step API.
      if (Number.isFinite(realDt) && realDt > 0) {
        sim.advance(realDt * speed, speed >= 5 ? 0.1 : 0.05)
      }
      if (now - lastUi > 120) {
        lastUi = now
        bump()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, speed, sim, bump])

  const act = useCallback(
    (fn: () => void) => {
      fn()
      bump()
    },
    [bump],
  )

  return {
    sim,
    version,
    running,
    speed,
    view,
    setView,
    setSpeed,
    toggleRunning: () => setRunning((r) => !r),
    reset: () => act(() => { sim.reset(); setRunning(false) }),
    startDemo: () => act(() => { sim.startDemo(); setRunning(true) }),
    stopDemo: () => act(() => sim.stopDemo()),
    addCars: (a: Approach, n: number) => act(() => sim.addCars(a, n)),
    clear: (a: Approach) => act(() => sim.clear(a)),
    setTraffic: (l: TrafficLevel) => act(() => sim.setTraffic(l)),
    setFixedGreen: (s: number) => act(() => { sim.fixedGreen = s }),
  }
}
export type SimulationController = ReturnType<typeof useSimulation>
