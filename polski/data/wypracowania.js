/* Tematy wypracowań z 7 arkuszy CKE + „uszczegółowienia zasad oceniania” do każdego tematu
   (skrót wierny dokumentom *-zasady-cz2.pdf). Pomysły „idee” to własne propozycje, nie CKE. */
window.POL_PAPERS = [
  { id: "2023-05", name: "Maj 2023", list: "2023", zad: 18 },
  { id: "2023-12", name: "Grudzień 2023 (diagnostyczny)", list: "2023", zad: 15, file: "2023-12-diagnostyczny" },
  { id: "2024-05", name: "Maj 2024", list: "2023", zad: 17 },
  { id: "2024-12", name: "Grudzień 2024 (diagnostyczny)", list: "2024", zad: 15, file: "2024-12-diagnostyczny" },
  { id: "2025-05", name: "Maj 2025", list: "2024", zad: 15 },
  { id: "2026-03", name: "Marzec 2026 (próbny)", list: "2024", zad: 17, file: "2026-03-probny" },
  { id: "2026-05", name: "Maj 2026", list: "2024", zad: 17 },
];

/* Lista lektur drukowana na s. 3–4 arkusza 2. */
window.POL_LISTS = {
  "2023": {
    title: "Lista z arkuszy V 2023, XII 2023, V 2024 („lista lektur obowiązkowych w roku szkolnym 2022/2023 i 2023/2024”)",
    groups: [
      ["Poziom podstawowy", "Biblia (fragmenty Księgi Rodzaju, Hioba, Koheleta, Pieśni nad Pieśniami, Psalmów, Apokalipsy św. Jana); J. Parandowski, Mitologia, cz. I Grecja; Homer, Iliada (fr.); Sofokles, Antygona; Lament świętokrzyski (fr.); Legenda o św. Aleksym (fr.); Rozmowa Mistrza Polikarpa ze Śmiercią (fr.); Kwiatki świętego Franciszka z Asyżu (fr.); Pieśń o Rolandzie (fr.); Gall Anonim, Kronika polska (fr.); Dante, Boska Komedia (fr.); J. Kochanowski, Odprawa posłów greckich; P. Skarga, Kazania sejmowe (fr.); J. Ch. Pasek, Pamiętniki (fr.); W. Szekspir, Makbet; Molier, Skąpiec; A. Mickiewicz, Konrad Wallenrod, Dziady cz. III; J. Słowacki, Kordian; B. Prus, Lalka; E. Orzeszkowa, Gloria victis; H. Sienkiewicz, Potop; F. Dostojewski, Zbrodnia i kara; S. Wyspiański, Wesele; S. Żeromski, Przedwiośnie; T. Borowski, Proszę państwa do gazu, Ludzie, którzy szli; G. Herling-Grudziński, Inny świat; H. Krall, Zdążyć przed Panem Bogiem; A. Camus, Dżuma; G. Orwell, Rok 1984; S. Mrożek, Tango; M. Nowakowski, Raport o stanie wojennym (wybrane opowiadanie), Górą „Edek”; J. Dukaj, Katedra; A. Stasiuk, Miejsce; O. Tokarczuk, Profesor Andrews w Warszawie"],
      ["Ze szkoły podstawowej", "I. Krasicki, bajki; A. Mickiewicz, Dziady cz. II, Pan Tadeusz; J. Słowacki, Balladyna"],
      ["Poziom rozszerzony", "Homer, Odyseja (fr.); Arystoteles, Poetyka, Retoryka (fr.); Platon, Państwo (fr.); św. Augustyn, Wyznania (fr.); św. Tomasz z Akwinu, Summa teologiczna (fr.); M. de Montaigne, Próby (fr.); W. Szekspir, Hamlet; J. Słowacki, Lilla Weneda; Z. Krasiński, Nie-Boska Komedia; powieść realistyczna/naturalistyczna (Ojciec Goriot / Klub Pickwicka / Martwe dusze / Pani Bovary); S. Wyspiański, Noc listopadowa; F. Kafka, Proces (fr.); M. Bułhakow, Mistrz i Małgorzata; S. I. Witkiewicz, Szewcy; B. Schulz, Sklepy cynamonowe (wybrane); T. Konwicki, Mała Apokalipsa; S. Mrożek, wybrane opowiadania"],
      ["Inne lektury obowiązkowe (podstawa)", "W. Szekspir, Romeo i Julia; I. Krasicki, wybrane satyry; A. Mickiewicz, ballady, w tym Romantyczność; B. Prus, Z legend dawnego Egiptu; W. S. Reymont, Chłopi (t. I Jesień); S. Żeromski, Rozdzióbią nas kruki, wrony…; W. Gombrowicz, Ferdydurke (fr.); J. Mackiewicz, Droga donikąd (fr.); A. Libera, Madame; R. Kapuściński, Podróże z Herodotem (fr.); A. Fredro, Zemsta; (PR) Arystofanes, Chmury; Wergiliusz, Eneida (fr.); F. Rabelais, Gargantua i Pantagruel (fr.); J. Kochanowski, Treny (jako cykl); J. L. Borges, wybrane opowiadanie; J. Głowacki, Antygona w Nowym Jorku"],
    ],
  },
  "2024": {
    title: "Lista z arkuszy XII 2024, V 2025, III 2026, V 2026 (zgodna z podstawą programową z 2024 r.) – taka sama lista będzie najpewniej w 2027 r.",
    groups: [
      ["Zakres podstawowy", "Biblia (fragmenty Księgi Rodzaju, Hioba, Koheleta, Psalmów, Apokalipsy św. Jana); J. Parandowski, Mitologia, cz. I Grecja; Homer, Iliada (fr.); Sofokles, Antygona; Lament świętokrzyski (fr.); Rozmowa Mistrza Polikarpa ze Śmiercią (fr.); Pieśń o Rolandzie (fr.); W. Szekspir, Makbet; Molier, Skąpiec; I. Krasicki, wybrana satyra; A. Mickiewicz, wybrane ballady, w tym Romantyczność, Dziady cz. III; B. Prus, Lalka; H. Sienkiewicz, Potop (fr.); F. Dostojewski, Zbrodnia i kara; S. Wyspiański, Wesele; W. S. Reymont, Chłopi (fr.); S. Żeromski, Przedwiośnie; W. Gombrowicz, Ferdydurke (fr.); T. Borowski, Proszę państwa do gazu; G. Herling-Grudziński, Inny świat (fr.); H. Krall, Zdążyć przed Panem Bogiem; A. Camus, Dżuma; G. Orwell, Rok 1984; S. Mrożek, Tango; M. Nowakowski, Górą „Edek”; A. Stasiuk, Miejsce; O. Tokarczuk, Profesor Andrews w Warszawie; R. Kapuściński, Podróże z Herodotem (fr.)"],
      ["Ze szkoły podstawowej", "I. Krasicki, bajki; A. Mickiewicz, Dziady cz. II, Pan Tadeusz (księgi I, II, IV, X, XI, XII); A. Fredro, Zemsta; J. Słowacki, Balladyna"],
      ["Zakres rozszerzony", "Homer, Odyseja (fr.); Dante, Boska Komedia (fr.); J. Kochanowski, Treny (jako cykl); W. Szekspir, Hamlet; J. Słowacki, Kordian; powieść realistyczna/naturalistyczna (Ojciec Goriot / Klub Pickwicka / Martwe dusze / Pani Bovary); F. Kafka, Proces (fr.); M. Bułhakow, Mistrz i Małgorzata; S. I. Witkiewicz, Szewcy; B. Schulz, Sklepy cynamonowe (wybrane); T. Konwicki, Mała Apokalipsa; J. Głowacki, Antygona w Nowym Jorku; S. Mrożek, wybrane opowiadanie; wybrany esej G. Herlinga-Grudzińskiego, Z. Herberta"],
      ["Inne lektury obowiązkowe (podstawa 2018)", "Legenda o św. Aleksym (fr.); Kwiatki świętego Franciszka (fr.); Gall Anonim, Kronika polska (fr.); J. Kochanowski, Odprawa posłów greckich; P. Skarga, Kazania sejmowe (fr.); J. Ch. Pasek, Pamiętniki (fr.); W. Szekspir, Romeo i Julia; A. Mickiewicz, Konrad Wallenrod; Z. Krasiński, Nie-Boska Komedia; B. Prus, Z legend dawnego Egiptu; E. Orzeszkowa, Gloria victis; S. Żeromski, Rozdzióbią nas kruki, wrony…; T. Borowski, Ludzie, którzy szli; J. Mackiewicz, Droga donikąd (fr.); M. Nowakowski, Raport o stanie wojennym (wybrane opowiadanie); J. Dukaj, Katedra; A. Libera, Madame; A. Mickiewicz, Pan Tadeusz (całość); (PR) Arystoteles, Platon, Arystofanes, Wergiliusz, św. Augustyn, św. Tomasz, Rabelais, Montaigne, J. Słowacki, Lilla Weneda; S. Wyspiański, Noc listopadowa; J. L. Borges, wybrane opowiadanie"],
    ],
  },
};

window.POL_ESSAYS = [
  // ---------- MAJ 2023 ----------
  { id: "w-2023-05-1", paper: "2023-05", nr: 1, topic: "Człowiek – istota pełna sprzeczności.",
    req: "lektury obowiązkowej – utworu epickiego albo dramatycznego; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: człowiek – każda postać literacka (także nie-ludzka), jednostka albo zbiorowość; sprzeczność – stosunek między kontrastującymi myślami, cechami, poglądami, postawami, czynami a słowami; „pełna sprzeczności” – wymagane są co najmniej DWIE sprzeczności (np. dobro i zło, emocje i rozsądek), nie trzeba ich nazywać.
Sposoby realizacji: sprzeczności w jednostce; między zbiorowościami; w jednostce i między zbiorowościami; między jednostką a zbiorowością.
Praca częściowo na temat: omawia jedną sprzeczność + zawiera opinię albo uzasadnienie.
Jeśli w całej pracy omówiona jest tylko jedna, ta sama sprzeczność – jeden utwór może być w pełni funkcjonalny, drugi najwyżej częściowo. Jeśli zdający uznaje, że człowiek nie jest istotą sprzeczną – każdy utwór najwyżej częściowo funkcjonalny.`,
    ideas: [["lalka", "Wokulski: romantyk i pozytywista, kupiec i marzyciel, rozsądek w interesach – ślepota w miłości."], ["zbrodnia-i-kara", "Raskolnikow: zabójca, który oddaje ostatnie pieniądze na pogrzeb Marmieładowa."], ["makbet", "Makbet: odważny wódz i zbrodniarz dręczony sumieniem."], ["dziady-3", "Konrad: miłość do narodu i pycha w Wielkiej Improwizacji."]] },
  { id: "w-2023-05-2", paper: "2023-05", nr: 2, topic: "Co sprawia, że człowiek staje się dla drugiego człowieka bohaterem?",
    req: "lektury obowiązkowej – utworu epickiego albo dramatycznego; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: bohater – np. przykład/wzór/idol/autorytet, jednostka odznaczająca się męstwem, wzbudzająca zainteresowanie lub czasową fascynację; relacja „bohater dla drugiego człowieka” – bohater literacki dla innego bohatera, dla czytelnika, postać dla autora; „co sprawia” – pozytywny albo negatywny, stały albo zmienny czynnik (cecha, zachowanie, postawa).
Praca częściowo na temat: omawia bohaterstwo / przykład bycia bohaterem ALBO czynnik, który czyni kogoś bohaterem + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: odwołanie do bohaterstwa ORAZ określenie, kto dla kogo jest bohaterem, i wskazanie czynnika. Częściowo: bohaterstwo ALBO czynnik.
Charakterystyka bohatera jest argumentacją, jeśli zdający wyciąga z niej wnioski.`,
    ideas: [["dzuma", "Rieux i Tarrou – zwykła, codzienna praca przy chorych jako heroizm; Rambert zmienia zdanie pod ich wpływem."], ["zdazyc", "Marek Edelman – bohater, który sam odrzuca patos; bohaterstwem jest godna śmierć i ratowanie życia."], ["przedwiosnie", "Ojciec Seweryn i jego legenda o szklanych domach – autorytet dla Cezarego."], ["potop", "Kmicic – bohater po przemianie (kolubryna pod Jasną Górą)."]] },
  // ---------- GRUDZIEŃ 2023 ----------
  { id: "w-2023-12-1", paper: "2023-12", nr: 1, topic: "Niebezpieczeństwo idealizowania rzeczywistości.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: niebezpieczeństwo – stan zagrażający jednostce/zbiorowości; idealizowanie – postrzeganie czegoś/kogoś jako lepszego, niż jest; rzeczywistość – warunki życia; może chodzić o różne aspekty albo jeden (np. miłość).
Sposoby: idealizowanie przez jednostkę, przez zbiorowość, przez obie.
Praca częściowo na temat: omawia idealizowanie rzeczywistości + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: odwołanie do idealizowania ORAZ rozważenie, czy jest ono niebezpieczne. Częściowo: tylko odwołanie do idealizowania.`,
    ideas: [["lalka", "Wokulski idealizuje Izabelę – kończy się to próbą samobójczą pod Skierniewicami."], ["przedwiosnie", "Mit szklanych domów zderza się z nędzą przygranicznych miasteczek i Warszawy."], ["wesele", "Inteligencja idealizuje chłopów (chłopomania) i ich gotowość do czynu."], ["rok-1984", "Partia każe widzieć idealny świat w statystykach Ministerstwa Prawdy."]] },
  { id: "w-2023-12-2", paper: "2023-12", nr: 2, topic: "Wierność tradycji a szukanie nowych dróg – różne postawy życiowe.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: wierność tradycji – postępowanie/przekonania zgodne z utrwalonymi zasadami społeczności; szukanie nowych dróg – przemyślenia, poglądy lub działania odmienne od tradycji; postawa życiowa – stosunek do życia lub zjawisk, sposób postępowania.
Praca częściowo na temat: postawa wierności tradycji ALBO szukania nowych dróg + opinia albo uzasadnienie.
Zdający powinien rozważyć OBA człony. Jeśli w całej pracy omawia tylko jeden – jeden utwór w pełni funkcjonalny, drugi najwyżej częściowo. Można: tradycję pokazać w jednym utworze, nowe drogi w drugim (oba w pełni funkcjonalne), albo oba człony w każdym utworze.`,
    ideas: [["tango", "Artur chce wrócić do norm, rodzice (Stomil, Eleonora) żyją w świecie, gdzie wszystkie granice zniesiono."], ["chlopi", "Lipce żyją rytmem obrzędów i kalendarza kościelnego."], ["lalka", "Wokulski – nowa droga kupca-wynalazcy wobec skostniałej arystokracji Łęckich."], ["pan-tadeusz", "Sędzia i obyczaj szlachecki wobec „nowinek” Hrabiego i Telimeny."]] },
  // ---------- MAJ 2024 ----------
  { id: "w-2024-05-1", paper: "2024-05", nr: 1, topic: "Bunt i jego konsekwencje dla człowieka.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: bunt – sprzeciw, protest, opór jednostki/zbiorowości (czynny lub bierny) albo namawianie do sprzeciwu; konsekwencja – następstwo (społeczne, psychologiczne, moralne, polityczne, ekonomiczne); człowiek – jednostka albo zbiorowość, także postać nie-ludzka.
Sposoby: konsekwencje dla buntującego się, dla tego, przeciw komu się buntowano, dla otoczenia buntownika (dopuszczalne inne ujęcia).
Praca częściowo na temat: bunt ALBO konsekwencje buntu + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: bunt ORAZ jego konsekwencje. Częściowo: tylko jedno z dwóch.`,
    ideas: [["antygona", "Antygona łamie zakaz Kreona – ginie, a jej bunt pociąga śmierć Hajmona i Eurydyki."], ["dziady-3", "Bunt Konrada wobec Boga – opętanie, egzorcyzmy ks. Piotra."], ["rok-1984", "Winston pisze pamiętnik i romansuje z Julią – kończy złamany w Ministerstwie Miłości."], ["tango", "Bunt Artura przeciw braku zasad kończy się jego śmiercią i władzą Edka."]] },
  { id: "w-2024-05-2", paper: "2024-05", nr: 2, topic: "Jak relacja z drugą osobą kształtuje człowieka?",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: relacja – związek lub zależność między ludźmi, grupami, osobą a grupą; kształtować – powodować nabranie cech, wpływać, zmieniać zachowanie/postawę/sposób myślenia; „jak kształtuje” – efekt albo sposób/proces kształtowania.
Sposoby: wzajemne kształtowanie się osób w relacji; kształtowanie jednej osoby przez relację z drugą (dopuszczalne inne).
Praca częściowo na temat: relacja ALBO kształtowanie + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: relacja ORAZ kształtowanie człowieka. Częściowo: jedno z dwóch.`,
    ideas: [["zbrodnia-i-kara", "Sonia prowadzi Raskolnikowa do przyznania się i odrodzenia (czytanie o Łazarzu, epilog)."], ["lalka", "Miłość do Izabeli zmienia Wokulskiego – staje się kupcem-arystokratą, a potem zgorzkniałym człowiekiem."], ["dzuma", "Przyjaźń Rieux i Tarrou – kąpiel w morzu jako chwila wspólnoty."], ["przedwiosnie", "Gajowiec i Lulek – dwa autorytety, między którymi kształtują się poglądy Cezarego."]] },
  // ---------- GRUDZIEŃ 2024 ----------
  { id: "w-2024-12-1", paper: "2024-12", nr: 1, topic: "Różne postawy wyrażające miłość do ojczyzny.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: ojczyzna – kraj urodzenia/obywatelstwa, kraj związany więzią narodową, wspólnota wartości narodowych; postawa wyrażająca miłość do ojczyzny – postępowanie, poglądy, myśli ujawniające patriotyzm.
Praca częściowo na temat: jedna postawa patriotyczna + opinia albo uzasadnienie.
Należy omówić RÓŻNE postawy. Jeśli w całej pracy jest tylko jedna, ta sama postawa – jeden utwór w pełni funkcjonalny, drugi najwyżej częściowo.`,
    ideas: [["dziady-3", "Konrad (bunt i walka), ks. Piotr (pokora, mesjanizm), młodzież filomacka (męczeństwo) – kontra salon warszawski."], ["przedwiosnie", "Wizje Gajowca (ewolucja, praca państwowa) i Lulka (rewolucja) – różne pomysły na Polskę."], ["potop", "Kmicic walczący pod Jasną Górą wobec zdrady Radziwiłłów."], ["lalka", "Rzecki (wierność idei napoleońskiej, Węgry 1848) i Wokulski (powstanie styczniowe, potem praca)."]] },
  { id: "w-2024-12-2", paper: "2024-12", nr: 2, topic: "Co sprawia, że człowiek nie może w pełni decydować o własnym losie?",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: los – bieg zdarzeń w życiu człowieka; „co sprawia” – pozytywny albo negatywny, stały albo zmienny, wewnętrzny albo zewnętrzny czynnik (inny człowiek, warunki ekonomiczne, historyczne, polityczne, społeczne, cechy człowieka).
Praca częściowo na temat: określenie, o czym ktoś nie może w pełni zdecydować ALBO omówienie czynnika + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: o czym ktoś nie może zdecydować ORAZ czynnik. Częściowo: jedno z dwóch.`,
    ideas: [["antygona", "Fatum ciążące nad rodem Labdakidów i prawo Kreona."], ["makbet", "Przepowiednia czarownic i namowy Lady Makbet – ale decyzja o zbrodni należy do Makbeta."], ["inny-swiat", "System łagrów odbiera więźniom decyzję nawet o własnym ciele (Kostylew)."], ["dzuma", "Epidemia zamyka Oran – Rambert nie może wyjechać do ukochanej."]] },
  // ---------- MAJ 2025 ----------
  { id: "w-2025-05-1", paper: "2025-05", nr: 1, topic: "Źródło nadziei w czasach trudnych dla człowieka.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: źródło – przyczyna/inspiracja (coś lub ktoś); nadzieja – oczekiwanie, że spełni się coś pożądanego; czasy trudne – okres nieprzyjemny, dramatyczny, wymagający wysiłku, w wymiarze jednostkowym (np. młodość, starość, podróż, związek) albo historycznym (epoka, wydarzenie); człowiek – jednostka albo zbiorowość.
Praca częściowo na temat: nadzieja w czasach trudnych + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: źródło nadziei ORAZ określenie czasów trudnych. Częściowo: nadzieja w trudnych czasach ALBO źródło nadziei.`,
    ideas: [["dzuma", "Solidarność ludzi z oddziałów sanitarnych Tarrou, surowica doktora Castela."], ["rok-1984", "Winston pokłada nadzieję w prolach – i ta nadzieja okazuje się złudna."], ["biblia", "Hiob – wierność Bogu w cierpieniu; odpowiedź Boga z wichru."], ["dziady-3", "Widzenie ks. Piotra – zapowiedź wskrzesiciela narodu (44)."]] },
  { id: "w-2025-05-2", paper: "2025-05", nr: 2, topic: "Jak błędna ocena sytuacji wpływa na życie człowieka?",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: sytuacja – wydarzenie, okoliczności, stan rzeczy; błędna ocena sytuacji – niewłaściwy osąd rzeczywistości, fałszywe przekonanie; wpływać – powodować nabranie cech, zmieniać zachowanie/postawę; „jak wpływa” – efekt albo sposób/proces.
Praca częściowo na temat: odniesienie do błędnej oceny sytuacji + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: błędna ocena sytuacji ORAZ jej wpływ na życie człowieka. Częściowo: jedno z dwóch.`,
    ideas: [["lalka", "Wokulski źle ocenia Izabelę i świat arystokracji."], ["rok-1984", "Winston bierze O’Briena za członka Bractwa i ufa panu Charringtonowi."], ["zbrodnia-i-kara", "Raskolnikow sądzi, że jest „niezwykłym” człowiekiem, któremu wolno zabić."], ["makbet", "Makbet ufa dwuznacznym przepowiedniom (las birnamski, nikt zrodzony z kobiety)."]] },
  // ---------- MARZEC 2026 ----------
  { id: "w-2026-03-1", paper: "2026-03", nr: 1, topic: "Decyzja jednostki a życie społeczności.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: decyzja – postanowienie, rozstrzygnięcie, wybór; jednostka – każda postać (także nie-ludzka); społeczność – np. narodowa, lokalna, rodzina; życie – warunki egzystencji, losy, aktywność.
Praca częściowo na temat: decyzja jednostki ALBO życie społeczności + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: rozważenie relacji między decyzją jednostki a życiem społeczności (np. wpływ decyzji na społeczność albo wpływ społeczności na decyzję). Częściowo: decyzja jednostki ALBO wpływ jednostki na społeczność ALBO wpływ społeczności na jednostkę.`,
    ideas: [["dzuma", "Tarrou zakłada ochotnicze oddziały sanitarne, Rambert postanawia zostać."], ["antygona", "Decyzja Kreona o zakazie pochówku sprowadza nieszczęście na Teby i jego rodzinę."], ["makbet", "Zbrodnia Makbeta pogrąża Szkocję w terrorze."], ["wesele", "Jasiek gubi złoty róg – szansa na czyn narodowy przepada."]] },
  { id: "w-2026-03-2", paper: "2026-03", nr: 2, topic: "Prawda jako wyzwanie dla człowieka.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: prawda – wypowiedź/interpretacja zgodna z rzeczywistością, obiektywizm, szczerość; rzeczywiste zdarzenia; zgodność myśli z rzeczywistością; wyzwanie – to, co trudne, wymaga wysiłku, poświęcenia, wiedzy, doświadczenia, odwagi.
Praca częściowo na temat: zagadnienie prawdy + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: zagadnienie prawdy ORAZ wykazanie, że prawda jest wyzwaniem. Częściowo: tylko zagadnienie prawdy.`,
    ideas: [["rok-1984", "Winston chce zachować prawdę (zdjęcie Jonesa, Aaronsona i Rutherforda; 2+2=4) wbrew Ministerstwu Prawdy."], ["dziady-3", "Salon warszawski woli nie słyszeć opowieści Adolfa o Cichowskim."], ["wesele", "Widma mówią postaciom prawdę o nich samych (Stańczyk, Hetman, Upiór)."], ["dzuma", "Rieux spisuje kronikę, by dać świadectwo prawdzie; urzędnicy długo nie chcą nazwać choroby dżumą."]] },
  // ---------- MAJ 2026 ----------
  { id: "w-2026-05-1", paper: "2026-05", nr: 1, topic: "Wpływ pracy na człowieka i na otaczającą go rzeczywistość.",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: praca – czynności dobrowolne lub przymusowe dla uzyskania efektu; wytwór działania (nauka, kultura, sztuka); zajęcie zarobkowe; wpływ – oddziaływanie, rezultat; otaczająca rzeczywistość – np. społeczna, kulturowa, środowisko naturalne.
Praca częściowo na temat: dotyczy pracy człowieka + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: wpływ pracy na człowieka ORAZ wpływ pracy na otaczającą rzeczywistość. Częściowo: jedno z dwóch. Jeśli zdający uznaje, że praca nie wpływa na człowieka albo na rzeczywistość – najwyżej częściowo funkcjonalny.`,
    ideas: [["lalka", "Wokulski (od subiekta do bogacza; pomoc Węgiełkowi i Wysockim), Rzecki – życie sklepem, Zasławek Prezesowej, Ochocki-wynalazca."], ["dzuma", "Rieux i Grand – praca jako sprzeciw wobec zła; oddziały sanitarne ratują miasto."], ["rok-1984", "Praca Winstona w Ministerstwie Prawdy zmienia przeszłość i niszczy jego samego."], ["inny-swiat", "Niewolnicza praca w łagrze wyniszcza więźniów."]] },
  { id: "w-2026-05-2", paper: "2026-05", nr: 2, topic: "Kiedy dla człowieka jest ważne, jak postrzegają go inni?",
    req: "lektury obowiązkowej – wybranej spośród lektur z listy w arkuszu; innego utworu literackiego (może być poetycki); wybranych kontekstów",
    rules: `Rozumienie pojęć: człowiek/inni – jednostka albo zbiorowość (także postacie nie-ludzkie); „kiedy jest ważne” – okoliczność (czas, uwarunkowania, sytuacja, relacje), w której liczy się postrzeganie przez innych; „jak postrzegają go inni” – jak go odbierają/oceniają albo jak chciałby być postrzegany.
Praca częściowo na temat: postrzeganie człowieka przez innych + opinia albo uzasadnienie.
Utwór w pełni funkcjonalny: jak inni postrzegają człowieka ORAZ okoliczność, w której jest to dla niego ważne. Częściowo: jedno z dwóch. Jeśli zdający uznaje, że dla człowieka nie jest to ważne – najwyżej częściowo funkcjonalny.`,
    ideas: [["lalka", "Wokulski chce, by arystokracja (i Izabela) widziała w nim równego – kupuje kamienicę Łęckich, hojnie wspiera wielkanocną kwestę Izabeli."], ["makbet", "Makbet dba o pozory przy dworze; uczta z duchem Banka."], ["antygona", "Kreon boi się wyjść na słabego władcę ustępującego kobiecie."], ["ferdydurke", "Józio „upupiony” – człowiek zależny od „gęby”, którą przyprawiają mu inni."]] },
];
