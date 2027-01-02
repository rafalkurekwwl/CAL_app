import { Rozmowa, Typ } from '../mail'

const TELEFON: Rozmowa = {
  data: '2026-12-15',
  godzina: '14:30',
  minuty: 15,
  telefon: '+48 601 234 567',
  meet: 'meet.google.com/rkx-pqmt-zwa',
  temat: 'Budżet i podział na etapy',
  strona: 'fabrykanaturalna.pl',
  poprzedni: null,
  umawia: null,
  rodzaj: null,
  autor: 'Rafał Kurek',
  podpis: 'Strategia marki i strony www',
  www: 'rafalkurek.pl',
  przypomnienie_o: '09:00',
  adres: 'https://hub.rafalkurek.co/rozmowa/przyklad',
}
const MEET: Rozmowa = { ...TELEFON, telefon: null }
const OFERTA: Rozmowa = { ...MEET, rodzaj: 'Rozmowa o ofercie', godzina: '10:30', minuty: 30, temat: 'Zakres i etapy' }
const GOSC: Rozmowa = { ...MEET, umawia: 'Anna Nowak' }
const PONIEDZIALEK = { data: '2026-12-21' }
const NOWY = { data: '2027-01-07', godzina: '14:00', poprzedni: { data: '2026-12-15', godzina: '14:30' } }
const REZERWACJA = { data: '2026-12-08', godzina: '10:00' }

export interface Wersja {
  nazwa: string
  typ: Typ
  rozmowa: Rozmowa
  teraz: { data: string; godzina: string }
}

const w = (nazwa: string, typ: Typ, rozmowa: Rozmowa, teraz = REZERWACJA): Wersja => ({ nazwa, typ, rozmowa, teraz })
const RANO = { data: '2026-12-14', godzina: '09:00' }
const PIATEK = { data: '2026-12-18', godzina: '09:00' }

export const GRUPY: { nazwa: string; wersje: Wersja[] }[] = [
  {
    nazwa: 'Potwierdzenie',
    wersje: [
      w('Telefon', 'potwierdzenie', TELEFON),
      w('Google Meet', 'potwierdzenie', MEET),
      w('Druga osoba', 'potwierdzenie', GOSC),
      w('Rozmowa o ofercie', 'potwierdzenie', OFERTA),
      w('Rozmowa o ofercie, telefon', 'potwierdzenie', { ...OFERTA, telefon: TELEFON.telefon }),
      w('Rozmowa w poniedziałek', 'potwierdzenie', { ...TELEFON, ...PONIEDZIALEK }),
      w('Rezerwacja dzień wcześniej', 'potwierdzenie', { ...TELEFON, temat: null, strona: null }, { data: '2026-12-14', godzina: '11:20' }),
    ],
  },
  {
    nazwa: 'Przypomnienie',
    wersje: [
      w('Telefon', 'przypomnienie', TELEFON, RANO),
      w('Google Meet', 'przypomnienie', MEET, RANO),
      w('Druga osoba', 'przypomnienie', GOSC, RANO),
      w('Rozmowa o ofercie', 'przypomnienie', OFERTA, RANO),
      w('Rozmowa w poniedziałek', 'przypomnienie', { ...TELEFON, ...PONIEDZIALEK }, PIATEK),
    ],
  },
  {
    nazwa: 'Przełożenie',
    wersje: [
      w('Telefon', 'przelozenie', { ...TELEFON, ...NOWY }),
      w('Google Meet', 'przelozenie', { ...MEET, ...NOWY }),
      w('Druga osoba', 'przelozenie', { ...GOSC, ...NOWY }),
    ],
  },
  {
    nazwa: 'Odwołanie',
    wersje: [w('Osoba, która rezerwowała', 'odwolanie', TELEFON), w('Druga osoba', 'odwolanie', GOSC)],
  },
]
