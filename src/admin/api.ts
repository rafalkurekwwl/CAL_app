import type { Forma } from '../stan'

export interface Rodzaj {
  id: string
  nazwa: string
  slug: string
  opis: string
  tematy: string[]
  minuty: number
  formy: Forma[]
  dni: number[]
  od: string
  do: string
  publiczny: boolean
  wlaczony: boolean
  dziennie: number
  caly_dzien: boolean
}

export interface Profil {
  imie: string
  podpis: string
  www: string
  telefon: string
  email: string
}

export type Tryb = 'wlaczone' | 'test' | 'wylaczone'

export interface Ustawienia {
  tryb: Tryb
  meet: string
  wyprzedzenie: number
  tygodnie: number
  przerwa: number
  przypomnienie: string
  wolne: string[]
  rodzaje: Rodzaj[]
  profil: Profil
  zdjecie: string | null
  strona: string
  dzis: string
  teraz: string
  swieta: string[]
  smtp: boolean
  notion: boolean
}

export interface Zadanie {
  rodzaj: 'klient' | 'osoba' | 'notion' | 'ciebie'
  typ: string
  stan: 'czeka' | 'ok' | 'blad' | 'pominieto'
  blad: string | null
}

export interface Rozmowa {
  id: string
  token: string
  test: boolean
  rodzaj: string
  status: 'umowiona' | 'odwolana'
  data: string
  godzina: string
  minuty: number
  forma: Forma
  temat: string | null
  osoba: { imie: string; email: string } | null
  kontakt: { imie: string; firma: string; telefon: string; email: string }
  powod: string
  notion_url: string | null
  mozna_zmienic: boolean
  zadania: Zadanie[]
}

export class Blad extends Error {
  constructor(public kod: string, public pola: string[] = []) {
    super(kod)
  }
}

export const zaloguj = () => location.replace('../?dalej=kalendarz')

export async function wolaj<T>(metoda: string, sciezka: string, tresc?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`../v1${sciezka}`, {
      method: metoda,
      credentials: 'same-origin',
      headers: { 'x-hub-panel': '1', ...(tresc === undefined ? {} : { 'content-type': 'application/json' }) },
      body: tresc === undefined ? undefined : JSON.stringify(tresc),
    })
  } catch {
    throw new Blad('SIEC')
  }
  if (res.status === 401) {
    zaloguj()
    throw new Blad('SESJA')
  }
  const dane = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new Blad(typeof dane?.blad === 'string' ? dane.blad : 'SERWER', dane?.pola)
  return dane as T
}

const KOMUNIKATY: Record<string, string> = {
  SIEC: 'Brak połączenia. Zmiany nie są zapisane.',
  BRAK_MEET: 'Najpierw dodaj link Google Meet w Profilu.',
  ZA_DUZO_RODZAJOW: 'Usuń nieużywany rodzaj i spróbuj ponownie.',
  NIEPOPRAWNE_DANE: 'Popraw zaznaczone pola.',
}

export const komunikat = (e: unknown) => (e instanceof Blad ? KOMUNIKATY[e.kod] ?? 'Hub nie zapisał zmian. Spróbuj ponownie.' : 'Coś poszło nie tak. Spróbuj ponownie.')
export const adres = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '')
