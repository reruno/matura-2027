/* Oficjalne kryteria CKE (wiernie skrócone) – używane w promptach "Sprawdź z AI".
 * Źródła: Zasady oceniania rozwiązań zadań, j. angielski PP i PR, termin główny 2026 (CKE);
 * Informator o egzaminie maturalnym z języka angielskiego od roku szkolnego 2024/2025 (część ustna). */
window.ANG_CRIT = {};

ANG_CRIT.pp = function (words, shortRule) {
  return `Wypowiedź pisemna, poziom podstawowy (zadanie 12), maks. 12 pkt: treść 0–5, spójność i logika 0–2, zakres środków językowych 0–3, poprawność środków językowych 0–2.

TREŚĆ (0–5). Najpierw liczy się, do ilu z 4 podpunktów zdający się ODNIÓSŁ, potem ile z nich ROZWINĄŁ:
- odniósł się do 4: rozwinął 4 → 5 pkt; 3 → 4 pkt; 2 → 3 pkt; 1 → 2 pkt; 0 → 2 pkt
- odniósł się do 3: rozwinął 3 → 3 pkt; 2 → 3 pkt; 1 → 2 pkt; 0 → 1 pkt
- odniósł się do 2: rozwinął 2 → 2 pkt; 1 → 1 pkt; 0 → 1 pkt
- odniósł się do 1: rozwinął 1 → 1 pkt; 0 → 0 pkt
- odniósł się do 0 → 0 pkt
Uszczegółowienia:
- „Nie odniósł się” = nie realizuje podpunktu albo realizuje go niekomunikatywnie. „Odniósł się” = realizacja komunikatywna, ale minimalna (1–2 minimalne odniesienia, np. "I wanted to see the mountains again."). „Rozwinął” = co najmniej 3 komunikatywne minimalne odniesienia ALBO 1–2 bardziej rozbudowane (np. "There are many changes in the village. A lot of new, private houses have been built in the area.").
- Podpunkt dwuczłonowy: rozwinięty tylko wtedy, gdy zdający odniósł się do OBU członów i przynajmniej jeden przedstawił szczegółowiej; jeden człon (nawet rozbudowany) albo oba minimalnie = tylko „odniósł się”.
- Synonimy / równorzędne wyrażenia o jednym aspekcie = jedno odniesienie; pospolite modyfikatory (very, a little, some, much, many) i zaimki nie są kolejnym odniesieniem; nazwy własne – tylko gdy wnoszą informację. Wyrażenia typu "take part in a concert" = jedno odniesienie.
- Ten sam fragment nie może realizować dwóch podpunktów. Podpunkty ocenia się w całej pracy (mogą być w różnych miejscach).
- Odpowiadanie na podpunkty jak na pytania, bez precyzyjnego przekazania informacji – obniża treść (i może obniżyć spójność).
- Realizacja niestandardowa wymaga elementu, który pokazuje, że informacja dotyczy podpunktu. Komunikacja znacznie zaburzona niewłaściwą strukturą: rozwinięty → traktowany jak „odniósł się”, „odniósł się” → niezrealizowany.
- Wymijająca odpowiedź („nie wiem, dlaczego…”) dopuszczalna, jeśli naturalna w sytuacji. Kluczowy fragment w języku innym niż angielski = podpunkt niekomunikatywny; niekluczowy fragment w innym języku pomija się w ocenie treści.
SPÓJNOŚĆ I LOGIKA (0–2): 2 – całość spójna i logiczna lub sporadyczne usterki; 1 – dość liczne usterki w spójności/logice; 0 – w znacznej mierze niespójna/nielogiczna. Dłuższy niejasny fragment (1–2 zdania) → 1 pkt; więcej takich → 0. Usterki to m.in.: brak połączenia z podanym w arkuszu początkiem tekstu, odwołania do czegoś niewspomnianego, nieuzasadnione „przeskakiwanie” między czasami, błędy zakłócające komunikację, argument sprzeczny z logiką. Zmiana kolejności podpunktów i brak akapitów nie obniżają punktacji.

ZAKRES ŚRODKÓW JĘZYKOWYCH (0–3): 3 – szeroki zakres, liczne precyzyjne sformułowania (zróżnicowane środki na poziomie B1 lub wyższym); 2 – zadowalający zakres, obok środków pospolitych kilka precyzyjnych sformułowań; 1 – ograniczony zakres, głównie środki o wysokim stopniu pospolitości; 0 – bardzo ograniczony, wyłącznie najprostsze środki. „Precyzyjne sformułowania” = słownictwo swoiste dla tematu, unikanie good/nice/interesting, typowe kolokacje (np. heavy traffic zamiast many cars on the road) i struktury pasujące do sytuacji. Praca spełniająca wymogi tylko częściowo idzie na poziom niższy.

POPRAWNOŚĆ ŚRODKÓW JĘZYKOWYCH (0–2): 2 – brak błędów lub nieliczne błędy niezakłócające/sporadycznie zakłócające komunikację; 1 – liczne błędy niezakłócające lub czasami zakłócające komunikację ALBO bardzo liczne niezakłócające; 0 – liczne błędy często zakłócające ALBO bardzo liczne czasami/często zakłócające. Liczą się błędy gramatyczne, leksykalne i ortograficzne (NIE interpunkcyjne), w stosunku do długości tekstu. Skróty typu "thx" = błąd ortograficzny.

UWAGI DODATKOWE:
- Limit w poleceniu: ${words} wyrazów. ${shortRule}
- 0 pkt za treść → 0 pkt we wszystkich kryteriach. 1 pkt za treść → maks. 1 pkt w każdym pozostałym kryterium.
- 0 pkt we wszystkich kryteriach, jeśli praca jest całkowicie niezgodna z poleceniem, niekomunikatywna albo odtworzona z innego źródła. Fragmenty wyuczone / na inny temat, zaburzające spójność, nie są liczone do wyrazów ani do zakresu i poprawności.
- Liczenie wyrazów: wyrazy oddzielone spacją; formy skrócone (don't), wyrazy z dywizem, liczby i daty = 1 wyraz; podpis i podany w arkuszu początek się nie liczą.`;
};
ANG_CRIT.ppShortNew = "Jeżeli wypowiedź zawiera mniej niż 80 wyrazów, jest oceniana wyłącznie w kryterium treści (pozostałe kryteria 0 pkt).";
ANG_CRIT.ppShortOld = "W tym arkuszu (zasady do maja 2024) wypowiedź z 60 lub mniej wyrazami była oceniana tylko za treść. UWAGA: na maturze 2027 obowiązuje limit 100–150 wyrazów i próg „mniej niż 80 wyrazów → tylko treść” – oceniaj według tych aktualnych zasad i zaznacz, jeśli praca nie mieści się w 100–150.";

ANG_CRIT.pr = `Wypowiedź pisemna, poziom rozszerzony (zadanie 10), maks. 13 pkt: zgodność z poleceniem 0–5, spójność i logika 0–2, zakres środków językowych 0–3, poprawność środków językowych 0–3. Polecenie: 200–250 wyrazów, wszystkie wymogi formy.

ZGODNOŚĆ Z POLECENIEM (0–5) = 5 elementów TREŚCI (każdy 0–2) + 4 elementy FORMY (każdy 0–1), przeliczone wg tabeli C.
Elementy treści (tabela A):
1. Wstęp.
   ROZPRAWKA (teza): 2 – teza jasna, zgodna z tematem ORAZ z argumentacją w rozwinięciu; 1 – teza nie w pełni zgodna z tematem albo z argumentacją, lub znacznie odbiega od tematu, ale zgodna z argumentacją; 0 – brak tezy, teza niezgodna z tematem, niejasna, wstęp niekomunikatywny. W pełni poprawna teza musi ZAPOWIADAĆ oczekiwaną strukturę rozprawki (np. omówienie zalet i wad) – inaczej maks. poziom 1. Teza pomijająca kluczowy element tematu = odbiegająca od tematu.
   ARTYKUŁ (wprowadzenie): 2 – zgodne z tematem ORAZ ciekawe, oryginalne, zachęcające do czytania (np. pytanie, cytat); 1 – zgodne, ale schematyczne / typowe dla innego tekstu (np. rozprawki) / ciekawe, ale odbiegające od tematu; 0 – brak / niezgodne / niejasne.
   LIST FORMALNY (wstęp): 2 – zgodny z tematem i treścią ORAZ wskazujący cel/powód pisania listu; 1 – nie określa celu, cel niejasny, odbiega od tematu albo niezgodny z treścią listu; 0 – brak / niezgodny / niejasny.
2. i 3. Pierwszy i drugi element tematu: 2 – realizacja wieloaspektowa ORAZ/LUB pogłębiona (np. wsparta przykładami, szczegółowo omówiona); 1 – powierzchowna (tylko „lista” argumentów bez rozwinięcia, albo 1–2 aspekty omówione niezbyt szczegółowo); 0 – brak, jeden argument bez rozwinięcia, niekomunikatywna, niezwiązana z tematem.
4. Zakończenie: 2 – zgodne z tematem ORAZ treścią; powtórzenie wstępu tylko innymi słowami; 1 – nie w pełni zgodne, schematyczne (sztampowe, np. samo przeformułowanie tezy) lub powtarza wstęp tymi samymi słowami; 0 – brak, niekomunikatywne, niezgodne z tematem.
5. Fragmenty odbiegające od tematu / nie na temat: 2 – brak takich fragmentów; 1 – dłuższy fragment lub nieliczne krótkie fragmenty odbiegające; 0 – więcej.
Elementy formy (tabela B), każdy 1 albo 0 (jedna usterka wystarcza do 0):
1. Element charakterystyczny dla formy: rozprawka – teza umiejscowiona we wstępie; artykuł – tytuł; list – odpowiedni zwrot rozpoczynający i kończący.
2. Kompozycja – widoczny zamysł, funkcjonalne proporcje wstępu, rozwinięcia i zakończenia.
3. Segmentacja – podział na akapity merytorycznie uzasadniony (wypunktowanie = 0).
4. Długość – 180–280 wyrazów.
Tabela C (elementy treści / elementy formy 4–3 | 2–1 | 0): 10 → 5 | 4 | 3 pkt; 8–9 → 4 | 3 | 2; 6–7 → 3 | 2 | 1; 4–5 → 2 | 1 | 0; 2–3 → 1 | 0 | 0; 0–1 → 0 | 0 | 0.
Dodatkowo: fragmenty niezwiązane z elementami tematu nie są ich realizacją; konsekwentnie używany niewłaściwy wyraz kluczowy → dana część maks. poziom 1; ten sam fragment nie może być jednocześnie elementem tematu i wstępem/zakończeniem; jeśli cały ostatni akapit realizuje element tematu – brak zakończenia. Artykuł: "Dear Readers" nie jest tytułem.

SPÓJNOŚĆ I LOGIKA (0–2): 2 – najwyżej 2 usterki; 1 – 3–5 usterek; 0 – 6 lub więcej usterek (na poziomie zdania, akapitu, tekstu). Dłuższy niejasny fragment → 1 pkt, więcej takich → 0. Usterki: brak powiązań, odwołania do niewspomnianego, nieuzasadnione „przeskakiwanie” czasów, błędy zakłócające komunikację, argument sprzeczny z logiką.

ZAKRES ŚRODKÓW JĘZYKOWYCH (0–3): 3 – szeroki zakres (B2 lub wyżej); liczne fragmenty z naturalnością, różnorodnością frazeologiczną i precyzją; 2 – zadowalający (B2); kilka takich fragmentów, ale w większości struktury pospolite; 1 – ograniczony, głównie struktury pospolite; 0 – bardzo ograniczony. Precyzja = słownictwo swoiste dla tematu, unikanie nice/great/interesting. Rażące/liczne uchybienia w stosowności lub jednolitości stylu (np. potoczne fragmenty w rozprawce) → minus 1 pkt.

POPRAWNOŚĆ ŚRODKÓW JĘZYKOWYCH (0–3) – macierz błędów językowych (leksykalno-gramatycznych) × błędów zapisu (ortografia ORAZ interpunkcja – na PR liczona): nieliczne językowe + nieliczne zapisu → 3; nieliczne językowe + liczne zapisu → 2; liczne językowe + nieliczne zapisu → 2; liczne + liczne → 1; bardzo liczne językowe + nieliczne zapisu → 1; bardzo liczne + liczne → 0. Interpunkcja mniej istotna niż ortografia; ocenia się w stosunku do długości tekstu.

UWAGI DODATKOWE: mniej niż 160 wyrazów → oceniana wyłącznie zgodność z poleceniem (pozostałe kryteria 0); 0 pkt za zgodność → 0 za wszystko; 1 pkt za zgodność → maks. 1 pkt w każdym pozostałym kryterium; brak rozwinięcia (np. sam wstęp) → 0 we wszystkich; praca odtworzona z innego źródła → 0. Skróty typu "thx" = błąd ortograficzny. Liczenie wyrazów: wyrazy oddzielone spacją; formy skrócone, wyrazy z dywizem, liczby = 1 wyraz.`;

ANG_CRIT.oralTask = function (n) {
  const el = {
    1: "4 elementy = 4 kwestie podane w poleceniu (zdający ma je omówić w rozmowie i reagować na wypowiedzi egzaminującego, np. na jego wątpliwości lub sprzeciw)",
    2: "4 elementy = opis ilustracji (miejsce, osoby, czynności) + odpowiedzi na 3 pytania egzaminującego (nie zdawkowe, jednozdaniowe)",
    3: "4 elementy = wybór ilustracji najlepiej spełniającej warunki z polecenia i uzasadnienie wyboru (1) + wyjaśnienie powodów odrzucenia pozostałych ilustracji (1) + odpowiedzi na 2 pytania egzaminującego (2)",
  }[n];
  return `Część ustna egzaminu maturalnego z języka angielskiego (bez poziomu), zadanie ${n}. Sprawność komunikacyjna w tym zadaniu: 0–6 pkt.
W zadaniu ${n.toString()}: ${el}. Zdający powinien nie tylko odnieść się do każdego elementu, ale też go ROZWINĄĆ.
Tabela A – do ilu elementów zdający się odniósł / ile rozwinął:
- odniósł się do 4: rozwinął 4 → 6 pkt; 3 → 5; 2 → 4; 1 → 3; 0 → 2
- odniósł się do 3: rozwinął 3 → 4; 2 → 3; 1 → 2; 0 → 1
- odniósł się do 2: rozwinął 2 → 3; 1 → 2; 0 → 1
- odniósł się do 1: rozwinął 1 → 1; 0 → 0
- 0 elementów → 0
Tabela B: jeśli zdający czasami potrzebuje pomocy egzaminującego${n === 1 ? " ORAZ/LUB jego wypowiedzi są częściowo nieadekwatne do tematu, kontekstu rozmowy i wypowiedzi egzaminującego" : ""} → minus 1 pkt; znacznej pomocy${n === 1 ? " / często nieadekwatne" : ""} → minus 2 pkt (do zera).
Ponadto (oceniane w całej rozmowie, od rozmowy wstępnej – tu podaj tylko orientacyjnie i skomentuj): zakres środków leksykalno-gramatycznych 0–4 (4 – szeroki zakres, swobodnie na tematy proste i złożone, rzadko słowa pospolite typu nice, interesting; 3 – zadowalający, ale na tematy złożone głównie słowa pospolite; 2 – ograniczony, kłopoty z tematami złożonymi; 1 – bardzo ograniczony), poprawność 0–4 (4 – sporadyczne błędy niezakłócające komunikacji; 3 – dość liczne, niezakłócające lub czasem zakłócające; 2 – liczne, zakłócające; 1 – bardzo liczne, w znacznym stopniu zakłócające), wymowa 0–2, płynność 0–2 (tych dwóch nie da się ocenić z tekstu – pomiń).
Uwaga: odpowiedź jest wpisana/podyktowana – oceniaj ją tak, jakby była wypowiedziana na egzaminie; czasy: zad. 1 ok. 3 min rozmowy, zad. 2 opis ok. 1 min + pytania ok. 2 min, zad. 3 wybór i odrzucenie ok. 2 min + 2 pytania ok. 2 min.`;
};
