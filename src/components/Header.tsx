import type { SimulationController } from '../state/useSimulation'
import { clock } from '../ui/format'
import { Settings } from './Settings'
import { SignalGlyph } from './Signal'

export function Header({ ctl }: { ctl: SimulationController }) {
  const { sim, running } = ctl
  const status = sim.demo ? (running ? 'Guided demo' : 'Demo paused') : running ? 'Running' : 'Paused'
  const tone = running ? 'live' : 'idle'

  return (
    <header className="header">
      <div className="brand">
        <SignalGlyph />
        <div>
          <h1 className="brand__name">SmartFlow</h1>
          <p className="brand__sub">Adaptive traffic signal control · simulation</p>
        </div>
      </div>

      <div className="header__controls">
        <div className="clock" aria-label="Simulated time">
          <span className="clock__label">Sim time</span>
          <span className="clock__value num">{clock(sim.time)}</span>
        </div>
        <span className={`chip chip--${tone}`} role="status">
          <span className="chip__dot" aria-hidden="true" />
          {status}
        </span>
        <button type="button" className="btn btn--primary" onClick={ctl.toggleRunning}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button type="button" className="btn" onClick={ctl.reset}>
          Reset
        </button>
        <Settings />
      </div>
    </header>
  )
}
