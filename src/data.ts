export type CallType = 'wstepna' | 'oferta' | 'diagnoza'

export interface CallDef {
  id: CallType
  tab: string
  title: string
  short: string
  description: string
  minutes: number
}

export const CALLS: Record<CallType, CallDef> = {
  wstepna: {
    id: 'wstepna',
    tab: 'Wstępna',
    title: 'Rozmowa wstępna',
    short: 'Rozmowa wstępna',
    description:
      'Sprawdzamy, czy mogę pomóc Twojej marce. Powiedz, co ma powstać i na kiedy. Powiem wprost, czy to projekt dla mnie. Po rozmowie wiesz, jaki jest kolejny krok.',
    minutes: 15,
  },
  oferta: {
    id: 'oferta',
    tab: 'Oferta',
    title: 'Rozmowa\no przesłanej ofercie',
    short: 'Rozmowa o ofercie',
    description:
      'Przechodzimy przez ofertę punkt po punkcie: zakres, etapy, harmonogram, płatności. Przynieś pytania. Po rozmowie dostajesz ofertę uzupełnioną o ustalenia w ciągu 2 dni roboczych.',
    minutes: 30,
  },
  diagnoza: {
    id: 'diagnoza',
    tab: 'Diagnoza',
    title: 'Diagnoza marki:\nwywiad',
    short: 'Diagnoza marki: wywiad',
    description:
      '60 minut z decydentem o celach firmy, klientach i konkurencji. To pierwszy krok Diagnozy. Po niej rozmawiam z Twoimi klientami i przygotowuję Fundament marki z nagranym omówieniem.',
    minutes: 60,
  },
}

export const CALL_ORDER: CallType[] = ['wstepna', 'oferta', 'diagnoza']

export const TODAY = new Date(2026, 11, 8, 9, 0)
export const FIRST_MONTH = new Date(2026, 11, 1)
export const LAST_MONTH = new Date(2027, 1, 1)
export const DIAGNOZA_CODE = '482916'
export const MEET_LINK = 'meet.google.com/rkx-pqmt-zwa'

export interface Scenario {
  decemberFull: boolean
  raceOnConfirm: boolean
  linkExpired: boolean
}

const HOLIDAYS = new Set(['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-06'])
const FULL_DAYS = new Set(['2026-12-17'])
const BASE_SLOTS = ['09:00', '09:30', '10:30', '11:00', '13:00', '14:30', '16:00']
const LONG_SLOTS = ['09:00', '11:00', '13:00', '14:30']

const OVERRIDES: Record<string, Partial<Record<CallType, string[]>>> = {
  '2026-12-15': {
    wstepna: ['09:00', '09:30', '11:00', '13:00', '14:30', '16:00'],
    oferta: ['11:00', '13:00'],
    diagnoza: ['11:00', '13:00'],
  },
}

export const pad = (n: number) => String(n).padStart(2, '0')
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && dateKey(a) === dateKey(b)
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1)

export function isWorkingDay(d: Date): boolean {
  const wd = d.getDay()
  if (wd === 0 || wd === 6) return false
  if (HOLIDAYS.has(dateKey(d))) return false
  const minDate = addDays(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate()), 1)
  if (d < minDate) return false
  const maxDate = new Date(LAST_MONTH.getFullYear(), LAST_MONTH.getMonth() + 1, 0)
  return d <= maxDate
}

export function slotsFor(d: Date, type: CallType, s: Scenario, taken: string[] = []): string[] {
  if (!isWorkingDay(d)) return []
  const k = dateKey(d)
  if (FULL_DAYS.has(k)) return []
  if (s.decemberFull && d < new Date(2027, 0, 7)) return []
  const override = OVERRIDES[k]?.[type]
  const pool = type === 'diagnoza' ? LONG_SLOTS : BASE_SLOTS
  const seed = d.getDate() * 7 + d.getMonth() * 3 + (type === 'oferta' ? 2 : 0)
  const list = override ?? pool.filter((_, i) => (seed + i * 3) % 4 !== 0)
  return list.filter((t) => !taken.includes(`${k} ${t}`))
}

export type DayState = 'off' | 'free' | 'full'

export function dayState(d: Date, type: CallType, s: Scenario): DayState {
  if (!isWorkingDay(d)) return 'off'
  if (FULL_DAYS.has(dateKey(d)) && !s.decemberFull) return 'free'
  return slotsFor(d, type, s).length ? 'free' : 'full'
}

export function nearestFree(from: Date, type: CallType, s: Scenario, taken: string[] = []): { date: Date; time: string } | null {
  for (let i = 0; i < 120; i++) {
    const d = addDays(from, i)
    const slots = slotsFor(d, type, s, taken)
    if (slots.length) return { date: d, time: slots[0] }
  }
  return null
}

export function monthHasFree(month: Date, type: CallType, s: Scenario): boolean {
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  for (let i = 1; i <= days; i++) {
    if (slotsFor(new Date(month.getFullYear(), month.getMonth(), i), type, s).length) return true
  }
  return false
}

export function monthWeeks(month: Date): (Date | null)[][] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const offset = (first.getDay() + 6) % 7
  const cells: (Date | null)[] = Array(offset).fill(null)
  for (let i = 1; i <= days; i++) cells.push(new Date(month.getFullYear(), month.getMonth(), i))
  while (cells.length % 7) cells.push(null)
  const weeks: (Date | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

const DAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota']
const DAYS_SHORT = ['ndz', 'pon', 'wt', 'śr', 'czw', 'pt', 'sob']
const MONTHS = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień']
const MONTHS_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']

export const WEEKDAY_LABELS = ['pon', 'wt', 'śr', 'czw', 'pt', 'sob', 'ndz']
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const monthName = (d: Date) => MONTHS[d.getMonth()]
export const dayName = (d: Date) => DAYS[d.getDay()]
export const dayShort = (d: Date) => DAYS_SHORT[d.getDay()]
export const dateLong = (d: Date) => `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`
export const dateWithDay = (d: Date) => `${cap(dayName(d))}, ${dateLong(d)}`

export function endTime(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + minutes
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

export const timeRange = (time: string, minutes: number) => `${time} do ${endTime(time, minutes)}`

export function slotsLabel(n: number): string {
  if (n === 1) return '1 wolny termin'
  const last = n % 10
  const lastTwo = n % 100
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${n} wolne terminy`
  return `${n} wolnych terminów`
}

export function toDateTime(d: Date, time: string): Date {
  const [h, m] = time.split(':').map(Number)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m)
}

export function changeDeadline(d: Date, time: string): string {
  const dt = new Date(toDateTime(d, time).getTime() - 12 * 3600 * 1000)
  return `${dateLong(dt)}, ${pad(dt.getHours())}:${pad(dt.getMinutes())}`
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export const NEEDS = ['Strategia marki', 'Identyfikacja wizualna', 'Strona www', 'Redesign', 'Jeszcze nie wiem']
export const BUDGETS = ['Do 5 tys. zł', '5 do 10 tys. zł', '10 do 20 tys. zł', 'Powyżej 20 tys. zł', 'Do ustalenia']
export const CLIENT_OPTIONS = ['Tak, mam kontakty', 'Wiem kogo, jeszcze bez zgody', 'Potrzebuję pomocy w wyborze']
export const CANCEL_REASONS = ['Zmiana priorytetów', 'Wybraliśmy inne rozwiązanie', 'Budżet', 'Inny powód']

export const OFFER = {
  date: '3 grudnia',
  company: 'Fabryka Naturalna',
  validTo: '17 grudnia',
  scope: 'Strategia marki, identyfikacja wizualna, strona www',
  stages: '3 etapy, płatności 50 / 25 / 25',
  contact: 'Anna Nowak',
}

export const PROJECT = {
  company: 'Fabryka Naturalna',
  survey: '12 grudnia',
  decider: 'Anna Nowak, prezes zarządu',
  email: 'anna@fabrykanaturalna.pl',
  phone: '+48 601 234 567',
  www: 'fabrykanaturalna.pl',
}
