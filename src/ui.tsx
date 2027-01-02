import { CSSProperties, ChangeEvent, FocusEvent, ReactNode, useEffect, useId, useRef } from 'react'
import rafal from './assets/rafal.jpg'
import { dataPelna, zakres } from './daty'
import { Forma, Kontakt, Osoba, PROFIL, RODZAJ, bledyKontaktu, zakryte } from './stan'
import { Termin } from './terminy'

const SCIEZKI = {
  data: 'M5 5H19A2 2 0 0 1 21 7V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V7A2 2 0 0 1 5 5ZM3 10H21M8 3V7M16 3V7',
  godzina: 'M12 7V12L15 14M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12Z',
  telefon: 'M21 16.5V19.5A1.8 1.8 0 0 1 19 21.3C11 20.7 3.4 13 2.8 5A1.8 1.8 0 0 1 4.6 3H7.6A1.5 1.5 0 0 1 9.1 4.3L9.8 7.3A1.6 1.6 0 0 1 9.3 8.8L8 10A14 14 0 0 0 14 16L15.2 14.7A1.6 1.6 0 0 1 16.7 14.2L19.7 14.9A1.5 1.5 0 0 1 21 16.5Z',
  meet: 'M5 6H14A2 2 0 0 1 16 8V16A2 2 0 0 1 14 18H5A2 2 0 0 1 3 16V8A2 2 0 0 1 5 6ZM16 10L21 7V17L16 14',
  uwaga: 'M12 7V13M12 16.5V17M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12Z',
  odwolana: 'M9 9L15 15M15 9L9 15M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12Z',
  lewo: 'M15 6L9 12L15 18',
  prawo: 'M9 6L15 12L9 18',
}

export function Ikona({ nazwa, kolor = 'currentColor', grubosc = 1.75 }: { nazwa: keyof typeof SCIEZKI; kolor?: string; grubosc?: number }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d={SCIEZKI[nazwa]} fill="none" stroke={kolor} strokeWidth={grubosc} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Potwierdzone({ rozmiar = 18 }: { rozmiar?: number }) {
  return (
    <svg width={rozmiar} height={rozmiar} viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="8" fill="var(--color-state-success)" />
      <path d="M5.8 9.2L8 11.4L12.2 7" fill="none" stroke="var(--color-bg-surface)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const CICHY = 'var(--color-text-subtle)'

export function Fakty({ termin, forma, osoba, status }: { termin: Termin; forma: Forma; osoba: Osoba | null; status?: 'potwierdzony' | 'zajety' | 'odwolana' }) {
  const skreslone = status === 'zajety' || status === 'odwolana' ? 'skreslone' : undefined
  return (
    <div className={`kolumna ${status && status !== 'zajety' ? 'odstep-s' : 'odstep-xs'}`}>
      <div className="fakt"><Ikona nazwa="data" kolor={CICHY} /><span className={skreslone}>{dataPelna(termin.data)}</span></div>
      <div className="fakt"><Ikona nazwa="godzina" kolor={CICHY} /><span className={skreslone}>{zakres(termin.godzina, RODZAJ.minuty)}</span></div>
      <div className="fakt">
        <Ikona nazwa={forma} kolor={CICHY} />
        <span>{forma === 'telefon' ? 'Rozmowa telefoniczna' : osoba ? 'Google Meet, 3 osoby' : 'Google Meet'}</span>
      </div>
      {status === 'potwierdzony' && <div className="fakt kolor-sukces"><Potwierdzone /><span>Termin potwierdzony</span></div>}
      {status === 'zajety' && <div className="fakt kolor-blad"><Ikona nazwa="uwaga" /><span>Termin zajęty</span></div>}
      {status === 'odwolana' && <div className="fakt kolor-blad"><Ikona nazwa="odwolana" /><span>Rozmowa odwołana</span></div>}
    </div>
  )
}

function Pasek({ krok }: { krok: number }) {
  return <div className="pasek" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= krok ? 'jest' : undefined} />)}</div>
}

interface UkladProps {
  id: string
  tytul: string
  opis?: ReactNode
  tytulTel?: string
  opisTel?: ReactNode
  krok?: 1 | 2 | 3
  nazwaKroku?: string
  wstecz?: { nazwa: string; onClick: () => void }
  panel?: ReactNode
  dopisek?: string
  stopka?: ReactNode
  uklad?: 'kalendarz' | 'pola'
  mocny?: boolean
  laduje?: boolean
  dol: ReactNode
  children?: ReactNode
}

let ostatni: string | null = null

export function Uklad(p: UkladProps) {
  const naglowek = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (ostatni === p.id) return
    const start = ostatni === null
    ostatni = p.id
    if (start) return
    window.scrollTo({ top: 0 })
    naglowek.current?.focus({ preventScroll: true })
  }, [p.id])

  const wstecz = (klasa: string) =>
    p.wstecz && (
      <button type="button" className={`maly wstecz ${klasa}`} onClick={p.wstecz.onClick}>
        <Ikona nazwa="lewo" grubosc={2} />
        {p.wstecz.nazwa}
      </button>
    )

  const glowka = (
    <div className={`naglowek${p.mocny ? ' mocny' : ''}`}>
      <div className="wiersz">
        <h2 className="tytul" ref={naglowek} tabIndex={-1}>
          {p.tytulTel ? <><span className="tylko-komp">{p.tytul}</span><span className="tylko-tel">{p.tytulTel}</span></> : p.tytul}
        </h2>
        {wstecz('tylko-komp')}
      </div>
      {p.opisTel ? <>{p.opis && <p className="opis tylko-komp">{p.opis}</p>}<p className="opis tylko-tel">{p.opisTel}</p></> : p.opis && <p className="opis">{p.opis}</p>}
    </div>
  )

  return (
    <main className={`strona${p.laduje ? ' laduje' : ''}`}>
      <div className="karta">
        <aside className="panel">
          <div className="panel-gora">
            <div className="autor">
              <img className="awatar" src={PROFIL.zdjecie ? `..${PROFIL.zdjecie}` : rafal} alt="" />
              <div className="kolumna"><span className="wartosc">{PROFIL.imie}</span><span className="podtytul">{PROFIL.podpis}</span></div>
            </div>
            <div className="kolumna o-rozmowie">
              <h1 className="tytul">{RODZAJ.nazwa}</h1>
              {RODZAJ.opis && <p>{RODZAJ.opis}</p>}
              {p.dopisek && <p className="dopisek">{p.dopisek}</p>}
            </div>
            {p.panel}
          </div>
          {p.krok && (
            <div className="kolumna odstep-s">
              <Pasek krok={p.krok} />
              <div className="podpis"><span>{p.krok} z 3</span><span className="cichy">{p.nazwaKroku}</span></div>
            </div>
          )}
        </aside>
        <section key={p.id} className="zadanie wejscie-ekranu">
          <div className="gora-tel">
            <div className="autor">
              <img className="awatar" src={PROFIL.zdjecie ? `..${PROFIL.zdjecie}` : rafal} alt="" />
              <span>{PROFIL.imie}</span>
              {wstecz('')}
            </div>
            {p.krok && <Pasek krok={p.krok} />}
          </div>
          <div className={`gora${p.uklad ? ` uk-${p.uklad}` : ''}`}>{glowka}{p.children}</div>
          <div className="dol">{p.dol}</div>
        </section>
      </div>
      {p.stopka && <p className="stopka cichy">{p.stopka}</p>}
    </main>
  )
}

interface AkcjaProps {
  nazwa: string
  onClick?: () => void
  wylaczony?: boolean
  czeka?: boolean
  blad?: string | false
  odwolanie?: boolean
  href?: string
  zwykla?: boolean
  menu?: ReactNode
  prawo?: ReactNode
  rozwiniete?: boolean
}

export function Akcja(p: AkcjaProps) {
  const klasa = `glowny${p.czeka ? ' czeka' : ''}${p.odwolanie ? ' odwolanie' : ''}`
  return (
    <div className={`akcja${p.zwykla ? ' zwykla' : ''}`}>
      {p.blad && <div className="fakt kolor-blad" role="alert"><Ikona nazwa="uwaga" /><span>{p.blad}</span></div>}
      {p.href ? (
        <a className={klasa} href={p.href} target="_blank" rel="noreferrer">{p.nazwa}</a>
      ) : (
        <button type="button" className={klasa} disabled={p.wylaczony || p.czeka} aria-busy={p.czeka} aria-expanded={p.rozwiniete} onClick={p.onClick}>
          {p.blad ? 'Spróbuj ponownie' : p.nazwa}
        </button>
      )}
      {p.menu}
      {p.prawo && <p className="cichy prawo tylko-tel">{p.prawo}</p>}
    </div>
  )
}

export function Wybor({ jest, klasa = '', children, ...reszta }: { jest: boolean; klasa?: string; children: ReactNode; disabled?: boolean; onClick: () => void }) {
  return <button type="button" className={`wybor ${klasa}${jest ? ' jest' : ''}`} aria-pressed={jest} {...reszta}>{children}</button>
}

export function Segment<T extends string>({ opcje, wybrana, onWybor }: { opcje: { v: T; nazwa: string; wylaczona?: boolean }[]; wybrana: T | null; onWybor: (v: T) => void }) {
  const nr = opcje.findIndex((o) => o.v === wybrana)
  return (
    <div className="segment" style={{ '--ile': opcje.length, '--nr': Math.max(nr, 0) } as CSSProperties}>
      {nr >= 0 && <i aria-hidden="true" />}
      {opcje.map((o) => (
        <button key={o.v} type="button" aria-pressed={o.v === wybrana} disabled={o.wylaczona} onClick={() => onWybor(o.v)}>{o.nazwa}</button>
      ))}
    </div>
  )
}

interface KropkiProps {
  pytanie: string
  opcje: string[]
  wybrana: string | null
  onWybor: (v: string | null) => void
  wlasna?: { opcja: string; wartosc: string; onZmiana: (v: string) => void }
}

export function Kropki({ pytanie, opcje, wybrana, onWybor, wlasna }: KropkiProps) {
  const id = useId()
  const pole = useRef<HTMLInputElement>(null)
  const wybierz = (o: string) => {
    onWybor(o)
    if (o === wlasna?.opcja) requestAnimationFrame(() => pole.current?.focus())
  }
  return (
    <div className="kropki" role="radiogroup" aria-labelledby={id}>
      <span id={id}>{pytanie}</span>
      <div>
        {opcje.map((o) => {
          const jest = o === wybrana
          const pisze = jest && o === wlasna?.opcja
          return (
            <div key={o} className="kropka">
              <label>
                <input type="radio" name={id} aria-label={o} checked={jest} onChange={() => wybierz(o)} onClick={() => jest && onWybor(null)} />
                {!pisze && <span>{o}</span>}
              </label>
              {pisze && <input ref={pole} className="wejscie" aria-label="Napisz jednym zdaniem" placeholder="Napisz jednym zdaniem" value={wlasna.wartosc} onChange={(e) => wlasna.onZmiana(e.target.value)} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function Tabela({ wiersze }: { wiersze: [string, string][] }) {
  return <dl className="tabela">{wiersze.map(([n, w]) => <div key={n}><dt>{n}</dt><dd>{w}</dd></div>)}</dl>
}

interface PoleProps {
  id: string
  etykieta: string
  wartosc: string
  onZmiana: (v: string) => void
  blad?: string
  typ?: 'text' | 'email' | 'tel' | 'url'
  auto?: string
  przyklad?: string
  cale?: boolean
}

export function Pole(p: PoleProps) {
  const wspolne = {
    id: p.id,
    className: `wejscie${p.blad ? ' zle' : ''}`,
    value: p.wartosc,
    placeholder: p.przyklad,
    'aria-invalid': p.blad ? true : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const nowa = e.target.value
      p.onZmiana(zakryte(p.wartosc) && zakryte(nowa) ? (e.nativeEvent as InputEvent).data ?? '' : nowa)
    },
    onFocus: (e: FocusEvent<HTMLInputElement>) => {
      const pole = e.currentTarget
      if (zakryte(p.wartosc)) requestAnimationFrame(() => pole.select())
    },
  }
  return (
    <label className={`pole${p.cale ? ' cale' : ''}`} htmlFor={p.id}>
      <span className={`etykieta${p.blad ? ' kolor-blad' : ''}`}>{p.blad ?? p.etykieta}</span>
      <input {...wspolne} type={p.typ === 'url' ? 'text' : p.typ ?? 'text'} inputMode={p.typ} autoComplete={p.auto} />
    </label>
  )
}

export function pokazBlad() {
  requestAnimationFrame(() => document.querySelector<HTMLElement>('.wejscie.zle')?.focus())
}

interface PolaProps {
  k: Kontakt
  bledy: ReturnType<typeof bledyKontaktu>
  onZmiana: (k: Kontakt) => void
  telefonOpcjonalny?: boolean
  skrocone?: boolean
}

export function PolaKontaktu({ k, bledy, onZmiana, telefonOpcjonalny, skrocone }: PolaProps) {
  return (
    <>
      {!skrocone && <Pole key="imie" id="imie" etykieta="Imię i nazwisko" auto="name" przyklad="Imię i nazwisko" wartosc={k.imie} blad={bledy.imie} onZmiana={(imie) => onZmiana({ ...k, imie })} />}
      {!skrocone && <Pole key="strona" id="strona" etykieta="Strona (opcjonalnie)" typ="url" auto="url" przyklad="firma.pl" wartosc={k.strona} onZmiana={(strona) => onZmiana({ ...k, strona })} />}
      <Pole key="email" id="email" etykieta="E-mail służbowy" typ="email" auto="email" przyklad="imie@firma.pl" wartosc={k.email} blad={bledy.email} onZmiana={(email) => onZmiana({ ...k, email })} />
      <Pole key="telefon" id="telefon" etykieta={telefonOpcjonalny ? 'Telefon (opcjonalnie)' : 'Telefon'} typ="tel" auto="tel" przyklad="+48" wartosc={k.telefon} blad={bledy.telefon} onZmiana={(telefon) => onZmiana({ ...k, telefon })} />
    </>
  )
}
