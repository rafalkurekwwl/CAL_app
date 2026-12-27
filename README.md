# Rozmowy: klikalny prototyp V2

Strona rezerwacji rozmowy wstępnej według plansz V2 z Paper (kopia z 27 grudnia, `01MAW56ZR109E5F0BAFBBJ2QJC`). Dane są przykładowe, nic nie trafia do Hub, Notion ani na pocztę.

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

Przycisk Testy otwiera listę wszystkich stanów (1A do 3F, w tym 2H) i trzy sytuacje: ktoś zajmie termin, brak połączenia, grudzień pełny. Dwie pierwsze działają raz i same się wyłączają.

## Rozpoznanie zgłoszenia

Na ekranie „Z kim rozmawiam?” pasujący e-mail i telefon skracają formularz. W prototypie działa na danych `anna@fabrykanaturalna.pl` i `601 234 567`. Docelowo Hub odpowiada wyłącznie tak albo nie, wymaga obu pól i ma limit prób.

## Numer telefonu

`MOJ_NUMER` w `src/stan.ts` jest pusty. Po wpisaniu numeru wracają: numer w kroku „Rozmowa”, w kalendarzu i na ekranie dnia rozmowy oraz przycisk „Kopiuję numer”.

## Pliki

| Plik | Zawartość |
|---|---|
| `src/tokens.css` | Tokeny z Paper |
| `src/terminy.ts` | Wolne godziny i przykładowe rezerwacje |
| `src/stan.ts` | Stan aplikacji, walidacja, lista stanów do podglądu |
| `src/kalendarz.ts` | Google, Outlook, plik .ics |
| `src/ekrany/` | Ekrany |
