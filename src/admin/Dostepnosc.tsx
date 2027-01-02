import { useEffect, useState } from 'react'
import { dataPelna, miesiac, odmiana, plusDni, plusMiesiace, tygodnie, wielka, zKlucza } from '../daty'
import { Strzalki, Tresc, Wspolne, Zapisz, useZapis } from './Admin'
import { Tryb, Ustawienia, wolaj } from './api'

const godzin = (n: number) => `${n} ${odmiana(n, 'godzina', 'godziny', 'godzin')} od teraz`
const tygodni = (n: number) => `${n} ${odmiana(n, 'tydzień', 'tygodnie', 'tygodni')}`

const REGULY = [
  { pole: 'wyprzedzenie', nazwa: 'Najwcześniej', opcje: [12, 24, 48, 72], opis: godzin },
  { pole: 'tygodnie', nazwa: 'Najdalej', opcje: [2, 4, 6, 8, 12], opis: tygodni },
  { pole: 'przerwa', nazwa: 'Przerwa między rozmowami', opcje: [0, 15, 30, 45, 60], opis: (n: number) => (n ? `${n} minut` : 'Bez przerwy') },
] as const

type Zmiany = Pick<Ustawienia, 'wyprzedzenie' | 'tygodnie' | 'przerwa' | 'przypomnienie' | 'wolne' | 'tryb'>
const wybierz = (u: Ustawienia): Zmiany => ({ wyprzedzenie: u.wyprzedzenie, tygodnie: u.tygodnie, przerwa: u.przerwa, przypomnienie: u.przypomnienie, wolne: u.wolne, tryb: u.tryb })

export function Dostepnosc({ u, ustaw, zmienione }: Wspolne) {
  const [z, setZ] = useState<Zmiany>(() => wybierz(u))
  const [m, setM] = useState(u.dzis.slice(0, 7))
  const zmiany = JSON.stringify(z) !== JSON.stringify(wybierz(u))
  useEffect(() => zmienione(zmiany), [zmiany, zmienione])
  const zapis = useZapis(async () => {
    const nowe = await wolaj<Ustawienia>('PATCH', '/rozmowy/ustawienia', z)
    setZ(wybierz(nowe))
    ustaw(nowe)
  })
  const ostatni = plusDni(u.dzis, 365).slice(0, 7)
  const przelacz = (k: string) => setZ((p) => ({ ...p, wolne: p.wolne.includes(k) ? p.wolne.filter((d) => d !== k) : [...p.wolne, k].sort() }))
  const tryby: { v: Tryb; nazwa: string; opis: string }[] = [
    { v: 'wlaczone', nazwa: 'Działa', opis: 'Maile trafiają do klientów' },
    { v: 'test', nazwa: 'Tryb testowy', opis: 'Maile trafiają do Ciebie z dopiskiem [Test]' },
    { v: 'wylaczone', nazwa: 'Wyłączona', opis: `Link prowadzi na ${u.profil.www}` },
  ]
  return (
    <Tresc tytul="Dostępność" opis="Kliknij dzień, żeby go zamknąć albo otworzyć" blad={zapis.blad} przycisk={<Zapisz zmiany={zmiany} zapis={zapis} />}>
      <div className="dostepnosc">
        <div className="kolumna odstep-l dni-wolne">
          <div className="kolumna odstep-m">
            <div className="wiersz">
              <span className="tekst-m" aria-live="polite">{wielka(miesiac(m))} {m.slice(0, 4)}</span>
              <Strzalki lewo={m > u.dzis.slice(0, 7)} prawo={m < ostatni} onZmiana={(o) => setM(plusMiesiace(m, o))} />
            </div>
            <div className="dni">
              {['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz'].map((n) => <span key={n} className="drobny dzien-tygodnia">{n}</span>)}
              {tygodnie(m).flat().map((k, i) => {
                if (!k) return <span key={`p${i}`} />
                const nr = Number(k.slice(8))
                const d = zKlucza(k).getDay()
                if (k <= u.dzis || d === 0 || d === 6 || u.swieta.includes(k)) return <span key={k} className="dzien">{nr}</span>
                const zamkniety = z.wolne.includes(k)
                return <button key={k} type="button" className={`dzien${zamkniety ? ' zamkniety' : ''}`} aria-pressed={zamkniety} aria-label={`${dataPelna(k)}, ${zamkniety ? 'zamknięty' : 'otwarty'}`} onClick={() => przelacz(k)}>{nr}</button>
              })}
            </div>
          </div>
          <p className="cichy">Przekreślone dni zamykasz Ty. Weekendy i święta zamykają się same.</p>
        </div>
        <div className="kolumna odstep-xl zasady">
          <div className="kolumna">
            {REGULY.map((r) => (
              <label key={r.pole} className="regula"><span>{r.nazwa}</span>
                <select value={z[r.pole]} onChange={(e) => setZ((p) => ({ ...p, [r.pole]: Number(e.target.value) }))}>
                  {[...new Set<number>([...r.opcje, z[r.pole]])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{r.opis(n)}</option>)}
                </select>
              </label>
            ))}
            <label className="regula"><span>Przypomnienie dzień wcześniej</span>
              <select value={z.przypomnienie} onChange={(e) => setZ((p) => ({ ...p, przypomnienie: e.target.value }))}>
                {[...new Set(['07:00', '08:00', '09:00', '10:00', '12:00', '15:00', z.przypomnienie])].sort().map((g) => <option key={g} value={g}>{g.replace(/^0/, '')}</option>)}
              </select>
            </label>
          </div>
          <div className="kolumna odstep-xs" role="radiogroup" aria-labelledby="dzialanie">
            <span id="dzialanie">Działanie strony</span>
            {tryby.map((t) => (
              <label key={t.v} className="kropka z-opisem">
                <input type="radio" name="tryb" checked={z.tryb === t.v} onChange={() => setZ((p) => ({ ...p, tryb: t.v }))} />
                <span className="kolumna"><span>{t.nazwa}</span><span className="cichy">{t.opis}</span></span>
              </label>
            ))}
            {z.tryb === 'wlaczone' && !u.smtp && <span className="kolor-blad">Poczta formularza nie jest skonfigurowana. Uzupełnij ją w Hub, Zgłoszenia.</span>}
          </div>
        </div>
      </div>
    </Tresc>
  )
}
