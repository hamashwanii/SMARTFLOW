import type { Engine } from '../sim/engine'
import { int, seconds } from '../ui/format'

interface Kpi {
  label: string
  value: string
  hint?: string
}

function kpisFor(engine: Engine): Kpi[] {
  const { stats } = engine
  return [
    { label: 'Cars arrived', value: int(stats.generated), hint: stats.removed > 0 ? `${int(stats.removed)} cleared by hand` : undefined },
    { label: 'Cars through', value: int(stats.processed) },
    { label: 'Waiting now', value: int(engine.waitingNow) },
    {
      label: 'Average wait',
      value: seconds(engine.averageWait),
      hint: engine.averageWait === null ? 'after first car clears' : 'completed trips',
    },
    { label: 'Longest wait', value: seconds(stats.maxWait) },
    { label: 'Signal changes', value: int(stats.lightChanges) },
    { label: 'Average green', value: seconds(engine.averageGreen) },
  ]
}

export function KpiStrip({ engine }: { engine: Engine }) {
  const name = engine.mode === 'adaptive' ? 'Adaptive controller' : 'Fixed-cycle controller'
  return (
    <section className="card kpis" aria-label={`Key figures, ${name}`}>
      <p className="kpis__caption">{name}</p>
      <dl className="kpis__grid">
        {kpisFor(engine).map((k) => (
          <div key={k.label} className="kpi">
            <dt className="kpi__label">{k.label}</dt>
            <dd className="kpi__value num">{k.value}</dd>
            {k.hint && <dd className="kpi__hint">{k.hint}</dd>}
          </div>
        ))}
      </dl>
    </section>
  )
}
