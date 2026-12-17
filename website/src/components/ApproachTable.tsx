import { APPROACH_INFO } from '../sim/config'
import type { Engine } from '../sim/engine'
import { APPROACHES } from '../sim/types'
import { int, score } from '../ui/format'
import { SignalDot } from './Signal'

/** Live detector readings and priority score for each approach. */
export function ApproachTable({ engine }: { engine: Engine }) {
  const maxScore = Math.max(1, ...APPROACHES.map((a) => engine.approaches[a].score))

  return (
    <div className="table-scroll">
      <table className="table approach-table">
        <thead>
          <tr>
            <th scope="col">Road</th>
            <th scope="col" className="r">Queue</th>
            <th scope="col" className="r">Approaching</th>
            <th scope="col" className="r">Oldest wait</th>
            <th scope="col">Score</th>
            <th scope="col">Density</th>
          </tr>
        </thead>
        <tbody>
          {APPROACHES.map((a) => {
            const st = engine.approaches[a]
            return (
              <tr key={a} className={engine.active === a && engine.phase === 'green' ? 'is-active' : undefined}>
                <th scope="row">
                  <span className="road-cell">
                    <SignalDot color={st.signal} />
                    <span className="road-letter">{a}</span>
                    {APPROACH_INFO[a].compass}
                  </span>
                </th>
                <td className="r num">{int(st.queue)}</td>
                <td className="r num">{int(st.approaching)}</td>
                <td className="r num">{st.oldestWait < 1 ? '—' : `${Math.floor(st.oldestWait)} s`}</td>
                <td>
                  <span className="score">
                    <span className="score__value num">{score(st.score)}</span>
                    <span className="score__track" aria-hidden="true">
                      <span className="score__bar" style={{ width: `${(st.score / maxScore) * 100}%` }} />
                    </span>
                  </span>
                </td>
                <td className="muted">{st.density}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
