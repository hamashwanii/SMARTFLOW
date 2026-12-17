# SmartFlow: design contract

## Current implementation map

The running project is a browser-only React and TypeScript simulation. `src/state/useSimulation.ts` owns the page's `Simulation` instance and animation loop. `src/sim/simulation.ts` coordinates paired adaptive and fixed `Engine` instances, shared arrivals and run history. `src/sim/engine.ts` owns vehicle movement, approach measurements and signal control. `src/render/` draws the four-way junction and vehicles on a 2D canvas; React components render controls, road conditions, metrics, charts and decision explanations.

The adaptive score uses queue size, approaching vehicles, an ordinal density tier, oldest stopped wait and red time. Density is calculated from queue count, so it is a correlated input. Its current 1.5-point-per-tier weight is a proposed bounded calibration that still needs scenario-based review. The 90-second starvation guard remains a separate rule. The fixed controller rotates through approaches with its configured green interval. Neither controller connects to physical signal equipment or live road sensors.

The design contract below describes the interface direction and constraints. It does not by itself prove that every visual or accessibility requirement has passed acceptance testing.

**Audience:** a university teacher grading a traffic-engineering / software project, and the student presenting it.
**Primary task:** watch one realistic 4-way junction and *see*, with live numbers, why an adaptive signal beats a fixed-time signal.
**Default page in this category:** a dark "AI dashboard" with neon teal, glowing cards and a fake-looking cartoon map (the version we are replacing).
**What we do instead:** a calm, light, engineering-grade tool. It looks like Apple Maps' road styling married to a real traffic-operations console. The junction is the hero. The numbers are honest and tabular. Nothing glows.

## Hard rules
- 2D only. No 3D, no perspective tricks.
- Light theme. No gradients, no glows, no glassmorphism, no neon, no emoji, no decorative blobs.
- One UI accent hue: `--accent: #2356d6` (adaptive controller, primary buttons, focus).
- Comparison neutral for the fixed-cycle controller: `--fixed: #8b9099`.
- Signal colours are reserved for signals and signal-state chips only:
  `--sig-red: #d63b2e`, `--sig-amber: #e9a20f`, `--sig-green: #1e9e57`.
- Text: `--ink: #16181c`, `--ink-2: #5b616b`, `--ink-3: #8b9099`.
- Surfaces: page `--bg: #f4f3ef`, card `--card: #ffffff`, hairline `--line: #e3e1db`, sunken `--sunk: #f0efea`.
- Radius scale: 6 / 10 / 14 px only (`--r-s`, `--r-m`, `--r-l`).
- Font: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", system-ui, sans-serif`. Use `font-variant-numeric: tabular-nums` for every number. Monospace only for the formula.
- Digits always Latin 0-9.
- Shadows: at most `0 1px 2px rgba(20,20,20,.06)` on cards. Map vehicles may use a soft drop shadow.

## Map styling (2D top-down)
- Ground / pavement `#e6e4de`. City blocks in the corners: `#dad8d0`, with a kerb line `#cfccc3`. Optional small trees as flat muted green circles `#b9c4a8`. Be restrained.
- Asphalt `#3a3d42`. Junction box slightly lighter `#41444a`.
- Markings `#f1f1ee`: dashed lane divider between same-direction lanes, double solid centre line, thick stop lines, zebra crosswalks.
- Right-hand traffic. Vehicles are drawn top-down: body colour from `vehicle.color`, darker glass, small headlights, red brake lights when braking, amber indicator blinking on turning cars near the junction. Buses are longer, with a roof and AC units.
- A signal head at each approach's near-side kerb, just before the stop line: dark housing, three lamps, the off lamps dim.

## Layout
Header → hero row [map card | controller column] → KPI strip → comparison → charts → decision log → how it works (5 steps, formula, parameters) → footer.
Under 900px everything stacks; the map stays square and full width.
