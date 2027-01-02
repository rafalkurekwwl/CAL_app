import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { zlozMail } from './mail'
import { kiedyPrzypomniec } from './przypomnienie'
import { GRUPY, Wersja } from './podglad/wersje'
import { wypelnij } from './wypelnij'

const szablony = { html: readFileSync('maile/szablon.html', 'utf8'), tekst: readFileSync('maile/szablon.txt', 'utf8') }
const adres = (n: string) => `https://hub.rafalkurek.co/maile/${n}`
const zasoby = { awatar: adres('rafal.png'), czcionka: adres('satoshi.woff2'), ikony: { ok: adres('ok.png'), zegar: adres('zegar.png'), odwolana: adres('odwolana.png') } }
const zloz = (w: Wersja) => zlozMail(w.typ, w.rozmowa, w.teraz, zasoby, szablony)
const wszystkie = GRUPY.flatMap((g) => g.wersje.map((w) => ({ ...w, pelna: `${g.nazwa}: ${w.nazwa}` })))
const znajdz = (n: string) => zloz(wszystkie.find((w) => w.pelna === n)!)

describe('przypomnienie', () => {
  const t = (data: string, godzina: string) => ({ data, godzina })
  it('dzień wcześniej, w poniedziałek w piątek', () => {
    expect(kiedyPrzypomniec('2026-12-15', t('2026-12-08', '10:00'))).toBe('2026-12-14')
    expect(kiedyPrzypomniec('2026-12-21', t('2026-12-08', '10:00'))).toBe('2026-12-18')
  })
  it('nie powstaje po 9:00 dnia wysyłki', () => {
    expect(kiedyPrzypomniec('2026-12-15', t('2026-12-14', '08:59'))).toBe('2026-12-14')
    expect(kiedyPrzypomniec('2026-12-15', t('2026-12-14', '09:00'))).toBeNull()
    expect(kiedyPrzypomniec('2026-12-21', t('2026-12-19', '12:00'))).toBeNull()
  })
})

describe.each(wszystkie)('$pelna', (w) => {
  const m = zloz(w)
  it('jest kompletny', () => {
    for (const v of Object.values(m)) expect(v).not.toMatch(/\{\{|undefined|null/)
    expect(m.html).not.toMatch(/href="(https:\/\/)?"/)
    expect(Buffer.byteLength(m.html)).toBeLessThan(100_000)
    expect(m.tekst).not.toMatch(/[–—]/)
  })
  it('zmiana terminu nie trafia do drugiej osoby', () => {
    expect(/Przełóż/.test(m.html)).toBe(!w.rozmowa.umawia && w.typ !== 'odwolanie')
  })
})

describe('treść', () => {
  it('dopasowuje zdanie o przypomnieniu', () => {
    expect(znajdz('Potwierdzenie: Telefon').tekst).toContain('Dzień wcześniej przyjdzie')
    expect(znajdz('Potwierdzenie: Rozmowa w poniedziałek').tekst).toContain('W piątek przyjdzie')
    expect(znajdz('Potwierdzenie: Rezerwacja dzień wcześniej').tekst).not.toContain('przypomnienie')
  })
  it('ma właściwe tematy', () => {
    expect(znajdz('Przypomnienie: Telefon').temat).toBe('Rozmowa jutro o 14:30')
    expect(znajdz('Przypomnienie: Rozmowa w poniedziałek').temat).toBe('Rozmowa w poniedziałek o 14:30')
    expect(znajdz('Przełożenie: Telefon').temat).toBe('Nowy termin rozmowy: czwartek 7 stycznia, 14:00')
  })
  it('zabezpiecza tekst wpisany przez klienta', () => {
    const w = wszystkie[0]
    const m = zloz({ ...w, rozmowa: { ...w.rozmowa, temat: '<b>{{telefon}}</b>' } })
    expect(m.html).toContain('&lt;b&gt;{{telefon}}&lt;/b&gt;')
  })
  it('zgłasza brak pola', () => expect(() => wypelnij('{{x}}', {})).toThrow())
})
