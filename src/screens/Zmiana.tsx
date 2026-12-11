import { useMemo, useState } from 'react'
import { CALLS, CANCEL_REASONS, Scenario, addDays, changeDeadline, dateKey, dateLong, dateWithDay, dayName, dayShort, isWorkingDay, sameDay, slotsFor } from '../data'
import { Booking } from '../state'
import { Chip } from '../ui'

interface Props {
  booking: Booking
  scenario: Scenario
  initialTab: 'przeloz' | 'odwolaj'
  onReschedule: (date: Date, time: string) => void
  onCancel: (reason: string | null, note: string) => void
  onBack: () => void
}

export default function Zmiana({ booking, scenario, initialTab, onReschedule, onCancel, onBack }: Props) {
  const [tab, setTab] = useState(initialTab)
  const call = CALLS[booking.type]
  const taken = [`${dateKey(booking.date)} ${booking.time}`]

  const days = useMemo(() => {
    let start = addDays(booking.date, -1)
    while (start.getDay() !== 1) start = addDays(start, -1)
    return Array.from({ length: 6 }, (_, i) => addDays(start, i))
  }, [booking.date])

  const firstFree = days.find((d) => slotsFor(d, booking.type, scenario, taken).length && !sameDay(d, booking.date)) ?? days.find((d) => slotsFor(d, booking.type, scenario, taken).length) ?? null
  const [day, setDay] = useState<Date | null>(firstFree)
  const [time, setTime] = useState<string | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const slots = day ? slotsFor(day, booking.type, scenario, taken) : []

  return (
    <div className="card card-text">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
        <span className="t-body-xs c-subtle upper">Twoja rozmowa</span>
        <h1 className="t-header-l">Zmień termin albo odwołaj</h1>
      </div>
      <div className="term-box" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3xs)' }}>
          <span className="t-body-s c-subtle">{call.short}, {call.minutes} minut</span>
          <span className="t-header-s">{dateWithDay(booking.date)}, {booking.time}</span>
        </div>
        <span className="t-body-xs c-subtle">Zmiany do {changeDeadline(booking.date, booking.time)}</span>
      </div>
      <div className="tabs tabs-m" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'przeloz'} className={`tab t-button-m${tab === 'przeloz' ? ' is-active' : ''}`} onClick={() => setTab('przeloz')}>Przełóż</button>
        <button type="button" role="tab" aria-selected={tab === 'odwolaj'} className={`tab t-button-m${tab === 'odwolaj' ? ' is-active' : ''}`} onClick={() => setTab('odwolaj')}>Odwołaj</button>
      </div>

      {tab === 'przeloz' ? (
        <>
          <div className="field">
            <span className="t-header-xs">Wybierz nowy termin</span>
            <div className="strip">
              {days.map((d) => {
                const free = isWorkingDay(d) && slotsFor(d, booking.type, scenario, taken).length > 0
                const cls = `strip-day${sameDay(d, day) ? ' is-selected' : sameDay(d, booking.date) ? ' is-current' : ''}`
                return (
                  <button key={dateKey(d)} type="button" className={cls} disabled={!free} onClick={() => { setDay(d); setTime(null) }}>
                    <span className="t-body-xs c-subtle">{dayShort(d)}</span>
                    <span className="t-header-s">{d.getDate()}</span>
                  </button>
                )
              })}
            </div>
            {day && (
              <div className="chips" style={{ paddingTop: 'var(--spacing-xs)' }}>
                {slots.map((s) => (
                  <button key={s} type="button" className={`chip t-button-m${time === s ? ' is-selected' : ''}`} style={{ paddingInline: 'var(--spacing-button-l-x)' }} onClick={() => setTime(s)}>{s}</button>
                ))}
              </div>
            )}
          </div>
          <div className="actions" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--spacing-s)' }}>
            <button type="button" className="btn btn-brand btn-full t-button-l" disabled={!day || !time} onClick={() => day && time && onReschedule(day, time)}>
              {day && time ? `Przełóż na ${dayName(day)}, ${dateLong(day)}, ${time}` : 'Wybierz dzień i godzinę'}
            </button>
            <span className="t-body-xs c-subtle" style={{ textAlign: 'center' }}>Stary termin zwolni się od razu. Nowe zaproszenie przyjdzie mailem.</span>
          </div>
        </>
      ) : (
        <>
          <div className="field">
            <span className="t-header-xs">Co się zmieniło? <span className="c-subtle">(opcjonalnie)</span></span>
            <div className="chips">
              {CANCEL_REASONS.map((r) => (
                <Chip key={r} selected={reason === r} onClick={() => setReason(reason === r ? null : r)}>{r}</Chip>
              ))}
            </div>
            <textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Kilka słów dla mnie, jeśli chcesz" />
          </div>
          <div className="actions" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--spacing-s)' }}>
            <button type="button" className="btn btn-dark btn-full t-button-l" onClick={() => onCancel(reason, note)}>Odwołaj rozmowę</button>
            <span className="t-body-xs c-subtle" style={{ textAlign: 'center' }}>Termin wróci do kalendarza. Potwierdzenie odwołania przyjdzie mailem.</span>
          </div>
        </>
      )}
      <button type="button" className="t-button-s link c-subtle" style={{ alignSelf: 'center' }} onClick={onBack}>Zostawiam termin bez zmian</button>
    </div>
  )
}
