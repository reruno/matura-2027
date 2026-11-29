# Matura 2027 – materiały do nauki

Nieoficjalna strona do nauki do matury 2027 (formuła 2023): matematyka PP, język polski PP + ustny,
język angielski PP + PR + ustny. Statyczna strona (HTML/CSS/JS, bez kroku budowania) – działa na GitHub Pages.

- `index.html` – start: kalendarz, plan, jak korzystać, sprawdzanie z AI
- `polski/`, `angielski/`, `matematyka/` – działy przedmiotowe o tym samym układzie (lewy pasek z pięcioma grupami:
  Start · Zadania wg typów · Stare arkusze · Porady i triki · Ściągi i zasady; dane w `*/data/*.js`, spis treści
  w `*/data/nav.js`, arkusze w `*/pdf/`, nagrania w `angielski/audio/`)
- `matematyka/` – własna strona tego serwisu (`index.html`, `data/app.js`, `data/nav.js`, `data/meta.js`). Dane:
  - `data/maj.js` – zadania z maja 2023–2026 + mapa nauki (`window.TASKS`, `window.PLAN`); kopiowane z
    `../2027-matura-mat-pod/public/data.js` przez `bash scripts/sync_math.sh` (skrypt odświeża też `img/` z majowymi
    zadaniami i `wzory/`, ale **nie** nadpisuje `index.html` ani niczego nie kasuje);
  - `data/extra.js` – pozostałe arkusze (próbne, czerwiec, sierpień, diagnostyczne/pokazowe):
    `python3 -I scripts/crop_mat.py <katalog z pdftotext -bbox> matematyka/pdf matematyka/img <sesja…>` tnie zadania
    i zasady na obrazki (`img/<sesja>-<nr>-t|r.png`, `img/crops-extra.json`), a
    `python3 -I scripts/gen_mat_extra.py` buduje `data/extra.js` z `../2027-matura-mat-pod/cke/tasks_dodatkowe.json`;
  - postęp „Umiem” w `M27.store("done")` (klucze `mat:<sesja>:<nr>`); stara lista `localStorage.umiem` jest przy
    każdym wejściu dołączana i na bieżąco aktualizowana, filtr poziomu nadal w `localStorage.filtr`;
    stare linki (`#rok-2025`, `#mapa`, `#wzory`, `#p-log`, `#m-T14`, `#wz-9`, `#z-2025-3`, `#e-zabierz` …) przekierowuje `data/app.js`.
- `shared/` – wspólne style i skrypt (`site.js`: widoki, postęp, ćwiczenia ze sprawdzaniem, „Sprawdź z AI”)

Lokalnie: `python3 -m http.server` w tym katalogu i otwórz http://localhost:8000/.

Arkusze, zasady oceniania, transkrypcje i nagrania: Centralna Komisja Egzaminacyjna (https://cke.gov.pl).
Nagrania skompresowane do 64 kbps mono. Metody, karty lektur i podział na tematy to własne opracowanie,
nie stanowisko CKE.
