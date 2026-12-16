# SmartFlow: design contract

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
