/* Spis treści (lewy pasek) działu matematyki – ten sam układ pięciu grup co w polskim i angielskim.
   Renderuje shared/site.js (M27.tree). Podstrony to zwykłe głębokie linki #widok/kotwica.
   Arkusze i grupy typów: data/meta.js; liczby zadań liczone z data/maj.js + data/extra.js. */
(function () {
  "use strict";
  const { SESSIONS, GROUPS, SHORT } = window.MAT_META;
  // number of tasks per type (all papers) – shown in the sidebar like "Wypracowania – 14 tematów"
  const kOf = {};
  window.PLAN.steps.forEach((s) => s.tasks.forEach((t) => (kOf[t[0] + "-" + t[1]] = s.k)));
  const perK = {};
  window.TASKS.forEach((t) => { const k = kOf[t.y + "-" + t.nr]; perK[k] = (perK[k] || 0) + 1; });
  window.MAT_EXTRA.forEach((t) => { perK[t.k] = (perK[t.k] || 0) + 1; });
  const groupItem = (g) => ({
    href: `#typ-${g.id}`,
    t: `${g.side} – ${g.ks.reduce((n, k) => n + (perK[k] || 0), 0)}`,
    sub: g.ks.map((k) => ({ href: `#typ-${g.id}/t-${k}`, t: SHORT[k] })),
  });
  const may = SESSIONS.filter((s) => s.may);
  const other = SESSIONS.filter((s) => !s.may);
  M27.tree([
    { id: "start", icon: "🏁", title: "Start", items: [
      { href: "#start", t: "Jak się uczyć", sub: [
        { href: "#start/plan", t: "Plan grudzień → maj" },
        { href: "#start/cel", t: "Cel: zdać czy maksymalizować" },
        { href: "#start/probne", t: "Kalendarz próbnych matur" },
      ] },
      { href: "#egzamin", t: "Jak wygląda egzamin" },
      { href: "#dzien-egzaminu", t: "Dzień egzaminu i procedury", sub: [
        { href: "#dzien-egzaminu/dz-terminy", t: "Terminy 2026/2027" },
        { href: "#dzien-egzaminu/dz-zabrac", t: "Co zabrać (kalkulator!)" },
        { href: "#dzien-egzaminu/dz-sala", t: "Na sali krok po kroku" },
        { href: "#dzien-egzaminu/dz-choroba", t: "Choroba albo wypadek" },
        { href: "#dzien-egzaminu/dz-dostosowania", t: "Dostosowania (do 10.02)" },
        { href: "#dzien-egzaminu/dz-wyniki", t: "Po wynikach: wgląd, poprawka" },
      ] },
    ] },
    { id: "zadania", icon: "✍️", title: "Zadania wg typów", items: [
      { href: "#mapa", t: "Mapa nauki – 40 typów", sub: [
        { href: "#mapa/etap-1", t: "Etap 1 – zdać maturę" },
        { href: "#mapa/etap-2", t: "Etap 2 – połowa punktów" },
        { href: "#mapa/etap-3", t: "Etap 3 – 60%" },
        { href: "#mapa/etap-4", t: "Etap 4 – w stronę 70%" },
        { href: "#mapa/etap-5", t: "Na koniec albo wcale" },
        { href: "#mapa/etap-6", t: "Usunięte od 2025" },
      ] },
    ].concat(GROUPS.map(groupItem)) },
    { id: "arkusze", icon: "📄", title: "Stare arkusze", items: [
      ...may.map((s) => ({ href: `#${s.view}`, t: s.name })),
      { href: "#inne", t: "Inne arkusze", also: other.map((s) => s.view), sub: other.map((s) => ({ href: `#${s.view}`, t: s.name + (s.old ? " · 46 pkt" : "") })) },
      { href: "#arkusze", t: "Lista arkuszy + PDF" },
    ] },
    { id: "porady", icon: "💡", title: "Porady i triki", items: [
      { href: "#porady-zadania", t: "Jak rozwiązywać zadania", sub: [
        { href: "#porady-zadania/pz-zamkniete", t: "Zamknięte, P/F, uzupełnij" },
        { href: "#porady-zadania/pz-otwarte", t: "Zadania otwarte" },
        { href: "#porady-zadania/pz-dowody", t: "Dowody („Wykaż”)" },
        { href: "#porady-zadania/pz-przepisy", t: "Przepisy na zadania otwarte" },
        { href: "#porady-zadania/pz-punkty", t: "Punkty częściowe" },
        { href: "#porady-zadania/pz-przejscia", t: "Na egzaminie: 3 przejścia" },
      ] },
      { href: "#bledy", t: "Najczęstsze błędy" },
      { href: "#nauka", t: "Jak się uczyć i stres", sub: [
        { href: "#nauka/nk-metoda", t: "Metoda nauki" },
        { href: "#nauka/nk-ai", t: "AI – tylko do sprawdzania" },
        { href: "#nauka/nk-ostatnie", t: "Ostatnie dni i poranek" },
        { href: "#nauka/nk-sala", t: "Pustka w głowie na sali" },
      ] },
    ] },
    { id: "sciagi", icon: "📚", title: "Ściągi i zasady", items: [
      { href: "#wzory", t: "Karta wzorów", sub: [
        { href: "#wzory/wz-jak", t: "Jak korzystać z karty" },
        { href: "#wzory/wz-toc", t: "Spis treści" },
        { href: "#wzory/wz-4", t: "Potęgi, logarytmy (s. 4–6)" },
        { href: "#wzory/wz-7", t: "Funkcja kwadratowa (s. 7)" },
        { href: "#wzory/wz-9", t: "Ciągi, procent składany (s. 9)" },
        { href: "#wzory/wz-11", t: "Trygonometria (s. 11)" },
        { href: "#wzory/wz-15", t: "Planimetria (s. 15)" },
        { href: "#wzory/wz-22", t: "Geometria analityczna (s. 22)" },
        { href: "#wzory/wz-26", t: "Stereometria (s. 26)" },
        { href: "#wzory/wz-28", t: "Kombinatoryka, prawdop. (s. 28)" },
        { href: "#wzory/wz-31", t: "Statystyka (s. 31)" },
      ] },
      { href: "#podstawy", t: "Podstawy do odświeżenia", sub: [
        { href: "#podstawy/p-liczby", t: "Ułamki i minusy" },
        { href: "#podstawy/p-potegi", t: "Potęgi i pierwiastki" },
        { href: "#podstawy/p-log", t: "Logarytmy" },
        { href: "#podstawy/p-dowod", t: "Dowód podzielności" },
        { href: "#podstawy/p-rown", t: "Równania i nierówności" },
        { href: "#podstawy/p-wykres", t: "Czytanie wykresu" },
        { href: "#podstawy/p-kw", t: "Funkcja kwadratowa" },
        { href: "#podstawy/p-tryg", t: "Trygonometria" },
        { href: "#podstawy/p-plan", t: "Planimetria" },
        { href: "#podstawy/p-komb", t: "Kombinatoryka i prawdop." },
      ] },
      { href: "#zasady", t: "Zasady oceniania w pigułce", sub: [
        { href: "#zasady/z-ogolne", t: "Uwagi ogólne CKE" },
        { href: "#zasady/z-zamkniete", t: "Zamknięte, P/F, uzupełnij" },
        { href: "#zasady/z-otwarte", t: "Otwarte: punkty za etapy" },
        { href: "#zasady/z-pierwszy", t: "Pierwszy punkt / 0 pkt – ściąga" },
        { href: "#zasady/z-zero", t: "Kiedy jest 0 pkt" },
        { href: "#zasady/z-zapis", t: "Zapis, przedziały, zaokrąglenia" },
        { href: "#zasady/z-karta", t: "Karta odpowiedzi i rozwiązań" },
      ] },
    ] },
  ]);
})();
