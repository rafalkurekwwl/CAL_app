import { readFileSync, writeFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { zlozMail } from './mail'
import { GRUPY } from './podglad/wersje'

it.runIf(process.env.WZORZEC)('zapisuje wzorzec dla Hub', () => {
  const szablony = { html: readFileSync('maile/szablon.html', 'utf8'), tekst: readFileSync('maile/szablon.txt', 'utf8') }
  const zasoby = { awatar: 'https://hub.test/a.png', czcionka: 'https://hub.test/s.woff2', ikony: { ok: 'https://hub.test/ok.png', zegar: 'https://hub.test/zegar.png', odwolana: 'https://hub.test/odwolana.png' } }
  const wzorzec = GRUPY.flatMap((g) => g.wersje.map((w) => ({ nazwa: `${g.nazwa}: ${w.nazwa}`, typ: w.typ, rozmowa: w.rozmowa, teraz: w.teraz, zasoby, mail: zlozMail(w.typ, w.rozmowa, w.teraz, zasoby, szablony) })))
  writeFileSync(process.env.WZORZEC!, JSON.stringify(wzorzec, null, 1))
  expect(wzorzec.length).toBeGreaterThan(10)
})
