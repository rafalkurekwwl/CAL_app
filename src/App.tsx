import { useCallback, useEffect, useRef, useState } from 'react'
import { COS_INNEGO, Ekran, Kontakt, RODZAJ, RODZAJ_Z_ADRESU, Stan, poczatek, ustawStrone, wczytaj, zakryte, zapisz } from './stan'
import { BladHub, HUB, RozmowaZHub, hub } from './zrodlo'
import { Testy } from './Testy'
import { ustawTerminarz } from './terminy'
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

const KOMUNIKATY: Record<string, string> = {
  MA_ROZMOWE: 'Ten e-mail ma już umówioną rozmowę. Zmienisz ją w mailu z potwierdzeniem.',
  ZA_DUZO: 'Za dużo prób. Spróbuj ponownie za godzinę.',
  ZA_POZNO: 'Tej rozmowy nie da się już zmienić. Odpowiedz na mail z potwierdzeniem.',
  NIEPOPRAWNE_DANE: 'Sprawdź dane i spróbuj ponownie.',
}

export const zRozmowy = (r: RozmowaZHub): Partial<Stan> => ({
  data: r.data,
  godzina: r.godzina,
  forma: r.forma,
  osoba: r.osoba,
  temat: r.temat,
  rozpoznane: r.rozpoznane,
  kontakt: { ...r.kontakt, cel: '' },
  klucz: null,
  rezerwacja: { data: r.data, godzina: r.godzina, forma: r.forma, osoba: r.osoba, uid: r.uid, wersja: r.wersja, token: r.token, przypomnienie: r.przypomnienie },
})

const odswiez = async (token: string | null) => {
  const t = await hub.terminy(token)
  ustawTerminarz(t)
  ustawStrone(t)
}

export default function App({ start, z = null }: { start?: Stan; z?: string | null }) {
  const [s, setS] = useState<Stan>(() => {
    if (start) return start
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
    if (HUB) return gotowe()
    setCzeka(true)
    setS((p) => ({ ...p, blad: false }))
    zegar.current = window.setTimeout(() => {
      setCzeka(false)
      if (biezacy.current.brakSieci) setS((p) => ({ ...p, brakSieci: false, blad: true }))
      else gotowe()
    }, 600)
  }

  const wHub = async (praca: () => Promise<Partial<Stan> | void>) => {
    setCzeka(true)
    setS((p) => ({ ...p, blad: false, komunikat: null }))
    try {
      const z = await praca()
      if (z) setS((p) => ({ ...p, sprawdzone: false, menu: false, ...z }))
    } catch (e) {
      const kod = e instanceof BladHub ? e.kod : 'SIEC'
      if (kod === 'ZAJETE') {
        await odswiez(biezacy.current.rezerwacja?.token ?? biezacy.current.poprzednia).catch(() => undefined)
        setS((p) => ({ ...p, sprawdzone: false, ekran: 'zajety' }))
      } else setS((p) => ({ ...p, blad: true, komunikat: KOMUNIKATY[kod] ?? null }))
    } finally {
      setCzeka(false)
    }
  }
  const umowWHub = (data: string | null, godzina: string | null) => {
    const p = biezacy.current
    if (!data || !godzina) return
    const token = p.rezerwacja?.token
    const klucz = p.klucz ?? crypto.randomUUID()
    setS((v) => ({ ...v, klucz, data, godzina }))
    void wHub(async () => {
      const temat = p.znaZgloszenie || !RODZAJ.wstepna ? p.temat : p.sklania === COS_INNEGO ? p.kontakt.cel : p.sklania
      const r = token && p.ekran !== 'dane'
        ? await hub.zmien(token, { data, godzina })
        : await hub.umow({ klucz: `${klucz}-${data}-${godzina.replace(':', '')}`, data, godzina, forma: p.forma, kontakt: p.kontakt, temat: temat ?? '', osoba: p.forma === 'meet' ? p.osoba : null, z, r: p.poprzednia, rodzaj: RODZAJ_Z_ADRESU })
      const zHub = zRozmowy(r)
      return { ...zHub, kontakt: token || zakryte(p.kontakt.email) || zakryte(p.kontakt.telefon) ? zHub.kontakt : { ...p.kontakt, cel: '' }, ekran: 'gotowe', przelozony: !!token }
    })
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
  const umowNa = HUB ? umowWHub : zarezerwuj
  const umow = () => umowNa(biezacy.current.data, biezacy.current.godzina)
  const odwolaj = () => {
    const r = biezacy.current.rezerwacja
    if (!HUB || !r?.token) return idz('odwolana')
    void wHub(async () => {
      await hub.odwolaj(r.token!, biezacy.current.powod)
      return { ekran: 'odwolana' }
    })
  }
  const zaproponuj = () => {
    if (!HUB) return wyslij(() => idz('wyslana'))
    const p = biezacy.current
    void wHub(async () => {
      await hub.propozycja({ kontakt: p.kontakt, dni: p.dni, pora: p.pora, uwagi: p.uwagi, z, r: p.poprzednia, rodzaj: RODZAJ_Z_ADRESU })
      return { ekran: 'wyslana' }
    })
  }
  const zapiszKontakt = (kontakt: Kontakt) => {
    const token = biezacy.current.rezerwacja?.token
    if (!HUB || !token) return idz(biezacy.current.rezerwacja ? 'gotowe' : 'dane', { kontakt })
    void wHub(async () => ({ ...zRozmowy(await hub.zmien(token, { kontakt })), ekran: 'gotowe' }))
  }
  const zmienTermin = HUB ? s.ekran === 'przeloz' && !s.data : false
  useEffect(() => {
    if (zmienTermin) void odswiez(biezacy.current.rezerwacja?.token ?? null).then(() => setPokaz((n) => n + 1), () => undefined)
  }, [zmienTermin])

  const wspolne: EkranProps = { s, zmien, idz, wyslij, czeka }
  const nowy = () => {
    const token = biezacy.current.rezerwacja?.token ?? null
    setS((p) => ({ ...poczatek(p.znaZgloszenie), kontakt: p.kontakt, temat: p.temat, rozpoznane: p.rozpoznane, sklania: p.sklania, forma: p.forma, osoba: p.osoba, grudzienPelny: p.grudzienPelny, poprzednia: p.rezerwacja?.token ?? null }))
    if (HUB) void odswiez(token).then(() => setPokaz((n) => n + 1), () => undefined)
  }

  return (
    <>
      <div key={pokaz}>
        {s.ekran === 'termin' && <Termin key="termin" {...wspolne} />}
        {s.ekran === 'przeloz' && <Termin key="przeloz" {...wspolne} przeloz={umow} />}
        {s.ekran === 'inna' && <InnaGodzina {...wspolne} zaproponuj={zaproponuj} wroc={() => idz('termin')} />}
        {s.ekran === 'wyslana' && <Wyslana {...wspolne} />}
        {s.ekran === 'dane' && <Dane {...wspolne} umow={umow} />}
        {s.ekran === 'popraw' && <Popraw {...wspolne} zapiszKontakt={zapiszKontakt} />}
        {s.ekran === 'zajety' && <Zajety {...wspolne} umow={umowNa} />}
        {s.ekran === 'gotowe' && <Gotowe {...wspolne} />}
        {s.ekran === 'odwolaj' && <Odwolaj {...wspolne} odwolaj={odwolaj} />}
        {s.ekran === 'odwolana' && <Odwolana {...wspolne} nowy={nowy} />}
        {s.ekran === 'dzien' && <DzienRozmowy {...wspolne} />}
      </div>
      {!HUB && <Testy
        s={s}
        zmien={zmien}
        ustaw={(stan) => {
          clearTimeout(zegar.current)
          setCzeka(false)
          setS(stan)
          setPokaz((n) => n + 1)
        }}
      />}
    </>
  )
}
