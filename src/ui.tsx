import { ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { CALLS, CallType, timeRange, dateWithDay } from './data'

type IconProps = { size?: number; color?: string; stroke?: number }

const svg = (path: ReactNode, { size = 18, color = 'currentColor', stroke = 1.75 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {path}
  </svg>
)

export const IconArrow = (p: IconProps) => svg(<path d="M5 12h14M13 6l6 6-6 6" />, { size: 16, stroke: 2, ...p })
export const IconChevronLeft = (p: IconProps) => svg(<path d="M15 6l-6 6 6 6" />, { size: 16, stroke: 2, ...p })
export const IconChevronRight = (p: IconProps) => svg(<path d="M9 6l6 6-6 6" />, { size: 16, stroke: 2, ...p })
export const IconClock = (p: IconProps) => svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, p)
export const IconVideo = (p: IconProps) => svg(<><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>, p)
export const IconGlobe = (p: IconProps) => svg(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9z" /></>, p)
export const IconMail = (p: IconProps) => svg(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>, p)
export const IconCheck = (p: IconProps) => svg(<path d="M5 12.5l4.5 4.5L19 7.5" />, { stroke: 2.25, ...p })
export const IconAlert = (p: IconProps) => svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></>, { stroke: 2, ...p })
export const IconCalendarX = (p: IconProps) => svg(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M10 14l4 4M14 14l-4 4" /></>, p)
export const IconDoc = (p: IconProps) => svg(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>, p)
export const IconTimer = (p: IconProps) => svg(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></>, p)
export const IconPlus = (p: IconProps) => svg(<path d="M12 5v14M5 12h14" />, { size: 16, stroke: 2, ...p })

export function Avatar({ small }: { small?: boolean }) {
  return (
    <div className={`avatar${small ? ' avatar-s' : ''}`}>
      <span className="t-header-xs">RK</span>
    </div>
  )
}

export function Author() {
  return (
    <div className="author">
      <Avatar />
      <div>
        <div className="t-header-xs">Rafał Kurek</div>
        <div className="t-body-s c-gray">Strategia marki i strony www</div>
      </div>
    </div>
  )
}

export function Title({ text, className = 't-header-l' }: { text: string; className?: string }) {
  return (
    <h1 className={className}>
      {text.split('\n').map((line, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {line}
        </span>
      ))}
    </h1>
  )
}

export function Meta({ type, compact }: { type: CallType; compact?: boolean }) {
  if (compact) {
    return (
      <div className="meta meta-compact">
        <div className="meta-row">
          <IconClock color="var(--color-text-subtle)" />
          <span className="t-body-m">{CALLS[type].minutes} minut</span>
        </div>
        <div className="meta-row">
          <IconVideo color="var(--color-text-subtle)" />
          <span className="t-body-m">Google Meet</span>
        </div>
      </div>
    )
  }
  return (
    <div className="meta">
      <div className="meta-row">
        <IconClock color="var(--color-text-subtle)" />
        <span className="t-body-m">{CALLS[type].minutes} minut</span>
      </div>
      <div className="meta-row">
        <IconVideo color="var(--color-text-subtle)" />
        <span className="t-body-m">Google Meet, link w potwierdzeniu</span>
      </div>
      <div className="meta-row">
        <IconGlobe color="var(--color-text-subtle)" />
        <span className="t-body-m">Europe/Warsaw</span>
      </div>
    </div>
  )
}

export function AfterNote() {
  return (
    <div className="panel-foot">
      <p className="t-body-xs c-muted">Po rezerwacji dostajesz mail z linkiem do rozmowy i plikiem do kalendarza. Termin zmienisz jednym kliknięciem.</p>
    </div>
  )
}

export function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={`chip t-button-m${selected ? ' is-selected' : ''}`} onClick={onClick} aria-pressed={selected}>
      {children}
    </button>
  )
}

export function Field({ label, required, hint, error, children }: { label: ReactNode; required?: boolean; hint?: string; error?: string | null; children: ReactNode }) {
  return (
    <label className="field">
      <span className="t-header-xs">
        {label} {required && <span className="req">*</span>}
      </span>
      {hint && <span className="t-body-s c-subtle">{hint}</span>}
      {children}
      {error && <span className="t-body-xs c-error">{error}</span>}
    </label>
  )
}

export function Check({ on, onToggle, error, children }: { on: boolean; onToggle: () => void; error?: boolean; children: ReactNode }) {
  return (
    <button type="button" className={`check${error ? ' is-error' : ''}`} onClick={onToggle} role="checkbox" aria-checked={on}>
      <span className={`check-box${on ? ' is-on' : ''}`}>{on && <IconCheck size={12} color="#fff" stroke={3} />}</span>
      <span className="t-body-s c-muted">{children}</span>
    </button>
  )
}

export function TermBox({ type, date, time, onChange, taken }: { type: CallType; date: Date; time: string; onChange?: () => void; taken?: boolean }) {
  const [day, rest] = dateWithDay(date).split(', ')
  return (
    <div className={`term-box${taken ? ' is-taken' : ''}`}>
      <span className={`t-body-xs upper ${taken ? 'c-error' : 'c-subtle'}`}>{taken ? 'Termin zajęty' : 'Twój termin'}</span>
      <div className="term-box-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-m)' }}>
          <span className={`t-header-l${taken ? ' strike c-subtle' : ''}`}>
            {day},<br />
            {rest}
          </span>
          <span className={`t-body-l c-muted${taken ? ' strike' : ''}`}>{timeRange(time, CALLS[type].minutes)}</span>
        </div>
        {onChange && (
          <button type="button" className="t-button-s link" onClick={onChange}>
            {taken ? 'Wybierz inny' : 'Zmień'}
          </button>
        )}
      </div>
    </div>
  )
}

interface SegOption<T extends string> {
  value: T
  label: string
}

export function Segmented<T extends string>({ options, value, onChange, size = 's' }: { options: SegOption<T>[]; value: T; onChange: (v: T) => void; size?: 's' | 'm' }) {
  const wrap = useRef<HTMLDivElement>(null)
  const items = useRef<Partial<Record<T, HTMLButtonElement | null>>>({})
  const [hover, setHover] = useState<T | null>(null)
  const [box, setBox] = useState<{ x: number; w: number } | null>(null)
  const target = hover ?? value

  const measure = useCallback(() => {
    const el = items.current[target]
    if (el) setBox({ x: el.offsetLeft, w: el.offsetWidth })
  }, [target])

  useLayoutEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  useLayoutEffect(() => {
    if (!wrap.current || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure())
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [measure])

  return (
    <div className={`tabs${size === 'm' ? ' tabs-m' : ''}`} role="tablist" ref={wrap} onMouseLeave={() => setHover(null)}>
      {box && <span className="tabs-pill" aria-hidden style={{ width: box.w, transform: `translateX(${box.x}px)` }} />}
      {options.map((o) => (
        <button
          key={o.value}
          ref={(el) => { items.current[o.value] = el }}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          className={`tab ${size === 'm' ? 't-button-m' : 't-button-s'}${target === o.value ? ' is-active' : ''}`}
          onMouseEnter={() => setHover(o.value)}
          onFocus={() => setHover(o.value)}
          onBlur={() => setHover(null)}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
