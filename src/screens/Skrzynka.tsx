import { useState } from 'react'
import { CALLS, MEET_LINK, OFFER, dateLong, dateWithDay, timeRange } from '../data'
import { googleUrl } from '../calendar'
import { Mail } from '../state'
import { Avatar } from '../ui'

interface Props {
  mails: Mail[]
  initialId: number | null
  onClose: () => void
  onLink: () => void
  onChange: (tab: 'przeloz' | 'odwolaj') => void
  onNew: () => void
}

const IN_DAY: Record<number, string> = { 1: 'w poniedziałek', 2: 'we wtorek', 3: 'w środę', 4: 'w czwartek', 5: 'w piątek' }

export function subject(m: Mail): string {
  const b = m.booking
  switch (m.kind) {
    case 'link': return 'Potwierdź adres, żeby umówić rozmowę o ofercie'
    case 'potwierdzenie': return b ? `Potwierdzenie: ${dateWithDay(b.date)}, ${b.time}` : 'Potwierdzenie'
    case 'przypomnienie': return b ? `Jutro o ${b.time}: ${CALLS[b.type].short.toLowerCase()}` : 'Przypomnienie'
    case 'przelozenie': return b ? `Nowy termin: ${dateWithDay(b.date)}, ${b.time}` : 'Nowy termin'
    case 'odwolanie': return 'Rozmowa odwołana'
  }
}

export default function Skrzynka({ mails, initialId, onClose, onLink, onChange, onNew }: Props) {
  const [active, setActive] = useState<number | null>(initialId ?? mails[0]?.id ?? null)
  const mail = mails.find((m) => m.id === active) ?? null
  return (
    <div className="inbox">
      <div className="inbox-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2xs)' }}>
          <span className="t-body-xs c-subtle upper">Podgląd testowy</span>
          <h1 className="t-header-l">Skrzynka klienta</h1>
        </div>
        <button type="button" className="btn btn-outline btn-m t-button-m" onClick={onClose}>Wróć do aplikacji</button>
      </div>
      {mails.length === 0 ? (
        <div className="mail empty"><span className="t-body-m c-muted">Brak wiadomości. Umów rozmowę, żeby zobaczyć maile.</span></div>
      ) : (
        <div className="inbox-body">
          <div className="inbox-list">
            {[...mails].reverse().map((m) => (
              <button key={m.id} type="button" className={`inbox-item${m.id === active ? ' is-active' : ''}`} onClick={() => setActive(m.id)}>
                <span className="t-header-xs">{subject(m)}</span>
                <span className="t-body-xs c-subtle">Do: {m.to}  ·  {m.sentAt}</span>
              </button>
            ))}
          </div>
          {mail && <MailView mail={mail} onLink={onLink} onChange={onChange} onNew={onNew} />}
        </div>
      )}
    </div>
  )
}

function MailView({ mail, onLink, onChange, onNew }: { mail: Mail; onLink: () => void; onChange: (t: 'przeloz' | 'odwolaj') => void; onNew: () => void }) {
  const b = mail.booking
  const call = b ? CALLS[b.type] : null
  let label = ''
  let title = ''
  let intro = ''
  let cta: { text: string; href?: string; onClick?: () => void } | null = null
  let showLinks = true
  let struck = false

  switch (mail.kind) {
    case 'link':
      label = 'Potwierdzenie adresu'
      title = 'Potwierdź, że to Twoja oferta'
      intro = `Kliknij przycisk, żeby przejść do rezerwacji rozmowy o ofercie dla ${OFFER.company} z ${OFFER.date}. Link działa 30 minut.`
      cta = { text: 'Przejdź do rezerwacji', onClick: onLink }
      showLinks = false
      break
    case 'potwierdzenie':
      label = 'Potwierdzenie rozmowy'
      title = b ? `Do zobaczenia ${IN_DAY[b.date.getDay()] ?? ''}` : 'Do zobaczenia'
      intro = 'Rozmowa jest w kalendarzu. Przed spotkaniem przeczytam Twoje odpowiedzi, więc zaczniemy od konkretów.'
      cta = b ? { text: 'Dodaj do kalendarza', href: googleUrl(b) } : null
      break
    case 'przypomnienie':
      label = 'Przypomnienie'
      title = b ? `Jutro o ${b.time} rozmawiamy` : 'Przypomnienie'
      intro = 'Wszystko gotowe po mojej stronie. Jeśli coś się zmieniło, przełóż termin jednym kliknięciem.'
      cta = { text: 'Dołącz do rozmowy', href: `https://${MEET_LINK}` }
      break
    case 'przelozenie':
      label = 'Nowy termin'
      title = b ? `Przełożone na ${dateWithDay(b.date).toLowerCase()}` : 'Nowy termin'
      intro = 'Stary termin anulowałem. Nowe zaproszenie jest w załączniku, a link do rozmowy zostaje ten sam.'
      cta = b ? { text: 'Zaktualizuj kalendarz', href: googleUrl(b) } : null
      break
    case 'odwolanie':
      label = 'Rozmowa odwołana'
      title = 'Odwołane, dziękuję za informację'
      intro = 'Termin wrócił do kalendarza. Gdy wrócisz do tematu, wybierz nowy termin, który Ci pasuje. Twoje odpowiedzi zachowam.'
      cta = { text: 'Umów nowy termin', onClick: onNew }
      showLinks = false
      struck = true
      break
  }

  return (
    <div className="mail">
      <div className="mail-inner" style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-s)' }}>
        <Avatar small />
        <span className="t-header-xs">Rafał Kurek</span>
      </div>
      <div className="mail-inner mail-card">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
          <span className="t-body-xs c-subtle upper">{label}</span>
          <span className="t-header-l">{title}</span>
          <span className="t-body-l c-muted">{intro}</span>
        </div>
        {b && call && mail.kind !== 'link' && (
          <div className="box" style={{ gap: 'var(--spacing-xs)' }}>
            <span className="t-body-s c-subtle">
              {call.short}, {call.minutes} minut
              {mail.previous && <> · wcześniej <span className="strike">{dateWithDay(mail.previous.date).toLowerCase()}, {mail.previous.time}</span></>}
            </span>
            <span className={`t-header-m${struck ? ' strike c-subtle' : ''}`}>{dateWithDay(b.date)}, {timeRange(b.time, call.minutes)}</span>
            <span className="t-body-m c-muted">{struck ? 'Wydarzenie usunięte z kalendarza' : `Google Meet: ${MEET_LINK}`}</span>
          </div>
        )}
        {cta && (cta.href ? (
          <a className="btn btn-brand btn-full t-button-l" style={{ textDecoration: 'none' }} href={cta.href} target="_blank" rel="noreferrer">{cta.text}</a>
        ) : (
          <button type="button" className="btn btn-brand btn-full t-button-l" onClick={cta.onClick}>{cta.text}</button>
        ))}
        {showLinks && (
          <div className="mail-links">
            <button type="button" className="t-button-s link" onClick={() => onChange('przeloz')}>Przełóż</button>
            <button type="button" className="t-button-s link" onClick={() => onChange('odwolaj')}>Odwołaj</button>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3xs)', paddingTop: 'var(--spacing-l)', borderTop: '1px solid var(--color-border-default)' }}>
          <span className="t-header-xs">Rafał Kurek</span>
          <span className="t-body-s c-subtle">Strategia marki i strony www  ·  rafalkurek.pl</span>
        </div>
      </div>
      <span className="mail-inner t-body-xs c-subtle" style={{ textAlign: 'center' }}>
        Ta wiadomość dotyczy rozmowy umówionej na {mail.to}.{mail.kind === 'potwierdzenie' || mail.kind === 'przelozenie' ? ' W załączniku plik .ics do kalendarza.' : ''}
        {mail.kind === 'przypomnienie' && b ? ` Wysyłka zaplanowana na ${dateLong(new Date(b.date.getTime() - 86400000))}, ${b.time}.` : ''}
      </span>
    </div>
  )
}
