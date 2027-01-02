import { useEffect, useRef, useState } from 'react'
import { minuty, pad } from '../daty'
import { Forma } from '../stan'
import { Kropki, Segment, Wybor } from '../ui'
import { Tresc, Wspolne, Zapisz, useKopiuj, useZapis } from './Admin'
import { Rodzaj, Ustawienia, adres, komunikat, wolaj } from './api'

const NAZWY: Record<Forma, string> = { telefon: 'telefon', meet: 'Google Meet' }
const DNI = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt']
const GODZINY = Array.from({ length: 61 }, (_, i) => `${pad(6 + Math.floor(i / 4))}:${pad((i % 4) * 15)}`)
const NOWY: Rodzaj = { id: '', nazwa: '', slug: '', opis: '', tematy: [], minuty: 30, formy: ['meet'], dni: [1, 2, 3, 4, 5], od: '10:00', do: '12:00', publiczny: false, wlaczony: false, dziennie: 1, caly_dzien: false }
const mala = (v: string) => v.charAt(0).toLowerCase() + v.slice(1)
const link = (u: Ustawienia, r: Rodzaj) => (r.publiczny ? u.strona : u.strona + r.slug)

function starty(r: Rodzaj): string[] {
  const wynik: string[] = []
  for (let m = minuty(r.od); m + r.minuty <= minuty(r.do); m += r.minuty) wynik.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  return wynik
}

const wyliczenie = (v: string[]) => (v.length > 1 ? `${v.slice(0, -1).join(', ')} albo ${v[v.length - 1]}` : v[0])

interface Odpowiedz {
  rodzaj: Rodzaj
  ustawienia: Ustawienia
}

export function Rodzaje({ u, ustaw, idz }: Wspolne) {
  const [blad, setBlad] = useState<{ id: string; tekst: string } | null>(null)
  const [skopiowano, kopiuj] = useKopiuj()
  const glowny = u.rodzaje.find((r) => r.publiczny && r.wlaczony)
  const przelacz = async (r: Rodzaj) => {
    setBlad(null)
    try {
      ustaw((await wolaj<Odpowiedz>('PATCH', `/rozmowy/rodzaje/${r.id}`, { wlaczony: !r.wlaczony })).ustawienia)
    } catch (e) {
      setBlad({ id: r.id, tekst: komunikat(e) })
    }
  }
  return (
    <Tresc
      tytul="Rodzaje rozmów"
      opis={glowny ? `Na stronie jest ${mala(glowny.nazwa)}. Pozostałe otwiera tylko link` : 'Na stronie głównej nie ma teraz żadnej rozmowy'}
      przycisk={<button type="button" className="glowna" onClick={() => idz('rodzaj/nowy')}>Dodaj rodzaj</button>}
    >
      <div className="lista-admina">
        {u.rodzaje.map((r) => (
          <div key={r.id} className="pozycja-listy">
            <div className="kolumna odstep-3xs reszta">
              <span className="wartosc">{r.nazwa}</span>
              {blad?.id === r.id ? <span className="kolor-blad" role="alert">{blad.tekst}</span> : <span className="cichy">{r.minuty} minut, {r.formy.map((f) => NAZWY[f]).join(' albo ')}, {r.od} do {r.do}</span>}
            </div>
            <div className="kolumna odstep-3xs kto">
              <span className="wartosc">{r.publiczny ? 'Każdy' : 'Tylko z linkiem'}</span>
              {r.publiczny ? <span className="cichy">{adres(u.strona)}</span> : <button type="button" className="link-admina" onClick={() => kopiuj(r.id, link(u, r))}>{skopiowano === r.id ? 'Skopiowano' : 'Kopiuj link'}</button>}
            </div>
            <button type="button" className="maly" onClick={() => idz(`rodzaj/${r.id}`)}>Edytuj</button>
            <button type="button" role="switch" aria-checked={r.wlaczony} aria-label={r.nazwa} className="przelacznik sam" onClick={() => void przelacz(r)}><i /></button>
          </div>
        ))}
      </div>
    </Tresc>
  )
}

const ILE = [
  { v: '1', nazwa: '1' },
  { v: '2', nazwa: '2' },
  { v: '3', nazwa: '3' },
  { v: 'dzien', nazwa: 'Cały dzień' },
]
const KTO = { kazdy: 'Każdy, na stronie głównej', link: 'Tylko osoba z linkiem' }

export function Edycja({ u, ustaw, idz, zmienione, rodzaj }: Wspolne & { rodzaj: Rodzaj | null }) {
  const start = rodzaj ?? NOWY
  const [r, setR] = useState<Rodzaj>(start)
  const [usuwa, setUsuwa] = useState(false)
  const nowyTemat = useRef<HTMLInputElement>(null)
  const [dodaje, setDodaje] = useState(false)
  const [temat, setTemat] = useState('')
  const zmien = (z: Partial<Rodzaj>) => setR((p) => ({ ...p, ...z }))
  const tematy = temat.trim() ? [...r.tematy, temat.trim()] : r.tematy
  const zmiany = JSON.stringify({ ...r, tematy }) !== JSON.stringify(start)
  useEffect(() => zmienione(zmiany), [zmiany, zmienione])

  const zapis = useZapis(async () => {
    const { id: _, ...dane } = r
    const odp = await wolaj<Odpowiedz>(rodzaj ? 'PATCH' : 'POST', `/rozmowy/rodzaje${rodzaj ? `/${rodzaj.id}` : ''}`, { ...dane, tematy, ...(rodzaj ? {} : { wlaczony: dane.publiczny || !dane.formy.every((f) => f === 'meet') || !!u.meet }) })
    setTemat('')
    setDodaje(false)
    setR(odp.rodzaj)
    zmienione(false)
    ustaw(odp.ustawienia)
    if (!rodzaj) idz('rodzaje')
  })
  const zle = (pole: string) => zapis.pola.includes(pole)
  const usun = async () => {
    if (!rodzaj) return
    try {
      const nowe = await wolaj<Ustawienia>('DELETE', `/rozmowy/rodzaje/${rodzaj.id}`)
      zmienione(false)
      idz('rodzaje')
      ustaw(nowe)
    } catch {
      setUsuwa(false)
    }
  }
  const dodajTemat = () => {
    if (temat.trim()) zmien({ tematy })
    setTemat('')
    nowyTemat.current?.focus()
  }
  const godziny = starty(r)
  const poprzedni = u.rodzaje.find((x) => x.publiczny && x.id !== rodzaj?.id)

  return (
    <Tresc tytul={r.nazwa || 'Nowy rodzaj rozmowy'} opis="Zmiany widać na stronie od razu po zapisaniu" blad={zapis.blad} przycisk={<Zapisz zmiany={zmiany} zapis={zapis} />}>
      <div className="kolumny-admina">
        <div className="kolumna odstep-l">
          <label className="pole"><span className="etykieta">Nazwa</span><input className={`wejscie${zle('nazwa') ? ' zle' : ''}`} maxLength={80} value={r.nazwa} onChange={(e) => zmien({ nazwa: e.target.value })} placeholder="Np. Warsztat strategiczny" /></label>
          <label className="pole">
            <span className={`etykieta${zle('slug') ? ' kolor-blad' : ''}`}>{zle('slug') ? 'Ten adres jest zajęty albo ma niedozwolone znaki' : r.publiczny ? 'Adres' : 'Link dla klienta'}</span>
            {r.publiczny ? <input className="wejscie" readOnly value={adres(u.strona)} />
              : rodzaj ? <span className="adres-pole"><span>{adres(u.strona)}/</span><input className={`wejscie${zle('slug') ? ' zle' : ''}`} maxLength={60} value={r.slug} spellCheck={false} onChange={(e) => zmien({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} /></span>
                : <input className="wejscie" readOnly value="" placeholder="Powstanie po zapisaniu" />}
          </label>
          <label className="pole"><span className="etykieta">Opis na stronie</span><textarea className="wejscie" rows={2} maxLength={400} value={r.opis} onChange={(e) => zmien({ opis: e.target.value })} placeholder="Co klient zyskuje po tej rozmowie" /></label>
          <div className="kolumna odstep-2xs">
            <span>Tematy do wyboru</span>
            <div className="kolumna">
              {r.tematy.map((t, i) => (
                <div key={`${i}-${start.id}`} className="temat">
                  <input aria-label={`Temat ${i + 1}`} maxLength={120} value={t} onChange={(e) => zmien({ tematy: r.tematy.map((x, j) => (j === i ? e.target.value : x)) })} />
                  <button type="button" className="cichy" aria-label={`Usuń temat ${t}`} onClick={() => zmien({ tematy: r.tematy.filter((_, j) => j !== i) })}>Usuń</button>
                </div>
              ))}
              {dodaje && (
                <form className="temat" onSubmit={(e) => { e.preventDefault(); dodajTemat() }}>
                  <input ref={nowyTemat} autoFocus aria-label="Nowy temat" maxLength={120} placeholder="Nowy temat" value={temat} onChange={(e) => setTemat(e.target.value)} />
                  <button type="submit">Dodaj</button>
                </form>
              )}
              {!dodaje && r.tematy.length < 10 && <div className="temat bez-linii"><button type="button" className="link-admina" onClick={() => setDodaje(true)}>Dodaj temat</button></div>}
            </div>
          </div>
        </div>
        <div className="kolumna odstep-l">
          <div className="kolumna odstep-xs"><span>Czas rozmowy w minutach</span><Segment opcje={['15', '30', '45', '60'].map((v) => ({ v, nazwa: v }))} wybrana={String(r.minuty)} onWybor={(v) => zmien({ minuty: Number(v) })} /></div>
          <div className="kolumna odstep-xs">
            <span className={zle('formy') ? 'kolor-blad' : undefined}>{zle('formy') ? 'Wybierz przynajmniej jedną formę' : 'Forma, pierwsza jest domyślna'}</span>
            <div className="rzad">
              {(['telefon', 'meet'] as Forma[]).map((f) => (
                <Wybor key={f} jest={r.formy.includes(f)} onClick={() => zmien({ formy: (['telefon', 'meet'] as Forma[]).filter((x) => (x === f) !== r.formy.includes(x)) })}>{f === 'meet' ? 'Google Meet' : 'Telefon'}</Wybor>
              ))}
            </div>
          </div>
          <div className="kolumna odstep-xs">
            <span className={zle('dni') ? 'kolor-blad' : undefined}>{zle('dni') ? 'Wybierz przynajmniej jeden dzień' : 'Dni'}</span>
            <div className="rzad">{DNI.map((d, i) => <Wybor key={d} jest={r.dni.includes(i + 1)} onClick={() => zmien({ dni: r.dni.includes(i + 1) ? r.dni.filter((x) => x !== i + 1) : [...r.dni, i + 1].sort() })}>{d}</Wybor>)}</div>
          </div>
          <div className="kolumna odstep-xs">
            <div className="pola">
              {(['od', 'do'] as const).map((k) => (
                <label key={k} className="pole"><span className="etykieta">{k === 'od' ? 'Od' : 'Do'}</span>
                  <select className={`wejscie${zle(k) ? ' zle' : ''}`} value={r[k]} onChange={(e) => zmien({ [k]: e.target.value })}>{[...new Set([...GODZINY, r[k]])].sort().map((g) => <option key={g}>{g}</option>)}</select>
                </label>
              ))}
            </div>
            <span className={godziny.length ? 'cichy' : 'kolor-blad'}>{godziny.length ? `Klient wybierze ${godziny.length > 6 ? `${godziny[0]} do ${godziny[godziny.length - 1]}, co ${r.minuty} minut` : wyliczenie(godziny)}` : `Rozmowa trwa ${r.minuty} minut i nie mieści się w tych godzinach`}</span>
          </div>
          <div className="kolumna odstep-xs">
            <span>Ile takich rozmów dziennie</span>
            <Segment opcje={ILE} wybrana={r.caly_dzien ? 'dzien' : String(r.dziennie)} onWybor={(v) => zmien(v === 'dzien' ? { caly_dzien: true, dziennie: 1 } : { caly_dzien: false, dziennie: Number(v) })} />
            {r.caly_dzien && <span className="cichy">Jedna rozmowa, a pozostałe rodzaje tego dnia się zamykają</span>}
          </div>
          <div className="kolumna odstep-xs">
            <Kropki pytanie="Kto może umówić" opcje={Object.values(KTO)} wybrana={r.publiczny ? KTO.kazdy : KTO.link} onWybor={(v) => v && zmien({ publiczny: v === KTO.kazdy })} />
            {r.publiczny && !start.publiczny && poprzedni && <span className="cichy">Zastąpi na stronie głównej: {poprzedni.nazwa}</span>}
          </div>
          {rodzaj && (usuwa ? (
            <div className="kolumna odstep-xs">
              <span>Usunąć ten rodzaj? Umówione rozmowy zostają{rodzaj.publiczny ? ', a strona główna przestanie przyjmować rezerwacje' : ''}.</span>
              <div className="rzad"><button type="button" className="maly usun" onClick={() => void usun()}>Usuwam</button><button type="button" className="maly" onClick={() => setUsuwa(false)}>Zostaw</button></div>
            </div>
          ) : <div><button type="button" className="link-admina kolor-blad" onClick={() => setUsuwa(true)}>Usuń ten rodzaj rozmowy</button></div>)}
        </div>
      </div>
    </Tresc>
  )
}
