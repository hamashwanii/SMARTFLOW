import { memo } from 'react'
import { CONFIG } from '../sim/config'
import { Card } from './Card'

const { weights: w, idm } = CONFIG

const STEPS = [
  {
    title: 'Detect',
    text: `Each road has a ${CONFIG.detectionZone} m detector zone before the stop line. A car slower than ${CONFIG.queuedSpeed} m/s counts as queued; a faster car inside the zone counts as approaching. Cars that cannot enter a full road yet also count as queued.`,
  },
  {
    title: 'Measure',
    text: 'For every road the controller keeps five readings: queue Q, approaching cars A, density tier D, oldest wait W and red time R (how long the road has had cars while showing red).',
  },
  {
    title: 'Score',
    text: 'The readings are combined into one priority score P per road. A road with no cars scores 0, so it is never given an empty green.',
  },
  {
    title: 'Serve',
    text: `When the junction is clear, the road with the highest P gets green — except the road just served, unless it is the only one with cars. A road whose oldest car has waited ${CONFIG.starvationLimit} s jumps the queue. The green length g is planned from its longest lane.`,
  },
  {
    title: 'Clear & repeat',
    text: `Green lasts at least ${CONFIG.minGreen} s and ends at gap-out or max-out, but only once another road is waiting. Then ${CONFIG.yellow} s amber and ${CONFIG.allRed} s all red, and the controller decides again.`,
  },
]

const SYMBOLS = [
  { sym: 'Q', text: `cars queued (slower than ${CONFIG.queuedSpeed} m/s, or waiting to enter)`, weight: w.queue },
  { sym: 'A', text: `cars approaching inside the ${CONFIG.detectionZone} m detector zone`, weight: w.approaching },
  { sym: 'D', text: 'density tier: empty 0, light 1, moderate 2, heavy 3, jammed 4', weight: w.density },
  { sym: 'W', text: 'seconds the longest-waiting car has been stopped', weight: w.wait },
  { sym: 'R', text: 'seconds the road has had cars while showing red', weight: w.red },
]

const RULES = [
  { name: 'Gap-out', text: `After the ${CONFIG.minGreen} s minimum, green ends as soon as its road is empty and another road has cars.` },
  { name: 'Max-out', text: `Green ends when the planned time g is used up and another road is waiting; it is capped at ${CONFIG.maxGreen} s.` },
  { name: 'Starvation guard', text: `Any road whose oldest car has waited ${CONFIG.starvationLimit} s is served next, whatever the scores.` },
  { name: 'Change interval', text: `${CONFIG.yellow} s amber, then ${CONFIG.allRed} s all red before the next green.` },
  { name: 'Driver model', text: 'Every car follows the Intelligent Driver Model (Treiber, 2000): it accelerates towards its desired speed and brakes for the car ahead or a red light.' },
  { name: 'Fixed cycle', text: 'The comparison controller ignores the detectors and gives North, East, South and West the same green in turn.' },
]

const PARAMETERS: [string, string][] = [
  ['Detector zone', `${CONFIG.detectionZone} m`],
  ['Queued below', `${CONFIG.queuedSpeed} m/s`],
  ['Minimum green', `${CONFIG.minGreen} s`],
  ['Maximum green', `${CONFIG.maxGreen} s`],
  ['Amber', `${CONFIG.yellow} s`],
  ['All red', `${CONFIG.allRed} s`],
  ['Start-up loss', `${CONFIG.startupLoss} s`],
  ['Planned headway', `${CONFIG.plannedHeadway} s per car`],
  ['Starvation limit', `${CONFIG.starvationLimit} s`],
  ['Fixed green (default)', `${CONFIG.fixedGreenDefault} s`],
  ['Desired speed', `${idm.desiredSpeed} m/s (${Math.round(idm.desiredSpeed * 3.6)} km/h)`],
  ['Max acceleration', `${idm.maxAccel} m/s²`],
  ['Comfortable braking', `${idm.comfortDecel} m/s²`],
  ['Minimum gap', `${idm.minGap} m`],
  ['Time headway', `${idm.headway} s`],
  ['Lane width', `${CONFIG.laneWidth} m`],
]

/** Static explanation of the controller, generated from CONFIG so it never drifts from the code. */
export const HowItWorks = memo(function HowItWorks() {
  return (
    <Card title="How it works" note="Everything below is read from the simulation's configuration." className="how">
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="step">
            <span className="step__num num" aria-hidden="true">
              {i + 1}
            </span>
            <h3 className="step__title">{s.title}</h3>
            <p className="step__text">{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="how__grid">
        <div className="how__col">
          <h3 className="how__heading">Priority score</h3>
          <p className="formula">
            P = {w.queue}·Q + {w.approaching}·A + {w.density}·D + {w.wait}·W + {w.red}·R
          </p>
          <dl className="symbols">
            {SYMBOLS.map((s) => (
              <div key={s.sym} className="symbols__row">
                <dt className="formula-sym">{s.sym}</dt>
                <dd>
                  {s.text} <span className="muted num">· weight {s.weight}</span>
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="how__heading">Planned green</h3>
          <p className="formula">
            g = clamp({CONFIG.startupLoss} + {CONFIG.plannedHeadway}·n, {CONFIG.minGreen}, {CONFIG.maxGreen})
          </p>
          <p className="how__text">
            n is the number of cars in the longest lane of the chosen road. Each car needs about {CONFIG.plannedHeadway} s to cross, plus{' '}
            {CONFIG.startupLoss} s lost while the first driver reacts. The result is rounded to whole seconds and kept between{' '}
            {CONFIG.minGreen} s and {CONFIG.maxGreen} s.
          </p>
        </div>

        <div className="how__col">
          <h3 className="how__heading">Rules</h3>
          <dl className="rules">
            {RULES.map((r) => (
              <div key={r.name} className="rules__row">
                <dt>{r.name}</dt>
                <dd>{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="how__col">
          <h3 className="how__heading">Parameters</h3>
          <table className="table params">
            <tbody>
              {PARAMETERS.map(([name, value]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td className="r num">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  )
})
