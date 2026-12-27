import { useCallback, useEffect, useRef, useState } from 'react'
import { Ekran, Stan, poczatek, wczytaj, zapisz } from './stan'
import { Testy } from './Testy'
import { Termin } from './ekrany/Termin'
import { InnaGodzina, Wyslana } from './ekrany/Propozycja'
import { Dane, Popraw, Zajety } from './ekrany/Dane'
import { DzienRozmowy, Gotowe, Odwolaj, Odwolana } from './ekrany/Rezerwacja'

export interface EkranProps {
  s: Stan
  zmien: (z: Partial<Stan>) => void
  idz: (e: Ekran, z?: Partial<Stan>) => void
  wyslij: (gotowe: () => void) => void
  czeka: boolean
}

const EKRANY: Ekran[] = ['termin', 'inna', 'wyslana', 'dane', 'popraw', 'zajety', 'gotowe', 'przeloz', 'odwolaj', 'odwolana', 'dzien']
const PO_REZERWACJI: Ekran[] = ['gotowe', 'przeloz', 'odwolaj', 'odwolana', 'dzien']

function dozwolony(e: Ekran, s: Stan): Ekran {
  if (s.ekran === 'odwolana' && s.rezerwacja) return 'odwolana'
  if (s.rezerwacja) return PO_REZERWACJI.includes(e) && e !== 'odwolana' ? e : e === 'popraw' ? e : 'gotowe'
  if (PO_REZERWACJI.includes(e)) return 'termin'
  if (e === 'wyslana' || e === 'zajety') return s.ekran === e ? e : 'termin'
  if ((e === 'dane' || e === 'popraw') && !(s.data && s.godzina)) return 'termin'
  return e
}

const zAdresu = () => EKRANY.find((e) => `#${e}` === window.location.hash)
const nowyUid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export default function App() {
  const [s, setS] = useState<Stan>(() => {
    const zapis = wczytaj()
    return { ...zapis, ekran: dozwolony(zAdresu() ?? zapis.ekran, zapis), menu: false }
  })
  const [czeka, setCzeka] = useState(false)
  const [pokaz, setPokaz] = useState(0)
  const zegar = useRef(0)
  const biezacy = useRef(s)
  biezacy.current = s

  const zmien = useCallback((z: Partial<Stan>) => setS((p) => ({ ...p, blad: false, ...z })), [])
  const idz = useCallback((ekran: Ekran, z: Partial<Stan> = {}) => setS((p) => ({ ...p, blad: false, sprawdzone: false, menu: false, ...z, ekran })), [])

  useEffect(() => zapisz(s), [s])
  useEffect(() => {
    if (zAdresu() === s.ekran) return
    if (window.location.hash) window.location.hash = s.ekran
    else window.history.replaceState(null, '', `#${s.ekran}`)
  }, [s.ekran])
  useEffect(() => {
    const zmianaAdresu = () => {
      const cel = zAdresu()
      const p = biezacy.current
      if (!cel || cel === p.ekran) return
      const ekran = dozwolony(cel, p)
      clearTimeout(zegar.current)
      setCzeka(false)
      if (ekran !== cel) window.history.replaceState(null, '', `#${ekran}`)
      setS({ ...p, ekran, blad: false, sprawdzone: false, menu: false })
    }
    window.addEventListener('hashchange', zmianaAdresu)
    return () => window.removeEventListener('hashchange', zmianaAdresu)
  }, [])

  const wyslij = (gotowe: () => void) => {
    setCzeka(true)
    setS((p) => ({ ...p, blad: false }))
    zegar.current = window.setTimeout(() => {
      setCzeka(false)
      if (biezacy.current.brakSieci) setS((p) => ({ ...p, brakSieci: false, blad: true }))
      else gotowe()
    }, 600)
  }

  const zarezerwuj = (data: string | null, godzina: string | null) =>
    setS((p) => {
      if (!data || !godzina) return p
      const wspolne = { ...p, data, godzina, blad: false, sprawdzone: false, menu: false }
      if (p.ktosZajmie) return { ...wspolne, ktosZajmie: false, ekran: 'zajety', dodatkowe: [...p.dodatkowe, { data, godzina }] }
      const r = p.rezerwacja
      return {
        ...wspolne,
        ekran: 'gotowe',
        przelozony: !!r,
        rezerwacja: r ? { ...r, data, godzina, wersja: r.wersja + 1 } : { data, godzina, forma: p.forma, osoba: p.forma === 'meet' ? p.osoba : null, uid: nowyUid(), wersja: 0 },
      }
    })
  const umow = () => zarezerwuj(biezacy.current.data, biezacy.current.godzina)

  const wspolne: EkranProps = { s, zmien, idz, wyslij, czeka }
  const nowy = () => setS((p) => ({ ...poczatek(p.znaZgloszenie), kontakt: p.kontakt, temat: p.temat, rozpoznane: p.rozpoznane, sklania: p.sklania, forma: p.forma, osoba: p.osoba, grudzienPelny: p.grudzienPelny }))

  return (
    <>
      <div key={pokaz}>
        {s.ekran === 'termin' && <Termin key="termin" {...wspolne} />}
        {s.ekran === 'przeloz' && <Termin key="przeloz" {...wspolne} przeloz={umow} />}
        {s.ekran === 'inna' && <InnaGodzina {...wspolne} />}
        {s.ekran === 'wyslana' && <Wyslana {...wspolne} />}
        {s.ekran === 'dane' && <Dane {...wspolne} umow={umow} />}
        {s.ekran === 'popraw' && <Popraw {...wspolne} />}
        {s.ekran === 'zajety' && <Zajety {...wspolne} umow={zarezerwuj} />}
        {s.ekran === 'gotowe' && <Gotowe {...wspolne} />}
        {s.ekran === 'odwolaj' && <Odwolaj {...wspolne} odwolaj={() => idz('odwolana')} />}
        {s.ekran === 'odwolana' && <Odwolana {...wspolne} nowy={nowy} />}
        {s.ekran === 'dzien' && <DzienRozmowy {...wspolne} />}
      </div>
      <Testy
        s={s}
        zmien={zmien}
        ustaw={(stan) => {
          clearTimeout(zegar.current)
          setCzeka(false)
          setS(stan)
          setPokaz((n) => n + 1)
        }}
      />
    </>
  )
}
