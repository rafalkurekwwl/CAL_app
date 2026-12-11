import { CALLS, MEET_LINK, changeDeadline, dateWithDay, timeRange } from '../data'
import { downloadIcs, googleUrl, outlookUrl } from '../calendar'
import { Booking } from '../state'
import { IconCheck, IconVideo } from '../ui'

interface Props {
  booking: Booking
  banner: string | null
  onChange: (tab: 'przeloz' | 'odwolaj') => void
  notify: (msg: string) => void
}

const NEXT: Record<Booking['type'], string[]> = {
  wstepna: ['Dzień przed rozmową dostaniesz przypomnienie.', 'Przed rozmową przeczytam Twoje odpowiedzi i stronę.', 'Po rozmowie dostaniesz podsumowanie i kolejny krok.'],
  oferta: ['Dzień przed rozmową dostaniesz przypomnienie.', 'Przygotuję odpowiedzi na Twoje pytania do oferty.', 'W ciągu 2 dni roboczych dostaniesz ofertę z ustaleniami.'],
  diagnoza: ['Dzień przed wywiadem dostaniesz przypomnienie.', 'Po wywiadzie umówimy rozmowy z Twoimi klientami.', 'Fundament marki z nagranym omówieniem zobaczysz w Pulpicie Projektu.'],
}

export default function Potwierdzenie({ booking, banner, onChange, notify }: Props) {
  const call = CALLS[booking.type]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${MEET_LINK}`)
      notify('Link skopiowany')
    } catch {
      notify(`https://${MEET_LINK}`)
    }
  }
  return (
    <div className="card card-narrow">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-m)' }}>
        <div className="icon-badge"><IconCheck size={22} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
          <h1 className="t-header-xl">{banner ?? (booking.type === 'diagnoza' ? 'Wywiad umówiony' : 'Rozmowa umówiona')}</h1>
          <p className="t-body-l c-muted">Potwierdzenie z linkiem wysłałem na {booking.email}. Do zobaczenia.</p>
        </div>
      </div>

      <div className="sheet">
        <div className="sheet-head" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--spacing-xs)' }}>
          <span className="t-body-xs c-subtle upper">{call.short}  ·  {call.minutes} minut</span>
          <span className="t-header-l">{dateWithDay(booking.date)}, {booking.time}</span>
          <span className="t-body-m c-muted">{timeRange(booking.time, call.minutes)}, Europe/Warsaw</span>
        </div>
        <div className="sheet-foot" style={{ alignItems: 'center', padding: 'var(--spacing-m) var(--spacing-l)' }}>
          <div className="meta-row">
            <IconVideo color="var(--color-text-subtle)" />
            <a className="t-body-m" href={`https://${MEET_LINK}`} target="_blank" rel="noreferrer">{MEET_LINK}</a>
          </div>
          <button type="button" className="btn btn-outline btn-s t-button-s" onClick={copy}>Kopiuj link</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-s)' }}>
        <span className="t-header-xs">Dodaj do kalendarza</span>
        <div style={{ display: 'flex', gap: 'var(--spacing-xs)' }}>
          <a className="btn btn-outline t-button-m" style={{ flex: 1, textDecoration: 'none' }} href={googleUrl(booking)} target="_blank" rel="noreferrer">Google</a>
          <a className="btn btn-outline t-button-m" style={{ flex: 1, textDecoration: 'none' }} href={outlookUrl(booking)} target="_blank" rel="noreferrer">Outlook</a>
          <button type="button" className="btn btn-outline t-button-m" style={{ flex: 1 }} onClick={() => downloadIcs(booking)}>Plik .ics</button>
        </div>
      </div>

      <div className="steps">
        <span className="t-header-xs">Co dalej</span>
        {NEXT[booking.type].map((s, i) => (
          <div className="step" key={i}>
            <span className="t-body-m c-subtle">{i + 1}</span>
            <span className="t-body-m c-muted">{s}</span>
          </div>
        ))}
      </div>

      <div className="box box-row" style={{ flexDirection: 'row', padding: 'var(--spacing-m) var(--spacing-l)' }}>
        <span className="t-body-m c-muted">Zmiana planów? Najpóźniej do {changeDeadline(booking.date, booking.time)}.</span>
        <div style={{ display: 'flex', gap: 'var(--spacing-l)' }}>
          <button type="button" className="t-button-m link" onClick={() => onChange('przeloz')}>Przełóż</button>
          <button type="button" className="t-button-m link" onClick={() => onChange('odwolaj')}>Odwołaj</button>
        </div>
      </div>
    </div>
  )
}
