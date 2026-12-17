# SmartFlow: Adaptive Traffic Signal Control

A 2D simulation of one four-way junction that compares an **adaptive** traffic signal controller with a **fixed-time** one. Both controllers get exactly the same arriving vehicles.

## Run it

```bash
npm install
npm run dev        # open the printed localhost URL
npm test           # 80 engine tests (vitest)
npm run build      # type-check + production build into dist/
```

Useful URL options: `?autoplay=1`, `?view=split`, `?speed=5`.

## How it is built

| Folder | What it does |
|---|---|
| `src/sim/` | The simulation engine. It has no UI code and can be tested on its own. |
| `src/sim/geometry.ts` | Lanes, stop lines and turn arcs, in metres, for right-hand traffic. |
| `src/sim/engine.ts` | One junction: Intelligent Driver Model car-following, amber stop-or-go, detectors, and the signal controller (adaptive or fixed). |
| `src/sim/simulation.ts` | Runs both junctions side by side on seeded Poisson arrivals, and runs the guided demo. |
| `src/render/` | The canvas renderer: roads, markings, vehicles and signal heads. |
| `src/components/` | Dashboard panels: controller, controls, KPIs, comparison, charts, decision log, "How it works". |

### Adaptive controller
- **Priority score:** `P = 6·Q + 2·A + 0.8·W + 0.3·R`
  - Q = queued cars
  - A = cars approaching inside the 60 m detector zone
  - W = oldest wait, in seconds
  - R = time the road has spent on red with cars waiting
- **Choosing the road:** the road with the highest score gets green, but not the road that was just served. A road with no cars is never given green. A road whose oldest car has waited 90 s is served next (starvation guard).
- **Green length:** `g = clamp(2.5 + 2.1·n, 6, 60)`, where n is the number of cars in the longest lane.
  - **Gap-out:** green ends early once that road is empty.
  - **Max-out:** green ends when the planned time is used up, but only if another road is waiting.
- **Changeover:** 3 s amber, then 2 s all red.

### Fixed controller
Gives North, East, South and West the same green in turn (default 30 s, adjustable from 10 to 60 s), whether or not any cars are waiting.

## Limitations
- The detectors are simulated. There are no real sensors.
- Only one road has green at a time (split phasing), so turning movements never conflict.
