import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import rafal from '../assets/rafal.jpg'
import { Ikona } from '../ui'
import { Dostepnosc } from './Dostepnosc'
import { Edycja, Rodzaje } from './Rodzaje'
import { ProfilStrony } from './Profil'
import { Rozmowy, nadchodzace } from './Rozmowy'
import { Blad, Rozmowa, Ustawienia, adres, komunikat, wolaj, zaloguj } from './api'

export interface Wspolne {
  u: Ustawienia
  ustaw: (u: Ustawienia) => void
  idz: (gdzie: string) => void
  zmienione: (jest: boolean) => void
}

const MENU = [
  ['rozmowy', 'Rozmowy'],
  ['rodzaje', 'Rodzaje rozmów'],
  ['dostepnosc', 'Dostępność'],
  ['profil', 'Profil'],
] as const

const TRYBY = {
  test: ['Tryb testowy', 'Maile trafiają tylko do Ciebie'],
  wlaczone: ['Strona działa', 'Maile trafiają do klientów'],
  wylaczone: ['Strona wyłączona', 'Nikt nie umówi rozmowy'],
}

export function useKopiuj(): [string | null, (co: string, tekst: string) => void] {
  const [co, setCo] = useState<string | null>(null)
  const zegar = useRef(0)
  useEffect(() => () => clearTimeout(zegar.current), [])
  return [co, (klucz, tekst) => {
    void navigator.clipboard.writeText(tekst).then(() => {
      setCo(klucz)
      clearTimeout(zegar.current)
      zegar.current = window.setTimeout(() => setCo(null), 2000)
    }, () => undefined)
  }]
}

export function Zapisz({ zmiany, zapis }: { zmiany: boolean; zapis: ReturnType<typeof useZapis> }) {
  return (
    <button type="button" className="glowna" disabled={zapis.czeka || (!zmiany && !zapis.gotowe)} aria-busy={zapis.czeka} onClick={zapis.start}>
      {zapis.gotowe && !zmiany ? 'Zapisane' : 'Zapisuję'}
    </button>
  )
}

export function useZapis(praca: () => Promise<void>) {
  const [czeka, setCzeka] = useState(false)
  const [gotowe, setGotowe] = useState(false)
  const [blad, setBlad] = useState<string | null>(null)
  const [pola, setPola] = useState<string[]>([])
  const zegar = useRef(0)
  useEffect(() => () => clearTimeout(zegar.current), [])
  const start = async () => {
    setCzeka(true)
    setBlad(null)
    setPola([])
    try {
      await praca()
      setGotowe(true)
      clearTimeout(zegar.current)
      zegar.current = window.setTimeout(() => setGotowe(false), 2000)
    } catch (e) {
      if (e instanceof Blad && e.kod === 'SESJA') return
      setBlad(komunikat(e))
      if (e instanceof Blad) setPola(e.pola)
    } finally {
      setCzeka(false)
    }
  }
  return { czeka, gotowe, blad, pola, start: () => void start() }
}

export function Tresc({ tytul, opis, przycisk, blad, children }: { tytul: string; opis: ReactNode; przycisk?: ReactNode; blad?: string | null; children: ReactNode }) {
  return (
    <section className="tresc wejscie-ekranu">
      <header className="naglowek-admina">
        <div className="kolumna">
          <h1 className="tytul">{tytul}</h1>
          {blad ? <p className="kolor-blad" role="alert">{blad}</p> : <p className="cichy">{opis}</p>}
        </div>
        {przycisk}
      </header>
      {children}
    </section>
  )
}

const zHasha = () => location.hash.slice(1) || 'rozmowy'

export function Admin() {
  const [u, setU] = useState<Ustawienia | null>(null)
  const [rozmowy, setRozmowy] = useState<Rozmowa[]>([])
  const [gdzie, setGdzie] = useState(zHasha)
  const [blad, setBlad] = useState(false)
  const brudne = useRef(false)

  const wczytaj = useCallback(async () => {
    setBlad(false)
    try {
      const [ust, lista] = await Promise.all([wolaj<Ustawienia>('GET', '/rozmowy/ustawienia'), wolaj<{ rozmowy: Rozmowa[] }>('GET', '/rozmowy')])
      setRozmowy(lista.rozmowy)
      setU(ust)
    } catch (e) {
      if (!(e instanceof Blad && e.kod === 'SESJA')) setBlad(true)
    }
  }, [])

  useEffect(() => void wczytaj(), [wczytaj])
  useEffect(() => {
    const zmiana = () => {
      brudne.current = false
      setGdzie(zHasha())
      window.scrollTo({ top: 0 })
    }
    const wyjscie = (e: BeforeUnloadEvent) => {
      if (brudne.current) e.preventDefault()
    }
    window.addEventListener('hashchange', zmiana)
    window.addEventListener('beforeunload', wyjscie)
    return () => {
      window.removeEventListener('hashchange', zmiana)
      window.removeEventListener('beforeunload', wyjscie)
    }
  }, [])

  const idz = useCallback((cel: string) => {
    if (brudne.current && !window.confirm('Masz niezapisane zmiany. Wyjść bez zapisu?')) return
    brudne.current = false
    location.hash = cel
  }, [])
  const zmienione = useCallback((jest: boolean) => {
    brudne.current = jest
  }, [])
  const wyloguj = async () => {
    await wolaj('DELETE', '/sesja').catch(() => undefined)
    zaloguj()
  }

  if (!u) {
    return (
      <main className="admin">
        <div className="karta-admina puste">
          {blad && <div className="kolumna odstep-s"><span className="kolor-blad">Brak połączenia z Hub.</span><button type="button" className="maly" onClick={() => void wczytaj()}>Spróbuj ponownie</button></div>}
        </div>
      </main>
    )
  }

  const [ekran, id] = gdzie.split('/')
  const aktywny = ekran === 'rodzaj' ? 'rodzaje' : ekran
  const ile = nadchodzace(rozmowy, u).length
  const wspolne: Wspolne = { u, ustaw: setU, idz, zmienione }
  const edytowany = u.rodzaje.find((r) => r.id === id)

  return (
    <main className="admin">
      <div className="karta-admina">
        <aside className="menu-admina">
          <div className="kolumna odstep-xl">
            <div className="autor">
              <img className="awatar" src={u.zdjecie ? `..${u.zdjecie}` : rafal} alt="" />
              <div className="kolumna"><span className="wartosc">{u.profil.imie}</span><span className="podtytul">Kalendarz rozmów</span></div>
            </div>
            <nav className="kolumna odstep-3xs">
              {MENU.map(([klucz, nazwa]) => (
                <button key={klucz} type="button" className={`pozycja${aktywny === klucz ? ' jest' : ''}`} aria-current={aktywny === klucz ? 'page' : undefined} onClick={() => idz(klucz)}>
                  <span>{nazwa}</span>
                  {klucz === 'rozmowy' && ile > 0 && <span className="licznik">{ile}</span>}
                </button>
              ))}
            </nav>
          </div>
          <div className="kolumna odstep-m dol-menu">
            <div className="kolumna odstep-3xs"><span className="wartosc">{TRYBY[u.tryb][0]}</span><span className="cichy">{TRYBY[u.tryb][1]}</span></div>
            <div className="wiersz-linkow">
              <a className="link-admina" href={u.strona} target="_blank" rel="noreferrer" title={adres(u.strona)}>Otwórz stronę</a>
              <button type="button" className="link-admina" onClick={() => void wyloguj()}>Wyloguj</button>
            </div>
          </div>
        </aside>
        {aktywny === 'rodzaje' && ekran === 'rodzaj' && (edytowany || id === 'nowy') ? <Edycja key={id} {...wspolne} rodzaj={edytowany ?? null} />
          : aktywny === 'rodzaje' ? <Rodzaje {...wspolne} />
            : aktywny === 'dostepnosc' ? <Dostepnosc {...wspolne} />
              : aktywny === 'profil' ? <ProfilStrony {...wspolne} />
                : <Rozmowy key={id} u={u} rozmowy={rozmowy} odswiez={wczytaj} wskazana={id} />}
      </div>
    </main>
  )
}

export const Strzalki = ({ lewo, prawo, onZmiana }: { lewo: boolean; prawo: boolean; onZmiana: (o: number) => void }) => (
  <div className="rzad">
    <button type="button" className="maly kwadrat" aria-label="Poprzedni miesiąc" disabled={!lewo} onClick={() => onZmiana(-1)}><Ikona nazwa="lewo" grubosc={2} /></button>
    <button type="button" className="maly kwadrat" aria-label="Następny miesiąc" disabled={!prawo} onClick={() => onZmiana(1)}><Ikona nazwa="prawo" grubosc={2} /></button>
  </div>
)
