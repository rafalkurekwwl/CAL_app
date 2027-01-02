import { dataKrotka, dataPelna, dzien, dzienBiernik, miesiac, miesiacMiejscownik, odmiana, plusMiesiace, tygodnie, wielka } from '../daty'
import { RODZAJ, WYPRZEDZENIE, opisRozmowy } from '../stan'
import { Akcja, Ikona, Uklad, Wybor } from '../ui'
import { DZIS, Dostepnosc, OSTATNI_MIESIAC, PIERWSZY_MIESIAC, WAZNA_DO, miesiacMaTerminy, najblizsze, wolneGodziny } from '../terminy'
import { EkranProps } from '../App'

export function Termin({ s, zmien, idz, wyslij, czeka, przeloz }: EkranProps & { przeloz?: () => void }) {
  const obecny = przeloz ? s.rezerwacja : null
  const d: Dostepnosc = { grudzienPelny: s.grudzienPelny, dodatkowe: s.dodatkowe, pomin: obecny }
  const tyg = tygodnie(s.miesiac)
  const pusty = !miesiacMaTerminy(tyg.flat(), d)
  const najblizszy = pusty ? najblizsze(DZIS, d, 1)[0] : undefined
  const godziny = s.data ? wolneGodziny(s.data, d) : []
  const wTymMiesiacu = s.data?.startsWith(s.miesiac)
  const brak = !WAZNA_DO
    ? `W ${miesiacMiejscownik(s.miesiac)} nie ma już wolnych godzin`
    : WAZNA_DO < DZIS
      ? `Oferta była ważna do ${dataKrotka(WAZNA_DO)}`
      : `Oferta jest ważna do ${dataKrotka(WAZNA_DO)}. Do tego dnia nie ma wolnych godzin`
  const najwczesniej = WAZNA_DO ? `Terminy do ${dataKrotka(WAZNA_DO)}, końca ważności oferty` : `Najwcześniej ${WYPRZEDZENIE} ${odmiana(WYPRZEDZENIE, 'godzinę', 'godziny', 'godzin')} od teraz`

  const inna = (
    <>Żadna godzina nie pasuje? <button type="button" className="link" onClick={() => idz('inna', { sprawdzone: false })}>Zaproponuj inną</button></>
  )
  const zostaw = <button type="button" className="link" onClick={() => idz('gotowe')}>Zostawiam termin bez zmian</button>

  const akcja = () => {
    if (pusty && najblizszy) return <Akcja nazwa={`Pokaż ${miesiac(najblizszy.data)}`} onClick={() => zmien({ miesiac: najblizszy.data.slice(0, 7), data: null, godzina: null })} />
    if (!s.data) return <Akcja nazwa="Wybierz dzień" wylaczony />
    if (!s.godzina) return <Akcja nazwa="Wybierz godzinę" wylaczony />
    const kiedy = `${dzienBiernik(s.data)}, ${s.godzina}`
    if (przeloz) return <Akcja nazwa={`Przekładam na ${kiedy}`} czeka={czeka} blad={s.blad && (s.komunikat ?? 'Brak połączenia. Obecny termin zostaje.')} onClick={() => wyslij(przeloz)} />
    return <Akcja nazwa={`Wybieram ${kiedy}`} onClick={() => idz('dane')} />
  }

  return (
    <Uklad
      id={s.ekran}
      krok={przeloz ? undefined : 1}
      nazwaKroku="Termin"
      tytul={przeloz ? 'Wybierz nowy termin' : 'Wybierz termin'}
      tytulTel={przeloz ? undefined : RODZAJ.nazwa}
      opis={pusty ? brak : przeloz ? 'Obecny zwolni się, gdy potwierdzisz zmianę' : najwczesniej}
      opisTel={pusty ? brak : obecny ? `Teraz: ${dzien(obecny.data)}, ${dataKrotka(obecny.data)}, ${obecny.godzina}` : opisRozmowy()}
      dopisek={obecny ? `Teraz: ${dzien(obecny.data)}, ${dataKrotka(obecny.data)}, ${obecny.godzina}` : opisRozmowy()}
      uklad="kalendarz"
      stopka={przeloz ? zostaw : inna}
      dol={akcja()}
    >
      <div className="kalendarz">
        <div className="wiersz">
          <span className="tekst-m" aria-live="polite">{wielka(miesiac(s.miesiac))} {s.miesiac.slice(0, 4)}</span>
          <div className="rzad">
            <button type="button" className="maly kwadrat" aria-label="Poprzedni miesiąc" disabled={s.miesiac === PIERWSZY_MIESIAC} onClick={() => zmien({ miesiac: plusMiesiace(s.miesiac, -1) })}><Ikona nazwa="lewo" grubosc={2} /></button>
            <button type="button" className="maly kwadrat" aria-label="Następny miesiąc" disabled={s.miesiac === OSTATNI_MIESIAC} onClick={() => zmien({ miesiac: plusMiesiace(s.miesiac, 1) })}><Ikona nazwa="prawo" grubosc={2} /></button>
          </div>
        </div>
        <div className="dni">
          {['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz'].map((n) => <span key={n} className="drobny dzien-tygodnia">{n}</span>)}
          {tyg.flat().map((k, i) => {
            if (!k) return <span key={`p${i}`} />
            const nr = Number(k.slice(8))
            const toObecny = obecny?.data === k ? ' obecny' : ''
            if (!wolneGodziny(k, d).length) return <span key={k} className={`dzien${toObecny}`}>{nr}</span>
            const jest = s.data === k
            return (
              <button key={k} type="button" className={`dzien${jest ? ' jest' : toObecny}`} aria-pressed={jest} aria-label={dataPelna(k)} onClick={() => zmien({ data: k, godzina: jest ? s.godzina : null })}>
                {nr}
              </button>
            )
          })}
        </div>
      </div>
      {pusty && najblizszy ? (
        <div className="kolumna odstep-2xs pod-kalendarzem">
          <span className="pytanie-termin">Najbliższy wolny termin</span>
          <span className="tytul">{dataPelna(najblizszy.data)}, {najblizszy.godzina}</span>
        </div>
      ) : (
        <div className="kolumna odstep-xs pod-kalendarzem">
          <span className="pytanie-termin" aria-live="polite">{s.data ? `Wolne godziny, ${dzien(s.data)} ${dataKrotka(s.data)}` : wTymMiesiacu ? '' : 'Wybierz dzień, a pokażę wolne godziny'}</span>
          {s.data && (
            <div className="godziny">
              {godziny.map((g) => <Wybor key={g} jest={s.godzina === g} onClick={() => zmien({ godzina: g })}>{g}</Wybor>)}
            </div>
          )}
        </div>
      )}
      <p className="cichy tylko-tel pod-godzinami">{przeloz ? zostaw : inna}</p>
    </Uklad>
  )
}
