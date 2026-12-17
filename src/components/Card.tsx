import type { ReactNode } from 'react'

interface CardProps {
  title: string
  /** Short secondary line under or beside the title. */
  note?: ReactNode
  /** Controls placed on the right of the header. */
  actions?: ReactNode
  className?: string
  children: ReactNode
}

export function Card({ title, note, actions, className = '', children }: CardProps) {
  return (
    <section className={`card ${className}`} aria-label={title}>
      <header className="card__head">
        <div>
          <h2 className="card__title">{title}</h2>
          {note && <p className="card__note">{note}</p>}
        </div>
        {actions && <div className="card__actions">{actions}</div>}
      </header>
      {children}
    </section>
  )
}
