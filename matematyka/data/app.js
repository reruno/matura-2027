/* Matematyka – generated views: study map (#mapa), task lists by type (#typ-*), full papers (#rok-*),
   "Inne arkusze", the paper list, formula-sheet pages; plus progress ("Umiem"), level filter, timer,
   old-link aliases and migration of the old "umiem" ticks.
   Needs data/maj.js, data/extra.js, data/meta.js. Must run BEFORE M27.init() (checkboxes and views must exist). */
(function () {
  "use strict";
  const esc = M27.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const main = $("main");
  const { SESSIONS, GROUPS } = window.MAT_META;
  const P = window.PLAN;
  const SES = {};
  SESSIONS.forEach((s) => (SES[s.id] = s));
  const STEP = {};
  P.steps.forEach((s, i) => { s.idx = i + 1; STEP[s.k] = s; });
  const GROUP_OF = {};
  GROUPS.forEach((g) => g.ks.forEach((k) => (GROUP_OF[k] = g)));
  const LEVEL_HINT = { 1: "bardzo proste", 2: "przepis", 3: "dłuższy przepis", 4: "wymaga pomysłu" };
  const pl = (n) => (n === 1 ? "punkt" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "punkty" : "punktów");
  const num = (x) => String(x).replace(".", ",");

  /* ---------- one task list: May (data/maj.js) + other papers (data/extra.js) ---------- */
  const kOfMay = {};
  P.steps.forEach((s) => s.tasks.forEach((t) => (kOfMay[t[0] + "-" + t[1]] = s.k)));
  const nrId = (nr) => String(nr).replace(/\./g, "-");
  const TASKS = window.TASKS.map((t) => ({
    s: t.y + "-05", nr: t.nr, pkt: t.pkt, lvl: t.lvl, k: kOfMay[t.y + "-" + t.nr], typ: t.typ, p: t.p,
    t: t.t, r: t.r, wh: t.wh, rwh: null, old: t.old || "",
    id: "z-" + t.y + "-" + nrId(t.nr), legacy: t.y + "-" + t.nr,
  })).concat(window.MAT_EXTRA.map((t) => ({
    s: t.s, nr: t.nr, pkt: t.pkt, lvl: t.lvl, k: t.k, typ: STEP[t.k].name, p: STEP[t.k].basics,
    t: t.t, r: t.r, wh: t.wh, rwh: t.rwh, old: t.old, auto: t.auto, id: "z-" + t.s + "-" + nrId(t.nr),
  })));
  TASKS.forEach((t) => { t.key = `mat:${t.s}:${t.nr}`; t.ses = SES[t.s]; t.step = STEP[t.k]; });
  const bySes = {};
  TASKS.forEach((t) => (bySes[t.s] = bySes[t.s] || []).push(t));
  const byK = {};
  TASKS.forEach((t) => (byK[t.k] = byK[t.k] || []).push(t));
  const taskHref = (t) => `#${t.ses.view}/${t.id}`;
  const pdf = (s, kind) => `pdf/${s.id}-${kind}.pdf`;

  /* ---------- progress: old "umiem" list → M27.store("done"), kept in sync both ways ---------- */
  // The old maths page stored ticks as localStorage "umiem" = ["2026-12.1", …] (May tasks only).
  const legacyGet = () => { try { const v = JSON.parse(localStorage.getItem("umiem") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const legacySet = (list) => { try { localStorage.setItem("umiem", JSON.stringify(list)); } catch (e) {} };
  (function migrate() {
    const done = new Set(M27.store.get("done", []));
    const before = done.size;
    legacyGet().forEach((id) => { const m = /^(\d{4})-(\d+(?:\.\d+)?)$/.exec(String(id)); if (m) done.add(`mat:${m[1]}-05:${m[2]}`); });
    if (done.size !== before) M27.store.set("done", [...done]);
  })();
  const doneSet = () => new Set(M27.store.get("done", []));
  function mirrorLegacy() {
    const list = [];
    doneSet().forEach((k) => { const m = /^mat:(\d{4})-05:(.+)$/.exec(k); if (m) list.push(m[1] + "-" + m[2]); });
    legacySet(list);
  }

  /* ---------- level filter (old localStorage "filtr": all | 1–4, shared by every task list) ---------- */
  let filter = "all";
  try { filter = localStorage.getItem("filtr") || "all"; } catch (e) {}
  if (!/^(all|[1-4])$/.test(filter)) filter = "all";
  const filterBar = (what) => `<div class="pills lvl-filter" role="group" aria-label="Filtr poziomu trudności${what ? " – " + what : ""}">
      <button type="button" data-f="all" aria-pressed="false">Wszystkie</button>
      ${[1, 2, 3, 4].map((l) => `<button type="button" data-f="${l}" aria-pressed="false">Poziom ${l}</button>`).join("")}
    </div>`;

  /* ---------- task card ---------- */
  function card(t, ctx) {
    const inType = ctx === "type";
    const id = inType ? "k-" + t.id.slice(2) : t.id;
    const s = t.ses;
    const sol = t.r
      ? `<div class="solution" hidden><div class="label">Rozwiązanie i zasady oceniania (CKE) – ${esc(s.name)}, zadanie ${esc(t.nr)}.</div><div class="sheet"><a href="${t.r}" target="_blank" rel="noopener"><img data-src="${t.r}" alt="Zasady oceniania zadania ${esc(t.nr)}"${t.rwh && t.rwh.length ? ` width="${t.rwh[0]}" height="${t.rwh[1]}"` : ""}></a></div></div>`
      : "";
    const btn = t.r
      ? `<button type="button" class="btn sol-btn">Pokaż rozwiązanie</button>`
      : `<a class="btn ghost" href="${pdf(s, "zasady")}" target="_blank" rel="noopener">Rozwiązanie w PDF zasad ↗</a>`;
    return `<article class="task" id="${id}" data-lvl="${t.lvl}" data-key="${esc(t.key)}">
      <div class="task-head">
        <span class="tag l${t.lvl}" title="Poziom ${t.lvl}: ${LEVEL_HINT[t.lvl]}">Poziom ${t.lvl}</span>
        <span class="nr">${inType ? `<a href="${taskHref(t)}">${esc(s.name)} · zad. ${esc(t.nr)}</a>` : `Zadanie ${esc(t.nr)}.`}</span>
        <span class="pts">${t.pkt} ${pl(t.pkt)}</span>
        <span class="typ">${inType ? "" : `<a href="#typ-${GROUP_OF[t.k].id}/t-${t.k}">${esc(t.typ)}</a>`}${t.auto === 0 ? ' <span class="muted">(typ nadany ręcznie)</span>' : ""}</span>
        ${t.old ? `<span class="oldnote">Poza wymaganiami od 2025 r. (${esc(t.old)}) – nie musisz tego umieć.</span>` : ""}
      </div>
      <div class="needs"><span>Potrzebne podstawy:</span>${(t.p || []).map((p) => `<a href="#podstawy/${p[0]}" data-back="${id}">${esc(p[1])}</a>`).join("")}</div>
      <div class="sheet"><a href="${t.t}" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze"><img loading="lazy" src="${t.t}" alt="Treść zadania ${esc(t.nr)} – ${esc(s.long)}"${t.wh ? ` width="${t.wh[0]}" height="${t.wh[1]}"` : ""}></a></div>
      ${sol}
      ${!inType && window.MAT_AI && window.MAT_AI[t.key] ? `<details class="sub task-extra"><summary><span>Sprawdź swoje rozwiązanie z AI</span></summary><div class="body"><div data-ai="ai-${t.key.replace(/[:.]/g, "-")}"></div></div></details>` : ""}
      <div class="task-foot">${btn}<label class="done-toggle"><input type="checkbox" data-done="${esc(t.key)}"> Umiem</label></div>
    </article>`;
  }

  /* ---------- lazy task cards ----------
     Paper and type views are built as empty shells; their ~1,250 task cards are rendered the first time
     the view is opened (ensureView – called from preroute before the shared router shows the view).
     Hidden key inputs (#mat-keys) keep the "x / y" counters complete while cards are not in the DOM. */
  const LAZY = {};
  const ANCHOR_VIEW = {}; // task-card id → view holding it (the card may not be rendered yet)
  TASKS.forEach((t) => {
    ANCHOR_VIEW[t.id] = t.ses.view;
    ANCHOR_VIEW["k-" + t.id.slice(2)] = "typ-" + GROUP_OF[t.k].id;
  });
  let booted = false; // set after M27.init(): from then on new cards get checkbox state and AI boxes here
  function ensureView(name) {
    const v = name && document.getElementById("v-" + name);
    if (!v) return;
    const boxes = $$("[data-lazy]", v);
    if (!boxes.length) return;
    boxes.forEach((b) => { const f = LAZY[b.dataset.lazy]; b.innerHTML = f ? f() : ""; b.removeAttribute("data-lazy"); });
    const done = doneSet();
    $$(".task", v).forEach((el) => {
      const cb = el.querySelector("input[data-done]");
      if (cb) { cb.checked = done.has(cb.dataset.done); el.classList.toggle("done", cb.checked); }
      el.hidden = !(filter === "all" || el.dataset.lvl === filter);
    });
    if (booted && M27.renderAI) $$("[data-ai]", v).forEach((el) => { if (!el.classList.contains("ai")) M27.renderAI(el); });
  }

  /* ---------- paper views (#rok-…) ---------- */
  function lvlPoints(list) {
    const by = { 1: 0, 2: 0, 3: 0, 4: 0 };
    list.forEach((t) => (by[t.lvl] += t.pkt));
    return by;
  }
  function paperView(s) {
    const list = bySes[s.id] || [];
    LAZY["ses:" + s.id] = () => list.map((t) => card(t, "paper")).join("");
    const by = lvlPoints(list);
    const sum = list.reduce((n, t) => n + t.pkt, 0);
    const sec = document.createElement("section");
    sec.className = "view";
    sec.id = "v-" + s.view;
    sec.hidden = true;
    const note = s.old
      ? `<div class="note warn"><p><b>Stare wymagania (46 pkt, sprzed 2025 r.).</b> Dobre do ćwiczenia pojedynczych typów. Zadania z tematów usuniętych od 2025 r. są oznaczone na żółto – pomiń je. Na pełną próbną maturę bierz arkusze 50-punktowe.</p></div>`
      : s.may ? "" : `<div class="note"><p><b>Ten sam format co w maju 2027</b> (wymagania od 2025 r., 50 pkt) – dobry na pełną próbną maturę na czas.</p></div>`;
    const priv = s.src === "priv" ? `<p class="small muted">Arkusze z czerwca i sierpnia CKE publikuje tylko szkołom – to oryginały CKE z serwisów szaloneliczby.pl (arkusz) i otouczelnie.pl (zasady oceniania). <a href="#arkusze/zrodla">Źródła</a>.</p>` : "";
    sec.innerHTML = `
      ${s.may ? "" : `<p class="small"><a href="#inne">← Inne arkusze</a></p>`}
      <h1>${esc(s.name)} – pełny arkusz</h1>
      <p class="lead">${esc(s.long)} · matematyka, poziom podstawowy · ${esc(s.date)}${s.may ? " r., godz. 9:00" : ""} · <b>180 minut</b> · <b>${s.max} pkt</b> (${list.length} zadań i podpunktów). Poziom 1: ${by[1]} pkt, 2: ${by[2]} pkt, 3: ${by[3]} pkt, 4: ${by[4]} pkt.</p>
      ${note}
      <p class="files"><a href="${pdf(s, "arkusz")}" target="_blank" rel="noopener">arkusz (PDF)</a><a href="${pdf(s, "zasady")}" target="_blank" rel="noopener">zasady oceniania (PDF)</a><a href="pdf/wybrane-wzory-matematyczne.pdf" target="_blank" rel="noopener">karta wzorów (PDF)</a></p>
      ${priv}
      <div class="exam-bar" data-timer>
        <span class="timer" aria-live="off">3:00:00</span>
        <button type="button" class="btn small t-start">Start</button>
        <button type="button" class="btn ghost small t-reset">Reset</button>
        <span class="small muted prog" title="zadania oznaczone „Umiem”">✓ <span data-progress="mat:${esc(s.id)}:"></span> zadań · <span class="pkt-prog" data-ses="${esc(s.id)}"></span></span>
      </div>
      ${filterBar(s.name)}
      <p class="small">Najlepiej: wydrukuj PDF albo pisz na kartce, włącz zegar (180 min) i rozwiąż wszystko po kolei, z <a href="#wzory">kartą wzorów</a> i kalkulatorem prostym obok. Dopiero potem sprawdzaj „Pokaż rozwiązanie” i zaznacz <b>Umiem</b> przy tym, co wyszło. Obrazek otwiera się w pełnym rozmiarze po dotknięciu.${sum !== s.max ? "" : ""}</p>
      <div class="cards" data-lazy="ses:${esc(s.id)}"></div>
      <p class="small muted">Arkusze i zasady oceniania: © Centralna Komisja Egzaminacyjna (cke.gov.pl). Wycinki ze stron PDF. Poziomy trudności 1–4 i typy zadań to własna analiza${s.may ? "" : " (typ nadany automatycznie z kodu wymagania w zasadach oceniania)"}, nie stanowisko CKE.</p>`;
    return sec;
  }

  function otherView() {
    const cur = SESSIONS.filter((s) => !s.may && !s.old);
    const old = SESSIONS.filter((s) => s.old);
    const row = (s) => `<div class="card"><div class="card-head"><h3><a href="#${s.view}">${esc(s.name)}</a></h3><span class="meta">${s.max} pkt</span></div>
        <p class="small muted">${esc(s.long)} · ${(bySes[s.id] || []).length} zadań · umiem: <span data-progress="mat:${esc(s.id)}:"></span></p>
        <p class="files"><a href="${pdf(s, "arkusz")}" target="_blank" rel="noopener">arkusz</a><a href="${pdf(s, "zasady")}" target="_blank" rel="noopener">zasady</a></p>
        <p><a class="btn small" href="#${s.view}">Otwórz arkusz</a></p></div>`;
    const sec = document.createElement("section");
    sec.className = "view";
    sec.id = "v-inne";
    sec.hidden = true;
    sec.innerHTML = `<h1>Inne arkusze</h1>
      <p class="lead">Arkusze spoza sesji majowej: próbne CKE, terminy dodatkowe (czerwiec) i poprawkowe (sierpień), a niżej starsze arkusze diagnostyczne i pokazowe. Każdy jako pełny arkusz z zegarem, rozwiązaniami i „Umiem”.</p>
      <p class="see">Zobacz też: <a href="#arkusze">Lista arkuszy + PDF</a> · <a href="#start/probne">Kalendarz próbnych matur</a></p>
      <h2 id="inne-50">Wymagania od 2025 r. (50 pkt) – jak w maju 2027</h2>
      <p>Te same zasady i ten sam zakres materiału co na Twojej maturze. Razem z majem 2025 i 2026 to 8 pełnych próbnych matur.</p>
      <div class="grid">${cur.map(row).join("")}</div>
      <h2 id="inne-46">Starsze arkusze (46 pkt, wymagania sprzed 2025)</h2>
      <div class="note warn"><p>Stara podstawa: są tu tematy, których od 2025 r. nie ma (nierówności z wartością bezwzględną, grupowanie, równania wymierne, prostopadłość prostych, odbicia wykresów, dwusieczna). Takie zadania są oznaczone na żółto. Używaj tych arkuszy do ćwiczenia pojedynczych typów, nie jako miary wyniku.</p></div>
      <div class="grid">${old.map(row).join("")}</div>`;
    return sec;
  }

  /* ---------- "Zadania wg typów" (#typ-…) ---------- */
  function typeView(g) {
    const sec = document.createElement("section");
    sec.className = "view";
    sec.id = "v-typ-" + g.id;
    sec.hidden = true;
    const all = g.ks.reduce((n, k) => n + (byK[k] || []).length, 0);
    const sections = g.ks.map((k) => {
      const st = STEP[k];
      const list = byK[k] || [];
      const order = (t) => (t.ses.may ? 0 : t.ses.old ? 2 : 1);
      const sorted = list.slice().sort((a, b) => order(a) - order(b) || SESSIONS.indexOf(a.ses) - SESSIONS.indexOf(b.ses));
      const cur = sorted.filter((t) => !t.ses.old), old = sorted.filter((t) => t.ses.old);
      LAZY[`k:${k}:cur`] = () => cur.map((t) => card(t, "type")).join("");
      LAZY[`k:${k}:old`] = () => old.map((t) => card(t, "type")).join("");
      return `<h2 id="t-${k}">${esc(st.name)}</h2>
        <div class="step-meta"><span class="tag l${st.lvl}">Poziom ${st.lvl}</span>${st.removed ? "" : `<span>~${num(st.pts)} pkt na maturze</span><span>był w ${st.years} z 4 lat (maj)</span>`}${st.rate ? `<span>rozwiązuje ${st.rate}% zdających</span>` : ""}<span>${list.length} zadań w arkuszach</span></div>
        ${st.removed ? `<div class="note warn"><p><b>Usunięte z poziomu podstawowego od 2025 r.</b> – nie ucz się tego. Zadania zostają tylko dla porządku.</p></div>` : ""}
        <p class="recipe-box"><b>Przepis:</b> ${st.recipe}</p>
        <div class="needs plain"><span>Podstawy:</span>${st.basics.map((b) => `<a href="#podstawy/${b[0]}">${esc(b[1])}</a>`).join("")}<a href="#mapa/m-${k}">krok ${st.idx} na mapie nauki →</a></div>
        <div class="cards" data-lazy="k:${k}:cur"></div>
        ${old.length ? `<h3 class="old-h">Starsze arkusze (46 pkt, wymagania sprzed 2025) – ${old.length}</h3><div class="cards" data-lazy="k:${k}:old"></div>` : ""}`;
    }).join("");
    sec.innerHTML = `<h1>${esc(g.t)}</h1>
      <p class="lead">Wszystkie zadania tego działu ze wszystkich arkuszy na stronie (${all}), pogrupowane według typu: najpierw maj, potem pozostałe arkusze 50-punktowe, na końcu starsze 46-punktowe. Przy każdym typie przepis i potrzebne podstawy.</p>
      <p class="see">Typy: ${g.ks.map((k) => `<a href="#typ-${g.id}/t-${k}">${esc(window.MAT_META.SHORT[k])}</a>`).join(" · ")}</p>
      <div class="exam-bar"><span class="small muted prog">✓ <span class="pkt-prog" data-group="${g.id}"></span></span>${filterBar(g.t)}</div>
      ${sections}
      <p class="small muted">Typy w arkuszach spoza maja nadano automatycznie z kodów wymagań w zasadach oceniania CKE (kilkadziesiąt zadań bez kodów – ręcznie); mogą się zdarzyć pomyłki. Treści zadań: © CKE.</p>`;
    return sec;
  }

  /* ---------- study map (#mapa) – same as the old "Mapa nauki", built from PLAN ---------- */
  function buildMapa() {
    const done = doneSet();
    const ok = (y, nr) => done.has(`mat:${y}-05:${nr}`);
    const stepsByPhase = P.phases.map(() => []);
    P.steps.forEach((s) => stepsByPhase[s.phase].push(s));
    $("#mapa-milestones").innerHTML = P.phases.slice(0, -2).map((ph, i) => {
      const last = stepsByPhase[i][stepsByPhase[i].length - 1];
      return last ? `<a href="#mapa/m-${last.k}"><span>${esc(ph[0].split(" – ")[0])}</span><b>~${last.real}%</b><span>po kroku ${last.idx}</span></a>` : "";
    }).join("");
    let html = "";
    P.phases.forEach((ph, i) => {
      const list = stepsByPhase[i];
      if (!list.length) return;
      const isLast = i >= P.phases.length - 2;
      html += `<section class="phase${isLast ? " last" : ""}" id="etap-${i + 1}"><h2>${esc(ph[0])}</h2><p>${esc(ph[1])}</p>`;
      list.forEach((s) => {
        const got = s.tasks.filter((t) => ok(t[0], t[1])).length;
        const more = (byK[s.k] || []).filter((t) => !t.ses.may).length;
        html += `<article class="step${got === s.tasks.length ? " done" : ""}" id="m-${s.k}">
          <div class="step-head"><span class="num">${s.idx}</span><div><b>${esc(s.name)}</b>
          <div class="step-meta"><span class="tag l${s.lvl}">Poziom ${s.lvl}</span><span>~${num(s.pts)} pkt na maturze</span><span>był w ${s.years} z 4 lat</span>${s.rate ? `<span>rozwiązuje ${s.rate}% zdających</span>` : ""}${isLast ? "" : `<span>realnie razem ~${s.real}%</span>`}</div></div>
          <span class="step-prog">Umiem ${got}/${s.tasks.length}</span></div>
          <p class="recipe"><b>Przepis:</b> ${s.recipe}</p>
          <div class="needs"><span>Podstawy:</span>${s.basics.map((b) => `<a href="#podstawy/${b[0]}" data-back="m-${s.k}">${esc(b[1])}</a>`).join("")}</div>
          <div class="needs"><span>Zadania (maj):</span>${s.tasks.map((t) => {
            const o = ok(t[0], t[1]);
            return `<a class="tag l${t[2]}${o ? " ok" : ""}${t[3] ? " old" : ""}" href="#rok-${t[0]}/z-${t[0]}-${nrId(t[1])}" data-back="m-${s.k}" title="Poziom ${t[2]}${o ? ", umiem" : ""}${t[3] ? " – poza wymaganiami od 2025: " + esc(t[3]) : ""}">${t[0]} · ${esc(t[1])}</a>`;
          }).join("")}${more ? `<a class="more" href="#typ-${GROUP_OF[s.k].id}/t-${s.k}" data-back="m-${s.k}">+ ${more} z innych arkuszy →</a>` : ""}</div></article>`;
      });
      if (!isLast) {
        const last = list[list.length - 1];
        html += `<p class="milestone-line">Po etapie: realnie ok. <b>${last.real}%</b> (ok. ${Math.round(last.real / 2)} z 50 pkt).${last.real >= 30 && i === 0 ? " Matura zdana." : ""}</p>`;
      }
      html += "</section>";
    });
    $("#mapa-steps").innerHTML = html;
  }

  /* ---------- formula sheet (#wzory) ---------- */
  const WZ_TOC = [
    ["1. Wartość bezwzględna liczby", 4], ["2. Potęgi i pierwiastki", 4], ["3. Logarytmy", 5],
    ["4. Silnia. Współczynnik dwumianowy", 6], ["5. Wzór dwumianowy Newtona", 7, true],
    ["6. Wzory skróconego mnożenia", 7], ["7. Funkcja kwadratowa", 7], ["8. Ciągi (i procent składany)", 9],
    ["9. Trygonometria", 11], ["10. Planimetria", 15], ["11. Geometria analityczna", 22],
    ["12. Stereometria", 26], ["13. Kombinatoryka", 28], ["14. Rachunek prawdopodobieństwa", 29],
    ["15. Parametry danych statystycznych", 31], ["16. Pochodna funkcji", 32, true],
    ["17. Tablica wartości funkcji trygonometrycznych", 34],
  ];
  const WZ_FOR = { "p-abs": 4, "p-potegi": 4, "p-log": 5, "p-wzory": 7, "p-proc": 10, "p-kw": 7, "p-ciagi": 9, "p-tryg": 11, "p-plan": 15, "p-anal": 22, "p-stereo": 26, "p-komb": 28, "p-stat": 31 };
  function buildWzory() {
    $("#wz-toc-table").innerHTML = "<thead><tr><th>Dział</th><th class=\"num\">Strona</th></tr></thead><tbody>" + WZ_TOC.map((r) =>
      `<tr><td><a href="#wzory/wz-${r[1]}">${esc(r[0])}</a>${r[2] ? ' <span class="tag X">tylko rozszerzony</span>' : ""}</td><td class="num">${r[1]}</td></tr>`).join("") + "</tbody>";
    let h = "";
    for (let n = 4; n <= 34; n++) h += `<div class="wz-page" id="wz-${n}"><div class="label">Strona ${n} z 34</div><div class="sheet"><img loading="lazy" alt="Wybrane wzory matematyczne, strona ${n}" src="wzory/str-${n}.png" width="1075" height="1521"></div></div>`;
    $("#wz-pages").innerHTML = h;
    Object.keys(WZ_FOR).forEach((id) => {
      const s = document.getElementById(id);
      if (!s) return;
      const p = document.createElement("p");
      p.className = "wz-link";
      p.innerHTML = `<a href="#wzory/wz-${WZ_FOR[id]}">W karcie wzorów: strona ${WZ_FOR[id]} →</a>`;
      s.appendChild(p);
    });
  }

  /* ---------- list of papers (#arkusze) ---------- */
  function buildList() {
    const row = (s) => `<div class="card paper" id="a-${esc(s.id)}"><div class="card-head"><h3>${esc(s.name)}</h3><span class="meta">${s.max} pkt · ${(bySes[s.id] || []).length} zadań</span></div>
      <p class="small muted">${esc(s.long)}${s.src === "priv" ? " · kopia oryginału CKE z serwisu prywatnego (zob. źródła niżej)" : ""}</p>
      <div class="files"><a href="${pdf(s, "arkusz")}" target="_blank" rel="noopener">arkusz</a><a href="${pdf(s, "zasady")}" target="_blank" rel="noopener">zasady oceniania</a>${s.id === "2022-12-diagnostyczna" ? `<a href="pdf/2022-12-diagnostyczna-informacja-zad18.pdf" target="_blank" rel="noopener">erratum do zad. 18</a>` : ""}</div>
      <p class="small"><a href="#${s.view}"><b>Pełny arkusz z rozwiązaniami i zegarem →</b></a> · umiem: <span data-progress="mat:${esc(s.id)}:"></span></p>
      <label class="done-toggle"><input type="checkbox" data-done="mat:arkusz:${esc(s.id)}"> Zrobiony na czas (180 min)</label></div>`;
    $("#list-may").innerHTML = SESSIONS.filter((s) => s.may).map(row).join("");
    $("#list-cur").innerHTML = SESSIONS.filter((s) => !s.may && !s.old).map(row).join("");
    $("#list-old").innerHTML = SESSIONS.filter((s) => s.old).map(row).join("");
  }

  /* ---------- build everything ---------- */
  const anchor = $("#generated");
  GROUPS.forEach((g) => main.insertBefore(typeView(g), anchor));
  SESSIONS.forEach((s) => main.insertBefore(paperView(s), anchor));
  main.insertBefore(otherView(), anchor);
  const keys = document.createElement("div");
  keys.id = "mat-keys"; keys.hidden = true;
  keys.innerHTML = TASKS.map((t) => `<input type="checkbox" tabindex="-1" aria-hidden="true" data-done="${esc(t.key)}">`).join("");
  main.appendChild(keys);
  buildMapa();
  buildWzory();
  buildList();
  $("#n-tasks").textContent = TASKS.length;
  $("#n-papers").textContent = SESSIONS.length;

  /* ---------- behaviour ---------- */
  function pointsProgress() {
    const done = doneSet();
    const inF = (t) => filter === "all" || String(t.lvl) === filter;
    const txt = (list) => {
      const l = list.filter(inF);
      const all = l.reduce((n, t) => n + t.pkt, 0), got = l.filter((t) => done.has(t.key)).reduce((n, t) => n + t.pkt, 0);
      return `Umiem: ${got} z ${all} pkt${filter === "all" ? "" : " (poziom " + filter + ")"}`;
    };
    $$(".pkt-prog[data-ses]").forEach((el) => (el.textContent = txt(bySes[el.dataset.ses] || [])));
    $$(".pkt-prog[data-group]").forEach((el) => {
      const g = GROUPS.find((x) => x.id === el.dataset.group);
      el.textContent = txt([].concat(...g.ks.map((k) => byK[k] || [])));
    });
  }
  function applyFilter() {
    $$(".lvl-filter button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === filter)));
    $$(".task[data-lvl]").forEach((el) => (el.hidden = !(filter === "all" || el.dataset.lvl === filter)));
    pointsProgress();
  }
  main.addEventListener("click", (ev) => {
    const fb = ev.target.closest(".lvl-filter button");
    if (fb) {
      filter = fb.dataset.f;
      try { localStorage.setItem("filtr", filter); } catch (e) {}
      applyFilter();
      return;
    }
    const btn = ev.target.closest(".sol-btn");
    if (btn) {
      const c = btn.closest(".task"), sol = c.querySelector(".solution"), im = sol.querySelector("img[data-src]");
      if (im) { im.src = im.dataset.src; im.removeAttribute("data-src"); }
      sol.hidden = !sol.hidden;
      btn.textContent = sol.hidden ? "Pokaż rozwiązanie" : "Ukryj rozwiązanie";
      btn.classList.toggle("ghost", !sol.hidden);
      return;
    }
    const back = ev.target.closest("a[data-back]");
    if (back) {
      const v = back.closest(".view");
      const label = v && v.id === "v-mapa" ? "Wróć do mapy nauki" : "Wróć do zadania";
      returnTo = { href: "#" + v.id.slice(2) + "/" + back.dataset.back, view: v.id, label };
    }
  });
  // after shared/site.js saved the tick: same task elsewhere on the page, .task.done, old "umiem" list, counters
  document.addEventListener("change", (ev) => {
    const cb = ev.target;
    if (!cb.matches || !cb.matches("input[data-done^='mat:']")) return;
    // lazily rendered checkboxes have no listener from shared/site.js – save the tick here too (idempotent)
    const st = doneSet();
    if (cb.checked) st.add(cb.dataset.done); else st.delete(cb.dataset.done);
    M27.store.set("done", [...st]);
    $$(`input[data-done="${CSS.escape(cb.dataset.done)}"]`).forEach((o) => {
      o.checked = cb.checked;
      const host = o.closest(".task, .card");
      if (host) host.classList.toggle("done", cb.checked);
    });
    mirrorLegacy();
    M27.updProgress();
    pointsProgress();
    buildMapa();
  });

  /* floating "← Wróć do zadania / mapy" after jumping from a task to the basics */
  let returnTo = null;
  const backBtn = document.createElement("button");
  backBtn.type = "button"; backBtn.className = "btn back-task"; backBtn.hidden = true;
  document.body.appendChild(backBtn);
  backBtn.addEventListener("click", () => { if (returnTo) { const h = returnTo.href; returnTo = null; backBtn.hidden = true; location.hash = h; } });

  /* timer – 180 min */
  const fmt = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  $$("[data-timer]").forEach((bar) => {
    const FULL = 180 * 60;
    let left = FULL, iv = null, endAt = 0;
    const out = $(".timer", bar), start = $(".t-start", bar), reset = $(".t-reset", bar);
    const show = () => { out.textContent = left > 0 ? fmt(left) : "Koniec czasu!"; out.classList.toggle("over", left <= 0); };
    const tick = () => { left = Math.max(0, Math.round((endAt - Date.now()) / 1000)); show(); if (left <= 0) stop(); };
    function stop() { clearInterval(iv); iv = null; start.textContent = left > 0 && left < FULL ? "Wznów" : "Start"; }
    start.addEventListener("click", () => {
      if (iv) { tick(); stop(); start.textContent = "Wznów"; return; }
      if (left <= 0) left = FULL;
      endAt = Date.now() + left * 1000;
      iv = setInterval(tick, 1000);
      start.textContent = "Pauza";
    });
    reset.addEventListener("click", () => { clearInterval(iv); iv = null; left = FULL; show(); start.textContent = "Start"; });
  });

  /* ---------- old links (standalone maths page) → new places; runs before the shared router ---------- */
  const OLD_E = { "e-zabierz": "dzien-egzaminu/dz-zabrac", "e-sala": "dzien-egzaminu/dz-sala", "e-arkusz": "egzamin/arkusz",
    "e-ocena": "egzamin/ocena", "e-polecenia": "egzamin/polecenia", "e-daty": "dzien-egzaminu/dz-terminy", "e-zdanie": "egzamin/zdanie" };
  function preroute() {
    const raw = decodeURIComponent(location.hash.slice(1));
    let [name, anc] = raw.split("/");
    let to = null;
    if (name && !document.getElementById("v-" + name)) {
      if (OLD_E[name]) to = OLD_E[name];
      else if (name === "year") to = "rok-2026";
      else {
        // any old bare anchor (#z-2025-3, #p-log, #m-T14, #wz-5, #podstawy …) → the view that now holds it
        const el = document.getElementById(name);
        const v = el && el.closest(".view");
        if (v) to = v.id.slice(2) + "/" + name;
        else if (ANCHOR_VIEW[name]) to = ANCHOR_VIEW[name] + "/" + name;
      }
      if (to) { history.replaceState(null, "", "#" + to); [name, anc] = to.split("/"); }
    }
    // a task-card anchor that lives in another, not yet rendered view → that view (as the shared router does)
    if (anc && ANCHOR_VIEW[anc] && ANCHOR_VIEW[anc] !== name && !document.getElementById(anc)) {
      name = ANCHOR_VIEW[anc]; history.replaceState(null, "", "#" + name + "/" + anc);
    }
    ensureView(name);
    // deep link to a task hidden by the level filter → show all levels
    const el = anc && document.getElementById(anc);
    if (el && el.classList.contains("task") && el.hidden) { filter = "all"; applyFilter(); }
    // back button only while away from the view we came from
    const v = document.getElementById("v-" + name);
    backBtn.hidden = !returnTo || !v || v.id === returnTo.view;
    if (returnTo) backBtn.textContent = "← " + returnTo.label;
    if (name === "mapa") buildMapa();
  }
  applyFilter();
  addEventListener("hashchange", preroute);
  preroute();
  // M27.route() called directly (without a hashchange) – render the target view first
  const sharedRoute = M27.route;
  M27.route = () => { preroute(); sharedRoute(); };

  /* after M27.init(): mark ticked cards */
  document.addEventListener("DOMContentLoaded", () => {
    booted = true;
    $$(".task input[data-done]").forEach((cb) => cb.closest(".task").classList.toggle("done", cb.checked));
    mirrorLegacy();
  });
  window.MAT = { TASKS, applyFilter, buildMapa, ensureView };
})();
