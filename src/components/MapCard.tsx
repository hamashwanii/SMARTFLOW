import { SPEEDS } from '../sim/config'
import type { MapView, SimulationController } from '../state/useSimulation'
import { IntersectionMap } from './IntersectionMap'
import { Segmented } from './Segmented'
import { SignalDot } from './Signal'

const VIEW_OPTIONS: { value: MapView; label: string }[] = [
  { value: 'adaptive', label: 'Adaptive' },
  { value: 'fixed', label: 'Fixed cycle' },
  { value: 'split', label: 'Side by side' },
]
const SPEED_OPTIONS = SPEEDS.map((s) => ({ value: s as number, label: `${s}×` }))

export function MapCard({ ctl }: { ctl: SimulationController }) {
  const { sim, view } = ctl

  return (
    <section className="card map-card" aria-label="Junction map">
      <div className="map-card__toolbar">
        <Segmented label="Map view" options={VIEW_OPTIONS} value={view} onChange={ctl.setView} />
        <div className="toolbar-group">
          <span className="toolbar-label" aria-hidden="true">
            Speed
          </span>
          <Segmented label="Simulation speed" options={SPEED_OPTIONS} value={ctl.speed} onChange={ctl.setSpeed} />
        </div>
      </div>

      {view === 'split' ? (
        <div className="map-split">
          <IntersectionMap engine={sim.adaptive} caption="Adaptive" />
          <IntersectionMap engine={sim.fixed} caption="Fixed cycle" />
        </div>
      ) : (
        <IntersectionMap engine={sim.engine(view)} />
      )}

      <footer className="legend">
        <SignalDot color="green" label />
        <SignalDot color="yellow" label />
        <SignalDot color="red" label />
        <span className="legend__note">Same arrivals feed both controllers</span>
      </footer>
    </section>
  )
}
