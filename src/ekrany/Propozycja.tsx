import { wielka } from '../daty'
import { Akcja, Pole, Uklad, Wybor, pokazBlad } from '../ui'
import { PORY, poprawnyEmail } from '../stan'
import { EkranProps } from '../App'

const DNI = [
  { nr: 1, skrot: 'Pon', nazwa: 'poniedziałek' },
  { nr: 2, skrot: 'Wt', nazwa: 'wtorek' },
  { nr: 3, skrot: 'Śr', nazwa: 'środa' },
  { nr: 4, skrot: 'Czw', nazwa: 'czwartek' },
  { nr: 5, skrot: 'Pt', nazwa: 'piątek' },
]

export function InnaGodzina({ s, zmien, idz, wyslij, czeka }: EkranProps) {
  const k = s.kontakt
  const bladDni = s.sprawdzone && !s.dni.length
  const bladPory = s.sprawdzone && !s.pora
  const bladImie = s.sprawdzone && !k.imie.trim() ? 'Wpisz imię i nazwisko' : undefined
  const bladEmail = s.sprawdzone && !poprawnyEmail(k.email) ? (k.email.trim() ? 'Popraw adres e-mail' : 'Wpisz e-mail służbowy') : undefined
  const dane = <>Dane wykorzystam do odpowiedzi. <a className="link" href="https://rafalkurek.pl" target="_blank" rel="noreferrer">Polityka prywatności</a></>

  const dalej = () => {
    if (!s.dni.length || !s.pora || !k.imie.trim() || !poprawnyEmail(k.email)) {
      zmien({ sprawdzone: true })
      pokazBlad()
      return
    }
    wyslij(() => idz('wyslana'))
  }

  return (
    <Uklad id="inna" tytul="Kiedy Ci pasuje?" opis="Odpowiem mailem w ciągu 24 godzin" wstecz={{ nazwa: 'Kalendarz', onClick: () => idz('termin') }} stopka={dane}>
      <div className="kolumna odstep-xs" role="group">
        <span className={bladDni ? 'kolor-blad' : 'cichy'}>{bladDni ? 'Wybierz przynajmniej jeden dzień' : 'Dni, możesz wybrać kilka'}</span>
        <div className="rzad">
          {DNI.map((d) => {
            const jest = s.dni.includes(d.nr)
            return <Wybor key={d.nr} jest={jest} onClick={() => zmien({ dni: jest ? s.dni.filter((n) => n !== d.nr) : [...s.dni, d.nr].sort() })}>{d.skrot}</Wybor>
          })}
        </div>
      </div>
      <div className="kolumna odstep-xs" role="group">
        <span className={bladPory ? 'kolor-blad' : 'cichy'}>{bladPory ? 'Wybierz porę dnia' : 'Pora dnia'}</span>
        <div className="rzad">{PORY.map((p) => <Wybor key={p} jest={s.pora === p} onClick={() => zmien({ pora: p })}>{p}</Wybor>)}</div>
      </div>
      <div className="pola">
        <Pole id="inna-imie" etykieta="Imię i nazwisko" auto="name" wartosc={k.imie} blad={bladImie} onZmiana={(imie) => zmien({ kontakt: { ...k, imie } })} />
        <Pole id="inna-email" etykieta="E-mail służbowy" typ="email" auto="email" wartosc={k.email} blad={bladEmail} onZmiana={(email) => zmien({ kontakt: { ...k, email } })} />
      </div>
      <Pole id="inna-uwagi" etykieta="Coś jeszcze? (opcjonalnie)" przyklad="Np. konkretna data albo godzina" wartosc={s.uwagi} onZmiana={(uwagi) => zmien({ uwagi })} />
      <Akcja nazwa="Wysyłam propozycję" zwykla czeka={czeka} blad={s.blad && 'Brak połączenia. Propozycja nie została wysłana.'} onClick={dalej} prawo={dane} />
    </Uklad>
  )
}

export function Wyslana({ s }: EkranProps) {
  const wiersze = [
    ['Dni', wielka(DNI.filter((d) => s.dni.includes(d.nr)).map((d) => d.nazwa).join(', '))],
    ['Pora', s.pora ?? ''],
    ['Rozmowa', '15 minut'],
  ]
  return (
    <Uklad
      id="wyslana"
      tytul="Mam Twoją propozycję"
      opis={`W ciągu 24 godzin wyślę konkretny termin na ${s.kontakt.email}`}
      stopka="Możesz zamknąć tę stronę"
      razem={
        <div className="ramka wierszami">
          {wiersze.map(([n, w]) => <div key={n} className="wiersz tekst-m"><span className="cichy">{n}</span><span>{w}</span></div>)}
        </div>
      }
    >
      <Akcja nazwa="Wracam na stronę" href="https://rafalkurek.pl" />
    </Uklad>
  )
}
