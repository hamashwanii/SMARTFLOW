/** Map palette, straight from DESIGN.md. Renderer-only constants. */
export const MAP = {
  ground: '#e6e4de', // pavement / sidewalk
  block: '#dad8d0',
  building: '#d4d1c8',
  kerb: '#cfccc3',
  tree: '#b9c4a8',
  treeEdge: '#aab597',
  asphalt: '#3a3d42',
  box: '#41444a',
  marking: '#f1f1ee',

  housing: '#1d1f23',
  lampOff: '#34373c',
  sigRed: '#d63b2e',
  sigAmber: '#e9a20f',
  sigGreen: '#1e9e57',
  pole: '#8b9099',

  card: '#ffffff',
  line: '#e3e1db',
  ink: '#16181c',
  ink2: '#5b616b',

  glass: '#22272e',
  headlight: '#f6f2de',
  tailOff: '#7d2621',
  tailBrake: '#ff3a2c',
  indicator: '#f5a623',
  busRoof: '#f3f1ea',
  busAc: '#cdcac0',
  busAcEdge: '#b4b1a6',
}

/** Bumped whenever the theme swaps MAP colours, so cached canvas layers redraw. */
export const mapTheme = { version: 0 }

export const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", system-ui, sans-serif'

const shadeCache = new Map<string, string>()

/** Mix a #rrggbb colour toward black (k < 0) or white (k > 0). Cached. */
export function shade(hex: string, k: number): string {
  const key = hex + k
  const hit = shadeCache.get(key)
  if (hit) return hit
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
  if (Number.isNaN(n)) return hex
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k),
  )
  const out = `rgb(${ch[0]},${ch[1]},${ch[2]})`
  shadeCache.set(key, out)
  return out
}

/** Perceived luminance 0..1 of a #rrggbb colour. */
export function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
  if (Number.isNaN(n)) return 0.5
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}
