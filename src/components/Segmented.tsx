interface Option<T> {
  value: T
  label: string
}

interface SegmentedProps<T extends string | number> {
  /** Accessible name of the whole group, e.g. "Map view". */
  label: string
  options: readonly Option<NoInfer<T>>[]
  value: T
  onChange(value: NoInfer<T>): void
  size?: 'regular' | 'small'
}

/** A row of mutually exclusive toggle buttons (aria-pressed), like a native segmented control. */
export function Segmented<T extends string | number>({ label, options, value, onChange, size = 'regular' }: SegmentedProps<T>) {
  return (
    <div className={`seg seg--${size}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" className="seg__btn" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
