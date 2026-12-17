/** Small deterministic PRNG (mulberry32) so every run is reproducible. */
export function createRng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    /** Exponentially distributed interval for a Poisson process with the given rate (per second). */
    exp(rate: number) {
      return -Math.log(1 - next()) / rate
    },
    pick<T>(items: readonly T[]): T {
      return items[Math.floor(next() * items.length)]
    },
  }
}
export type Rng = ReturnType<typeof createRng>
