import { useState } from 'react'
import { dataKrotka, dataPelna, dzien, dzienBiernik, koniec, plusDni, zakres } from '../daty'
import { Segment } from '../ui'
import { Tresc, useKopiuj } from './Admin'
import { Rozmowa, Ustawienia, Zadanie, wolaj } from './api'

type Filtr = 'nadchodzace' | 'minione' | 'odwolane'

const teraz = (u: Ustawienia) => `${u.dzis} ${u.teraz}`
const trwaDo = (r: Rozmowa) => `${r.data} ${koniec(r.godzina, r.minuty)}`
const kolejno = (a: Rozmowa, b: Rozmowa) => `${a.data} ${a.godzina}`.localeCompare(`${b.data} ${b.godzina}`)
export const nadchodzace = (lista: Rozmowa[], u: Ustawienia) => lista.filter((r) => r.status === 'umowiona' && trwaDo(r) > teraz(u)).sort(kolejno)

const CO: Record<string, string> = { potwierdzenie: 'Potwierdzenie', przypomnienie: 'Przypomnienie', przelozenie: 'Mail o nowym terminie', odwolanie: 'Mail o odwołaniu' }

function powod(kod: string | null): string {
  if (!kod) return 'spróbuj ponownie'
  if (kod === 'NOTION_BRAK_ROZMOW' || kod === 'NOTION_BRAK_DOSTEPU') return 'brak dostępu do bazy Rozmowy'
  if (kod.startsWith('NOTION')) return 'Notion nie odpowiada'
  if (kod === 'SMTP_BRAK') return 'poczta nie jest skonfigurowana w Hub'
  if (kod === 'SMTP_LOGOWANIE') return 'poczta odrzuca hasło'
  if (kod === 'SMTP_ODRZUCONY') return 'adres odrzucony'
  return 'brak połączenia z pocztą'
}

function opisBledu(z: Zadanie): string {
  if (z.rodzaj === 'notion') return `Nie ma wpisu w Notion, ${powod(z.blad)}`
  const kto = z.rodzaj === 'osoba' ? ' do drugiej osoby' : z.rodzaj === 'ciebie' ? ' do Ciebie' : ''
  return `${CO[z.typ] ?? 'Mail'}${kto} nie ${z.typ.startsWith('potw') || z.typ.startsWith('przyp') ? 'wyszło' : 'wyszedł'}, ${powod(z.blad)}`
}

function najblizsza(r: Rozmowa | undefined, dzis: string): string {
  if (!r) return 'Nie masz umówionych rozmów'
  if (r.data === dzis) return `Najbliższa dziś o ${r.godzina}`
  if (r.data === plusDni(dzis, 1)) return `Najbliższa jutro o ${r.godzina}`
  if (r.data < plusDni(dzis, 7)) return `Najbliższa ${dzien(r.data) === 'wtorek' ? 'we' : 'w'} ${dzienBiernik(r.data)} o ${r.godzina}`
  return `Najbliższa ${dataKrotka(r.data)} o ${r.godzina}`
}

const PUSTE: Record<Filtr, string> = { nadchodzace: 'Nowe rozmowy pojawią się tutaj', minione: 'Nie ma jeszcze zakończonych rozmów', odwolane: 'Nikt nie odwołał rozmowy' }

export function Rozmowy({ u, rozmowy, odswiez, wskazana }: { u: Ustawienia; rozmowy: Rozmowa[]; odswiez: () => Promise<void>; wskazana?: string }) {
  const cel = rozmowy.find((r) => r.id === wskazana)
  const [filtr, setFiltr] = useState<Filtr>(!cel ? 'nadchodzace' : cel.status === 'odwolana' ? 'odwolane' : trwaDo(cel) > teraz(u) ? 'nadchodzace' : 'minione')
  const [ponawiam, setPonawiam] = useState<string | null>(null)
  const [blad, setBlad] = useState(false)
  const [skopiowano, kopiuj] = useKopiuj()
  const przyszle = nadchodzace(rozmowy, u)
  const lista = filtr === 'nadchodzace' ? przyszle : rozmowy.filter((r) => (filtr === 'odwolane' ? r.status === 'odwolana' : r.status === 'umowiona' && trwaDo(r) <= teraz(u))).sort((a, b) => kolejno(b, a))
  const ponow = async (id: string) => {
    setPonawiam(id)
    setBlad(false)
    try {
      await wolaj('POST', `/rozmowy/${id}/ponow`)
      await odswiez()
    } catch {
      setBlad(true)
    }
    setPonawiam(null)
  }
  return (
    <Tresc
      tytul="Rozmowy"
      opis={najblizsza(przyszle[0], u.dzis)}
      blad={blad && 'Brak połączenia z Hub. Spróbuj ponownie.' || null}
      przycisk={<button type="button" className="glowna" onClick={() => kopiuj('strona', u.strona)}>{skopiowano ? 'Link skopiowany' : 'Kopiuj link do rezerwacji'}</button>}
    >
      <div className="kolumna odstep-l">
        <div className="filtr">
          <Segment<Filtr> opcje={[{ v: 'nadchodzace', nazwa: 'Nadchodzące' }, { v: 'minione', nazwa: 'Minione' }, { v: 'odwolane', nazwa: 'Odwołane' }]} wybrana={filtr} onWybor={setFiltr} />
        </div>
        <div className="lista-admina">
          {lista.map((r) => {
            const zle = r.zadania.find((z) => z.stan === 'blad')
            const szczegoly = [r.rodzaj, r.forma === 'meet' ? `Google Meet${r.osoba ? ', 3 osoby' : ''}` : r.kontakt.telefon, filtr === 'odwolane' && r.powod].filter(Boolean).join(', ')
            return (
              <div key={r.id} className={`pozycja-listy${r.id === wskazana ? ' wskazana' : ''}`} ref={r.id === wskazana ? (el) => el?.scrollIntoView({ block: 'center' }) : undefined}>
                <div className="kolumna odstep-3xs kiedy"><span className="wartosc">{dataPelna(r.data)}</span><span className="cichy">{zakres(r.godzina, r.minuty)}</span></div>
                <div className="kolumna odstep-3xs reszta">
                  <span className="wartosc">{r.test && '[Test] '}{[r.kontakt.imie, r.kontakt.firma].filter(Boolean).join(', ')}</span>
                  <span className={zle ? 'kolor-blad' : 'cichy'}>{zle ? opisBledu(zle) : szczegoly}</span>
                </div>
                {r.notion_url && <a className="link-admina" href={r.notion_url} target="_blank" rel="noreferrer">Notion</a>}
                {zle ? <button type="button" className="maly pelny" disabled={ponawiam === r.id} onClick={() => void ponow(r.id)}>{ponawiam === r.id ? 'Ponawiam' : 'Ponów'}</button>
                  : r.mozna_zmienic && <a className="maly" href={`${u.strona}?r=${r.token}`} target="_blank" rel="noreferrer">Zmień</a>}
              </div>
            )
          })}
          {!lista.length && <div className="pozycja-listy cichy">{PUSTE[filtr]}</div>}
        </div>
      </div>
    </Tresc>
  )
}
