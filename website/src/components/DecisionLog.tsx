import type { Decision } from '../sim/types'
import { runnerUp } from '../ui/explain'
import { clock, compass, REASON_LABEL, roadName, score } from '../ui/format'
import { Card } from './Card'

const ROWS = 8

function ScoreCell({ d }: { d: Decision }) {
  if (d.reason === 'fixed-rotation') return <span className="muted">not scored</span>
  const next = runnerUp(d)
  return (
    <span className="num">
      {score(d.scores[d.approach])}
      <span className="muted"> vs {next ? `${score(next.score)} (${compass(next.approach)})` : '—'}</span>
    </span>
  )
}

/** The adaptive controller's most recent green decisions, newest first. */
export function DecisionLog({ decisions }: { decisions: Decision[] }) {
  const rows = decisions.slice(0, ROWS)

  return (
    <Card title="Decision log" note="Latest green decisions of the adaptive controller, newest first.">
      {rows.length === 0 ? (
        <p className="empty">No decisions yet. Start the simulation.</p>
      ) : (
        <div className="table-scroll">
          <table className="table log-table">
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Road</th>
                <th scope="col">Reason</th>
                <th scope="col" className="r">Planned green</th>
                <th scope="col">Score vs runner-up</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={`${d.time}-${d.approach}`}>
                  <td className="num">{clock(d.time)}</td>
                  <th scope="row">{roadName(d.approach)}</th>
                  <td>{REASON_LABEL[d.reason]}</td>
                  <td className="r num">{d.plannedGreen} s</td>
                  <td>
                    <ScoreCell d={d} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
