import { PIERWSZY_MIESIAC, Termin } from './terminy'

export type Ekran = 'termin' | 'inna' | 'wyslana' | 'dane' | 'popraw' | 'zajety' | 'gotowe' | 'przeloz' | 'odwolaj' | 'odwolana' | 'dzien'
export type Forma = 'telefon' | 'meet'

export interface Kontakt {
  imie: string
  firma: string
  telefon: string
  email: string
  strona: string
  cel: string
}

export interface Osoba {
  imie: string
  email: string
}

export interface Rezerwacja extends Termin {
  forma: Forma
  osoba: Osoba | null
  uid: string
  wersja: number
  token?: string
  przypomnienie?: 'dzien' | 'piatek' | null
}

export interface Stan {
  ekran: Ekran
  znaZgloszenie: boolean
  grudzienPelny: boolean
  ktosZajmie: boolean
  brakSieci: boolean
  miesiac: string
  data: string | null
  godzina: string | null
  forma: Forma
  temat: string | null
  kontakt: Kontakt
  dodaje: boolean
  nowaOsoba: Osoba
  osoba: Osoba | null
  dodatkowe: Termin[]
  rezerwacja: Rezerwacja | null
  przelozony: boolean
  blad: boolean
  sprawdzone: boolean
  menu: boolean
  powod: string | null
  dni: number[]
  pora: string | null
  uwagi: string
  rozpoznane: boolean
  sklania: string | null
  komunikat: string | null
  klucz: string | null
  poprzednia: string | null
}

export const ZE_ZGLOSZENIA: Kontakt = {
  imie: 'Anna Nowak',
  firma: 'Fabryka Naturalna',
  telefon: '+48 601 234 567',
  email: 'anna@fabrykanaturalna.pl',
  strona: 'fabrykanaturalna.pl',
  cel: '',
}
export const PUSTY_KONTAKT: Kontakt = { imie: '', firma: '', telefon: '', email: '', strona: '', cel: '' }

export const TEMATY = ['Co jest potrzebne, a co może poczekać', 'Budżet i podział na etapy', 'Kiedy możemy zacząć', 'Ustalimy w rozmowie']
export const COS_INNEGO = 'Coś innego'
export const SKLANIA = ['Klienci porównują nas ceną, choć oferujemy więcej', 'Strona działa, ale nie przynosi zapytań', 'Firma urosła, a marka została w tyle', 'Trudno nas odróżnić od konkurencji', COS_INNEGO]
export const POWODY = ['Zmieniły się priorytety', 'Wybraliśmy inne rozwiązanie', 'Budżet', 'Inny powód']
export const PORY = ['9 do 12', '12 do 14', 'Po 15']
export let LINK_MEET = 'meet.google.com/rkx-pqmt-zwa'

export interface Rodzaj {
  nazwa: string
  opis: string
  tematy: string[]
  minuty: number
  formy: Forma[]
  wstepna: boolean
}

export interface Profil {
  imie: string
  podpis: string
  www: string
  telefon: string
  zdjecie: string | null
}

export let RODZAJ: Rodzaj = {
  nazwa: 'Rozmowa wstępna',
  opis: 'Opowiadasz, co ma się zmienić w firmie. Mówię wprost, czy to projekt dla mnie i jaki jest kolejny krok.',
  tematy: TEMATY,
  minuty: 15,
  formy: ['telefon', 'meet'],
  wstepna: true,
}
export let PROFIL: Profil = { imie: 'Rafał Kurek', podpis: 'Strategia marki i strony www', www: 'rafalkurek.pl', telefon: '', zdjecie: null }
export let WYPRZEDZENIE = 24

export function ustawStrone(t: { meet: string | null; rodzaj: Rodzaj; profil: Profil; wyprzedzenie: number }) {
  LINK_MEET = t.meet ?? ''
  RODZAJ = t.rodzaj
  PROFIL = t.profil
  WYPRZEDZENIE = t.wyprzedzenie
}
export const opisRozmowy = () => `${RODZAJ.minuty} minut, ${RODZAJ.formy.map((f) => (f === 'meet' ? 'Google Meet' : 'telefon')).join(' albo ')}`

const koncowka = window.location.pathname.split('/').filter(Boolean).pop() ?? ''
export const RODZAJ_Z_ADRESU = import.meta.env.MODE === 'hub' && /^[a-z0-9-]{3,60}$/.test(koncowka) && koncowka !== 'rozmowa' ? koncowka : null

export const poczatek = (znaZgloszenie = true): Stan => ({
  ekran: 'termin',
  znaZgloszenie,
  grudzienPelny: false,
  ktosZajmie: false,
  brakSieci: false,
  miesiac: PIERWSZY_MIESIAC,
  data: null,
  godzina: null,
  forma: RODZAJ.formy[0],
  temat: null,
  kontakt: znaZgloszenie ? ZE_ZGLOSZENIA : PUSTY_KONTAKT,
  dodaje: false,
  nowaOsoba: { imie: '', email: '' },
  osoba: null,
  dodatkowe: [],
  rezerwacja: null,
  przelozony: false,
  blad: false,
  sprawdzone: false,
  menu: false,
  powod: null,
  dni: [],
  pora: null,
  uwagi: '',
  rozpoznane: false,
  sklania: null,
  komunikat: null,
  klucz: null,
  poprzednia: null,
})

const WTOREK: Termin = { data: '2026-12-15', godzina: '14:30' }
const rezerwacja = (forma: Forma): Rezerwacja => ({ ...WTOREK, forma, osoba: null, uid: 'pokaz-stanu', wersja: 0 })
const zData = (zna: boolean, zmiany: Partial<Stan>): Stan => ({ ...poczatek(zna), ...WTOREK, ...zmiany })
const umowiona = (forma: Forma, zmiany: Partial<Stan>): Stan => zData(true, { forma, temat: TEMATY[0], rezerwacja: rezerwacja(forma), ...zmiany })
const MAREK: Osoba = { imie: 'Marek Wiśniewski', email: 'marek@firma.pl' }

export const POKAZY: { grupa: string; stany: { nazwa: string; stan: () => Stan }[] }[] = [
  {
    grupa: 'Termin',
    stany: [
      { nazwa: '1 Termin wybrany', stan: () => zData(true, {}) },
      { nazwa: '1A Nic nie wybrano', stan: () => poczatek() },
      { nazwa: '1B Miesiąc bez terminów', stan: () => ({ ...poczatek(), grudzienPelny: true }) },
      { nazwa: '1C Inna godzina', stan: () => ({ ...poczatek(), ekran: 'inna', dni: [2, 4], pora: PORY[0] }) },
      { nazwa: '1D Propozycja wysłana', stan: () => ({ ...poczatek(), ekran: 'wyslana', dni: [2, 4], pora: PORY[0] }) },
    ],
  },
  {
    grupa: 'Dane',
    stany: [
      { nazwa: '2 Zna zgłoszenie', stan: () => zData(true, { ekran: 'dane' }) },
      { nazwa: '2 Google Meet', stan: () => zData(true, { ekran: 'dane', forma: 'meet' }) },
      { nazwa: '2 Bez zgłoszenia', stan: () => zData(false, { ekran: 'dane' }) },
      { nazwa: '2I Coś innego', stan: () => zData(false, { ekran: 'dane', sklania: COS_INNEGO, kontakt: { ...PUSTY_KONTAKT, imie: 'Anna Nowak', telefon: '+48 601 234 567', email: 'anna@firma.pl' } }) },
      { nazwa: '2A Termin zajęty', stan: () => zData(true, { ekran: 'zajety', dodatkowe: [WTOREK] }) },
      { nazwa: '2B Dodawanie osoby', stan: () => zData(true, { ekran: 'dane', forma: 'meet', dodaje: true, nowaOsoba: { imie: MAREK.imie, email: '' } }) },
      { nazwa: '2C Osoba dodana', stan: () => zData(true, { ekran: 'dane', forma: 'meet', osoba: MAREK }) },
      { nazwa: '2D Błędy w polach', stan: () => zData(false, { ekran: 'dane', sprawdzone: true, kontakt: { ...PUSTY_KONTAKT, telefon: '+48 601 23', email: 'anna@firma.pl' } }) },
      { nazwa: '2E Brak połączenia', stan: () => zData(true, { ekran: 'dane', blad: true }) },
      { nazwa: '2H Zgłoszenie rozpoznane', stan: () => zData(false, { ekran: 'dane', sklania: SKLANIA[0], rozpoznane: true, kontakt: { ...PUSTY_KONTAKT, telefon: ZE_ZGLOSZENIA.telefon, email: ZE_ZGLOSZENIA.email } }) },
    ],
  },
  {
    grupa: 'Po rezerwacji',
    stany: [
      { nazwa: '3 Potwierdzenie', stan: () => umowiona('telefon', { ekran: 'gotowe' }) },
      { nazwa: '3A Google Meet', stan: () => umowiona('meet', { ekran: 'gotowe' }) },
      { nazwa: '3B Wybór kalendarza', stan: () => umowiona('telefon', { ekran: 'gotowe', menu: true }) },
      { nazwa: '3C Przełożenie', stan: () => umowiona('telefon', { ekran: 'przeloz', data: '2026-12-16', godzina: '14:15' }) },
      { nazwa: '3D Odwołanie', stan: () => umowiona('telefon', { ekran: 'odwolaj' }) },
      { nazwa: '3E Odwołana', stan: () => umowiona('telefon', { ekran: 'odwolana' }) },
      { nazwa: '3F Dzień rozmowy', stan: () => umowiona('telefon', { ekran: 'dzien' }) },
    ],
  },
]

const KLUCZ = import.meta.env.MODE === 'hub' ? `rozmowa-v1${RODZAJ_Z_ADRESU ? `:${RODZAJ_Z_ADRESU}` : ''}` : 'cal-app-v2'

export function wczytaj(): Stan {
  try {
    const zapis = sessionStorage.getItem(KLUCZ)
    return zapis ? { ...poczatek(), ...JSON.parse(zapis) } : poczatek()
  } catch {
    return poczatek()
  }
}

export function zapisz(s: Stan) {
  try {
    sessionStorage.setItem(KLUCZ, JSON.stringify(s))
  } catch {
    return
  }
}

const cyfry = (v: string) => v.replace(/\D/g, '')

export const pasujeZgloszenie = (k: Kontakt) =>
  k.email.trim().toLowerCase() === ZE_ZGLOSZENIA.email && cyfry(k.telefon).slice(-9) === cyfry(ZE_ZGLOSZENIA.telefon).slice(-9)

export const zakryte = (v: string) => v.includes('•')
export const poprawnyEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export function bledyKontaktu(k: Kontakt, forma: Forma, zImieniem = true) {
  const ile = zakryte(k.telefon) ? 9 : cyfry(k.telefon).length
  const b: Partial<Record<'imie' | 'telefon' | 'email', string>> = {}
  if (zImieniem && !k.imie.trim()) b.imie = 'Wpisz imię i nazwisko'
  if (!ile && forma === 'telefon') b.telefon = 'Wpisz numer telefonu'
  else if (ile && ile < 9) b.telefon = 'Numer jest za krótki'
  if (!k.email.trim()) b.email = 'Wpisz e-mail służbowy'
  else if (!poprawnyEmail(k.email)) b.email = 'Popraw adres e-mail'
  return b
}
