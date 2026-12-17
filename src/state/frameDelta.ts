/**
 * Convert a requestAnimationFrame timestamp pair into a safe simulation delta.
 * Timestamps can be equal or briefly out of order at effect startup.
 */
export function simulationFrameDelta(now: number, last: number, maxSeconds = 0.1) {
  if (!Number.isFinite(now) || !Number.isFinite(last) || !Number.isFinite(maxSeconds) || maxSeconds <= 0) return 0
  return Math.min(Math.max((now - last) / 1000, 0), maxSeconds)
}
