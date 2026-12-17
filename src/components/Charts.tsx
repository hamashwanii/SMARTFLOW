import type { HistoryPoint } from '../sim/types'
import { Card } from './Card'
import { LineChart, type Series } from './LineChart'

const WINDOW = 300

function Legend() {
  return (
    <div className="chart-legend" aria-hidden="true">
      <span className="chart-legend__item">
        <span className="swatch swatch--adaptive" /> Adaptive
      </span>
      <span className="chart-legend__item">
        <span className="swatch swatch--fixed" /> Fixed cycle
      </span>
    </div>
  )
}

function pair(adaptive: (number | null)[], fixed: (number | null)[]): Series[] {
  return [
    { label: 'Fixed cycle', color: 'var(--fixed)', values: fixed },
    { label: 'Adaptive', color: 'var(--accent)', values: adaptive },
  ]
}

/** Two time series charts over the last five simulated minutes, sampled once per second. */
export function Charts({ history }: { history: HistoryPoint[] }) {
  const points = history.slice(-WINDOW)
  const times = points.map((p) => p.t)

  return (
    <div className="charts">
      <Card title="Cars waiting" note="Vehicles queued on all four roads" actions={<Legend />}>
        <LineChart
          title="Cars waiting"
          times={times}
          series={pair(
            points.map((p) => p.waitingAdaptive),
            points.map((p) => p.waitingFixed),
          )}
          formatY={(v) => String(Math.round(v))}
        />
      </Card>
      <Card title="Average wait" note="Completed trips, seconds" actions={<Legend />}>
        <LineChart
          title="Average wait, completed trips"
          times={times}
          series={pair(
            points.map((p) => p.avgWaitAdaptive),
            points.map((p) => p.avgWaitFixed),
          )}
          formatY={(v) => `${Math.round(v)} s`}
        />
      </Card>
    </div>
  )
}
