import { useEffect, useState } from 'react'
import App, { zRozmowy } from './App'
import { Ekran, Stan, poczatek, PROFIL, RODZAJ, ustawStrone, wczytaj } from './stan'
import { DZIS, ustawTerminarz } from './terminy'
import { Akcja, Uklad } from './ui'
import { BladHub, RozmowaZHub, hub } from './zrodlo'

const brakuje = (e: unknown) => {
  if (e instanceof BladHub && e.kod === 'BRAK') return null
  throw e
}

async function otworz(): Promise<{ start: Stan; z: string | null }> {
  const adres = new URLSearchParams(location.search)
  const cel = location.hash.slice(1)
  const zapis = wczytaj()
  const wAdresie = adres.get('r')
  const token = wAdresie ?? zapis.rezerwacja?.token ?? null
  const z = adres.get('z')
  const rozmowa: RozmowaZHub | null = token ? await hub.rozmowa(token).catch(brakuje) : null
  const t = await hub.terminy(rozmowa?.token ?? null)
  ustawTerminarz(t)
  ustawStrone(t)
  document.title = `${RODZAJ.nazwa}, ${PROFIL.imie}`
  if (rozmowa) {
    const s: Stan = { ...poczatek(true), ...zRozmowy(rozmowa) }
    const nowa: Stan = { ...poczatek(true), kontakt: s.kontakt, temat: s.temat, rozpoznane: s.rozpoznane, znaZgloszenie: !s.rozpoznane, poprzednia: rozmowa.token, forma: s.forma, osoba: s.osoba }
    if (rozmowa.status === 'odwolana') return { start: cel === 'nowy' ? nowa : { ...s, ekran: 'odwolana' }, z }
    if (rozmowa.data < DZIS) return { start: nowa, z }
    if (!rozmowa.mozna_zmienic) return { start: { ...s, ekran: 'dzien' }, z }
    const ekran: Ekran = cel === 'przeloz' || cel === 'odwolaj' ? cel : 'gotowe'
    return { start: { ...s, ekran, menu: cel === 'kalendarz', miesiac: ekran === 'przeloz' ? rozmowa.data.slice(0, 7) : s.miesiac, ...(ekran === 'przeloz' ? { data: null, godzina: null } : {}) }, z }
  }
  const kontakt = z ? await hub.zgloszenie(z).catch(brakuje) : null
  const bezRozmowy: Stan = { ...zapis, rezerwacja: null, blad: false, menu: false, sprawdzone: false }
  const kontynuacja = !token && !wAdresie && zapis.data && (cel === 'dane' || cel === 'inna')
  if (kontynuacja) return { start: { ...bezRozmowy, ekran: cel as Ekran }, z: kontakt ? z : null }
  return { start: kontakt ? { ...poczatek(true), kontakt: { ...kontakt, cel: '' }, forma: !kontakt.telefon && RODZAJ.formy.includes('meet') ? 'meet' : RODZAJ.formy[0] } : poczatek(false), z: kontakt ? z : null }
}

export function Start() {
  const [stan, setStan] = useState<{ start: Stan; z: string | null } | null>(null)
  const [blad, setBlad] = useState(false)
  const [proba, setProba] = useState(0)
  useEffect(() => {
    let wazne = true
    setBlad(false)
    otworz().then(
      (w) => {
        if (!wazne) return
        history.replaceState(null, '', `#${w.start.ekran}`)
        setStan(w)
      },
      (e) => {
        if (!wazne) return
        if (e instanceof BladHub && e.kod === 'WYLACZONE') location.replace(`https://${e.www ?? PROFIL.www}`)
        else setBlad(true)
      },
    )
    return () => {
      wazne = false
    }
  }, [proba])
  if (stan) return <App start={stan.start} z={stan.z} />
  return (
    <Uklad id="termin" laduje tytul="Wybierz termin" uklad="kalendarz"
      dol={<Akcja nazwa="Sprawdzam wolne terminy" wylaczony={!blad} blad={blad && 'Brak połączenia. Terminy nie są jeszcze widoczne.'} onClick={() => setProba((n) => n + 1)} />}
    />
  )
}
