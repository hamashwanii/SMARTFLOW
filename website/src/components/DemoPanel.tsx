import { DEMO_STAGES, DEMO_STAGE_SECONDS } from '../sim/simulation'
import type { SimulationController } from '../state/useSimulation'

/** Starts the scripted demo and shows which stage is playing. */
export function DemoPanel({ ctl }: { ctl: SimulationController }) {
  const { demo } = ctl.sim

  if (!demo) {
    return (
      <div className="demo">
        <div>
          <p className="demo__title">Guided demo</p>
          <p className="field__hint">
            Resets the run and plays {DEMO_STAGES.length} scripted scenes of {DEMO_STAGE_SECONDS} s each.
          </p>
        </div>
        <button type="button" className="btn" onClick={ctl.startDemo}>
          Start guided demo
        </button>
      </div>
    )
  }

  const stage = DEMO_STAGES[demo.stage]
  const elapsed = 1 - demo.remaining / DEMO_STAGE_SECONDS
  const pct = Math.round(Math.min(1, Math.max(0, elapsed)) * 100)

  return (
    <div className="demo demo--active" aria-live="polite">
      <div className="demo__head">
        <p className="demo__step num">
          Stage {demo.stage + 1} of {DEMO_STAGES.length} · {Math.ceil(demo.remaining)} s left
        </p>
        <button type="button" className="btn btn--small" onClick={ctl.stopDemo}>
          Exit demo
        </button>
      </div>
      <p className="demo__title">{stage.title}</p>
      <p className="demo__detail">{stage.detail}</p>
      <div className="progress progress--thin" role="progressbar" aria-label="Stage progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <span className="progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
