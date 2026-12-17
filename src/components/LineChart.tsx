import { clock } from '../ui/format'
import { useElementWidth } from '../ui/useElementWidth'

export interface Series {
  label: string
  /** CSS colour, e.g. "var(--accent)". */
  color: string
  /** One value per entry of `times`; null leaves a gap. */
  values: (number | null)[]
}

interface LineChartProps {
  title: string
  times: number[]
  series: Series[]
  formatY(value: number): string
  height?: number
}

const PAD = { top: 10, right: 12, bottom: 26, left: 44 }

/** Round step (1, 2 or 5 × 10^k) so that about `count` steps cover `max`. */
function niceStep(max: number, count: number): number {
  const raw = max / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const unit = raw / power
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * power
}

const TIME_STEPS = [5, 10, 15, 30, 60, 120, 300, 600, 1200]

/** Builds an SVG path, starting a new segment after every gap. */
function linePath(times: number[], values: (number | null)[], x: (t: number) => number, y: (v: number) => number): string {
  let d = ''
  let pen = false
  values.forEach((v, i) => {
    if (v === null) {
      pen = false
      return
    }
    d += `${pen ? 'L' : 'M'}${x(times[i]).toFixed(1)},${y(v).toFixed(1)}`
    pen = true
  })
  return d
}

export function LineChart({ title, times, series, formatY, height = 220 }: LineChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>()

  return (
    <div ref={ref} className="chart" style={{ height }}>
      {times.length < 2 ? (
        <p className="chart__empty">Start the simulation to record data</p>
      ) : (
        <Plot title={title} times={times} series={series} formatY={formatY} width={width} height={height} />
      )}
    </div>
  )
}

function Plot({ title, times, series, formatY, width, height }: Required<LineChartProps> & { width: number }) {
  const innerW = Math.max(10, width - PAD.left - PAD.right)
  const innerH = height - PAD.top - PAD.bottom
  const t0 = times[0]
  const t1 = times[times.length - 1]
  const peak = Math.max(1, ...series.flatMap((s) => s.values.map((v) => v ?? 0)))
  const yStep = niceStep(peak, 4)
  const yMax = Math.ceil(peak / yStep) * yStep
  const x = (t: number) => PAD.left + ((t - t0) / Math.max(1e-6, t1 - t0)) * innerW
  const y = (v: number) => PAD.top + innerH - (v / yMax) * innerH

  const yTicks: number[] = []
  for (let v = 0; v <= yMax + 1e-9; v += yStep) yTicks.push(v)
  const maxXTicks = Math.max(2, Math.floor(innerW / 80))
  const tStep = TIME_STEPS.find((s) => (t1 - t0) / s <= maxXTicks) ?? 3600
  const xTicks: number[] = []
  for (let t = Math.ceil(t0 / tStep) * tStep; t <= t1; t += tStep) xTicks.push(t)

  const latest = series
    .map((s) => {
      const last = s.values.findLast((v) => v !== null)
      return `${s.label} ${last == null ? 'no data' : formatY(last)}`
    })
    .join(', ')

  return (
    <svg width={width} height={height} role="img" aria-label={`${title}. Latest: ${latest}.`}>
      {yTicks.map((v) => (
        <g key={`y${v}`}>
          <line x1={PAD.left} x2={PAD.left + innerW} y1={y(v)} y2={y(v)} className="chart__grid" />
          <text x={PAD.left - 8} y={y(v)} className="chart__tick" textAnchor="end" dominantBaseline="middle">
            {formatY(v)}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <text key={`x${t}`} x={x(t)} y={height - 8} className="chart__tick" textAnchor="middle">
          {clock(t)}
        </text>
      ))}
      <line x1={PAD.left} x2={PAD.left + innerW} y1={y(0)} y2={y(0)} className="chart__axis" />
      {series.map((s) => (
        <path key={s.label} d={linePath(times, s.values, x, y)} fill="none" stroke={s.color} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
      ))}
    </svg>
  )
}
