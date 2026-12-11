import { useEffect, useState } from 'react'
import { IconMail, IconTimer, IconCalendarX } from '../ui'

export function LinkWyslany({ email, onOpenMail, onChangeEmail, notify }: { email: string; onOpenMail: () => void; onChangeEmail: () => void; notify: (m: string) => void }) {
  const [left, setLeft] = useState(45)
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  return (
    <div className="card card-text" style={{ padding: 'var(--spacing-2xl)' }}>
      <div className="icon-badge"><IconMail size={22} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
        <h1 className="t-header-l">Wysłałem link na {email}</h1>
        <p className="t-body-l c-muted">Kliknij go, żeby potwierdzić, że to Twoja oferta. Potem od razu wrócisz do rezerwacji. Link działa 30 minut.</p>
      </div>
      <div className="box box-row" style={{ flexDirection: 'row', padding: 'var(--spacing-m) var(--spacing-l)' }}>
        <span className="t-body-m c-muted">Nie widzisz maila? Sprawdź spam.</span>
        {left > 0 ? (
          <span className="t-button-m c-subtle">Wyślij ponownie za 0:{String(left).padStart(2, '0')}</span>
        ) : (
          <button type="button" className="t-button-m link" onClick={() => { setLeft(45); notify('Link wysłany ponownie') }}>Wyślij ponownie</button>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-m)' }}>
        <button type="button" className="t-button-s link" onClick={onChangeEmail}>Zmień adres e-mail</button>
        <button type="button" className="btn btn-outline btn-m t-button-m" onClick={onOpenMail}>Otwórz skrzynkę klienta</button>
      </div>
    </div>
  )
}

export function LinkWygasl({ email, onResend, onWstepna }: { email: string; onResend: () => void; onWstepna: () => void }) {
  return (
    <div className="card card-text" style={{ padding: 'var(--spacing-2xl)' }}>
      <div className="icon-badge is-muted"><IconTimer size={22} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
        <h1 className="t-header-l">Ten link już wygasł</h1>
        <p className="t-body-l c-muted">Link działa 30 minut, żeby nikt inny nie zobaczył Twojej oferty. Wyślę nowy na ten sam adres.</p>
      </div>
      <button type="button" className="btn btn-brand btn-full t-button-l" onClick={onResend}>Wyślij nowy link na {email}</button>
      <button type="button" className="t-button-s link" style={{ alignSelf: 'flex-start' }} onClick={onWstepna}>Umów rozmowę wstępną bez oferty</button>
    </div>
  )
}

export function Odwolano({ onNew }: { onNew: () => void }) {
  return (
    <div className="card card-text" style={{ padding: 'var(--spacing-2xl)' }}>
      <div className="icon-badge is-muted"><IconCalendarX size={22} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
        <h1 className="t-header-l">Rozmowa odwołana</h1>
        <p className="t-body-l c-muted">Dziękuję za informację. Potwierdzenie przyszło mailem. Gdy wrócisz do tematu, wybierz nowy termin. Twoje odpowiedzi zachowam.</p>
      </div>
      <button type="button" className="btn btn-brand t-button-l" style={{ alignSelf: 'flex-start' }} onClick={onNew}>Umów nowy termin</button>
    </div>
  )
}
