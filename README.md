# Rozmowy: strona rezerwacji

Strona rezerwacji rozmowy wstępnej według plansz V2 z Paper (APP_CAL, `01MAWSPXE7VXF5XZG5QN7ASCJ0`). `npm run dev` uruchamia prototyp na przykładowych danych, nic nie trafia do Hub, Notion ani na pocztę. Wersja działająca powstaje z tego samego kodu (sekcja Hub).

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

Przycisk Testy otwiera listę wszystkich stanów (1A do 3F, w tym 2H i 2I) i trzy sytuacje: ktoś zajmie termin, brak połączenia, grudzień pełny. Dwie pierwsze działają raz i same się wyłączają.

## Rozpoznanie zgłoszenia

Na ekranie „Zanim porozmawiamy” pasujący e-mail i telefon skracają formularz. W prototypie działa na danych `anna@fabrykanaturalna.pl` i `601 234 567`. Docelowo Hub odpowiada wyłącznie tak albo nie, wymaga obu pól i ma limit prób.

## Dane na stronie

Nazwa rozmowy, opis, tematy, czas, formy, zdjęcie, podpis, strona www i numer telefonu przychodzą z Hub (`RODZAJ` i `PROFIL` w `src/stan.ts`). Wpisane tam wartości to przykład dla prototypu.

## Pliki

| Plik | Zawartość |
|---|---|
| `src/tokens.css` | Tokeny z Paper |
| `src/terminy.ts` | Wolne godziny i przykładowe rezerwacje |
| `src/stan.ts` | Stan aplikacji, walidacja, lista stanów do podglądu |
| `src/kalendarz.ts` | Google, Outlook, plik .ics |
| `src/ekrany/` | Ekrany |
| `maile/` | Maile rezerwacji |

## Hub

`npm run hub` buduje stronę na żywych danych i kopiuje ją do repozytorium APP_mail (`packages/hub-php/rozmowa`), razem z szablonem maili (`packages/hub-php/app/rozmowy`) i wzorcem do testów. Domyślny folder to `../APP_mail`, inny podaje zmienna `HUB_DIR`. Po zmianie tekstów lub wyglądu uruchom to polecenie i wgraj nową paczkę Hub.

| Plik | Zawartość |
|---|---|
| `src/zrodlo.ts` | Zapytania do Hub |
| `src/Start.tsx` | Otwarcie strony: zwykły adres, link rodzaju rozmowy `/oferta-7k2m`, link osobisty `?z=`, link z maila `?r=` |
| `admin.html`, `src/admin/` | Admin kalendarza, budowany do `packages/hub-php/kalendarz` (plansze „Admin 1” do „Admin 5”) |

Opis API i zasad: `docs/rezerwacje.md` w APP_mail.

## Maile (`maile/`)

Plansze „Mail 1” do „Mail 4” z Paper (APP_CAL, `01M9P1ZS555M5J24BZQ3BA7RD8`). Podgląd wszystkich wersji: `npm run dev`, potem `http://localhost:5173/maile.html`. Testy: `npm test`.

| Plik | Zawartość |
|---|---|
| `tresci.json` | Tematy, zapowiedzi, treść i przyciski. Teksty zmienia się tylko tutaj |
| `szablon.html`, `szablon.txt` | Jeden układ dla wszystkich maili i wersja tekstowa |
| `mail.ts`, `wypelnij.ts` | Składanie maila z danych rozmowy |
| `przypomnienie.ts` | Kiedy wychodzi przypomnienie |
| `grafiki/` | Zdjęcie i ikony, do wgrania na serwer |

Zapis w szablonie: `{{pole}}` wstawia wartość, `{{#pole}}...{{/pole}}` pokazuje fragment, gdy pole ma wartość, `{{^pole}}...{{/pole}}`, gdy jest puste. Ten sam szablon użyje Hub.

| Zasada | Wartość |
|---|---|
| Przypomnienie | 9:00 dzień wcześniej, przy rozmowie w poniedziałek w piątek o 9:00 |
| Rezerwacja po tej godzinie | Bez przypomnienia, zdanie o nim znika z potwierdzenia |
| Druga osoba | Te same maile z wierszem „Umawia”, bez Przełóż, Odwołaj i Wybieram nowy termin |
| Forma | Bezosobowa, bez Ty i bez Pan/Pani |
| Odpowiedź | Trafia do skrzynki Rafała |
