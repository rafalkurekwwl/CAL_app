import { CALLS, MEET_LINK, pad, toDateTime } from './data'
import { Booking } from './state'

const stamp = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`

function range(b: Booking) {
  const start = toDateTime(b.date, b.time)
  const end = new Date(start.getTime() + CALLS[b.type].minutes * 60000)
  return { start, end }
}

const title = (b: Booking) => `${CALLS[b.type].short} z Rafałem Kurkiem`
const details = `Link do rozmowy: https://${MEET_LINK}`

export function googleUrl(b: Booking): string {
  const { start, end } = range(b)
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: title(b),
    dates: `${stamp(start)}/${stamp(end)}`,
    ctz: 'Europe/Warsaw',
    details,
    location: `https://${MEET_LINK}`,
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}

export function outlookUrl(b: Booking): string {
  const { start, end } = range(b)
  const p = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title(b),
    startdt: iso(start),
    enddt: iso(end),
    body: details,
    location: `https://${MEET_LINK}`,
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p.toString()}`
}

export function downloadIcs(b: Booking): void {
  const { start, end } = range(b)
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//rafalkurek.pl//Rozmowy//PL',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${stamp(start)}-${b.type}@rafalkurek.pl`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART;TZID=Europe/Warsaw:${stamp(start)}`,
    `DTEND;TZID=Europe/Warsaw:${stamp(end)}`,
    `SUMMARY:${title(b)}`,
    `DESCRIPTION:${details}`,
    `LOCATION:https://${MEET_LINK}`,
    'ORGANIZER;CN=Rafał Kurek:mailto:rafal@rafalkurek.pl',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'rozmowa-rafal-kurek.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
