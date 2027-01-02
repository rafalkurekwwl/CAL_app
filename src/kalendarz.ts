import { koniec } from './daty'
import { Kontakt, LINK_MEET, PROFIL, RODZAJ, Rezerwacja } from './stan'

const tytul = () => `${RODZAJ.nazwa}, ${PROFIL.imie}`

function naUtc(data: string, godzina: string): Date {
  const zalozenie = new Date(`${data}T${godzina}:00Z`)
  const czesci = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(zalozenie)
  const [h, m] = czesci.split(':').map(Number)
  const przesuniecie = (h * 60 + m - (zalozenie.getUTCHours() * 60 + zalozenie.getUTCMinutes()) + 1440) % 1440
  return new Date(zalozenie.getTime() - przesuniecie * 60000)
}

const stempel = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
const ramy = (r: Rezerwacja) => ({ start: naUtc(r.data, r.godzina), stop: naUtc(r.data, koniec(r.godzina, RODZAJ.minuty)) })
const miejsce = (r: Rezerwacja, k: Kontakt) => (r.forma === 'meet' ? `https://${LINK_MEET}` : `Telefon ${k.telefon}`)
const opis = (r: Rezerwacja) => (r.forma === 'meet' ? `Link do rozmowy: https://${LINK_MEET}` : PROFIL.telefon ? `${PROFIL.imie} zadzwoni z numeru ${PROFIL.telefon}` : `${PROFIL.imie} zadzwoni o tej godzinie`)

export function linkGoogle(r: Rezerwacja, k: Kontakt) {
  const { start, stop } = ramy(r)
  const p = new URLSearchParams({ action: 'TEMPLATE', text: tytul(), dates: `${stempel(start)}/${stempel(stop)}`, details: opis(r), location: miejsce(r, k) })
  return `https://calendar.google.com/calendar/render?${p}`
}

export function linkOutlook(r: Rezerwacja, k: Kontakt) {
  const { start, stop } = ramy(r)
  const p = new URLSearchParams({ path: '/calendar/action/compose', rru: 'addevent', subject: tytul(), startdt: start.toISOString(), enddt: stop.toISOString(), body: opis(r), location: miejsce(r, k) })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p}`
}

export function plikIcs(r: Rezerwacja, k: Kontakt) {
  const { start, stop } = ramy(r)
  const tekst = (v: string) => v.replace(/([\\,;])/g, '\\$1')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//rafalkurek.pl//Rozmowy//PL',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${r.uid}@rafalkurek.pl`,
    `SEQUENCE:${r.wersja}`,
    `DTSTAMP:${stempel(new Date())}`,
    `DTSTART:${stempel(start)}`,
    `DTEND:${stempel(stop)}`,
    `SUMMARY:${tekst(tytul())}`,
    `DESCRIPTION:${tekst(opis(r))}`,
    `LOCATION:${tekst(miejsce(r, k))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

export function pobierzIcs(r: Rezerwacja, k: Kontakt) {
  const url = URL.createObjectURL(new Blob([plikIcs(r, k)], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'rozmowa-rafal-kurek.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
