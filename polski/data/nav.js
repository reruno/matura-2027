/* Spis treści (lewy pasek) działu polskiego – ten sam układ pięciu grup co w angielskim.
   Renderuje shared/site.js (M27.tree). Podstrony to zwykłe głębokie linki #widok/kotwica. */
(function () {
  "use strict";
  const year = (y) => ({ href: `#rok-${y}`, t: `Maj ${y}`, sub: [
    { href: `#rok-${y}/r${y}-c1`, t: "Część 1. – język w użyciu" },
    { href: `#rok-${y}/r${y}-c2`, t: "Część 2. – test historycznoliteracki" },
    { href: `#rok-${y}/r${y}-wyp`, t: "Wypracowanie" },
  ] });
  M27.tree([
    { id: "start", icon: "🏁", title: "Start", items: [
      { href: "#start", t: "Jak się uczyć" },
      { href: "#egzamin", t: "Jak wygląda egzamin" },
      { href: "#dzien-egzaminu", t: "Dzień egzaminu i procedury", sub: [
        { href: "#dzien-egzaminu/dz-terminy", t: "Terminy 2026/2027" },
        { href: "#dzien-egzaminu/dz-zabrac", t: "Co zabrać" },
        { href: "#dzien-egzaminu/dz-sala", t: "Na sali krok po kroku" },
        { href: "#dzien-egzaminu/dz-choroba", t: "Choroba albo wypadek" },
        { href: "#dzien-egzaminu/dz-dostosowania", t: "Dostosowania (do 10.02)" },
        { href: "#dzien-egzaminu/dz-wyniki", t: "Po wynikach: wgląd, poprawka" },
      ] },
    ] },
    { id: "zadania", icon: "✍️", title: "Zadania wg typów", items: [
      { href: "#wypracowanie", t: "Wypracowania – 14 tematów" },
      { href: "#notatki", t: "Notatki syntetyzujące – 7" },
      { href: "#ustny", t: "Ustny – 76 pytań jawnych", sub: [
        { href: "#ustny/jawne", t: "Zadania jawne (76)" },
        { href: "#ustny/niejawne", t: "Zadanie 2. – niejawne" },
      ] },
    ] },
    { id: "arkusze", icon: "📄", title: "Stare arkusze", items: [
      year(2026), year(2025), year(2024), year(2023),
      { href: "#inne", t: "Inne arkusze", also: ["rok-2026-03", "rok-2024-12", "rok-2023-12"], sub: [
        { href: "#rok-2026-03", t: "Marzec 2026 (próbny)" },
        { href: "#rok-2024-12", t: "Grudzień 2024 (diagnostyczny)" },
        { href: "#rok-2023-12", t: "Grudzień 2023 (diagnostyczny)" },
      ] },
      { href: "#arkusze", t: "Lista arkuszy + PDF" },
    ] },
    { id: "porady", icon: "💡", title: "Porady i triki", items: [
      { href: "#porady-wypracowanie", t: "Jak napisać wypracowanie", sub: [
        { href: "#porady-wypracowanie/spojnik", t: "Temat z „i” / „a” (CKE 2026)" },
        { href: "#porady-wypracowanie/metoda", t: "Metoda krok po kroku" },
        { href: "#porady-wypracowanie/konteksty", t: "Jak działają konteksty" },
        { href: "#porady-wypracowanie/przyklad", t: "Przykład konspektu" },
      ] },
      { href: "#porady-test", t: "Jak rozwiązywać test", sub: [
        { href: "#porady-test/czesc1", t: "Część 1. – jak czytać" },
        { href: "#porady-test/notatka", t: "Notatka – metoda" },
        { href: "#porady-test/czesc2", t: "Część 2. – co się powtarza" },
      ] },
      { href: "#porady-ustny", t: "Jak przygotować ustny" },
      { href: "#bledy", t: "Najczęstsze błędy" },
      { href: "#nauka", t: "Jak się uczyć i stres", sub: [
        { href: "#nauka/nk-metoda", t: "Metoda nauki" },
        { href: "#nauka/nk-ai", t: "AI – tylko do sprawdzania" },
        { href: "#nauka/nk-ostatnie", t: "Ostatnie dni i poranek" },
        { href: "#nauka/nk-sala", t: "Pustka w głowie na sali" },
      ] },
    ] },
    { id: "sciagi", icon: "📚", title: "Ściągi i zasady", items: [
      { href: "#lektury", t: "Karty lektur", sub: [
        { href: "#lektury/lalka", t: "Lalka" },
        { href: "#lektury/dziady-3", t: "Dziady cz. III" },
        { href: "#lektury/przedwiosnie", t: "Przedwiośnie" },
        { href: "#lektury/zbrodnia-i-kara", t: "Zbrodnia i kara" },
        { href: "#lektury/wesele", t: "Wesele" },
        { href: "#lektury/dzuma", t: "Dżuma" },
        { href: "#lektury/rok-1984", t: "Rok 1984" },
        { href: "#lektury/tier-b", t: "Grupa B →" },
        { href: "#lektury/tier-c", t: "Grupa C →" },
      ] },
      { href: "#epoki", t: "Epoki i środki stylistyczne", sub: [
        { href: "#epoki/epoki", t: "Ściąga z epok" },
        { href: "#epoki/srodki", t: "Środki stylistyczne (20)" },
        { href: "#epoki/kochanowski-test", t: "Utwory z informatora" },
      ] },
      { href: "#zasady", t: "Zasady oceniania w pigułce", sub: [
        { href: "#zasady/z-limity", t: "Limity wyrazów" },
        { href: "#zasady/pulapki", t: "Automatyczne straty" },
        { href: "#zasady/zabrac", t: "Zapis odpowiedzi i pisownia" },
        { href: "#zasady/kryteria", t: "Kryteria: wypracowanie" },
        { href: "#zasady/kryteria-notatka", t: "Kryteria: notatka" },
        { href: "#zasady/kryteria-ustny", t: "Kryteria: ustny" },
      ] },
    ] },
  ]);
  // stare nazwy widoków (zakładki sprzed przebudowy)
  M27.alias({ test: "porady-test" });
})();
