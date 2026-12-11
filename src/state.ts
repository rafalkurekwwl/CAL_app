import { CallType, FIRST_MONTH } from './data'

export type Screen = 'termin' | 'link' | 'link-wygasl' | 'dane' | 'potwierdzenie' | 'zmiana' | 'odwolano' | 'skrzynka'

export interface Person {
  name: string
  email: string
}

export interface Draft {
  type: CallType
  month: Date
  date: Date | null
  time: string | null
  offerEmail: string
  code: string
  wstepna: {
    name: string
    email: string
    company: string
    www: string
    needs: string[]
    budget: string | null
    note: string
    consent: boolean
  }
  oferta: { topic: string; consent: boolean }
  diagnoza: { people: Person[]; clients: string | null; changes: string; recording: boolean }
}

export interface Booking {
  type: CallType
  date: Date
  time: string
  email: string
  name: string
}

export type MailKind = 'link' | 'potwierdzenie' | 'przypomnienie' | 'przelozenie' | 'odwolanie'

export interface Mail {
  id: number
  kind: MailKind
  sentAt: string
  booking: Booking | null
  previous?: { date: Date; time: string }
  to: string
}

export const initialDraft = (): Draft => ({
  type: 'wstepna',
  month: FIRST_MONTH,
  date: new Date(2026, 11, 15),
  time: null,
  offerEmail: '',
  code: '',
  wstepna: { name: '', email: '', company: '', www: '', needs: [], budget: null, note: '', consent: false },
  oferta: { topic: '', consent: false },
  diagnoza: { people: [{ name: 'Marek Wiśniewski, marketing', email: 'marek@fabrykanaturalna.pl' }], clients: null, changes: '', recording: true },
})
