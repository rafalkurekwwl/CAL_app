import { useEffect, useRef, useState } from 'react'
import { dataKrotka, dataPelna, plusDni, zakres } from '../daty'
import { Akcja, Fakty, Kropki, Potwierdzone, Uklad } from '../ui'
import { LINK_MEET, POWODY, PROFIL, RODZAJ } from '../stan'
import { DZIS, TERAZ } from '../terminy'
import { kiedyPrzypomniec, opisPrzypomnienia } from '../../maile/przypomnienie'
import { linkGoogle, linkOutlook, pobierzIcs } from '../kalendarz'
import { EkranProps } from '../App'

function useKopiuj(): [boolean, (v: string) => void] {
  const [ok, setOk] = useState(false)
  const zegar = useRef(0)
  useEffect(() => () => clearTimeout(zegar.current), [])
  return [ok, async (v) => {
    try {
      await navigator.clipboard.writeText(v)
    } catch {
      return
    }
    setOk(true)
    clearTimeout(zegar.current)
    zegar.current = window.setTimeout(() => setOk(false), 2000)
  }]
}

export function Gotowe({ s, zmien, idz }: EkranProps) {
  const [skopiowano, kopiuj] = useKopiuj()
  const pole = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!s.menu) return
    const klik = (e: PointerEvent) => !pole.current?.contains(e.target as Node) && zmien({ menu: false })
    const klawisz = (e: KeyboardEvent) => e.key === 'Escape' && zmien({ menu: false })
    document.addEventListener('pointerdown', klik)
    document.addEventListener('keydown', klawisz)
    return () => {
      document.removeEventListener('pointerdown', klik)
      document.removeEventListener('keydown', klawisz)
    }
  }, [s.menu, zmien])

  const r = s.rezerwacja
  if (!r) return null
  const k = s.kontakt
  const meet = r.forma === 'meet'
  const zmiana = dataKrotka(plusDni(r.data, -1))
  const przypomnienie = r.przypomnienie !== undefined ? (r.przypomnienie === 'piatek' ? 'W piątek' : r.przypomnienie ? 'Dzień wcześniej' : '') : opisPrzypomnienia(r.data, kiedyPrzypomniec(r.data, { data: DZIS, godzina: TERAZ }))
  const kroki = [
    ...(przypomnienie ? [['Przypomnienie', przypomnienie === 'W piątek' ? 'Przyjdzie mailem w piątek' : 'Przyjdzie mailem dzień przed rozmową']] : []),
    ['Przygotowanie', 'Czytam Twoje odpowiedzi i oglądam stronę'],
    ['Rozmowa', meet ? `Łączymy się przez link o ${r.godzina}` : PROFIL.telefon ? `Dzwonię o ${r.godzina} z numeru ${PROFIL.telefon}` : `Dzwonię o ${r.godzina}`],
  ]
  const zamknij = () => zmien({ menu: false })

  return (
    <Uklad
      id="gotowe"
      krok={3}
      nazwaKroku="Gotowe"
      tytul={s.przelozony ? 'Termin przełożony' : 'Rozmowa umówiona'}
      opis={`Potwierdzenie przyjdzie na ${k.email}`}
      stopka="Możesz zamknąć tę stronę. Wszystko masz w mailu."
      panel={<Fakty termin={r} forma={r.forma} osoba={r.osoba} status="potwierdzony" />}
      dol={
        <>
          <div className="wiersz pod-linia">
            <div className="kolumna">
              <span className="podpowiedz">Zmiana planów</span>
              <span className="wartosc"><span className="tylko-komp">Do końca dnia {zmiana}</span><span className="tylko-tel">Do {zmiana}</span></span>
            </div>
            <div className="rzad">
              <button type="button" className="maly" onClick={() => idz('przeloz', { data: null, godzina: null, miesiac: r.data.slice(0, 7) })}>Przełóż</button>
              <button type="button" className="maly" onClick={() => idz('odwolaj', { powod: null })}>Odwołaj</button>
            </div>
          </div>
          <div ref={pole} className="akcja-pole">
            <Akcja
              nazwa="Dodaj do kalendarza"
              rozwiniete={s.menu}
              onClick={() => zmien({ menu: !s.menu })}
              menu={s.menu && (
                <div className="menu">
                  <a href={linkGoogle(r, k)} target="_blank" rel="noreferrer" onClick={zamknij}>Google</a>
                  <a href={linkOutlook(r, k)} target="_blank" rel="noreferrer" onClick={zamknij}>Outlook</a>
                  <button type="button" onClick={() => { pobierzIcs(r, k); zamknij() }}>Apple i inne, plik .ics</button>
                </div>
              )}
            />
          </div>
        </>
      }
    >
      <div className="ramka wierszami">
        <div className="wiersz tylko-tel">
          <div className="kolumna odstep-3xs"><span className="podpowiedz">{dataPelna(r.data)}</span><span className="tekst-m">{zakres(r.godzina, RODZAJ.minuty)}</span></div>
          <Potwierdzone rozmiar={24} />
        </div>
        <div className="wiersz pierwszy">
          <div className="kolumna odstep-3xs">
            <span className="podpowiedz">{meet ? 'Link do rozmowy' : 'Zadzwonię na numer'}</span>
            <span className="tekst-m">{meet ? LINK_MEET : k.telefon}</span>
          </div>
          {meet ? (
            <button type="button" className="maly" onClick={() => kopiuj(`https://${LINK_MEET}`)}>{skopiowano ? 'Skopiowano' : 'Kopiuj'}</button>
          ) : (
            <button type="button" className="maly" onClick={() => idz('popraw')}>Zmień</button>
          )}
        </div>
      </div>
      <div className="kolumna odstep-l co-dalej">
        <span className="tekst-m">Co dalej</span>
        {kroki.map(([n, o], i) => (
          <div key={n} className="krok">
            <span className="numer">{i + 1}</span>
            <div className="kolumna"><span className="tekst-c zbity">{n}</span><span className="drobny jasny">{o}</span></div>
          </div>
        ))}
      </div>
    </Uklad>
  )
}

export function Odwolaj({ s, zmien, idz, wyslij, czeka, odwolaj }: EkranProps & { odwolaj: () => void }) {
  const r = s.rezerwacja
  if (!r) return null
  return (
    <Uklad
      id="odwolaj"
      tytul="Odwołać rozmowę?"
      opisTel={`${dataPelna(r.data)}, ${r.godzina}`}
      wstecz={{ nazwa: 'Zostaw', onClick: () => idz('gotowe') }}
      stopka="Powód możesz pominąć"
      panel={<Fakty termin={r} forma={r.forma} osoba={r.osoba} status="potwierdzony" />}
      dol={<Akcja nazwa="Odwołuję rozmowę" odwolanie czeka={czeka} blad={s.blad && (s.komunikat ?? 'Brak połączenia. Rozmowa nie jest odwołana.')} onClick={() => wyslij(odwolaj)} />}
    >
      <div className="ramka wiersz">
        <div className="kolumna"><span className="tekst-c">Pasuje inny dzień?</span><span className="drobny">Twoje odpowiedzi zostają</span></div>
        <button type="button" className="maly" onClick={() => idz('przeloz', { data: null, godzina: null, miesiac: r.data.slice(0, 7) })}>Przełóż</button>
      </div>
      <Kropki pytanie="Co się zmieniło? (opcjonalnie)" opcje={POWODY} wybrana={s.powod} onWybor={(powod) => zmien({ powod })} />
    </Uklad>
  )
}

export function Odwolana({ s, nowy }: EkranProps & { nowy: () => void }) {
  const r = s.rezerwacja
  if (!r) return null
  return (
    <Uklad
      id="odwolana"
      tytul="Rozmowa odwołana"
      opis={`Potwierdzenie przyjdzie na ${s.kontakt.email}`}
      stopka="Możesz zamknąć tę stronę"
      panel={<Fakty termin={r} forma={r.forma} osoba={r.osoba} status="odwolana" />}
      dol={<Akcja nazwa="Wybieram nowy termin" onClick={nowy} />}
    >
      <div className="ramka kolumna"><span className="tekst-c">Temat wróci? Wybierz nowy termin</span><span className="drobny">Zachowam Twoje odpowiedzi, więc zajmie to chwilę</span></div>
    </Uklad>
  )
}

export function DzienRozmowy({ s }: EkranProps) {
  const [skopiowano, kopiuj] = useKopiuj()
  const r = s.rezerwacja
  if (!r) return null
  const meet = r.forma === 'meet'
  return (
    <Uklad
      id="dzien"
      tytul={`Rozmawiamy dziś o ${r.godzina}`}
      opis={PROFIL.telefon ? 'Coś wypadło? Napisz SMS, a ustalimy nowy termin' : 'Coś wypadło? Odpowiedz na mail z potwierdzeniem'}
      stopka="Zmiana przez stronę była możliwa do końca wczorajszego dnia"
      panel={<Fakty termin={r} forma={r.forma} osoba={r.osoba} status="potwierdzony" />}
      dol={
        meet ? <Akcja nazwa="Dołączam do rozmowy" href={`https://${LINK_MEET}`} />
          : PROFIL.telefon ? <Akcja nazwa={skopiowano ? 'Numer skopiowany' : 'Kopiuję numer'} onClick={() => kopiuj(PROFIL.telefon)} />
            : <Akcja nazwa="Wracam na stronę" href={`https://${PROFIL.www}`} />
      }
    >
      <div className="ramka wierszami">
        <div className="kolumna odstep-3xs"><span className="podpowiedz">{meet ? 'Link do rozmowy' : 'Zadzwonię na numer'}</span><span className="tekst-m">{meet ? LINK_MEET : s.kontakt.telefon}</span></div>
        {PROFIL.telefon && <div className="kolumna odstep-3xs"><span className="podpowiedz">Mój numer</span><span className="tekst-m">{PROFIL.telefon}</span></div>}
      </div>
    </Uklad>
  )
}
