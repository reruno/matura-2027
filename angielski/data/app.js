/* Angielski – budowanie dynamicznych części strony (ćwiczenia, tematy, zestawy ustne, arkusze)
 * z danych w data/*.js, a na końcu M27.init(). */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = M27.esc;
  const DP = window.ANG_DRILL_PAPERS || [];
  const W = window.ANG_WRITING || { pp: [], pr: [], oral: [], critText: {} };
  const C = window.ANG_CRIT;

  /* ---------------- arkusze: metadane ---------------- */
  const PAPERS = [
    { id: "pp-2024-12-diagnostyczny", lv: "pp", label: "PP grudzień 2024 (diagnostyczny)", mock: "30.11–6.12.2026 – test wyjściowy", karta: true, info: "Układ jak od 2025 r. (słuchanie: dobieranie → ABC → luki). Wypowiedź 100–150 wyrazów." },
    { id: "pp-2023-05", lv: "pp", label: "PP maj 2023", mock: "14–20.12.2026", karta: false, info: "Stary układ słuchania (P/F, dobieranie, ABC). Wypowiedź 80–130 wyrazów – pisz 100–150. Bez osobnej karty odpowiedzi. Średnia krajowa 85% (tylko LO)." },
    { id: "pp-2024-05", lv: "pp", label: "PP maj 2024", mock: "4–10.01.2027", karta: true, info: "Słuchanie: P/F, dobieranie, ABC (bez luk). Wypowiedź 80–130 wyrazów – pisz 100–150. Średnia 78%." },
    { id: "pp-2025-05", lv: "pp", label: "PP maj 2025", mock: "18–24.01.2027 – punkt kontrolny (cel ≥ 85%)", karta: true, info: "Aktualny układ. Średnia krajowa 78%; najtrudniejsze: 5.5 i 5.7 (ok. 50%)." },
    { id: "pp-2023-12-diagnostyczny", lv: "pp", label: "PP grudzień 2023 (diagnostyczny)", mock: "22–28.02.2027", karta: true, info: "Stary układ słuchania (zad. 3 zamknięte). Wypowiedź 80–130 – pisz 100–150." },
    { id: "pp-2026-03-probny", lv: "pp", label: "PP marzec 2026 (próbny)", mock: "1–7.03.2027", karta: true, info: "Aktualny układ, arkusz próbny CKE." },
    { id: "pp-2022-03-pokazowy", lv: "pp", label: "PP marzec 2022 (pokazowy)", mock: "5–11.04.2027", karta: false, info: "Prawie aktualny: zad. 3 to pytania otwarte do nagrania. Wypowiedź 80–130 – pisz 100–150. Bez osobnej karty." },
    { id: "pp-2026-05", lv: "pp", label: "PP maj 2026", mock: "czw. 29.04.2027 – generalna próba (PR następnego dnia)", karta: true, info: "Najnowszy arkusz, aktualny układ. Średnia 78%; najtrudniejsze: 5.4 (36%), 10.1 (30%)." },
    { id: "pr-2023-05", lv: "pr", label: "PR maj 2023", mock: "1–7.02.2027 – pierwsza diagnoza PR", karta: false, info: "Zad. 9: zdania z wyrazami w nawiasach. Tematy: rozprawka / artykuł. Średnia 69%. Bez osobnej karty." },
    { id: "pr-2024-12-diagnostyczny", lv: "pr", label: "PR grudzień 2024 (diagnostyczny)", mock: "1–7.03.2027 (inny dzień niż PP)", karta: true, info: "Zad. 9: transformacje. Tematy: rozprawka opiniująca / list formalny." },
    { id: "pr-2024-05", lv: "pr", label: "PR maj 2024", mock: "22–28.03.2027", karta: true, info: "Najtrudniejszy (średnia 62%): zad. 1 i 6.5–6.8. Tematy: rozprawka / artykuł." },
    { id: "pr-2025-05", lv: "pr", label: "PR maj 2025", mock: "12–18.04.2027", karta: true, info: "Środki językowe najtrudniejsze (46%). Tematy: rozprawka / list formalny. Średnia 64%." },
    { id: "pr-2026-05", lv: "pr", label: "PR maj 2026", mock: "pt. 30.04.2027 – generalna próba (dzień po PP)", karta: true, info: "Najnowszy; zad. 9 = transformacje. Tematy: rozprawka / artykuł. Średnia 69%." },
  ];
  const audioFile = (id) => "audio/" + id + ".mp3";

  /* ---------------- ćwiczenia ---------------- */
  const TYPES = [
    ["Środki językowe – rozszerzony", [
      ["pr-slowo", "Słowotwórstwo PR (zad. 8)", "Jeden wyraz utworzony od wyrazu w nawiasie. Najpierw część mowy, potem liczba/forma, potem przeczenie."],
      ["pr-gram", "Zdania z wyrazami w nawiasach PR (zad. 9, 2023–2025)", "Uzupełnij lukę, używając wyrazów z nawiasu (w odpowiedniej formie, z dodatkowymi wyrazami)."],
      ["pr-transf", "Transformacje PR (zad. 9, 2026 i grudzień 2024)", "Wyraz kluczowy bez zmian, sens zdania wyjściowego, limit wyrazów."],
    ]],
    ["Środki językowe – podstawowy", [
      ["pp-transf", "Transformacje PP (zad. 11)", "Wyraz kluczowy bez zmiany formy, limit 3–5 wyrazów zależnie od arkusza."],
      ["pp-gram", "Wyrazy w nawiasach PP (zad. 11)", "Uzupełnij zdanie, używając wyrazów z nawiasu."],
      ["pp-tlum", "Tłumaczenie fragmentów PP (zad. 11)", "Przetłumacz fragment w nawiasie tak, by pasował do zdania."],
      ["pp-luki", "Luki – jeden wyraz PP (zad. 10)", "Jeden wyraz pasujący gramatycznie i logicznie."],
      ["pp-forma", "Wyraz w odpowiedniej formie PP (zad. 10)", "Wyraz z ramki/nawiasu w odpowiedniej formie."],
    ]],
    ["Luki ze słuchania i czytania", [
      ["pr-sluch", "Słuchanie PR – luki (zad. 3)", "Przeczytaj transkrypcję albo – lepiej – najpierw posłuchaj nagrania w dziale Arkusze."],
      ["pr-czyt", "Czytanie PR – luki (zad. 6.5–6.8)", "Najpierw tekst, potem luki; odpowiedź musi pasować do zdania."],
      ["pp-sluch", "Słuchanie PP – luki / pytania otwarte (zad. 3)", "Najpierw posłuchaj nagrania (dział Arkusze), transkrypcja jest do sprawdzenia."],
      ["pp-czyt", "Czytanie PP – luki w wiadomości (zad. 5.4–5.7)", "Najsłabsze zadanie PP: znajdź informację w tekstach A–D i sparafrazuj ją do zdania."],
    ]],
  ];
  const isOpenComp = (type) => /sluch|czyt/.test(type);
  const sets = []; // {setId, paper, label, set}
  const drillReg = {};
  DP.forEach((p) => p.sets.forEach((s) => {
    const setId = p.paper + "-z" + s.task;
    sets.push({ setId, paper: p.paper, label: p.label, set: s });
    drillReg[setId] = s.items.map((it) => Object.assign({}, it));
  }));
  M27.addDrills(drillReg);

  function setBlock(x) {
    const s = x.set;
    const ctx = s.context ? `<details class="ctx-d"><summary>${esc(s.context.title || "Tekst")}</summary><div class="body ctx" id="ctx-${x.setId}">${s.context.html}</div></details>` : "";
    const disc = isOpenComp(s.type) ? `<p class="disc">CKE uznaje też inne odpowiedzi merytorycznie poprawne i spójne z luką – poniżej są tylko te wypisane w zasadach oceniania.</p>` : "";
    const audio = s.type.endsWith("sluch") ? `<p class="small"><a href="#arkusze/${x.paper}">🎧 Nagranie i PDF-y tego arkusza</a></p>` : "";
    return `<details id="s-${x.setId}" class="setlist"><summary>${esc(x.label)} · zad. ${esc(s.task)}<span class="meta"><span data-drill-progress="${x.setId}"></span></span></summary>
      <div class="body"><p class="small" id="instr-${x.setId}"><b>Polecenie:</b> ${esc(s.instr || "")}</p>${audio}${ctx}${disc}
      <div data-drill="${x.setId}"></div>
      <button class="btn ghost small" data-ask="#s-${x.setId}">Zapytaj AI o ten zestaw</button></div></details>`;
  }
  const typeSets = {};
  sets.forEach((x) => (typeSets[x.set.type] = typeSets[x.set.type] || []).push(x));
  let html = '<ul class="pills">';
  TYPES.forEach(([, list]) => list.forEach(([t, title]) => { if (typeSets[t]) html += `<li><a href="#cwiczenia/t-${t}">${esc(title.replace(/ \(.*\)$/, ""))}</a></li>`; }));
  html += "</ul>";
  TYPES.forEach(([group, list]) => {
    html += `<h2>${esc(group)}</h2>`;
    list.forEach(([t, title, desc]) => {
      const xs = typeSets[t];
      if (!xs) return;
      const n = xs.reduce((a, x) => a + x.set.items.length, 0);
      html += `<div class="typehead" id="t-${t}"><h3>${esc(title)}</h3><span class="progress" data-type-progress="${t}"></span></div>
        <p class="small muted">${esc(desc)} ${n} zadań z ${xs.length} arkuszy.</p>` + xs.map(setBlock).join("");
    });
  });
  $("#drill-groups").innerHTML = html;

  /* zestawy gramatyczne (wg tagów) */
  document.querySelectorAll(".drillhost").forEach((host) => {
    const tags = host.dataset.gtag.split(",");
    const det = host.closest("details");
    const gid = "g-" + det.id.replace(/^g-/, "");
    const items = [];
    sets.forEach((x) => x.set.items.forEach((it) => {
      if ((it.tags || []).some((t) => tags.includes(t))) {
        const extra = x.set.context ? `<br><a class="small" href="#cwiczenia/s-${x.setId}">cały tekst ↗</a>` : "";
        items.push(Object.assign({}, it, { id: x.paper + "-" + it.id, q: it.q + extra }));
      }
    }));
    if (!items.length) {
      host.innerHTML = `<p class="small muted">W arkuszach 2022–2026 nie było zadania otwartego wprost na tę konstrukcję – ale może się pojawić (zwłaszcza w transformacjach). Przećwicz przykłady z tabeli na głos i ułóż własne zdania.</p>`;
      return;
    }
    M27.addDrills({ [gid]: items });
    host.innerHTML = `<h4>Zadania z arkuszy CKE (${items.length}) <span class="progress">· wynik <span data-drill-progress="${gid}"></span></span></h4><div data-drill="${gid}"></div>`;
  });

  /* ---------------- pisanie PP ---------------- */
  const tasks = {};
  const linkArk = (paper) => `<a href="#arkusze/${paper}">arkusz i zasady oceniania</a>`;
  $("#pp-tasks").innerHTML = W.pp.map((t) => {
    const old = /80/.test(t.words);
    const id = "w-" + t.paper;
    tasks[id] = {
      subject: "ang-pp", kind: "writing", max: 12, minWords: 100, maxWords: 150,
      label: "Sprawdź z AI – " + t.label,
      task: `${t.task}\nPoczątek wypowiedzi podany w arkuszu (kontynuuj go; nie wlicza się do limitu): ${t.start || "(brak)"}\nForma: ${t.form}. Wypowiedź powinna zawierać od 100 do 150 wyrazów${old ? " (w oryginalnym arkuszu z tego roku: 80–130)" : ""}.`,
      criteria: C.pp(old ? "100–150 (w arkuszu z tego roku 80–130)" : "100–150", old ? C.ppShortOld : C.ppShortNew) + "\n\nUWAGI Z ZASAD OCENIANIA DO TEGO ZADANIA (" + t.label + "):\n" + t.notes,
      placeholder: t.start || "Twoja wypowiedź…",
      extra: "Sprawdź osobno każdy z 4 podpunktów: czy zdający się odniósł i czy rozwinął (dla dwuczłonowych – oba człony). Policz wyrazy bez podanego początku i podpisu.",
    };
    return `<details id="pp-t-${t.paper}"><summary>${esc(t.label)} <span class="meta">${esc(t.form)}</span></summary><div class="body">
      <p class="task-pl">${esc(t.task)}</p>
      ${t.start ? `<p><b>Początek w arkuszu:</b> <span class="en task-pl">${esc(t.start)}</span></p>` : ""}
      <p class="small muted">W arkuszu: ${esc(t.words)} wyrazów${old ? " – na maturze 2027 obowiązuje 100–150, więc pisz 100–150" : ""}. Źródło: ${linkArk(t.paper)}.</p>
      <details><summary>Jak CKE oceniało podpunkty w tym roku</summary><div class="body"><p class="task-pl small">${esc(t.notes)}</p></div></details>
      <div data-ai="${id}"></div>
      <label class="done-toggle"><input type="checkbox" data-done="ang:pisz-pp:${t.paper}"> Napisane i sprawdzone</label>
    </div></details>`;
  }).join("");

  /* ---------------- pisanie PR ---------------- */
  const prByPaper = {};
  W.pr.forEach((t) => (prByPaper[t.paper] = prByPaper[t.paper] || { label: t.label, items: [] }).items.push(t));
  $("#pr-tasks").innerHTML = Object.entries(prByPaper).map(([paper, g]) => `<details id="pr-t-${paper}"><summary>${esc(g.label)} <span class="meta">${g.items.map((t) => esc(t.form.split(" (")[0])).join(" / ")}</span></summary><div class="body">` +
    g.items.map((t) => {
      const id = `w-${paper}-t${t.topic}`;
      tasks[id] = {
        subject: "ang-pr", kind: "writing", max: 13, minWords: 200, maxWords: 250,
        label: `Sprawdź z AI – ${t.label}, temat ${t.topic}`,
        task: `Wypowiedz się na poniższy temat. Wypowiedź powinna zawierać od 200 do 250 wyrazów i spełniać wszystkie wymogi typowe dla formy wskazanej w poleceniu.\nTemat ${t.topic} (${t.form}): ${t.task}`,
        criteria: C.pr + (t.notes ? "\n\nUWAGI Z ZASAD OCENIANIA DO TEGO TEMATU (" + t.label + "):\n" + t.notes : ""),
        placeholder: "Twoja " + (t.form.startsWith("rozprawka") ? "rozprawka" : t.form.startsWith("list") ? "list" : "wypowiedź") + "…",
        extra: "Oceń osobno każdy z 5 elementów treści (0–2) i 4 elementów formy (0–1), pokaż przeliczenie wg tabeli C. Sprawdź, czy teza/wstęp zawiera wszystkie słowa kluczowe tematu.",
      };
      return `<h3>Temat ${t.topic} – ${esc(t.form)}</h3><p class="task-pl">${esc(t.task)}</p>
        ${t.notes ? `<details><summary>Co CKE wymagało w tym temacie</summary><div class="body"><p class="task-pl small">${esc(t.notes)}</p></div></details>` : ""}
        <div data-ai="${id}"></div>
        <label class="done-toggle"><input type="checkbox" data-done="ang:pisz-pr:${paper}-t${t.topic}"> Napisane i sprawdzone</label>`;
    }).join("") + `<p class="small muted">Źródło: ${linkArk(paper)}.</p></div></details>`).join("");

  /* ---------------- ustny ---------------- */
  const ul = (a) => "<ul>" + a.map((x) => `<li>${esc(x)}</li>`).join("") + "</ul>";
  $("#oral-sets").innerHTML = W.oral.map((z) => {
    const t1 = z.t1, t2 = z.t2, t3 = z.t3;
    const base = `oral-${z.id}`;
    tasks[base + "-t1"] = {
      subject: "ang", kind: "oral", max: 6, label: "Sprawdź z AI – zadanie 1 (rozmowa z odgrywaniem roli)",
      task: `${z.title}, zadanie 1 – rozmowa z odgrywaniem roli. Polecenie dla zdającego:\n${t1.situation}\nKwestie do omówienia:\n- ${t1.points.join("\n- ")}\n\nRola egzaminującego (wg informatora CKE):\n${t1.examinerNotes}`,
      criteria: C.oralTask(1), placeholder: "Wpisz albo podyktuj swoje kwestie (możesz dopisać, co mógłby odpowiedzieć egzaminujący)…",
      extra: "Zdający wpisał tylko swoją część rozmowy. Na końcu zagraj egzaminującego: zadaj 2 pytania/wątpliwości z roli egzaminującego, na które zdający może odpowiedzieć w kolejnej wiadomości.",
    };
    tasks[base + "-t2"] = {
      subject: "ang", kind: "oral", max: 6, label: "Sprawdź z AI – zadanie 2 (opis ilustracji + 3 pytania)",
      task: `${z.title}, zadanie 2. Zdający opisuje ilustrację (miejsce, osoby, czynności), a potem odpowiada na 3 pytania egzaminującego.\nIlustracja (opis dla Ciebie, AI): ${t2.imgAlt || ""}\nPytania egzaminującego:\n${t2.questions.map((q, i) => (i + 1) + ". " + q).join("\n")}`,
      criteria: C.oralTask(2), placeholder: "The picture shows…  (potem odpowiedzi na 3 pytania)",
    };
    tasks[base + "-t3"] = {
      subject: "ang", kind: "oral", max: 6, label: "Sprawdź z AI – zadanie 3 (wybór, odrzucenie, 2 pytania)",
      task: `${z.title}, zadanie 3. Polecenie:\n${t3.instruction}\nMateriał (opis dla Ciebie, AI):\n- ${(t3.options || []).join("\n- ")}\nPytania egzaminującego (zadaje 2 z 4):\n- ${t3.questions.join("\n- ")}`,
      criteria: C.oralTask(3), placeholder: "I'd choose… because… I wouldn't choose… (potem odpowiedzi na 2 pytania)",
    };
    return `<div class="card" id="u-${z.id}"><div class="card-head"><h3>${esc(z.title)}</h3></div>
      <p class="small muted">${esc(z.source || "")}</p>
      <details><summary>Rozmowa wstępna – przykładowe pytania</summary><div class="body"><p class="small muted">${esc(z.warmupNote || "")}</p>${ul(z.warmup)}</div></details>
      <h4>Zadanie 1 – rozmowa z odgrywaniem roli</h4>
      <p class="task-pl">${esc(t1.situation)}</p>${ul(t1.points)}
      <details><summary>Co robi egzaminujący</summary><div class="body"><p class="task-pl small">${esc(t1.examinerNotes)}</p></div></details>
      <div data-ai="${base}-t1"></div>
      <label class="done-toggle"><input type="checkbox" data-done="ang:ust:${z.id}-t1"> Przećwiczone na głos</label>
      <h4>Zadanie 2 – opis ilustracji i 3 pytania</h4>
      <p class="small">${esc(t2.describe)}</p>
      <img class="oral-img" src="${esc(t2.img)}" alt="${esc(t2.imgAlt || "Ilustracja do zadania 2")}" loading="lazy" width="900">
      <details><summary>Pokaż pytania egzaminującego</summary><div class="body">${ul(t2.questions)}</div></details>
      <div data-ai="${base}-t2"></div>
      <label class="done-toggle"><input type="checkbox" data-done="ang:ust:${z.id}-t2"> Przećwiczone na głos</label>
      <h4>Zadanie 3 – materiał stymulujący i 2 pytania</h4>
      <p class="task-pl">${esc(t3.instruction)}</p>
      <img class="oral-img" src="${esc(t3.img)}" alt="${esc((t3.options || []).join(" "))}" loading="lazy" width="900">
      <details><summary>Pokaż pytania egzaminującego</summary><div class="body"><p class="small muted">${esc(t3.questionsNote || "")}</p>${ul(t3.questions)}</div></details>
      <div data-ai="${base}-t3"></div>
      <label class="done-toggle"><input type="checkbox" data-done="ang:ust:${z.id}-t3"> Przećwiczone na głos</label>
    </div>`;
  }).join("");
  M27.addTasks(tasks);

  $("#pp-kryteria-txt").textContent = W.critText.pp || "";
  $("#pr-kryteria-txt").textContent = W.critText.pr || "";
  $("#oral-kryteria-txt").textContent = W.critText.oral || "";

  /* ---------------- arkusze ---------------- */
  const setsByPaper = {};
  sets.forEach((x) => (setsByPaper[x.paper] = setsByPaper[x.paper] || []).push(x));
  ["pp", "pr"].forEach((lv) => {
    $("#papers-" + lv).innerHTML = PAPERS.filter((p) => p.lv === lv).map((p) => {
      const f = (kind, txt) => `<a href="pdf/${p.id}-${kind}.pdf" target="_blank" rel="noopener">${txt}</a>`;
      const drills = (setsByPaper[p.id] || []).map((x) => `<a href="#cwiczenia/s-${x.setId}">zad. ${esc(x.set.task)}</a>`).join(" · ");
      const wr = lv === "pp" ? `<a href="#pisanie-pp/pp-t-${p.id}">wypowiedź pisemna</a>` : `<a href="#pisanie-pr/pr-t-${p.id}">tematy wypracowań</a>`;
      return `<div class="card paper" id="${p.id}">
        <div class="card-head"><h3>${esc(p.label)}</h3><span class="meta">próba w domu: <b>${esc(p.mock)}</b></span></div>
        <p class="small">${esc(p.info)}</p>
        <div class="files">${f("arkusz", "Arkusz")}${f("zasady", "Zasady oceniania")}${f("transkrypcja", "Transkrypcja")}${p.karta ? f("karta", "Karta odpowiedzi") : ""}</div>
        <p class="row"><a class="btn small" href="${window.ANG_EXAM_LINK ? window.ANG_EXAM_LINK(p.id) : "#arkusze"}">▶ Rozwiąż cały arkusz na stronie</a><span class="small muted">nagranie, minutnik, karta odpowiedzi sprawdzana automatycznie · zadania: <span data-progress="ang:rok:${p.id.replace(/-05$/, "").replace(/-(\d\d)-\D.*$/, "-$1")}:"></span></span></p>
        <audio controls preload="none" src="${audioFile(p.id)}"></audio>
        <p class="small">Ćwiczenia z tego arkusza: ${drills || "–"} · ${wr}</p>
        <label class="done-toggle"><input type="checkbox" data-done="ang:arkusz:${p.id}"> Zrobione na czas i sprawdzone</label>
      </div>`;
    }).join("");
  });

  /* summaries: wrap the title text in one span so that the flex layout of <summary> (shared CSS)
     does not split <i>/<b> fragments into separate flex items on narrow screens */
  document.querySelectorAll("details > summary").forEach((sm) => {
    const span = document.createElement("span");
    span.className = "st";
    [...sm.childNodes].forEach((n) => { if (!(n.nodeType === 1 && n.classList.contains("meta"))) span.appendChild(n); });
    sm.insertBefore(span, sm.firstChild);
  });

  /* ---------------- start ---------------- */
  M27.init();

  function typeProgress() {
    let okAll = 0, nAll = 0;
    document.querySelectorAll("[data-type-progress]").forEach((el) => {
      let ok = 0, n = 0;
      (typeSets[el.dataset.typeProgress] || []).forEach((x) => { const [a, b] = M27.drillScore(x.setId); ok += a; n += b; });
      el.textContent = `${ok} / ${n} dobrze`;
    });
    sets.forEach((x) => { const [a, b] = M27.drillScore(x.setId); okAll += a; nAll += b; });
    const t = $("#drill-total");
    if (t) t.textContent = `Rozwiązane poprawnie: ${okAll} / ${nAll}`;
  }
  typeProgress();
  document.addEventListener("m27:drill", typeProgress);
})();
