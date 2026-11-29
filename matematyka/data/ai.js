/* "Sprawdź z AI" for open tasks whose text reads cleanly in plain text (May 2026). Task text from the CKE paper,
   criteria from the CKE "Zasady oceniania" (2026-05), retyped with Unicode maths. Rendered by data/app.js
   into the task card (key mat:<session>:<nr>) and by shared/site.js (data-ai). */
(function () {
  "use strict";
  const common = { subject: "mat", kind: "open", placeholder: "Przepisz swoje rozwiązanie krok po kroku (np. x² zapisz jako x^2)…",
    extra: "To zadanie z matematyki: sprawdź każdy krok rachunku. Nie podawaj od razu pełnego rozwiązania – najpierw wskaż pierwszy błędny krok i daj wskazówkę; pełne rozwiązanie pokaż na końcu." };
  window.MAT_AI = {
    "mat:2026-05:7": Object.assign({}, common, {
      label: "Sprawdź z AI – zadanie 7 (dowód, maj 2026)", max: 2,
      task: "Matura z matematyki PP, maj 2026, zadanie 7 (0–2). Wykaż, że dla każdej liczby całkowitej n liczba 7n² + 21n jest podzielna przez 14.",
      criteria: "2 pkt – przeprowadzenie pełnego rozumowania, tj. uzasadnienie, że liczba 7n² + 21n jest podzielna przez 7 i przez 2, LUB rozpatrzenie przypadku n = 2k (uzasadnienie, że 7·(2k)² + 21·(2k) jest podzielna przez 14) oraz przypadku n = 2k + 1 (uzasadnienie, że 7·(2k + 1)² + 21·(2k + 1) jest podzielna przez 14).\n1 pkt – uzasadnienie podzielności przez 7 ALBO uzasadnienie podzielności przez 2 ALBO rozpatrzenie tylko jednego z przypadków n = 2k / n = 2k + 1.\n0 pkt – rozwiązanie, w którym zastosowano niepoprawną metodę, albo brak rozwiązania.\nUwagi: 1. Jeżeli zdający sprawdza prawdziwość tezy tylko dla wybranych wartości n, to otrzymuje 0 punktów za całe rozwiązanie. 2. Jeżeli wykazuje podzielność wyrażenia 7n² − 21n (zamiast 7n² + 21n) przez 14 – co najwyżej 1 pkt. 4. Zapis równania 7n(n + 3) = 0 nie jest uzasadnieniem podzielności przez 7.",
      model: "7n² + 21n = 7n(n + 3). Jeśli n jest parzyste, to n + 3 jest nieparzyste, a jeśli n jest nieparzyste, to n + 3 jest parzyste – zatem n(n + 3) jest podzielne przez 2, więc 7n(n + 3) jest podzielne przez 7 · 2 = 14. To należało wykazać.",
    }),
    "mat:2026-05:10": Object.assign({}, common, {
      label: "Sprawdź z AI – zadanie 10 (nierówność kwadratowa, maj 2026)", max: 2,
      task: "Matura z matematyki PP, maj 2026, zadanie 10 (0–2). Rozwiąż nierówność 3x² + 4x ≥ 6x + 8. Zapisz obliczenia.",
      criteria: "2 pkt – zastosowanie poprawnej metody i poprawny wynik: x ∈ (−∞, −4/3] ∪ [2, +∞) ALBO przedstawienie zbioru rozwiązań w postaci graficznej z poprawnie zaznaczonymi końcami przedziałów.\n1 pkt – obliczenie pierwiastków trójmianu kwadratowego 3x² − 2x − 8: x₁ = −4/3 oraz x₂ = 2.\n0 pkt – niepoprawna metoda albo brak rozwiązania.\nUwagi: 1. Odpowiedź jest poprawna tylko wtedy, gdy można jednoznacznie ustalić, czy przedziały są otwarte czy domknięte. 2. Błędy w obliczaniu pierwiastków (ale dwa różne pierwiastki) i konsekwentny zbiór rozwiązań – 1 pkt. 3. Wyznaczanie pierwiastków, gdy błędnie obliczona Δ jest ujemna – 0 pkt. 4. Rozpatrywanie innego trójmianu, który nie wynika z błędu przekształcenia (np. 3x² + 4x ≥ 0) – 0 pkt. 5. Poprawny zbiór na osi, ale błędnie zapisany – 1 pkt. 6. Dzielenie obu stron przez dwumian 3x + 4 bez rozpatrzenia jego znaku – 0 pkt.",
      model: "3x² − 2x − 8 ≥ 0; Δ = 4 + 96 = 100; x₁ = (2 − 10)/6 = −4/3, x₂ = (2 + 10)/6 = 2. Ramiona paraboli w górę (a = 3 > 0), więc x ∈ (−∞, −4/3] ∪ [2, +∞).",
    }),
    "mat:2026-05:11": Object.assign({}, common, {
      label: "Sprawdź z AI – zadanie 11 (zadanie tekstowe, maj 2026)", max: 2,
      task: "Matura z matematyki PP, maj 2026, zadanie 11 (0–2). Na przedstawienie w pewnym teatrze sprzedawano bilety: normalny – 35 zł, ulgowy – 25 zł. Sprzedano łącznie 200 biletów. Po opłaceniu kosztów związanych z organizacją przedstawienia w wysokości 25% wpływów ze sprzedaży biletów organizatorom pozostało 4665 zł. Oblicz liczbę biletów ulgowych sprzedanych na to przedstawienie. Zapisz obliczenia.",
      criteria: "2 pkt – zastosowanie poprawnej metody i poprawny wynik: 78.\n1 pkt – zapisanie układu dwóch równań z dwiema niewiadomymi pozwalającego obliczyć liczbę biletów ulgowych i normalnych, np. x + y = 200 oraz 0,75 · (35x + 25y) = 4665, ALBO równania z jedną niewiadomą, np. 35(200 − y) + 25y = 4665/0,75 lub 35x + 25(200 − x) = 4665/0,75, ALBO zapisanie różnicy 4665/0,75 − 25 · 200 oraz różnicy 35 − 25 (lub równoważnych różnic).\n0 pkt – niepoprawna metoda albo brak rozwiązania.\nUwaga: sprawdzanie warunków zadania tylko dla wybranych par liczb nie jest poprawną metodą (chyba że uzasadniono, że rozwiązanie jest jedyne).",
      model: "x – bilety normalne, y – ulgowe. x + y = 200, 0,75(35x + 25y) = 4665 → 35x + 25y = 6220. Z pierwszego x = 200 − y: 7000 − 35y + 25y = 6220 → 10y = 780 → y = 78. Sprzedano 78 biletów ulgowych.",
    }),
    "mat:2026-05:30": Object.assign({}, common, {
      label: "Sprawdź z AI – zadanie 30 (prawdopodobieństwo, maj 2026)", max: 2,
      task: "Matura z matematyki PP, maj 2026, zadanie 30 (0–2). Dane są dwa zbiory cyfr: X = {1, 3, 5, 7, 9} oraz Y = {0, 2, 4, 6, 8}. Losujemy jedną cyfrę ze zbioru X, a następnie jedną cyfrę ze zbioru Y. Zapisujemy liczbę dwucyfrową tak, że cyfra ze zbioru X jest cyfrą dziesiątek, a cyfra ze zbioru Y – cyfrą jedności. Oblicz prawdopodobieństwo zdarzenia A polegającego na tym, że otrzymana liczba dwucyfrowa będzie podzielna przez 6. Zapisz obliczenia.",
      criteria: "2 pkt – zastosowanie poprawnej metody i poprawny wynik: P(A) = 9/25.\n1 pkt – wypisanie wszystkich zdarzeń elementarnych LUB obliczenie/podanie ich liczby |Ω| = 5 · 5, LUB tabela o 25 polach, LUB pełne drzewo stochastyczne, ALBO wypisanie (zaznaczenie w tabeli) wszystkich zdarzeń sprzyjających A i niewypisanie żadnego niewłaściwego, ALBO podanie |A| = 9 (o ile nie zliczono błędnych par), ALBO fragment drzewa z wszystkimi gałęziami sprzyjającymi A i prawdopodobieństwem na co najmniej jednym odcinku każdego etapu, ALBO podanie prawdopodobieństwa zdarzenia elementarnego 1/25, ALBO zapisanie tylko P(A) = 9/25.\n0 pkt – niepoprawna metoda albo brak rozwiązania.\nUwaga: jeżeli zdający zapisuje tylko liczby 9 lub 25 i z rozwiązania nie wynika ich znaczenie – 0 pkt.",
      model: "|Ω| = 5 · 5 = 25. Liczby podzielne przez 6 (parzyste i o sumie cyfr podzielnej przez 3): 12, 18, 30, 36, 54, 72, 78, 90, 96 – |A| = 9. P(A) = 9/25.",
    }),
  };
  M27.addTasks(Object.fromEntries(Object.entries(window.MAT_AI).map(([k, t]) => ["ai-" + k.replace(/[:.]/g, "-"), t])));
})();
