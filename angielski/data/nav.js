/* Spis treści (lewy pasek) działu angielskiego – ten sam układ pięciu grup co w polskim.
   Renderuje shared/site.js (M27.tree). Podstrony to zwykłe głębokie linki #widok/kotwica. */
(function () {
  "use strict";
  const year = (y) => ({ href: `#rok-${y}`, t: `Maj ${y} (PP + PR)`, sub: [
    { href: `#rok-${y}/pp-${y}`, t: "PP – podstawowy" },
    { href: `#rok-${y}/pr-${y}`, t: "PR – rozszerzony" },
  ] });
  const drill = (id, t) => ({ href: `#cwiczenia/t-${id}`, t });
  M27.tree([
    { id: "start", icon: "🏁", title: "Start", items: [
      { href: "#start", t: "Jak się uczyć" },
      { href: "#egzamin", t: "Jak wygląda egzamin" },
      { href: "#dzien-egzaminu", t: "Dzień egzaminu i procedury", sub: [
        { href: "#dzien-egzaminu/dz-terminy", t: "Terminy 2026/2027" },
        { href: "#dzien-egzaminu/dz-zabrac", t: "Co zabrać" },
        { href: "#dzien-egzaminu/dz-sala", t: "Na sali krok po kroku" },
        { href: "#dzien-egzaminu/dz-choroba", t: "Choroba albo wypadek" },
        { href: "#dzien-egzaminu/dz-dostosowania", t: "Dostosowania (do 7/8.02)" },
        { href: "#dzien-egzaminu/dz-wyniki", t: "Po wynikach: wgląd, poprawka" },
      ] },
    ] },
    { id: "zadania", icon: "✍️", title: "Zadania wg typów", items: [
      { href: "#cwiczenia", t: "Środki językowe i luki – 180", sub: [
        drill("pr-slowo", "Słowotwórstwo PR"), drill("pr-gram", "Wyrazy w nawiasach PR"), drill("pr-transf", "Transformacje PR"),
        drill("pp-transf", "Transformacje PP"), drill("pp-gram", "Wyrazy w nawiasach PP"), drill("pp-tlum", "Tłumaczenie fragmentów PP"),
        drill("pp-luki", "Luki – jeden wyraz PP"), drill("pp-forma", "Wyraz w odpowiedniej formie PP"),
        drill("pr-sluch", "Słuchanie PR – luki"), drill("pr-czyt", "Czytanie PR – luki"),
        drill("pp-sluch", "Słuchanie PP – luki"), drill("pp-czyt", "Czytanie PP – luki"),
      ] },
      { href: "#pisanie-pp", t: "Wypowiedź pisemna PP – 8 tematów" },
      { href: "#pisanie-pr", t: "Wypowiedź pisemna PR – 10 tematów" },
      { href: "#ustny", t: "Ustny – 2 zestawy CKE" },
    ] },
    { id: "arkusze", icon: "📄", title: "Stare arkusze", items: [
      year(2026), year(2025), year(2024), year(2023),
      { href: "#rok-inne", t: "Inne arkusze", sub: [
        { href: "#rok-inne/pp-2026-03", t: "PP marzec 2026 (próbny)" },
        { href: "#rok-inne/pp-2024-12", t: "PP grudzień 2024 (diagn.)" },
        { href: "#rok-inne/pp-2023-12", t: "PP grudzień 2023 (diagn.)" },
        { href: "#rok-inne/pp-2022-03", t: "PP marzec 2022 (pokazowy)" },
        { href: "#rok-inne/pr-2024-12", t: "PR grudzień 2024 (diagn.)" },
      ] },
      { href: "#arkusze", t: "Lista arkuszy + PDF + nagrania" },
    ] },
    { id: "porady", icon: "💡", title: "Porady i triki", items: [
      { href: "#technika", t: "Słuchanie, czytanie, środki językowe", sub: [
        { href: "#technika/t-sluch", t: "Słuchanie" },
        { href: "#technika/t-czyt", t: "Czytanie" },
        { href: "#technika/t-luki", t: "Luki otwarte" },
        { href: "#technika/t-srodki", t: "Środki językowe" },
      ] },
      { href: "#porady-pisanie", t: "Jak pisać", sub: [
        { href: "#porady-pisanie/pp", t: "PP: e-mail / blog" },
        { href: "#porady-pisanie/pr", t: "PR: rozprawka, list, artykuł" },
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
      { href: "#gramatyka", t: "Gramatyka" },
      { href: "#zwroty", t: "Zwroty i szablony", sub: [
        { href: "#zwroty/pp-szablon", t: "PP: szablon" },
        { href: "#zwroty/pp-zwroty", t: "PP: bank zwrotów" },
        { href: "#zwroty/pr-formy", t: "PR: struktura i zwroty" },
        { href: "#zwroty/u-zwroty", t: "Ustny: bank zwrotów" },
      ] },
      { href: "#zasady", t: "Zasady techniczne", sub: [
        { href: "#zasady/z-limity", t: "Limity wyrazów" },
        { href: "#zasady/z-straty", t: "Automatyczne straty" },
        { href: "#zasady/karta", t: "Zapis odpowiedzi i pisownia" },
        { href: "#zasady/kryteria-pisanie", t: "Kryteria: wypowiedź pisemna" },
        { href: "#zasady/u-kryteria", t: "Kryteria: ustny" },
      ] },
    ] },
  ]);
})();
