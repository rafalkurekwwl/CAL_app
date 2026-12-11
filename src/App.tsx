import { useEffect, useRef, useState } from 'react'
import { DIAGNOZA_CODE, FIRST_MONTH, PROJECT, Scenario, pad } from './data'
import { Booking, Draft, Mail, MailKind, Screen, initialDraft } from './state'
import Termin from './screens/Termin'
import Dane from './screens/Dane'
import Potwierdzenie from './screens/Potwierdzenie'
import Zmiana from './screens/Zmiana'
import Skrzynka from './screens/Skrzynka'
import { LinkWyslany, LinkWygasl, Odwolano } from './screens/Stany'

const now = () => {
  const d = new Date()
  return `dziś, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('termin')
  const [back, setBack] = useState<Screen>('termin')
  const [draft, setDraft] = useState<Draft>(initialDraft)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [mails, setMails] = useState<Mail[]>([])
  const [focusMail, setFocusMail] = useState<number | null>(null)
  const [scenario, setScenario] = useState<Scenario>({ decemberFull: false, raceOnConfirm: false, linkExpired: false })
  const [raceUsed, setRaceUsed] = useState(false)
  const [banner, setBanner] = useState<string | null>(null)
  const [zmianaTab, setZmianaTab] = useState<'przeloz' | 'odwolaj'>('przeloz')
  const [toast, setToast] = useState<string | null>(null)
  const [testerOpen, setTesterOpen] = useState(() => window.innerWidth > 900)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const [shown, setShown] = useState<Screen>('termin')
  const [phase, setPhase] = useState<'in' | 'out'>('in')
  const lastBooking = useRef<Booking | null>(null)
  if (booking) lastBooking.current = booking
  const view = booking ?? lastBooking.current

  useEffect(() => {
    if (screen === shown) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(screen)
      window.scrollTo({ top: 0 })
      return
    }
    setPhase('out')
    const t = setTimeout(() => {
      setShown(screen)
      setPhase('in')
      window.scrollTo({ top: 0 })
    }, 280)
    return () => clearTimeout(t)
  }, [screen, shown])

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))
  const notify = (msg: string) => setToast(msg)

  const addMails = (items: { kind: MailKind; booking: Booking | null; to: string; previous?: { date: Date; time: string } }[]) => {
    setMails((list) => {
      const base = list.length ? list[list.length - 1].id : 0
      return [...list, ...items.map((it, i) => ({ id: base + i + 1, sentAt: it.kind === 'przypomnienie' ? 'zaplanowany' : now(), ...it }))]
    })
  }

  const openInbox = (id: number | null = null) => {
    setFocusMail(id)
    if (screen !== 'skrzynka') setBack(screen)
    setScreen('skrzynka')
  }

  const toggle = (key: keyof Scenario) => {
    setScenario((s) => ({ ...s, [key]: !s[key] }))
    if (key === 'raceOnConfirm') setRaceUsed(false)
    if (key === 'decemberFull') update({ month: FIRST_MONTH, date: null, time: null })
  }

  const reset = () => {
    setScreen('termin')
    setDraft(initialDraft())
    setBooking(null)
    setMails([])
    setRaceUsed(false)
    setBanner(null)
    notify('Wszystko od nowa')
  }

  const fromTermin = () => {
    if (draft.type === 'oferta') {
      addMails([{ kind: 'link', booking: null, to: draft.offerEmail }])
      setScreen('link')
      return
    }
    setScreen('dane')
  }

  const linkClicked = () => {
    setScreen(scenario.linkExpired ? 'link-wygasl' : 'dane')
  }

  const confirm = () => {
    if (!draft.date || !draft.time) return
    const email = draft.type === 'wstepna' ? draft.wstepna.email : draft.type === 'oferta' ? draft.offerEmail : PROJECT.email
    const name = draft.type === 'wstepna' ? draft.wstepna.name : 'Anna Nowak'
    const b: Booking = { type: draft.type, date: draft.date, time: draft.time, email, name }
    setBooking(b)
    setBanner(null)
    addMails([
      { kind: 'potwierdzenie', booking: b, to: email },
      { kind: 'przypomnienie', booking: b, to: email },
    ])
    setScreen('potwierdzenie')
  }

  const dropReminders = () => setMails((list) => list.filter((m) => m.kind !== 'przypomnienie'))

  const reschedule = (date: Date, time: string) => {
    if (!booking) return
    dropReminders()
    const b: Booking = { ...booking, date, time }
    addMails([
      { kind: 'przelozenie', booking: b, to: b.email, previous: { date: booking.date, time: booking.time } },
      { kind: 'przypomnienie', booking: b, to: b.email },
    ])
    setBooking(b)
    setBanner('Termin przełożony')
    setScreen('potwierdzenie')
  }

  const cancel = () => {
    if (!booking) return
    dropReminders()
    addMails([{ kind: 'odwolanie', booking: { ...booking }, to: booking.email }])
    setBooking(null)
    setScreen('odwolano')
  }

  const startNew = () => {
    update({ time: null })
    setScreen('termin')
  }

  const goChange = (tab: 'przeloz' | 'odwolaj') => {
    if (!booking) {
      notify('Ta rozmowa jest już odwołana')
      return
    }
    setZmianaTab(tab)
    setScreen('zmiana')
  }

  return (
    <>
      <main className={`page${shown === 'skrzynka' ? ' page-top' : ''}`}>
        <div key={shown} className={`stage stage-${phase}`}>
        {shown === 'termin' && <Termin draft={draft} update={update} scenario={scenario} onNext={fromTermin} notify={notify} />}
        {shown === 'link' && (
          <LinkWyslany email={draft.offerEmail} notify={notify} onChangeEmail={() => setScreen('termin')} onOpenMail={() => openInbox(mails.filter((m) => m.kind === 'link').at(-1)?.id ?? null)} />
        )}
        {shown === 'link-wygasl' && (
          <LinkWygasl
            email={draft.offerEmail}
            onResend={() => { addMails([{ kind: 'link', booking: null, to: draft.offerEmail }]); setScenario((s) => ({ ...s, linkExpired: false })); setScreen('link') }}
            onWstepna={() => { update({ type: 'wstepna', time: null }); setScreen('termin') }}
          />
        )}
        {shown === 'dane' && (
          <Dane
            draft={draft}
            update={update}
            scenario={scenario}
            raceArmed={scenario.raceOnConfirm && !raceUsed}
            onRaceUsed={() => setRaceUsed(true)}
            onBack={() => setScreen('termin')}
            onConfirm={confirm}
          />
        )}
        {shown === 'potwierdzenie' && view && <Potwierdzenie booking={view} banner={banner} onChange={goChange} notify={notify} />}
        {shown === 'zmiana' && view && (
          <Zmiana key={`${view.date.getTime()}-${view.time}-${zmianaTab}`} booking={view} scenario={scenario} initialTab={zmianaTab} onReschedule={reschedule} onCancel={cancel} onBack={() => setScreen('potwierdzenie')} />
        )}
        {shown === 'odwolano' && <Odwolano onNew={startNew} />}
        {shown === 'skrzynka' && (
          <Skrzynka
            key={focusMail ?? 'all'}
            mails={mails}
            initialId={focusMail}
            onClose={() => setScreen(back)}
            onLink={linkClicked}
            onChange={goChange}
            onNew={startNew}
          />
        )}
        </div>
      </main>

      {toast && <div className="toast t-button-m" role="status">{toast}</div>}

      <aside className={`tester${testerOpen ? '' : ' is-closed'}`} aria-label="Panel testów">
        <div className="tester-head">
          <span className="t-header-xs">Panel testów</span>
          <button type="button" className="t-body-xs c-subtle" onClick={() => setTesterOpen(!testerOpen)}>{testerOpen ? 'Zwiń' : 'Rozwiń'}</button>
        </div>
        {testerOpen && (
          <>
            <Toggle on={scenario.decemberFull} onClick={() => toggle('decemberFull')} label="Grudzień pełny" hint="Pusty miesiąc, najbliższy wolny w styczniu" />
            <Toggle on={scenario.raceOnConfirm} onClick={() => toggle('raceOnConfirm')} label="Wyścig o termin" hint="Ktoś zajmie termin przy potwierdzeniu" />
            <Toggle on={scenario.linkExpired} onClick={() => toggle('linkExpired')} label="Link z maila wygasł" hint="Dotyczy rozmowy o ofercie" />
            <span className="t-body-xs c-subtle">
              Kod Diagnozy: <span className="kbd">{DIAGNOZA_CODE}</span>. Dzień pełny: 17 grudnia.
            </span>
            <div className="tester-row">
              <button type="button" className="tester-btn t-button-s" onClick={() => openInbox()}>Skrzynka klienta ({mails.length})</button>
              <button type="button" className="tester-btn t-button-s" onClick={reset}>Od nowa</button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}

function Toggle({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint: string }) {
  return (
    <button type="button" className="toggle" onClick={onClick} role="switch" aria-checked={on}>
      <span style={{ display: 'flex', flexDirection: 'column' }}>
        <span className="t-button-s">{label}</span>
        <span className="t-body-xs c-subtle">{hint}</span>
      </span>
      <span className={`switch${on ? ' is-on' : ''}`} />
    </button>
  )
}
