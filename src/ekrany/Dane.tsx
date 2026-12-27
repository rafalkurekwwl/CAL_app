import { useEffect, useState } from 'react'
import { dataPelna, dzienBiernik, zakres } from '../daty'
import { Akcja, Fakty, Pole, Potwierdzone, Rozwijane, Segment, Uklad, Wybor, pokazBlad } from '../ui'
import { DZIS, najblizsze } from '../terminy'
import { Forma, Kontakt, TEMATY, bledyKontaktu, pasujeZgloszenie, poprawnyEmail } from '../stan'
import { EkranProps } from '../App'

const ILE = ['', 'jedno pole', 'dwa pola', 'trzy pola']
const BRAK = 'Brak połączenia. Termin nie jest jeszcze umówiony.'

function FormaRozmowy({ s, zmien }: Pick<EkranProps, 's' | 'zmien'>) {
  const wybierz = (forma: Forma) => zmien({ forma, dodaje: false, sprawdzone: s.znaZgloszenie ? false : s.sprawdzone })
  return (
    <div className="kolumna odstep-xs" role="group">
      <span>{s.osoba ? 'We troje rozmawiamy na Google Meet' : s.forma === 'meet' ? 'Jak rozmawiamy? Link przyjdzie mailem' : 'Jak rozmawiamy? Przy telefonie dzwonię ja'}</span>
      <Segment<Forma>
        opcje={[{ v: 'telefon', nazwa: 'Telefon', wylaczona: !!s.osoba }, { v: 'meet', nazwa: 'Google Meet' }]}
        wybrana={s.forma}
        onWybor={wybierz}
      />
    </div>
  )
}

function DrugaOsoba({ s, zmien, dodaj }: Pick<EkranProps, 's' | 'zmien'> & { dodaj: () => void }) {
  if (s.forma !== 'meet') return null
  if (s.osoba) {
    return (
      <div className="wiersz pod-linia">
        <div className="kolumna"><span className="tekst-c">{s.osoba.imie}</span><span className="drobny">Dostanie zaproszenie na {s.osoba.email}</span></div>
        <button type="button" className="maly" onClick={() => zmien({ osoba: null })}>Usuń</button>
      </div>
    )
  }
  if (!s.dodaje) {
    return (
      <div className="wiersz pod-linia">
        <div className="kolumna"><span className="tekst-c">Kto jeszcze decyduje?</span><span className="drobny">Dostanie zaproszenie z linkiem</span></div>
        <button
          type="button"
          className="maly"
          onClick={() => {
            zmien({ dodaje: true, sprawdzone: false })
            requestAnimationFrame(() => {
              const pole = document.getElementById('osoba-imie')
              pole?.focus()
              pole?.closest('form')?.scrollIntoView({ block: 'center' })
            })
          }}
        >
          Dodaj osobę
        </button>
      </div>
    )
  }
  const o = s.nowaOsoba
  const zleImie = s.sprawdzone && !o.imie.trim()
  const zlyEmail = s.sprawdzone && !poprawnyEmail(o.email)
  return (
    <form
      className="kolumna odstep-xs pod-linia formularz"
      noValidate
      onSubmit={(e) => { e.preventDefault(); dodaj() }}
      onKeyDown={(e) => e.key === 'Escape' && zmien({ dodaje: false, sprawdzone: false })}
    >
      <span className={zleImie || zlyEmail ? 'kolor-blad' : undefined}>
        {zleImie ? 'Wpisz imię i nazwisko tej osoby' : zlyEmail ? 'Wpisz poprawny e-mail tej osoby' : 'Kto jeszcze decyduje? Dostanie zaproszenie'}
      </span>
      <div className="nowa-osoba">
        <input id="osoba-imie" className={`wejscie${zleImie ? ' zle' : ''}`} aria-label="Imię i nazwisko drugiej osoby" placeholder="Imię i nazwisko" value={o.imie} onChange={(e) => zmien({ nowaOsoba: { ...o, imie: e.target.value } })} />
        <input id="osoba-email" className={`wejscie${zlyEmail ? ' zle' : ''}`} aria-label="E-mail drugiej osoby" type="email" placeholder="E-mail" value={o.email} onChange={(e) => zmien({ nowaOsoba: { ...o, email: e.target.value } })} />
        <button type="submit" className="wybor">Dodaj</button>
      </div>
    </form>
  )
}

interface PolaProps {
  k: Kontakt
  bledy: ReturnType<typeof bledyKontaktu>
  onZmiana: (k: Kontakt) => void
  telefonOpcjonalny: boolean
  skrocone?: boolean
}

function PolaKontaktu({ k, bledy, onZmiana, telefonOpcjonalny, skrocone }: PolaProps) {
  return (
    <>
      <Pole id="email" etykieta="E-mail służbowy" typ="email" auto="email" przyklad="imie@firma.pl" wartosc={k.email} blad={bledy.email} onZmiana={(email) => onZmiana({ ...k, email })} />
      <Pole id="telefon" etykieta={telefonOpcjonalny ? 'Telefon (opcjonalnie)' : 'Telefon'} typ="tel" auto="tel" przyklad="+48" wartosc={k.telefon} blad={bledy.telefon} onZmiana={(telefon) => onZmiana({ ...k, telefon })} />
      {!skrocone && (
        <>
          <Pole id="imie" etykieta="Imię i nazwisko" auto="name" przyklad="Imię i nazwisko" wartosc={k.imie} blad={bledy.imie} onZmiana={(imie) => onZmiana({ ...k, imie })} />
          <Pole id="strona" etykieta="Strona (opcjonalnie)" typ="url" auto="url" przyklad="firma.pl" wartosc={k.strona} onZmiana={(strona) => onZmiana({ ...k, strona })} />
        </>
      )}
    </>
  )
}

const Temat = ({ s, zmien }: Pick<EkranProps, 's' | 'zmien'>) => <Rozwijane nazwa="Wybierz temat" opcje={TEMATY} wybrana={s.temat} onWybor={(temat) => zmien({ temat })} />

export function Dane({ s, zmien, idz, wyslij, czeka, umow }: EkranProps & { umow: () => void }) {
  const pasuje = !s.znaZgloszenie && pasujeZgloszenie(s.kontakt)
  useEffect(() => {
    if (pasuje === s.rozpoznane || s.znaZgloszenie) return
    if (!pasuje) return zmien({ rozpoznane: false })
    const t = window.setTimeout(() => zmien({ rozpoznane: true }), 400)
    return () => clearTimeout(t)
  }, [pasuje, s.rozpoznane, s.znaZgloszenie, zmien])
  if (!s.data || !s.godzina) return null
  const bledy = s.sprawdzone && !s.znaZgloszenie ? bledyKontaktu(s.kontakt, s.forma, !s.rozpoznane) : {}
  const ile = Object.keys(bledy).length
  const wspolne = {
    id: 'dane',
    krok: 2 as const,
    opisTel: ile ? undefined : `${dataPelna(s.data)}, ${zakres(s.godzina)}`,
    wstecz: { nazwa: 'Termin', onClick: () => idz('termin') },
    panel: <Fakty termin={{ data: s.data, godzina: s.godzina }} forma={s.forma} osoba={s.osoba} />,
  }

  const dodaj = () => {
    const o = s.nowaOsoba
    if (!o.imie.trim() || !poprawnyEmail(o.email)) {
      zmien({ sprawdzone: true })
      pokazBlad()
      return false
    }
    zmien({ osoba: { imie: o.imie.trim(), email: o.email.trim() }, nowaOsoba: { imie: '', email: '' }, dodaje: false, sprawdzone: false })
    return true
  }

  const dalej = () => {
    if (s.znaZgloszenie) {
      const zaczeta = s.dodaje && (s.nowaOsoba.imie.trim() || s.nowaOsoba.email.trim())
      if (zaczeta && !dodaj()) return
    } else if (Object.keys(bledyKontaktu(s.kontakt, s.forma, !s.rozpoznane)).length) {
      zmien({ sprawdzone: true })
      pokazBlad()
      return
    }
    wyslij(umow)
  }

  if (s.znaZgloszenie) {
    const k = s.kontakt
    return (
      <Uklad {...wspolne} nazwaKroku="Przygotowanie" tytul="Od czego zaczniemy?" opis="Znam Twoje zgłoszenie. Sprawdź dane." stopka="Pytania możesz pominąć"
        dol={<><DrugaOsoba s={s} zmien={zmien} dodaj={dodaj} /><Akcja nazwa="Umawiam rozmowę" czeka={czeka} blad={s.blad && BRAK} onClick={dalej} /></>}
      >
        <div className="ramka wiersz">
          <div className="kolumna">
            <span className="tekst-c">{k.imie}<span className="tylko-komp">{k.firma && `, ${k.firma}`}</span></span>
            <span className="drobny">{k.telefon}<span className="tylko-komp">, {k.email}</span></span>
          </div>
          <button type="button" className="maly" onClick={() => idz('popraw')}>Popraw</button>
        </div>
        <FormaRozmowy s={s} zmien={zmien} />
        <Temat s={s} zmien={zmien} />
      </Uklad>
    )
  }

  const prywatnosc = <>Dane wykorzystam do rozmowy. <a className="link" href="https://rafalkurek.pl" target="_blank" rel="noreferrer">Polityka prywatności</a></>
  return (
    <Uklad
      {...wspolne}
      ciasno
      nazwaKroku="Dane"
      tytul="Z kim rozmawiam?"
      opis={ile ? `Popraw ${ILE[ile]} i spróbuj ponownie` : 'Kilka pól. Resztę ustalimy w rozmowie.'}
      stopka={prywatnosc}
      dol={<Akcja nazwa="Umawiam rozmowę" zwykla={!s.rozpoznane} czeka={czeka} blad={s.blad && BRAK} onClick={dalej} prawo={prywatnosc} />}
    >
      <FormaRozmowy s={s} zmien={zmien} />
      <div className="pola">
        <PolaKontaktu k={s.kontakt} bledy={bledy} telefonOpcjonalny={s.forma === 'meet'} skrocone={s.rozpoznane} onZmiana={(kontakt) => zmien({ kontakt })} />
        {s.rozpoznane ? (
          <div className="fakt kolor-sukces cale znam" role="status"><Potwierdzone /><span>Mam Twoje zgłoszenie. Resztę już znam.</span></div>
        ) : (
          <Pole id="cel" etykieta="Co ma się zmienić w firmie? (opcjonalnie)" przyklad="Np. klienci porównują nas ceną, choć oferujemy więcej" cale dlugie wartosc={s.kontakt.cel} onZmiana={(cel) => zmien({ kontakt: { ...s.kontakt, cel } })} />
        )}
      </div>
      {s.rozpoznane && <Temat s={s} zmien={zmien} />}
    </Uklad>
  )
}

export function Popraw({ s, idz }: EkranProps) {
  const [k, setK] = useState(s.kontakt)
  const [sprawdzone, setSprawdzone] = useState(false)
  const forma = s.rezerwacja?.forma ?? s.forma
  const cel = s.rezerwacja ? 'gotowe' : 'dane'
  const termin = s.rezerwacja ?? (s.data && s.godzina ? { data: s.data, godzina: s.godzina } : null)
  const zapisz = () => {
    if (Object.keys(bledyKontaktu(k, forma, !s.rozpoznane)).length) {
      setSprawdzone(true)
      pokazBlad()
      return
    }
    idz(cel, { kontakt: k })
  }
  return (
    <Uklad
      id="popraw"
      tytul="Popraw dane"
      opis="Zmiana dotyczy tej rozmowy"
      wstecz={{ nazwa: 'Wróć', onClick: () => idz(cel) }}
      panel={termin && <Fakty termin={termin} forma={forma} osoba={s.rezerwacja?.osoba ?? s.osoba} status={s.rezerwacja ? 'potwierdzony' : undefined} />}
      dol={<Akcja nazwa="Zapisuję dane" zwykla onClick={zapisz} />}
    >
      <div className="pola"><PolaKontaktu k={k} bledy={sprawdzone ? bledyKontaktu(k, forma, !s.rozpoznane) : {}} telefonOpcjonalny={forma === 'meet'} skrocone={s.rozpoznane} onZmiana={setK} /></div>
    </Uklad>
  )
}

export function Zajety({ s, zmien, idz, wyslij, czeka, umow }: EkranProps & { umow: (data: string, godzina: string) => void }) {
  const [nr, setNr] = useState(0)
  if (!s.data || !s.godzina) return null
  const d = { grudzienPelny: s.grudzienPelny, dodatkowe: s.dodatkowe, pomin: s.rezerwacja }
  const opcje = najblizsze(s.data > DZIS ? s.data : DZIS, d, 3, s.godzina)
  const o = opcje[nr]
  const kalendarz = () => idz(s.rezerwacja ? 'przeloz' : 'termin', { data: null, godzina: null })
  return (
    <Uklad
      id="zajety"
      krok={s.rezerwacja ? undefined : 2}
      nazwaKroku={s.znaZgloszenie ? 'Przygotowanie' : 'Dane'}
      tytul={`Ktoś właśnie zajął ${s.godzina}`}
      opis="Ta sama godzina jest wolna w tych dniach"
      stopka="Twoje odpowiedzi zostają"
      panel={<Fakty termin={{ data: s.data, godzina: s.godzina }} forma={s.forma} osoba={s.osoba} status="zajety" />}
      dol={
        o ? <Akcja nazwa={`Umawiam ${dzienBiernik(o.data)}, ${o.godzina}`} czeka={czeka} blad={s.blad && BRAK} onClick={() => wyslij(() => umow(o.data, o.godzina))} />
          : <Akcja nazwa="Wybieram inny termin" onClick={kalendarz} />
      }
    >
      <div className="kolumna odstep-xs" role="group">
        {opcje.map((t, i) => (
          <Wybor key={t.data} klasa="termin" jest={i === nr} onClick={() => { setNr(i); zmien({ blad: false }) }}><span>{dataPelna(t.data)}</span><span>{t.godzina}</span></Wybor>
        ))}
      </div>
      <div><button type="button" className="link" onClick={kalendarz}>Pokaż cały kalendarz</button></div>
    </Uklad>
  )
}
