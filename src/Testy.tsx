import { useState } from 'react'
import { POKAZY, Stan, ZE_ZGLOSZENIA, poczatek } from './stan'

function Przelacznik({ nazwa, jest, onClick }: { nazwa: string; jest: boolean; onClick: () => void }) {
  return <button type="button" role="switch" aria-checked={jest} className="przelacznik" onClick={onClick}><span>{nazwa}</span><i /></button>
}

export function Testy({ s, zmien, ustaw }: { s: Stan; zmien: (z: Partial<Stan>) => void; ustaw: (s: Stan) => void }) {
  const [otwarte, setOtwarte] = useState(false)
  if (!otwarte) return <button type="button" className="maly testy-otworz" onClick={() => setOtwarte(true)}>Testy</button>
  const przejdz = (stan: Stan) => {
    ustaw(stan)
    if (window.innerWidth < 1200) setOtwarte(false)
  }
  return (
    <aside className="testy" aria-label="Panel testów">
      <div className="wiersz"><span className="tekst-m">Panel testów</span><button type="button" className="maly" onClick={() => setOtwarte(false)}>Zamknij</button></div>
      <div className="kolumna odstep-xs">
        <span className="cichy">Zacznij od początku</span>
        <div className="rzad">
          <button type="button" className="maly" onClick={() => przejdz(poczatek(true))}>Zna zgłoszenie</button>
          <button type="button" className="maly" onClick={() => przejdz(poczatek(false))}>Bez zgłoszenia</button>
        </div>
        <span className="drobny">Bez zgłoszenia wpisz {ZE_ZGLOSZENIA.email} i 601 234 567, a strona rozpozna klienta.</span>
      </div>
      <div className="kolumna">
        <span className="cichy">Sytuacje w trakcie klikania</span>
        <Przelacznik nazwa="Ktoś zajmie termin" jest={s.ktosZajmie} onClick={() => zmien({ ktosZajmie: !s.ktosZajmie })} />
        <Przelacznik nazwa="Brak połączenia przy wysyłce" jest={s.brakSieci} onClick={() => zmien({ brakSieci: !s.brakSieci })} />
        <Przelacznik nazwa="Grudzień pełny" jest={s.grudzienPelny} onClick={() => zmien({ grudzienPelny: !s.grudzienPelny, data: null, godzina: null })} />
      </div>
      {POKAZY.map((g) => (
        <div key={g.grupa} className="lista-stanow">
          <span className="cichy">{g.grupa}</span>
          {g.stany.map((p) => <button key={p.nazwa} type="button" className="stan" onClick={() => przejdz(p.stan())}>{p.nazwa}</button>)}
        </div>
      ))}
    </aside>
  )
}
