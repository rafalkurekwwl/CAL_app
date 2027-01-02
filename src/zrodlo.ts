import { Forma, Kontakt, Osoba, Profil, RODZAJ_Z_ADRESU, Rodzaj, pasujeZgloszenie } from './stan'

export const HUB = import.meta.env.MODE === 'hub'
const Z_ADRESU = new URLSearchParams(window.location.search).get('z')

export interface Terminarz {
  dzis: string
  teraz: string
  ostatni: string
  wazna_do?: string | null
  wyprzedzenie: number
  meet: string | null
  rodzaj: Rodzaj
  profil: Profil
  wolne: Record<string, string[]>
}

export interface RozmowaZHub {
  token: string
  uid: string
  wersja: number
  status: 'umowiona' | 'odwolana'
  data: string
  godzina: string
  forma: Forma
  osoba: Osoba | null
  temat: string | null
  kontakt: Omit<Kontakt, 'cel'>
  rozpoznane: boolean
  mozna_zmienic: boolean
  przypomnienie: 'dzien' | 'piatek' | null
}

export class BladHub extends Error {
  constructor(public kod: string, public www?: string) {
    super(kod)
  }
}

async function wolaj<T>(metoda: string, sciezka: string, tresc?: unknown): Promise<T> {
  const stop = new AbortController()
  const zegar = setTimeout(() => stop.abort(), 20000)
  try {
    const res = await fetch(`../v1/rozmowa${sciezka}`, {
      method: metoda,
      signal: stop.signal,
      headers: { 'x-rozmowa': '1', ...(tresc === undefined ? {} : { 'content-type': 'application/json' }) },
      body: tresc === undefined ? undefined : JSON.stringify(tresc),
    })
    const dane = await res.json()
    if (!res.ok) throw new BladHub(typeof dane?.blad === 'string' ? dane.blad : 'SERWER', dane?.www)
    return dane as T
  } catch (e) {
    throw e instanceof BladHub ? e : new BladHub('SIEC')
  } finally {
    clearTimeout(zegar)
  }
}

export const hub = {
  terminy: (r: string | null) => wolaj<Terminarz>('GET', `/terminy?${new URLSearchParams({ ...(RODZAJ_Z_ADRESU && { rodzaj: RODZAJ_Z_ADRESU }), ...(r ? { r } : Z_ADRESU && { z: Z_ADRESU }) })}`),
  zgloszenie: (z: string) => wolaj<Omit<Kontakt, 'cel'>>('GET', `/zgloszenie/${encodeURIComponent(z)}`),
  rozmowa: (r: string) => wolaj<RozmowaZHub>('GET', `/${encodeURIComponent(r)}`),
  umow: (tresc: unknown) => wolaj<RozmowaZHub>('POST', '', tresc),
  zmien: (r: string, tresc: unknown) => wolaj<RozmowaZHub>('PATCH', `/${encodeURIComponent(r)}`, tresc),
  odwolaj: (r: string, powod: string | null) => wolaj<RozmowaZHub>('POST', `/${encodeURIComponent(r)}/odwolaj`, { powod: powod ?? '' }),
  propozycja: (tresc: unknown) => wolaj<{ ok: true }>('POST', '/propozycja', tresc),
}

export async function rozpoznaj(k: Kontakt): Promise<boolean> {
  if (!HUB) return pasujeZgloszenie(k)
  return (await wolaj<{ znam: boolean }>('POST', '/rozpoznaj', { email: k.email, telefon: k.telefon })).znam
}
