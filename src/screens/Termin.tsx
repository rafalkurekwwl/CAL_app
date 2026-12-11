import { useRef } from 'react'
import {
  CALLS, CALL_ORDER, CallType, DIAGNOZA_CODE, FIRST_MONTH, LAST_MONTH, Scenario, TODAY, WEEKDAY_LABELS,
  addDays, addMonths, cap, dateLong, dateWithDay, dayName, dayState, isEmail, monthHasFree, monthName, monthWeeks,
  nearestFree, sameDay, slotsFor, slotsLabel, timeRange,
} from '../data'
import { Draft } from '../state'
import { AfterNote, Author, IconAlert, IconArrow, IconCalendarX, IconCheck, IconChevronLeft, IconChevronRight, IconMail, Meta, Title } from '../ui'

interface Props {
  draft: Draft
  update: (patch: Partial<Draft>) => void
  scenario: Scenario
  onNext: () => void
  notify: (msg: string) => void
}

export default function Termin({ draft, update, scenario, onNext, notify }: Props) {
  const { type, month, date, time } = draft
  const slots = date ? slotsFor(date, type, scenario) : []
  const monthEmpty = !monthHasFree(month, type, scenario)
  const nextFree = nearestFree(addDays(TODAY, 1), type, scenario)
  const emailOk = type !== 'oferta' || isEmail(draft.offerEmail)
  const codeOk = type !== 'diagnoza' || draft.code === DIAGNOZA_CODE
  const canNext = !!date && !!time && emailOk && codeOk

  const setType = (t: CallType) => {
    const keep = date && slotsFor(date, t, scenario).length ? date : null
    update({ type: t, time: null, date: keep })
  }

  const pickDay = (d: Date) => update({ date: d, time: null })

  const goTo = (target: Date) => update({ month: new Date(target.getFullYear(), target.getMonth(), 1), date: target, time: null })

  const blockReason = !date || !time ? 'Wybierz dzień i godzinę' : !emailOk ? 'Wpisz e-mail, na który przyszła oferta' : !codeOk ? 'Wpisz kod z maila' : ''

  return (
    <div className="card">
      <aside className="panel">
        <Author />
        <div className="tabs" role="tablist">
          {CALL_ORDER.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={type === t} className={`tab t-button-s${type === t ? ' is-active' : ''}`} onClick={() => setType(t)}>
              {CALLS[t].tab}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
          <Title text={CALLS[type].title} />
          <p className="t-body-m c-subtle">{CALLS[type].description}</p>
        </div>
        {type === 'oferta' && <OfferEmail value={draft.offerEmail} onChange={(v) => update({ offerEmail: v })} />}
        {type === 'diagnoza' && <CodeInput value={draft.code} onChange={(v) => update({ code: v })} onResend={() => notify('Kod wysłany ponownie na adres z Pulpitu Projektu')} />}
        <Meta type={type} />
        <AfterNote />
      </aside>

      <section className="col-cal">
        <div className="month-head">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--spacing-xs)' }}>
            <span className="t-header-m">{monthName(month)}</span>
            <span className="t-header-m c-subtle">{month.getFullYear()}</span>
          </div>
          <div className="nav">
            <button type="button" className="nav-btn" aria-label="Poprzedni miesiąc" disabled={month <= FIRST_MONTH} onClick={() => update({ month: addMonths(month, -1) })}>
              <IconChevronLeft />
            </button>
            <button type="button" className={`nav-btn${monthEmpty ? ' is-hint' : ''}`} aria-label="Następny miesiąc" disabled={month >= LAST_MONTH} onClick={() => update({ month: addMonths(month, 1) })}>
              <IconChevronRight />
            </button>
          </div>
        </div>

        <div className="grid">
          <div className="grid-head">
            {WEEKDAY_LABELS.map((l) => (
              <span key={l} className="t-body-xs c-subtle upper">{l}</span>
            ))}
          </div>
          {monthWeeks(month).map((week, wi) => (
            <div className="grid-row" key={wi}>
              {week.map((d, di) => {
                if (!d) return <span key={di} className="day" />
                const st = dayState(d, type, scenario)
                const sel = sameDay(d, date)
                const cls = `day t-body-m day-${st}${sel ? ' is-selected' : ''}`
                if (st === 'off') return <span key={di} className={cls}>{d.getDate()}</span>
                return (
                  <button key={di} type="button" className={cls} onClick={() => pickDay(d)} title={st === 'full' ? 'Brak wolnych godzin' : undefined}>
                    {d.getDate()}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <div className="legend">
          <div className="legend-item"><span className="dot" /><span className="t-body-xs c-muted">Wolne terminy</span></div>
          <div className="legend-item"><span className="dot dot-full" /><span className="t-body-xs c-muted">Dzień pełny</span></div>
          <span className="t-body-xs c-muted">{monthEmpty ? 'W tym miesiącu nie ma już wolnych terminów' : 'Rezerwacja najpóźniej 24 h przed rozmową'}</span>
        </div>
      </section>

      <section className="col-slots">
        {monthEmpty && !date ? (
          <EmptyMonth next={nextFree} onGo={goTo} />
        ) : !date ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
            <span className="t-header-l">Wybierz dzień</span>
            <span className="t-body-s c-subtle">Wolne dni mają szare tło.</span>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-s)', paddingBottom: 'var(--spacing-xs)' }}>
              <span className="t-header-l">
                {cap(dayName(date))},<br />
                {dateLong(date)}
              </span>
              <span className="t-body-s c-subtle">{slots.length ? slotsLabel(slots.length) : 'Brak wolnych terminów'}</span>
            </div>
            {slots.length ? (
              <div className="slots">
                {slots.map((s) => (
                  <button key={s} type="button" className={`slot t-button-l${time === s ? ' is-selected' : ''}`} onClick={() => update({ time: s })}>
                    {s}
                  </button>
                ))}
              </div>
            ) : (
              <EmptyDay next={nearestFree(addDays(date, 1), type, scenario)} onGo={goTo} />
            )}
          </>
        )}
        <div className="slots-foot">
          <button type="button" className="btn btn-brand btn-full t-button-l" disabled={!canNext} onClick={onNext}>
            Dalej <IconArrow />
          </button>
          <span className="t-body-xs c-subtle" style={{ textAlign: 'center' }}>
            {canNext && date && time ? `${dateWithDay(date)}, ${timeRange(time, CALLS[type].minutes)}` : blockReason}
          </span>
        </div>
      </section>
    </div>
  )
}

function EmptyDay({ next, onGo }: { next: { date: Date; time: string } | null; onGo: (d: Date) => void }) {
  return (
    <div className="box">
      <div className="icon-circle"><IconCalendarX color="var(--color-text-muted)" /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2xs)' }}>
        <span className="t-header-xs">Ten dzień jest pełny</span>
        {next && <span className="t-body-s c-muted">Najbliższy wolny termin: {dayName(next.date)}, {dateLong(next.date)}, {next.time}.</span>}
      </div>
      {next && (
        <button type="button" className="btn btn-brand btn-m t-button-m" onClick={() => onGo(next.date)}>
          Pokaż {dateLong(next.date)}
        </button>
      )}
    </div>
  )
}

function EmptyMonth({ next, onGo }: { next: { date: Date; time: string } | null; onGo: (d: Date) => void }) {
  if (!next) return <span className="t-body-m c-muted">Brak wolnych terminów w najbliższych miesiącach.</span>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-l)', flexGrow: 1, justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
        <span className="t-body-xs c-subtle upper">Najbliższy wolny</span>
        <span className="t-header-l">
          {cap(dayName(next.date))},<br />
          {dateLong(next.date)}
        </span>
        <span className="t-body-s c-muted">W tym miesiącu wszystkie terminy są zajęte. Pierwszy wolny jest {dateLong(next.date)} o {next.time}.</span>
      </div>
      <button type="button" className="btn btn-brand t-button-l" onClick={() => onGo(next.date)}>
        Pokaż {monthName(next.date).toLowerCase()} <IconArrow />
      </button>
    </div>
  )
}

function OfferEmail({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const invalid = value.length > 3 && !isEmail(value)
  return (
    <label className="field">
      <span className="t-header-xs">E-mail, na który przyszła oferta <span className="req">*</span></span>
      <div className="input-icon">
        <IconMail color="var(--color-text-subtle)" />
        <input className={`input${invalid ? ' is-error' : ''}`} type="email" placeholder="anna@firma.pl" value={value} onChange={(e) => onChange(e.target.value)} autoComplete="email" />
      </div>
      <span className={`t-body-xs ${invalid ? 'c-error' : 'c-subtle'}`}>{invalid ? 'Sprawdź adres e-mail.' : 'Na ten adres wyślę link, który potwierdzi, że to Twoja oferta.'}</span>
    </label>
  )
}

function CodeInput({ value, onChange, onResend }: { value: string; onChange: (v: string) => void; onResend: () => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const chars = Array.from({ length: 6 }, (_, i) => value[i] ?? '')
  const full = value.length === 6
  const valid = full && value === DIAGNOZA_CODE

  const setAt = (i: number, ch: string) => {
    const arr = [...chars]
    arr[i] = ch
    onChange(arr.join('').slice(0, 6))
  }

  return (
    <div className="field">
      <span className="t-header-xs">Kod z maila <span className="req">*</span></span>
      <div className={`code${full ? (valid ? ' is-valid' : ' is-error') : ''}`}>
        {chars.map((c, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el }}
            inputMode="numeric"
            maxLength={1}
            value={c}
            aria-label={`Cyfra ${i + 1}`}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(-1)
              if (!v) return
              setAt(i, v)
              refs.current[i + 1]?.focus()
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace') {
                e.preventDefault()
                if (chars[i]) {
                  onChange(value.slice(0, i))
                } else if (i > 0) {
                  onChange(value.slice(0, i - 1))
                  refs.current[i - 1]?.focus()
                }
              }
            }}
            onPaste={(e) => {
              e.preventDefault()
              const v = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
              onChange(v)
              refs.current[Math.min(v.length, 5)]?.focus()
            }}
          />
        ))}
      </div>
      {full && valid && (
        <div className="status"><IconCheck size={16} color="var(--color-state-success)" /><span className="t-body-s">Projekt: Fabryka Naturalna</span></div>
      )}
      {full && !valid && (
        <div className="status"><IconAlert size={16} color="var(--color-state-error)" /><span className="t-body-s c-error">Ten kod nie pasuje do żadnego projektu.</span></div>
      )}
      <span className="t-body-xs c-subtle">
        Kod jest w mailu z dostępem do Pulpitu Projektu. Nie masz go?{' '}
        <button type="button" className="link" style={{ color: 'var(--color-text-default)' }} onClick={onResend}>Wyślij ponownie</button>
      </span>
    </div>
  )
}
