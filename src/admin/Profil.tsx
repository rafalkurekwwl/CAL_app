import { ChangeEvent, useEffect, useRef, useState } from 'react'
import rafal from '../assets/rafal.jpg'
import { Pole } from '../ui'
import { Tresc, Wspolne, Zapisz, useZapis } from './Admin'
import { Ustawienia, wolaj } from './api'

const MIN = 400

async function przytnij(plik: File): Promise<{ strona: string; mail: string } | null> {
  const obraz = await createImageBitmap(plik).catch(() => null)
  if (!obraz || Math.min(obraz.width, obraz.height) < MIN) return null
  const bok = Math.min(obraz.width, obraz.height)
  const rysuj = (rozmiar: number, kolo: boolean) => {
    const c = document.createElement('canvas')
    c.width = c.height = rozmiar
    const g = c.getContext('2d')!
    g.imageSmoothingQuality = 'high'
    if (kolo) {
      g.beginPath()
      g.arc(rozmiar / 2, rozmiar / 2, rozmiar / 2, 0, Math.PI * 2)
      g.clip()
    } else {
      g.fillStyle = '#fff'
      g.fillRect(0, 0, rozmiar, rozmiar)
    }
    g.drawImage(obraz, (obraz.width - bok) / 2, (obraz.height - bok) / 2, bok, bok, 0, 0, rozmiar, rozmiar)
    return c
  }
  return { strona: rysuj(MIN, false).toDataURL('image/jpeg', 0.9), mail: rysuj(144, true).toDataURL('image/png') }
}

export function ProfilStrony({ u, ustaw, zmienione }: Wspolne) {
  const poczatek = { ...u.profil, meet: u.meet }
  const [p, setP] = useState(poczatek)
  const [foto, setFoto] = useState<{ strona: string; mail: string } | null>(null)
  const [zleFoto, setZleFoto] = useState(false)
  const plik = useRef<HTMLInputElement>(null)
  const zmiany = !!foto || JSON.stringify(p) !== JSON.stringify(poczatek)
  useEffect(() => zmienione(zmiany), [zmiany, zmienione])
  const zapis = useZapis(async () => {
    const { meet, ...profil } = p
    let nowe = await wolaj<Ustawienia>('PATCH', '/rozmowy/ustawienia', { meet: meet.trim().replace(/[?#].*$/, ''), profil })
    if (foto) {
      const czysty = (v: string) => v.slice(v.indexOf(',') + 1)
      nowe = await wolaj<Ustawienia>('PUT', '/rozmowy/zdjecie', { strona: czysty(foto.strona), mail: czysty(foto.mail) })
      setFoto(null)
    }
    setP({ ...nowe.profil, meet: nowe.meet })
    ustaw(nowe)
  })
  const wybrany = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const nowe = await przytnij(f)
    setZleFoto(!nowe)
    if (nowe) setFoto(nowe)
  }
  const obraz = foto?.strona ?? (u.zdjecie ? `..${u.zdjecie}` : rafal)
  const pole = (k: keyof typeof p, etykieta: string, blad: string, reszta: object = {}) => (
    <Pole id={k} etykieta={etykieta} wartosc={p[k]} onZmiana={(v) => setP((s) => ({ ...s, [k]: v }))} blad={zapis.pola.includes(k) ? blad : undefined} {...reszta} />
  )
  const glowny = u.rodzaje.find((r) => r.publiczny) ?? u.rodzaje[0]
  return (
    <Tresc tytul="Profil" opis="Zdjęcie i dane na stronie oraz w mailach" blad={zapis.blad} przycisk={<Zapisz zmiany={zmiany} zapis={zapis} />}>
      <div className="profil-admina">
        <div className="kolumna odstep-l">
          <div className="zdjecie">
            <img src={obraz} alt="Twoje zdjęcie" />
            <div className="kolumna odstep-xs">
              <div><button type="button" className="maly" onClick={() => plik.current?.click()}>Zmień zdjęcie</button></div>
              <span className={zleFoto ? 'kolor-blad' : 'cichy'}>{zleFoto ? 'Wybierz JPG albo PNG, od 400 na 400 px' : 'JPG albo PNG, od 400 na 400 px'}</span>
              <input ref={plik} type="file" hidden accept="image/jpeg,image/png" onChange={(e) => void wybrany(e)} />
            </div>
          </div>
          {pole('imie', 'Imię i nazwisko', 'Wpisz imię i nazwisko')}
          {pole('podpis', 'Podpis pod nazwiskiem', 'Popraw podpis')}
          {pole('www', 'Strona www', 'Popraw adres strony', { typ: 'url' })}
          {pole('meet', 'Stały link Google Meet', 'Wklej link w postaci meet.google.com/abc-defg-hij', { przyklad: 'meet.google.com/', typ: 'url' })}
          <div className="pola">
            {pole('email', 'E-mail do powiadomień', 'Popraw adres e-mail', { typ: 'email' })}
            {pole('telefon', 'Telefon (opcjonalnie)', 'Popraw numer', { typ: 'tel', przyklad: '+48' })}
          </div>
        </div>
        <div className="kolumna odstep-xs podglad-profilu">
          <span className="cichy">Tak widzi to klient</span>
          <div className="panel-klienta">
            <div className="autor"><img className="awatar" src={obraz} alt="" /><div className="kolumna"><span className="wartosc">{p.imie}</span><span className="podtytul">{p.podpis}</span></div></div>
            {glowny && <div className="kolumna o-rozmowie"><h2 className="tytul">{glowny.nazwa}</h2><p>{glowny.opis}</p></div>}
          </div>
        </div>
      </div>
    </Tresc>
  )
}
