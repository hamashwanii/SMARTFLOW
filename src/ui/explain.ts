import { CONFIG } from '../sim/config'
import type { Engine } from '../sim/engine'
import { APPROACHES, type Approach, type Decision } from '../sim/types'
import { compass, plural, score } from './format'

/** Best-scoring approach other than the winner at the moment of the decision. */
export function runnerUp(d: Decision): { approach: Approach; score: number } | null {
  let best: { approach: Approach; score: number } | null = null
  for (const a of APPROACHES) {
    if (a === d.approach || d.scores[a] <= 0) continue
    if (!best || d.scores[a] > best.score) best = { approach: a, score: d.scores[a] }
  }
  return best
}

/**
 * Plain-language answer to "why does this road have green?", built only from what the
 * controller actually recorded when it made its latest decision.
 */
export function explainDecision(engine: Engine): string {
  const d = engine.decisions[0]
  const adaptive = engine.mode === 'adaptive'

  if (adaptive && engine.phase === 'idle') {
    return 'No cars are waiting or approaching, so every signal holds red until a detector sees a car.'
  }
  if (!d) {
    return adaptive
      ? 'No decision yet. The first green goes out as soon as a car is detected.'
      : 'No phase yet. The fixed cycle starts with North as soon as the simulation runs.'
  }

  const road = compass(d.approach)
  const queued = plural(d.queues[d.approach], 'car', 'cars')
  const green = `${d.plannedGreen} s`

  switch (d.reason) {
    case 'fixed-rotation':
      return `Fixed cycle: the roads take turns North → East → South → West with ${green} of green each, whether or not anyone is waiting. ${road} had ${queued} queued when its turn came.`
    case 'starvation-guard':
      return `A car on ${road} had waited at least ${CONFIG.starvationLimit} s, so the starvation guard served ${road} first regardless of scores (${queued} queued). Green planned for ${green}.`
    case 'only-demand':
      return `${road} was the only road with cars waiting or approaching (${queued} queued), so it got the green. Planned for ${green} to clear the longest lane.`
    case 'highest-score': {
      const winner = score(d.scores[d.approach])
      const next = runnerUp(d)
      const justServed = engine.decisions[1]?.approach
      if (next && next.score > d.scores[d.approach] && next.approach === justServed) {
        return `${compass(next.approach)} scored higher (${score(next.score)}) but had just had its green, so ${road} went next with the best remaining score (${winner}) — ${queued} queued. Green planned for ${green}.`
      }
      const versus = next ? ` Next best was ${compass(next.approach)} at ${score(next.score)}.` : ''
      return `${road} had the highest priority score (${winner}) — ${queued} queued.${versus} Green planned for ${green} to clear the longest lane.`
    }
  }
}
