import { minuty, plusDni, zKlucza } from './daty'

export let DZIS = '2026-12-08'
export let TERAZ = '09:00'
export let PIERWSZY_MIESIAC = '2026-12'
export let OSTATNI_MIESIAC = '2027-02'
export let WAZNA_DO: string | null = null
let zHub: Record<string, string[]> | null = null
export const GODZINY = ['14:00', '14:15', '14:30', '14:45']
const LIMIT_DZIENNY = 2

export interface Termin {
  data: string
  godzina: string
}

const WOLNE_OD_PRACY = new Set(['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-04', '2027-01-05', '2027-01-06'])

const REZERWACJE: Termin[] = [
  { data: '2026-12-10', godzina: '14:45' },
  { data: '2026-12-15', godzina: '14:00' },
  { data: '2026-12-17', godzina: '14:00' },
  { data: '2026-12-17', godzina: '14:30' },
  { data: '2026-12-22', godzina: '14:15' },
  { data: '2026-12-29', godzina: '14:00' },
  { data: '2027-01-12', godzina: '14:30' },
  { data: '2027-01-14', godzina: '14:00' },
  { data: '2027-01-14', godzina: '14:45' },
]

export interface Dostepnosc {
  grudzienPelny: boolean
  dodatkowe: Termin[]
  pomin?: Termin | null
}

export function ustawTerminarz(t: { dzis: string; teraz: string; ostatni: string; wazna_do?: string | null; wolne: Record<string, string[]> }) {
  DZIS = t.dzis
  TERAZ = t.teraz
  PIERWSZY_MIESIAC = t.dzis.slice(0, 7)
  OSTATNI_MIESIAC = t.ostatni.slice(0, 7)
  WAZNA_DO = t.wazna_do ?? null
  zHub = t.wolne
}

export function wolneGodziny(data: string, d: Dostepnosc): string[] {
  if (zHub) return zHub[data] ?? []
  const dzienTygodnia = zKlucza(data).getDay()
  if (dzienTygodnia === 0 || dzienTygodnia === 6) return []
  if (WOLNE_OD_PRACY.has(data) || data <= DZIS || data.slice(0, 7) > OSTATNI_MIESIAC) return []
  if (d.grudzienPelny && data.startsWith('2026-12')) return []
  const zajete = [...REZERWACJE, ...d.dodatkowe].filter((r) => r.data === data).map((r) => GODZINY.indexOf(r.godzina))
  if (zajete.length >= LIMIT_DZIENNY) return []
  return GODZINY.filter((g, i) => {
    if (zajete.some((z) => Math.abs(z - i) <= 1)) return false
    if (data === plusDni(DZIS, 1) && minuty(g) < minuty(TERAZ)) return false
    return !(d.pomin && d.pomin.data === data && d.pomin.godzina === g)
  })
}

export const miesiacMaTerminy = (dni: (string | null)[], d: Dostepnosc) => dni.some((k) => k && wolneGodziny(k, d).length > 0)

export function najblizsze(od: string, d: Dostepnosc, ile: number, godzina?: string): Termin[] {
  const wynik: Termin[] = []
  for (let k = od, i = 0; i < 100 && wynik.length < ile; i++, k = plusDni(k, 1)) {
    const wolne = wolneGodziny(k, d)
    const g = godzina ? wolne.find((w) => w === godzina) : wolne[0]
    if (g) wynik.push({ data: k, godzina: g })
  }
  return wynik
}
