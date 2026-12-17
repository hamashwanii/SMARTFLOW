import { useEffect, useRef, useState } from 'react'
import { THEMES, applyTheme, savedThemeId } from '../ui/themes'

/** Header "Settings" button with a theme picker. The choice is remembered in localStorage. */
export function Settings() {
  const [open, setOpen] = useState(false)
  const [themeId, setThemeId] = useState(() => applyTheme(savedThemeId()))
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="settings" ref={ref}>
      <button type="button" className="btn" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>
        Settings
      </button>
      {open && (
        <div className="settings__panel" role="dialog" aria-label="Settings">
          <p className="settings__title">Theme</p>
          <div className="theme-list">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className="theme-option"
                aria-pressed={themeId === t.id}
                onClick={() => setThemeId(applyTheme(t.id))}
              >
                <span className="theme-option__swatch" aria-hidden="true">
                  <span style={{ background: t.vars['--bg'] ?? '#f4f3ef' }} />
                  <span style={{ background: t.vars['--accent'] ?? '#2356d6' }} />
                  <span style={{ background: t.map.asphalt ?? '#3a3d42' }} />
                  <span style={{ background: t.vars['--card'] ?? '#ffffff' }} />
                </span>
                <span>
                  <span className="theme-option__name">{t.name}</span>
                  <br />
                  <span className="theme-option__desc">{t.description}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
