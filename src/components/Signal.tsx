import type { SignalColor } from '../sim/types'
import { SIGNAL_LABEL } from '../ui/format'

/** Small round lamp in a signal colour. Decorative unless `label` is given. */
export function SignalDot({ color, label }: { color: SignalColor; label?: boolean }) {
  return (
    <span className="signal">
      <span className={`dot dot--${color}`} aria-hidden="true" />
      {label ? SIGNAL_LABEL[color] : <span className="visually-hidden">{SIGNAL_LABEL[color]}</span>}
    </span>
  )
}

/** Three-lamp traffic signal used as the wordmark glyph. */
export function SignalGlyph() {
  return (
    <svg className="glyph" viewBox="0 0 12 26" width="12" height="26" aria-hidden="true">
      <rect x="0" y="0" width="12" height="26" rx="4" fill="#2b2e33" />
      <circle cx="6" cy="6" r="2.6" fill="var(--sig-red)" />
      <circle cx="6" cy="13" r="2.6" fill="var(--sig-amber)" />
      <circle cx="6" cy="20" r="2.6" fill="var(--sig-green)" />
    </svg>
  )
}
