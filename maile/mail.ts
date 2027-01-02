import { dataKrotka, dataPelna, dzien, plusDni } from '../src/daty'
import { kiedyPrzypomniec, opisPrzypomnienia, slowoKiedy } from './przypomnienie'
import tresci from './tresci.json'
import { Pola, wypelnij } from './wypelnij'

export type Typ = keyof typeof tresci
export type Ikona = 'ok' | 'zegar' | 'odwolana'

export interface Rozmowa {
  data: string
  godzina: string
  minuty: number
  telefon: string | null
  meet: string
  temat: string | null
  strona: string | null
  poprzedni: { data: string; godzina: string } | null
  umawia: string | null
  rodzaj: string | null
  autor: string
  podpis: string
  www: string
  przypomnienie_o: string
  adres: string
}

export interface Zasoby {
  awatar: string
  czcionka: string
  ikony: Record<Ikona, string>
}

export interface Mail {
  temat: string
  zapowiedz: string
  html: string
  tekst: string
}

const bezSierot = (v: string) => v.replace(/(^|[\s\u00a0])([aiouwzAIOUWZ]) /g, '$1$2\u00a0')

export function zlozMail(typ: Typ, r: Rozmowa, teraz: { data: string; godzina: string }, zasoby: Zasoby, szablony: { html: string; tekst: string }): Mail {
  const t = tresci[typ]
  const pola: Pola = {
    dzien: dzien(r.data),
    data: dataKrotka(r.data),
    godzina: r.godzina,
    termin: `${dataPelna(r.data)}, ${r.godzina}`,
    minuty: String(r.minuty),
    telefon: r.telefon ?? '',
    meet: r.meet,
    temat_rozmowy: r.temat ?? '',
    strona: r.strona ?? '',
    umawia: r.umawia ?? '',
    rodzaj: r.rodzaj ?? '',
    autor: r.autor,
    podpis: r.podpis,
    www: r.www,
    poprzedni: typ === 'przelozenie' && r.poprzedni ? `${dataPelna(r.poprzedni.data)}, ${r.poprzedni.godzina}` : '',
    zmiana: r.umawia || typ === 'odwolanie' ? '' : dataKrotka(plusDni(r.data, -1)),
    odwolanie: typ === 'odwolanie' ? 'tak' : '',
    kiedy: slowoKiedy(r.data, teraz.data),
    przypomnienie: opisPrzypomnienia(r.data, kiedyPrzypomniec(r.data, teraz, r.przypomnienie_o)),
    link_kalendarz: `${r.adres}#kalendarz`,
    link_przeloz: `${r.adres}#przeloz`,
    link_odwolaj: `${r.adres}#odwolaj`,
    link_nowy: `${r.adres}#nowy`,
    awatar: zasoby.awatar,
    czcionka: zasoby.czcionka,
    ikona: zasoby.ikony[t.ikona as Ikona],
    kolor: t.kolor,
  }
  const czysty = (v: string) => wypelnij(v, pola, false)
  const wspolne: Pola = {
    ...pola,
    temat: czysty(t.temat),
    zapowiedz: czysty(t.zapowiedz),
    status: t.status,
    tresc: czysty(t.tresc),
    przycisk: czysty(t.przycisk),
    przycisk_link: czysty(t.przycisk_link),
  }
  return {
    temat: wspolne.temat,
    zapowiedz: wspolne.zapowiedz,
    html: wypelnij(szablony.html, { ...wspolne, tresc: bezSierot(wspolne.tresc) }),
    tekst: wypelnij(szablony.tekst, wspolne, false).replace(/\n{3,}/g, '\n\n').trim() + '\n',
  }
}
