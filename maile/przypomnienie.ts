import { dzien, klucz, plusDni, zKlucza } from '../src/daty'

const GODZINA = '09:00'

export function kiedyPrzypomniec(data: string, teraz: { data: string; godzina: string }, godzina = GODZINA): string | null {
  const poniedzialek = zKlucza(data).getDay() === 1
  const dzienWysylki = plusDni(data, poniedzialek ? -3 : -1)
  return `${dzienWysylki} ${godzina}` > `${teraz.data} ${teraz.godzina}` ? dzienWysylki : null
}

export const opisPrzypomnienia = (data: string, wysylka: string | null) => (!wysylka ? '' : wysylka === plusDni(data, -1) ? 'Dzień wcześniej' : 'W piątek')

export const slowoKiedy = (data: string, dzis: string) => (klucz(zKlucza(data)) === plusDni(dzis, 1) ? 'jutro' : `w ${dzien(data)}`)
