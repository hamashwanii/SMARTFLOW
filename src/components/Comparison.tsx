import type { Engine } from '../sim/engine'
import type { Simulation } from '../sim/simulation'
import { int, seconds } from '../ui/format'
import { Card } from './Card'

/** Minimum completed trips on each side before we draw a conclusion. */
const MIN_TRIPS = 10

interface Metric {
  label: string
  /** Which direction is good, for the caption. */
  better: 'lower' | 'higher'
  read(e: Engine): number | null
  format(v: number | null): string
}

const METRICS: Metric[] = [
  { label: 'Average wait', better: 'lower', read: (e) => e.averageWait, format: (v) => seconds(v) },
  { label: 'Waiting now', better: 'lower', read: (e) => e.waitingNow, format: (v) => (v === null ? '—' : int(v)) },
  { label: 'Cars through', better: 'higher', read: (e) => e.stats.processed, format: (v) => (v === null ? '—' : int(v)) },
  { label: 'Longest wait', better: 'lower', read: (e) => e.stats.maxWait, format: (v) => seconds(v) },
]

/** One honest sentence about average wait, or a note that there isn't enough data yet. */
function headline(sim: Simulation): string {
  const { adaptive, fixed } = sim
  const trips = Math.min(adaptive.stats.processed, fixed.stats.processed)
  const a = adaptive.averageWait
  const f = fixed.averageWait
  if (trips < MIN_TRIPS || a === null || f === null) {
    return `Not enough data yet — waiting for ${MIN_TRIPS} completed trips on each junction (${int(trips)} so far).`
  }
  const pair = `(${a.toFixed(1)} s vs ${f.toFixed(1)} s)`
  if (f <= 0 && a <= 0) return 'Neither controller has made a car wait yet.'
  const change = (f - a) / Math.max(f, a)
  if (Math.abs(change) < 0.03) return `Both controllers give about the same average wait ${pair}.`
  if (a < f) return `Adaptive is cutting average wait by ${Math.round(((f - a) / f) * 100)}% ${pair}.`
  return `Fixed cycle currently has the lower average wait — adaptive is ${Math.round(((a - f) / f) * 100)}% higher ${pair}.`
}

function Bar({ who, value, max, text }: { who: 'adaptive' | 'fixed'; value: number | null; max: number; text: string }) {
  const width = value === null || max <= 0 ? 0 : (value / max) * 100
  return (
    <div className="pair__row">
      <span className="pair__who">{who === 'adaptive' ? 'Adaptive' : 'Fixed'}</span>
      <span className="pair__track">
        <span className={`pair__bar pair__bar--${who}`} style={{ width: `${width}%` }} />
      </span>
      <span className="pair__value num">{text}</span>
    </div>
  )
}

export function Comparison({ sim }: { sim: Simulation }) {
  return (
    <Card title="Fixed vs adaptive" note="Both junctions receive exactly the same arrivals." className="comparison">
      <p className="comparison__headline">{headline(sim)}</p>
      <div className="comparison__grid">
        {METRICS.map((m) => {
          const a = m.read(sim.adaptive)
          const f = m.read(sim.fixed)
          const max = Math.max(a ?? 0, f ?? 0)
          return (
            <div key={m.label} className="pair">
              <p className="pair__label">
                {m.label} <span className="muted">· {m.better} is better</span>
              </p>
              <Bar who="adaptive" value={a} max={max} text={m.format(a)} />
              <Bar who="fixed" value={f} max={max} text={m.format(f)} />
            </div>
          )
        })}
      </div>
    </Card>
  )
}
