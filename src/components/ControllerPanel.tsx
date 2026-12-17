import { CONFIG } from '../sim/config'
import type { Engine } from '../sim/engine'
import type { SignalColor } from '../sim/types'
import { explainDecision } from '../ui/explain'
import { roadName } from '../ui/format'
import { ApproachTable } from './ApproachTable'
import { Card } from './Card'

interface PhaseView {
  label: string
  color: SignalColor
  /** 0..1 share of the phase that has elapsed. */
  progress: number
  detail: string
}

function describePhase(engine: Engine): PhaseView {
  const { phase, active, phaseElapsed, plannedGreen, phaseRemaining } = engine
  const left = `${Math.ceil(phaseRemaining)} s`
  switch (phase) {
    case 'green': {
      const road = roadName(active!)
      if (engine.mode === 'adaptive' && phaseRemaining <= 0) {
        return { label: `Green · ${road}`, color: 'green', progress: 1, detail: `Held past the planned ${plannedGreen} s — no other road is waiting` }
      }
      return { label: `Green · ${road}`, color: 'green', progress: phaseElapsed / plannedGreen, detail: `${left} left of ${plannedGreen} s planned` }
    }
    case 'yellow':
      return { label: `Amber · ${roadName(active!)}`, color: 'yellow', progress: phaseElapsed / CONFIG.yellow, detail: `${left} until all red` }
    case 'allred':
      return { label: 'All red · clearing junction', color: 'red', progress: phaseElapsed / CONFIG.allRed, detail: `${left} until the next decision` }
    case 'idle':
      return { label: 'All red · no traffic', color: 'red', progress: 0, detail: 'Waiting for a car to be detected' }
  }
}

export function ControllerPanel({ engine, note }: { engine: Engine; note?: string }) {
  const title = engine.mode === 'adaptive' ? 'Adaptive controller' : 'Fixed-cycle controller'
  const phase = describePhase(engine)
  const pct = Math.round(Math.min(1, Math.max(0, phase.progress)) * 100)

  return (
    <Card title={title} note={note} className="controller">
      <div className="phase">
        <p className="phase__state">
          <span className={`dot dot--lg dot--${phase.color}`} aria-hidden="true" />
          {phase.label}
        </p>
        <div className="progress" role="progressbar" aria-label="Phase progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span className="progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="phase__detail num">{phase.detail}</p>
      </div>

      <div className="why">
        <h3 className="why__title">Why this road?</h3>
        <p className="why__text">{explainDecision(engine)}</p>
      </div>

      <ApproachTable engine={engine} />
    </Card>
  )
}
