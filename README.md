# Strona HydroDuo

Statyczna strona (HTML, CSS, JS) bez budowania. Otwórz `index.html` albo uruchom `python3 -m http.server` i wejdź na http://localhost:8000.

## Co uzupełnić przed publikacją
- Formularz wysyła wiadomości przez Web3Forms (`formularzUrl` i `formularzKlucz` w `js/config.js`), a gdy ta usługa zawiedzie, przez FormSubmit (`formularzZapas`). Telefony, e-mail i obszar są w `index.html`.
- Przed publikacją dodaj informację o przetwarzaniu danych (RODO) z pełnymi danymi firmy.

## Realizacje
Zdjęcia są w `assets/realizacje/<nazwa>/`, a tytuły i opisy w `js/realizacje.js` (instrukcja dodawania na górze pliku).

Kolory i dane są z wizytówki. Logo pochodzi z oficjalnych plików HydroDuo (folder „HydroDuo” na Dysku Google); `emblemat-runy.svg` i `emblemat-srodek.svg` to ten sam emblemat rozdzielony na warstwy do animacji, a `napis.svg` to sam napis z logo poziomego. Fonty Cinzel i Montserrat (licencja OFL) są w `assets/fonts`.
