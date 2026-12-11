# Rozmowy: klikalny prototyp

Prototyp strony rezerwacji rozmów (Wstępna, Oferta, Diagnoza) do testowania interakcji. Dane są przykładowe, nic nie trafia do Hub, Notion ani na pocztę.

## Co można przeklikać

| Ścieżka | Przebieg |
|---|---|
| Rozmowa wstępna | Termin, formularz z walidacją, potwierdzenie |
| Rozmowa o ofercie | Termin z e-mailem, link w skrzynce klienta, karta oferty, potwierdzenie |
| Diagnoza | Termin z kodem `482916`, dane projektu, 3 pytania, potwierdzenie |
| Po rezerwacji | Kopiuj link, Google, Outlook, plik .ics, Przełóż, Odwołaj |
| Maile | Skrzynka klienta: link, potwierdzenie, przypomnienie, przełożenie, odwołanie |

## Panel testów

| Przełącznik | Co pokazuje |
|---|---|
| Grudzień pełny | Pusty miesiąc, najbliższy wolny 7 stycznia |
| Wyścig o termin | Termin zajęty przy potwierdzeniu, dane zostają |
| Link z maila wygasł | Ekran wygasłego linku w ścieżce Oferta |

Dzień pełny w grudniu: 17. Dzisiejsza data w prototypie: 8 grudnia 2026.

## Uruchomienie

```
npm install
npm run dev
```

Publikacja: każdy push do `main` buduje stronę przez GitHub Actions na GitHub Pages.
