import { useEffect, useRef, useState } from 'react'
import { dataPelna, dzienBiernik, zakres } from '../daty'
import { Akcja, Fakty, Kropki, PolaKontaktu, Potwierdzone, Segment, Tabela, Uklad, Wybor, pokazBlad } from '../ui'
import { DZIS, najblizsze } from '../terminy'
import { COS_INNEGO, Forma, Kontakt, LINK_MEET, PROFIL, RODZAJ, SKLANIA, bledyKontaktu, poprawnyEmail, zakryte } from '../stan'
import { rozpoznaj } from '../zrodlo'
import { EkranProps } from '../App'

const ILE = ['', 'jedno pole', 'dwa pola', 'trzy pola']
const BRAK = 'Brak połączenia. Termin nie jest jeszcze umówiony.'

function FormaRozmowy({ s, zmien }: Pick<EkranProps, 's' | 'zmien'>) {
  if (RODZAJ.formy.length === 1) return <span>{s.osoba ? 'We troje rozmawiamy na Google Meet' : RODZAJ.formy[0] === 'meet' ? 'Rozmawiamy na Google Meet. Link przyjdzie mailem' : 'Rozmawiamy przez telefon. Dzwonię ja'}</span>
  const wybierz = (forma: Forma) => zmien({ forma, dodaje: false, sprawdzone: s.znaZgloszenie ? false : s.sprawdzone })
  return (
    <div className="kolumna odstep-xs" role="group">
      <span>{s.osoba ? 'We troje rozmawiamy na Google Meet' : s.forma === 'meet' ? 'Jak rozmawiamy? Link przyjdzie mailem' : 'Jak rozmawiamy? Przy telefonie dzwonię ja'}</span>
      <Segment<Forma>
        opcje={[{ v: 'telefon', nazwa: 'Telefon', wylaczona: !!s.osoba }, { v: 'meet', nazwa: 'Google Meet', wylaczona: !LINK_MEET }]}
        wybrana={s.forma}
        onWybor={wybierz}
      />
    </div>
  )
}

function Temat({ s, zmien }: Pick<EkranProps, 's' | 'zmien'>) {
  if (!RODZAJ.tematy.length) return null
  return <Kropki pytanie="Wybierz temat rozmowy (opcjonalnie)" opcje={RODZAJ.tematy} wybrana={s.temat} onWybor={(temat) => zmien({ temat })} />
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
      {(zleImie || zlyEmail) && <span className="kolor-blad">{zleImie ? 'Wpisz imię i nazwisko tej osoby' : 'Wpisz poprawny e-mail tej osoby'}</span>}
      <div className="nowa-osoba">
        <input id="osoba-imie" className={`wejscie${zleImie ? ' zle' : ''}`} aria-label="Imię i nazwisko drugiej osoby" placeholder="Imię i nazwisko" value={o.imie} onChange={(e) => zmien({ nowaOsoba: { ...o, imie: e.target.value } })} />
        <input id="osoba-email" className={`wejscie${zlyEmail ? ' zle' : ''}`} aria-label="E-mail drugiej osoby" type="email" placeholder="E-mail" value={o.email} onChange={(e) => zmien({ nowaOsoba: { ...o, email: e.target.value } })} />
        <button type="submit" className="wybor">Dodaj</button>
      </div>
    </form>
  )
}

export function Dane({ s, zmien, idz, wyslij, czeka, umow }: EkranProps & { umow: () => void }) {
  const { email, telefon } = s.kontakt
  const para = poprawnyEmail(email) && telefon.replace(/\D/g, '').length >= 9 ? `${email.trim()}|${telefon}` : ''
  const znana = useRef(s.rozpoznane ? para : '')
  const bylo = useRef(s.rozpoznane)
  bylo.current = s.rozpoznane
  useEffect(() => {
    if (s.znaZgloszenie || (s.rozpoznane && (zakryte(email) || zakryte(telefon))) || (para && para === znana.current)) return
    if (bylo.current) zmien({ rozpoznane: false })
    if (!para) return
    let wazne = true
    const t = window.setTimeout(async () => {
      const jest = await rozpoznaj(s.kontakt).catch(() => false)
      if (!wazne || !jest) return
      znana.current = para
      zmien({ rozpoznane: true })
    }, 400)
    return () => {
      wazne = false
      clearTimeout(t)
    }
  }, [para, s.znaZgloszenie, zmien])
  if (!s.data || !s.godzina) return null
  const bledy = s.sprawdzone && !s.znaZgloszenie ? bledyKontaktu(s.kontakt, s.forma, !s.rozpoznane) : {}
  const ile = Object.keys(bledy).length
  const wspolne = {
    id: 'dane',
    krok: 2 as const,
    opisTel: ile ? undefined : `${dataPelna(s.data)}, ${zakres(s.godzina, RODZAJ.minuty)}`,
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
      if (Object.keys(bledyKontaktu(s.kontakt, s.forma)).length) return idz('popraw', { sprawdzone: true })
    } else if (Object.keys(bledyKontaktu(s.kontakt, s.forma, !s.rozpoznane)).length) {
      zmien({ sprawdzone: true })
      pokazBlad()
      return
    }
    wyslij(umow)
  }

  if (s.znaZgloszenie) {
    const k = s.kontakt
    const popraw = <>Coś się nie zgadza? <button type="button" className="link" onClick={() => idz('popraw')}>Popraw dane</button></>
    return (
      <Uklad {...wspolne} nazwaKroku="Przygotowanie" tytul="Od czego zaczniemy?" opis={RODZAJ.wstepna ? 'Znam Twoje zgłoszenie. Sprawdź dane.' : 'Mam już Twoje dane. Sprawdź i potwierdź.'} stopka={popraw}
        dol={<><DrugaOsoba s={s} zmien={zmien} dodaj={dodaj} /><Akcja nazwa="Umawiam rozmowę" czeka={czeka} blad={s.blad && (s.komunikat ?? BRAK)} onClick={dalej} prawo={popraw} /></>}
      >
        <Tabela wiersze={[['Imię i nazwisko', k.imie], ...(k.firma ? [['Firma', k.firma] as [string, string]] : []), ...(k.telefon ? [['Telefon', k.telefon] as [string, string]] : []), ['E-mail', k.email]]} />
        <div className={`kolumna ${s.forma === 'meet' ? 'odstep-l' : 'odstep-xl'}`}>
          <FormaRozmowy s={s} zmien={zmien} />
          <Temat s={s} zmien={zmien} />
        </div>
      </Uklad>
    )
  }

  const prywatnosc = <>Dane wykorzystam do rozmowy. <a className="link" href={`https://${PROFIL.www}`} target="_blank" rel="noreferrer">Polityka prywatności</a></>
  return (
    <Uklad
      {...wspolne}
      uklad="pola"
      nazwaKroku="Dane"
      tytul="Zanim porozmawiamy"
      opis={ile ? `Popraw ${ILE[ile]} i spróbuj ponownie` : undefined}
      stopka={prywatnosc}
      dol={<Akcja nazwa="Umawiam rozmowę" zwykla={!s.rozpoznane} czeka={czeka} blad={s.blad && (s.komunikat ?? BRAK)} onClick={dalej} prawo={prywatnosc} />}
    >
      <FormaRozmowy s={s} zmien={zmien} />
      <div className="pola">
        <PolaKontaktu k={s.kontakt} bledy={bledy} telefonOpcjonalny={s.forma === 'meet'} skrocone={s.rozpoznane} onZmiana={(kontakt) => zmien({ kontakt })} />
        {s.rozpoznane && (
          <div className="fakt kolor-sukces cale znam" role="status"><Potwierdzone /><span>Mam Twoje zgłoszenie. Resztę już znam.</span></div>
        )}
      </div>
      {!RODZAJ.wstepna ? <Temat s={s} zmien={zmien} /> : <Kropki
        pytanie="Co skłania Cię do rozmowy? (opcjonalnie)"
        opcje={SKLANIA}
        wybrana={s.sklania}
        onWybor={(sklania) => zmien({ sklania })}
        wlasna={{ opcja: COS_INNEGO, wartosc: s.kontakt.cel, onZmiana: (cel) => zmien({ kontakt: { ...s.kontakt, cel } }) }}
      />}
    </Uklad>
  )
}

export function Popraw({ s, idz, czeka, zapiszKontakt }: EkranProps & { zapiszKontakt: (k: Kontakt) => void }) {
  const [k, setK] = useState(s.kontakt)
  const [sprawdzone, setSprawdzone] = useState(s.sprawdzone)
  const forma = s.rezerwacja?.forma ?? s.forma
  const cel = s.rezerwacja ? 'gotowe' : 'dane'
  const termin = s.rezerwacja ?? (s.data && s.godzina ? { data: s.data, godzina: s.godzina } : null)
  const zapisz = () => {
    if (Object.keys(bledyKontaktu(k, forma, !s.rozpoznane)).length) {
      setSprawdzone(true)
      pokazBlad()
      return
    }
    zapiszKontakt(k)
  }
  return (
    <Uklad
      id="popraw"
      tytul="Popraw dane"
      opis="Zmiana dotyczy tej rozmowy"
      wstecz={{ nazwa: 'Wróć', onClick: () => idz(cel) }}
      panel={termin && <Fakty termin={termin} forma={forma} osoba={s.rezerwacja?.osoba ?? s.osoba} status={s.rezerwacja ? 'potwierdzony' : undefined} />}
      dol={<Akcja nazwa="Zapisuję dane" zwykla czeka={czeka} blad={s.blad && (s.komunikat ?? 'Brak połączenia. Dane nie są jeszcze zmienione.')} onClick={zapisz} />}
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
      opisTel="Ta sama godzina jest wolna w tych dniach"
      stopka="Twoje odpowiedzi zostają"
      panel={<Fakty termin={{ data: s.data, godzina: s.godzina }} forma={s.forma} osoba={s.osoba} status="zajety" />}
      dol={
        o ? <Akcja nazwa={`Umawiam ${dzienBiernik(o.data)}, ${o.godzina}`} czeka={czeka} blad={s.blad && (s.komunikat ?? BRAK)} onClick={() => wyslij(() => umow(o.data, o.godzina))} />
          : <Akcja nazwa="Wybieram inny termin" onClick={kalendarz} />
      }
    >
      <div className="kolumna odstep-m">
        <div className="kolumna odstep-xs" role="group">
          {opcje.map((t, i) => (
            <Wybor key={t.data} klasa="termin" jest={i === nr} onClick={() => { setNr(i); zmien({ blad: false }) }}><span>{dataPelna(t.data)}</span><span>{t.godzina}</span></Wybor>
          ))}
        </div>
        <div><button type="button" className="link" onClick={kalendarz}>Pokaż cały kalendarz</button></div>
      </div>
    </Uklad>
  )
}
