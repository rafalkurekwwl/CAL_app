import { StrictMode, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../src/tokens.css'
import './podglad.css'
import szablonHtml from '../szablon.html?raw'
import szablonTekst from '../szablon.txt?raw'
import awatar from '../grafiki/rafal.png?inline'
import ok from '../grafiki/ok.png?inline'
import zegar from '../grafiki/zegar.png?inline'
import odwolana from '../grafiki/odwolana.png?inline'
import czcionka from '../../src/assets/Satoshi-Medium.woff2?inline'
import { zlozMail } from '../mail'
import { GRUPY } from './wersje'

const ZASOBY = { awatar, czcionka, ikony: { ok, zegar, odwolana } }
const SZABLONY = { html: szablonHtml, tekst: szablonTekst }
const POMIAR = `<script>addEventListener('click',e=>e.target.closest('a')&&e.preventDefault());const w=()=>parent.postMessage({wysokosc:document.body.scrollHeight},'*');addEventListener('load',w);new ResizeObserver(w).observe(document.body)</${'script'}>`

function Wybor<T extends string>({ opis, opcje, jest, zmien }: { opis: string; opcje: [T, string][]; jest: T; zmien: (v: T) => void }) {
  return (
    <div className="wybor" role="group" aria-label={opis}>
      {opcje.map(([id, nazwa]) => <button key={id} type="button" aria-pressed={id === jest} onClick={() => zmien(id)}>{nazwa}</button>)}
    </div>
  )
}

function Podglad() {
  const [nr, setNr] = useState('0-0')
  const [ekran, setEkran] = useState<'komputer' | 'telefon'>('komputer')
  const [litery, setLitery] = useState<'satoshi' | 'arial'>('satoshi')
  const [widok, setWidok] = useState<'mail' | 'tekst'>('mail')
  const [szeroki] = useState(() => matchMedia('(min-width: 800px)').matches)
  const [wysokosc, setWysokosc] = useState(800)
  const [g, i] = nr.split('-').map(Number)
  const wersja = GRUPY[g].wersje[i]
  const mail = useMemo(() => zlozMail(wersja.typ, wersja.rozmowa, wersja.teraz, ZASOBY, SZABLONY), [wersja])
  const dokument = useMemo(() => {
    const html = litery === 'arial' ? mail.html.replace(/@font-face \{[^}]*\}/, '').replaceAll("'Satoshi',", '') : mail.html
    return html.replace('</body>', `${POMIAR}</body>`)
  }, [mail, litery])
  useEffect(() => {
    const odbierz = (e: MessageEvent) => typeof e.data?.wysokosc === 'number' && setWysokosc(e.data.wysokosc)
    addEventListener('message', odbierz)
    return () => removeEventListener('message', odbierz)
  }, [])
  return (
    <div className="podglad">
      <nav aria-label="Wersje maili">
        <h1>Maile rezerwacji</h1>
        <select aria-label="Wersja maila" value={nr} onChange={(e) => setNr(e.target.value)}>
          {GRUPY.map((gr, gi) => <optgroup key={gr.nazwa} label={gr.nazwa}>{gr.wersje.map((v, vi) => <option key={v.nazwa} value={`${gi}-${vi}`}>{gr.nazwa}: {v.nazwa}</option>)}</optgroup>)}
        </select>
        {GRUPY.map((gr, gi) => (
          <div key={gr.nazwa} className="grupa">
            <span>{gr.nazwa}</span>
            {gr.wersje.map((v, vi) => <button key={v.nazwa} type="button" aria-current={nr === `${gi}-${vi}`} onClick={() => setNr(`${gi}-${vi}`)}>{v.nazwa}</button>)}
          </div>
        ))}
      </nav>
      <main>
        <div className="pasek">
          <Wybor opis="Widok" opcje={[['mail', 'Mail'], ['tekst', 'Sam tekst']]} jest={widok} zmien={setWidok} />
          {widok === 'mail' && szeroki && <Wybor opis="Ekran" opcje={[['komputer', 'Komputer'], ['telefon', 'Telefon']]} jest={ekran} zmien={setEkran} />}
          {widok === 'mail' && <Wybor opis="Czcionka" opcje={[['satoshi', 'Apple Mail'], ['arial', 'Gmail i Outlook']]} jest={litery} zmien={setLitery} />}
        </div>
        <div className="skrzynka"><strong>{mail.temat}</strong><span>{mail.zapowiedz}</span></div>
        {widok === 'tekst' ? <pre>{mail.tekst}</pre> : <iframe title={mail.temat} srcDoc={dokument} className={ekran} style={{ height: wysokosc }} />}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Podglad /></StrictMode>)
