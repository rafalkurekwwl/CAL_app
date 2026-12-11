import { ReactNode, useState } from 'react'
import {
  BUDGETS, CALLS, CLIENT_OPTIONS, NEEDS, OFFER, PROJECT, Scenario, addDays, dateKey, dayShort, dateLong, isEmail, nearestFree, slotsFor,
} from '../data'
import { Draft, Person } from '../state'
import { AfterNote, Author, Check, Chip, Field, IconAlert, IconCheck, IconDoc, IconPlus, Meta, TermBox, Title } from '../ui'

interface Props {
  draft: Draft
  update: (patch: Partial<Draft>) => void
  scenario: Scenario
  raceArmed: boolean
  onRaceUsed: () => void
  onBack: () => void
  onConfirm: () => void
}

export default function Dane({ draft, update, scenario, raceArmed, onRaceUsed, onBack, onConfirm }: Props) {
  const [tried, setTried] = useState(false)
  const [taken, setTaken] = useState<string | null>(null)
  const { type, date, time } = draft
  if (!date || !time) return null

  const w = draft.wstepna
  const o = draft.oferta
  const dg = draft.diagnoza

  const errors: Record<string, string> = {}
  if (type === 'wstepna') {
    if (!w.name.trim()) errors.name = 'Wpisz imię i nazwisko.'
    if (!isEmail(w.email)) errors.email = 'Wpisz poprawny adres e-mail.'
    if (!w.needs.length) errors.needs = 'Wybierz co najmniej jedną opcję.'
    if (!w.budget) errors.budget = 'Wybierz przedział budżetu.'
    if (!w.consent) errors.consent = 'Zgoda jest potrzebna, żeby umówić rozmowę.'
  }
  if (type === 'oferta' && !o.consent) errors.consent = 'Zgoda jest potrzebna, żeby umówić rozmowę.'
  if (type === 'diagnoza' && !dg.clients) errors.clients = 'Wybierz jedną odpowiedź.'
  const err = (k: string) => (tried ? errors[k] ?? null : null)
  const isTaken = taken === `${dateKey(date)} ${time}`

  const alternatives = isTaken
    ? collectAlternatives(date, time, draft, scenario)
    : []

  const submit = () => {
    setTried(true)
    if (Object.keys(errors).length) return
    if (raceArmed) {
      setTaken(`${dateKey(date)} ${time}`)
      onRaceUsed()
      return
    }
    onConfirm()
  }

  const setW = (patch: Partial<typeof w>) => update({ wstepna: { ...w, ...patch } })
  const setO = (patch: Partial<typeof o>) => update({ oferta: { ...o, ...patch } })
  const setD = (patch: Partial<typeof dg>) => update({ diagnoza: { ...dg, ...patch } })

  return (
    <div className="card">
      <aside className="panel">
        <Author />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' }}>
          <Title text={CALLS[type].title} />
          <p className="t-body-m c-subtle">{CALLS[type].description}</p>
        </div>
        <TermBox type={type} date={date} time={time} onChange={onBack} taken={isTaken} />
        <Meta type={type} />
        <AfterNote />
      </aside>

      <section className="col-form">
        {isTaken && (
          <div className="alert" role="alert">
            <div className="alert-head">
              <IconAlert size={20} color="var(--color-state-error)" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2xs)' }}>
                <span className="t-header-s">Ten termin właśnie zajęto</span>
                <span className="t-body-m c-muted">Ktoś zarezerwował {time} chwilę przed Tobą. Wybierz inny termin, Twoje odpowiedzi zostają.</span>
              </div>
            </div>
            <div className="chips" style={{ paddingLeft: 'var(--spacing-xl)' }}>
              {alternatives.map((a) => (
                <button key={`${dateKey(a.date)}-${a.time}`} type="button" className="chip t-button-m" onClick={() => { update({ date: a.date, time: a.time, month: new Date(a.date.getFullYear(), a.date.getMonth(), 1) }); setTaken(null) }}>
                  {capShort(a.date)}, {dateLong(a.date)}, {a.time}
                </button>
              ))}
              <button type="button" className="btn btn-ghost btn-m t-button-m link" onClick={onBack}>Otwórz kalendarz</button>
            </div>
          </div>
        )}

        {type === 'wstepna' && (
          <>
            <Head title="Kilka słów o Tobie" sub="Dzięki temu przyjdę na rozmowę przygotowany. Zajmie Ci to minutę." />
            <div className="field-row">
              <Field label="Imię i nazwisko" required error={err('name')}>
                <input className={`input${err('name') ? ' is-error' : ''}`} value={w.name} onChange={(e) => setW({ name: e.target.value })} placeholder="Anna Nowak" autoComplete="name" />
              </Field>
              <Field label="E-mail służbowy" required error={err('email')}>
                <input className={`input${err('email') ? ' is-error' : ''}`} type="email" value={w.email} onChange={(e) => setW({ email: e.target.value })} placeholder="anna@firma.pl" autoComplete="email" />
              </Field>
            </div>
            <div className="field-row">
              <Field label="Firma">
                <input className="input" value={w.company} onChange={(e) => setW({ company: e.target.value })} placeholder="Nazwa firmy" autoComplete="organization" />
              </Field>
              <Field label="Strona www">
                <input className="input" value={w.www} onChange={(e) => setW({ www: e.target.value })} placeholder="firma.pl" />
              </Field>
            </div>
            <Group label="Czego potrzebujesz?" required error={err('needs')}>
              {NEEDS.map((n) => (
                <Chip key={n} selected={w.needs.includes(n)} onClick={() => setW({ needs: w.needs.includes(n) ? w.needs.filter((x) => x !== n) : [...w.needs, n] })}>{n}</Chip>
              ))}
            </Group>
            <Group label="Budżet na projekt" required error={err('budget')}>
              {BUDGETS.map((b) => (
                <Chip key={b} selected={w.budget === b} onClick={() => setW({ budget: b })}>{b}</Chip>
              ))}
            </Group>
            <Field label="Co mam przeczytać przed rozmową?">
              <textarea className="textarea" value={w.note} onChange={(e) => setW({ note: e.target.value })} placeholder="Link do briefu, termin startu, konkurencja, którą obserwujesz" />
            </Field>
            <Consent on={w.consent} onToggle={() => setW({ consent: !w.consent })} error={err('consent')} />
          </>
        )}

        {type === 'oferta' && (
          <>
            <Head title="Twoja oferta" sub="Znalazłem ją po Twoim adresie. Sprawdź, czy to ta, i napisz, co chcesz omówić." />
            <div className="sheet">
              <div className="sheet-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-m)' }}>
                  <div className="doc-icon"><IconDoc size={22} /></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3xs)' }}>
                    <span className="t-body-s c-subtle">Oferta z {OFFER.date}</span>
                    <span className="t-header-m">{OFFER.company}</span>
                  </div>
                </div>
                <span className="pill t-body-xs c-muted">Ważna do {OFFER.validTo}</span>
              </div>
              <div className="sheet-body">
                <Row k="Zakres" v={OFFER.scope} />
                <Row k="Etapy" v={OFFER.stages} />
                <Row k="Kontakt" v={`${OFFER.contact}, ${draft.offerEmail}`} />
              </div>
              <div className="sheet-foot">
                <span className="t-body-s c-subtle">To nie Twoja oferta?</span>
                <button type="button" className="t-button-s link" onClick={onBack}>Zmień adres e-mail</button>
              </div>
            </div>
            <Field label="Co chcesz omówić?">
              <textarea className="textarea" value={o.topic} onChange={(e) => setO({ topic: e.target.value })} placeholder="Np. zakres strony, harmonogram, płatności etapowe, co można przesunąć do drugiego etapu" />
            </Field>
            <Consent on={o.consent} onToggle={() => setO({ consent: !o.consent })} error={err('consent')} />
          </>
        )}

        {type === 'diagnoza' && (
          <>
            <Head title="Potwierdź wywiad" sub="Dane pobrałem z projektu. Ankietę już mam, więc zostały tylko 3 krótkie pytania." />
            <div className="sheet">
              <div className="sheet-head">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3xs)' }}>
                  <span className="t-body-s c-subtle">Projekt, etap Diagnoza</span>
                  <span className="t-header-m">{PROJECT.company}</span>
                </div>
                <span className="pill t-body-xs c-muted"><IconCheck size={14} color="var(--color-state-success)" stroke={2.5} /> Ankieta wypełniona {PROJECT.survey}</span>
              </div>
              <div className="sheet-body">
                <Row k="Decydent" v={PROJECT.decider} />
                <Row k="E-mail" v={PROJECT.email} />
                <Row k="Telefon" v={PROJECT.phone} />
                <Row k="Strona" v={PROJECT.www} />
              </div>
              <div className="sheet-foot">
                <span className="t-body-s c-subtle">Coś się nie zgadza?</span>
                <a className="t-button-s link" href="#" onClick={(e) => e.preventDefault()}>Popraw w Pulpicie Projektu</a>
              </div>
            </div>
            <People people={dg.people} onChange={(people) => setD({ people })} />
            <Group label="2. Czy masz już klientów, z którymi mogę porozmawiać?" required hint="15 minut z każdym. Najlepiej stali klienci, którzy wybrali Was zamiast konkurencji." error={err('clients')}>
              {CLIENT_OPTIONS.map((c) => (
                <Chip key={c} selected={dg.clients === c} onClick={() => setD({ clients: c })}>{c}</Chip>
              ))}
            </Group>
            <Field label={<>3. Czy coś zmieniło się od ankiety? <span className="c-subtle">(opcjonalnie)</span></>}>
              <textarea className="textarea" value={dg.changes} onChange={(e) => setD({ changes: e.target.value })} placeholder="Np. nowy konkurent, zmiana priorytetów, decyzja zarządu, która wpływa na markę" />
            </Field>
            <Check on={dg.recording} onToggle={() => setD({ recording: !dg.recording })}>
              Zgadzam się na nagranie wywiadu. Nagranie służy tylko do przygotowania Fundamentu marki i usuwam je po zakończeniu projektu.
            </Check>
          </>
        )}

        <div className="actions">
          <button type="button" className="btn btn-ghost t-button-l" onClick={onBack}>Wróć</button>
          <button type="button" className="btn btn-brand t-button-l" onClick={submit} disabled={isTaken} style={{ paddingInline: 'var(--spacing-xl)' }}>
            {type === 'diagnoza' ? 'Potwierdź wywiad' : 'Potwierdź rezerwację'}
          </button>
        </div>
      </section>
    </div>
  )
}

function collectAlternatives(date: Date, time: string, draft: Draft, scenario: Scenario) {
  const takenKey = `${dateKey(date)} ${time}`
  const out: { date: Date; time: string }[] = []
  for (const t of slotsFor(date, draft.type, scenario, [takenKey])) {
    if (t > time && out.length < 2) out.push({ date, time: t })
  }
  let from = addDays(date, 1)
  while (out.length < 3) {
    const n = nearestFree(from, draft.type, scenario)
    if (!n) break
    out.push(n)
    from = addDays(n.date, 1)
  }
  return out
}

const capShort = (d: Date) => dayShort(d).charAt(0).toUpperCase() + dayShort(d).slice(1)

function Head({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2xs)', paddingBottom: 'var(--spacing-xs)' }}>
      <h2 className="t-header-m">{title}</h2>
      <p className="t-body-m c-muted">{sub}</p>
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="sheet-row">
      <span className="t-body-m c-subtle">{k}</span>
      <span className="t-body-m">{v}</span>
    </div>
  )
}

function Group({ label, required, hint, error, children }: { label: string; required?: boolean; hint?: string; error?: string | null; children: ReactNode }) {
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="t-header-xs">{label} {required && <span className="req">*</span>}</span>
      {hint && <span className="t-body-s c-subtle">{hint}</span>}
      <div className="chips" style={{ paddingTop: 'var(--spacing-2xs)' }}>{children}</div>
      {error && <span className="t-body-xs c-error">{error}</span>}
    </div>
  )
}

function Consent({ on, onToggle, error }: { on: boolean; onToggle: () => void; error: string | null }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2xs)' }}>
      <Check on={on} onToggle={onToggle} error={!!error}>
        Zgadzam się na przetwarzanie danych w celu umówienia i przeprowadzenia rozmowy. Szczegóły w <span className="link" style={{ color: 'var(--color-text-default)' }}>polityce prywatności</span>.
      </Check>
      {error && <span className="t-body-xs c-error">{error}</span>}
    </div>
  )
}

function People({ people, onChange }: { people: Person[]; onChange: (p: Person[]) => void }) {
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const valid = name.trim() && isEmail(email)
  const add = () => {
    if (!valid) return
    onChange([...people, { name: name.trim(), email: email.trim() }])
    setName('')
    setEmail('')
    setAdding(false)
  }
  return (
    <div className="field">
      <span className="t-header-xs">1. Kto jeszcze weźmie udział w wywiadzie?</span>
      <span className="t-body-s c-subtle">Np. wspólnik albo osoba od marketingu. Każdy dostanie zaproszenie.</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)', paddingTop: 'var(--spacing-2xs)' }}>
        {people.map((p, i) => (
          <div key={i} className="person">
            <span className="t-body-m">{p.name}  ·  {p.email}</span>
            <button type="button" className="t-body-s c-subtle link" onClick={() => onChange(people.filter((_, j) => j !== i))}>Usuń</button>
          </div>
        ))}
        {adding ? (
          <div className="field-row" style={{ alignItems: 'flex-end' }}>
            <Field label="Imię, nazwisko i rola">
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jan Kowalski, wspólnik" autoFocus />
            </Field>
            <Field label="E-mail">
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jan@firma.pl" onKeyDown={(e) => e.key === 'Enter' && add()} />
            </Field>
            <button type="button" className="btn btn-dark t-button-m" disabled={!valid} onClick={add} style={{ height: 'var(--spacing-2xl)' }}>Dodaj</button>
          </div>
        ) : (
          <button type="button" className="btn btn-ghost btn-m t-button-m" style={{ alignSelf: 'flex-start', paddingLeft: 0, color: 'var(--color-text-default)' }} onClick={() => setAdding(true)}>
            <IconPlus /> Dodaj osobę
          </button>
        )}
      </div>
    </div>
  )
}

