# Rozmowy: klikalny prototyp V2

Strona rezerwacji rozmowy wstępnej według plansz V2 z Paper (plik APP_CAL, `01MAVJMYMHP7YSQZHMB71ASJK6`). Dane są przykładowe, nic nie trafia do Hub, Notion ani na pocztę.

## Uruchomienie

```
npm install
npm run dev
```

Na telefonie w tej samej sieci Wi-Fi: `npm run dev -- --host`, potem adres Network z terminala.

## Zasady terminów (`src/terminy.ts`)

| Zasada | Wartość |
|---|---|
| Godziny | 14:00, 14:15, 14:30, 14:45, od poniedziałku do piątku |
| Po rezerwacji | Wypada też godzina przed i po, najwyżej 2 rozmowy dziennie |
| Najwcześniej | 24 godziny od teraz |
| Zmiana i odwołanie | Do końca poprzedniego dnia |
| Data w prototypie | 8 grudnia 2026, 9:00 |

## Panel testów

Przycisk Testy otwiera listę wszystkich stanów (1A do 3F) i trzy sytuacje: ktoś zajmie termin, brak połączenia, grudzień pełny. Dwie pierwsze działają raz i same się wyłączają.

## Pliki

| Plik | Zawartość |
|---|---|
| `src/tokens.css` | Tokeny z Paper |
| `src/terminy.ts` | Wolne godziny i przykładowe rezerwacje |
| `src/stan.ts` | Stan aplikacji, walidacja, lista stanów do podglądu |
| `src/kalendarz.ts` | Google, Outlook, plik .ics |
| `src/ekrany/` | Ekrany |
