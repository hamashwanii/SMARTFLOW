import { APPROACH_INFO, CONFIG, DEMAND } from '../sim/config'
import { APPROACHES, type TrafficLevel } from '../sim/types'
import type { SimulationController } from '../state/useSimulation'
import { int } from '../ui/format'
import { Card } from './Card'
import { DemoPanel } from './DemoPanel'
import { Segmented } from './Segmented'

const LEVELS: { value: TrafficLevel; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'extreme', label: 'Extreme' },
]
const FIXED_MIN = 10

export function ControlsCard({ ctl }: { ctl: SimulationController }) {
  const { sim } = ctl

  return (
    <Card title="Controls" className="controls">
      <div className="field">
        <span className="field__label">Traffic level</span>
        <Segmented label="Traffic level" options={LEVELS} value={sim.trafficLevel} onChange={ctl.setTraffic} />
        <p className="field__hint num">
          {sim.demo
            ? 'Random arrivals are paused while the guided demo runs.'
            : `${int(DEMAND[sim.trafficLevel])} vehicles per hour across all four roads`}
        </p>
      </div>

      <div className="field">
        <label className="field__label field__label--row" htmlFor="fixed-green">
          <span>Fixed-cycle green</span>
          <output className="num" htmlFor="fixed-green">
            {sim.fixedGreen} s
          </output>
        </label>
        <input
          id="fixed-green"
          className="slider"
          type="range"
          min={FIXED_MIN}
          max={CONFIG.maxGreen}
          step={1}
          value={sim.fixedGreen}
          onChange={(e) => ctl.setFixedGreen(Number(e.target.value))}
        />
        <p className="field__hint">Green time each road gets in turn from the fixed controller.</p>
      </div>

      <div className="field">
        <span className="field__label">Add or clear traffic</span>
        <ul className="manual">
          {APPROACHES.map((a) => {
            const name = APPROACH_INFO[a].compass
            return (
              <li key={a} className="manual__item">
                <span className="manual__road">
                  <span className="road-letter">{a}</span> {name}
                </span>
                <span className="manual__actions">
                  <button type="button" className="btn btn--small" aria-label={`Add 1 car to ${name}`} onClick={() => ctl.addCars(a, 1)}>
                    +1
                  </button>
                  <button type="button" className="btn btn--small" aria-label={`Add 10 cars to ${name}`} onClick={() => ctl.addCars(a, 10)}>
                    +10
                  </button>
                  <button type="button" className="btn btn--small btn--quiet" aria-label={`Clear waiting cars on ${name}`} onClick={() => ctl.clear(a)}>
                    Clear
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
        <p className="field__hint">Added cars reach both junctions at the same moment.</p>
      </div>

      <DemoPanel ctl={ctl} />
    </Card>
  )
}
