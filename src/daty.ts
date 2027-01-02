export const pad = (n: number) => String(n).padStart(2, '0')
export const klucz = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const zKlucza = (k: string) => {
  const [r, m, d] = k.split('-').map(Number)
  return new Date(r, m - 1, d)
}
export const plusDni = (k: string, n: number) => {
  const d = zKlucza(k)
  return klucz(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n))
}
export const plusMiesiace = (m: string, n: number) => {
  const [r, mm] = m.split('-').map(Number)
  return klucz(new Date(r, mm - 1 + n, 1)).slice(0, 7)
}

const DNI = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota']
const DNI_BIERNIK = ['niedzielę', 'poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę']
const MIESIACE = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień']
const MIESIACE_DOP = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']
const MIESIACE_MIEJSC = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu']

export const wielka = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const dzien = (k: string) => DNI[zKlucza(k).getDay()]
export const dzienBiernik = (k: string) => DNI_BIERNIK[zKlucza(k).getDay()]
export const dataKrotka = (k: string) => `${zKlucza(k).getDate()} ${MIESIACE_DOP[zKlucza(k).getMonth()]}`
export const dataPelna = (k: string) => `${wielka(dzien(k))}, ${dataKrotka(k)}`
const numerMiesiaca = (m: string) => Number(m.slice(5, 7)) - 1
export const miesiac = (m: string) => MIESIACE[numerMiesiaca(m)]
export const miesiacMiejscownik = (m: string) => MIESIACE_MIEJSC[numerMiesiaca(m)]

export const minuty = (g: string) => Number(g.slice(0, 2)) * 60 + Number(g.slice(3, 5))
export const koniec = (g: string, ile: number) => {
  const m = minuty(g) + ile
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}
export const zakres = (g: string, ile: number) => `${g} do ${koniec(g, ile)}`
export const odmiana = (n: number, jeden: string, kilka: string, wiele: string) => (n === 1 ? jeden : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? kilka : wiele)

export function tygodnie(m: string): (string | null)[][] {
  const pierwszy = zKlucza(`${m}-01`)
  const ile = new Date(pierwszy.getFullYear(), pierwszy.getMonth() + 1, 0).getDate()
  const pola: (string | null)[] = Array((pierwszy.getDay() + 6) % 7).fill(null)
  for (let i = 1; i <= ile; i++) pola.push(`${m}-${pad(i)}`)
  while (pola.length % 7) pola.push(null)
  return Array.from({ length: pola.length / 7 }, (_, i) => pola.slice(i * 7, i * 7 + 7))
}
