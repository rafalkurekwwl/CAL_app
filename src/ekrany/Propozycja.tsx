import { Akcja, Pole, PolaKontaktu, Segment, Tabela, Uklad, Wybor, pokazBlad } from '../ui'
import { PORY, PROFIL, RODZAJ, bledyKontaktu } from '../stan'
import { EkranProps } from '../App'

const DNI = [
  { nr: 1, skrot: 'Pon', nazwa: 'poniedziałek' },
  { nr: 2, skrot: 'Wt', nazwa: 'wtorek' },
  { nr: 3, skrot: 'Śr', nazwa: 'środa' },
  { nr: 4, skrot: 'Czw', nazwa: 'czwartek' },
  { nr: 5, skrot: 'Pt', nazwa: 'piątek' },
]

export function InnaGodzina({ s, zmien, czeka, zaproponuj, wroc }: EkranProps & { zaproponuj: () => void; wroc: () => void }) {
  const k = s.kontakt
  const bladDni = s.sprawdzone && !s.dni.length
  const bladPory = s.sprawdzone && !s.pora
  const bledy = s.sprawdzone ? bledyKontaktu(k, 'telefon') : {}
  const dane = <>Dane wykorzystam do odpowiedzi. <a className="link" href={`https://${PROFIL.www}`} target="_blank" rel="noreferrer">Polityka prywatności</a></>

  const dalej = () => {
    if (!s.dni.length || !s.pora || Object.keys(bledyKontaktu(k, 'telefon')).length) {
      zmien({ sprawdzone: true })
      pokazBlad()
      return
    }
    zaproponuj()
  }

  return (
    <Uklad id="inna" tytul="Kiedy Ci pasuje?" opis="Odpowiem mailem w ciągu 24 godzin" wstecz={{ nazwa: 'Kalendarz', onClick: wroc }} stopka={dane}
      dol={<Akcja nazwa="Wysyłam propozycję" zwykla czeka={czeka} blad={s.blad && (s.komunikat ?? 'Brak połączenia. Propozycja nie została wysłana.')} onClick={dalej} prawo={dane} />}
    >
      <div className="kolumna odstep-l">
      <div className="kolumna odstep-xs" role="group">
        <span className={bladDni ? 'kolor-blad' : undefined}>{bladDni ? 'Wybierz przynajmniej jeden dzień' : 'Dni, możesz wybrać kilka'}</span>
        <div className="rzad">
          {DNI.map((d) => {
            const jest = s.dni.includes(d.nr)
            return <Wybor key={d.nr} jest={jest} onClick={() => zmien({ dni: jest ? s.dni.filter((n) => n !== d.nr) : [...s.dni, d.nr].sort() })}>{d.skrot}</Wybor>
          })}
        </div>
      </div>
      <div className="kolumna odstep-xs" role="group">
        <span className={bladPory ? 'kolor-blad' : undefined}>{bladPory ? 'Wybierz porę dnia' : 'Pora dnia'}</span>
        <Segment opcje={PORY.map((p) => ({ v: p, nazwa: p }))} wybrana={s.pora} onWybor={(pora) => zmien({ pora })} />
      </div>
      </div>
      <div className="pola">
        <PolaKontaktu k={k} bledy={bledy} onZmiana={(kontakt) => zmien({ kontakt })} />
        <Pole id="inna-uwagi" cale etykieta="Coś jeszcze? (opcjonalnie)" przyklad="Np. konkretna data albo godzina" wartosc={s.uwagi} onZmiana={(uwagi) => zmien({ uwagi })} />
      </div>
    </Uklad>
  )
}

export function Wyslana({ s }: EkranProps) {
  const wiersze: [string, string][] = [
    ['Dni', DNI.filter((d) => s.dni.includes(d.nr)).map((d) => d.nazwa).join(', ')],
    ['Pora', s.pora ?? ''],
    ['Rozmowa', `${RODZAJ.minuty} minut`],
  ]
  return (
    <Uklad
      id="wyslana"
      tytul="Mam Twoją propozycję"
      opis={`W ciągu 24 godzin wyślę termin na ${s.kontakt.email}`}
      stopka="Możesz zamknąć tę stronę"
      mocny
      dol={<Akcja nazwa="Wracam na stronę" href={`https://${PROFIL.www}`} />}
    >
      <Tabela wiersze={wiersze} />
    </Uklad>
  )
}
