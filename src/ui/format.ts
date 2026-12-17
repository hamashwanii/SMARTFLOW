import { APPROACH_INFO } from '../sim/config'
import type { Approach, Decision, SignalColor } from '../sim/types'

/** Simulated seconds as mm:ss (minutes keep counting past 59). */
export function clock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** A duration in seconds, or an em dash when there is no value yet. */
export function seconds(value: number | null, digits = 1): string {
  return value === null ? '—' : `${value.toFixed(digits)} s`
}

/** Whole number with thousands separators, always Latin digits. */
export function int(value: number): string {
  return Math.round(value).toLocaleString('en-US')
}

/** "North (A)" */
export function roadName(a: Approach): string {
  return `${APPROACH_INFO[a].compass} (${a})`
}

export function compass(a: Approach): string {
  return APPROACH_INFO[a].compass
}

export function plural(n: number, one: string, many: string): string {
  return `${int(n)} ${n === 1 ? one : many}`
}

export const REASON_LABEL: Record<Decision['reason'], string> = {
  'highest-score': 'Highest score',
  'starvation-guard': 'Starvation guard',
  'only-demand': 'Only road with demand',
  'fixed-rotation': 'Fixed rotation',
}

export const SIGNAL_LABEL: Record<SignalColor, string> = {
  green: 'Green',
  yellow: 'Amber',
  red: 'Red',
}

/** Round a score for display; scores are stored with one decimal. */
export function score(value: number): string {
  return Math.round(value).toLocaleString('en-US')
}
