/* Angielski – pełne arkusze CKE rok po roku (widoki #rok-2026 … #rok-inne).
 * Dane: data/exams-data.js (window.ANG_EXAMS: zadania, klucze zadań zamkniętych, transkrypcje),
 * drills.js (zadania otwarte – zestawy "<arkusz>-z<N>" rejestruje app.js), writing.js (ramki "Sprawdź z AI").
 * Ładowany PRZED app.js: buduje DOM, a app.js na końcu wywołuje M27.init() (drille, ramki AI, postęp, router). */
(function () {
  "use strict";
  const E = window.ANG_EXAMS || {};
  const W = window.ANG_WRITING || { pp: [], pr: [] };
  const DP = window.ANG_DRILL_PAPERS || [];
  const esc = M27.esc;
  const store = M27.store;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------------- metadane arkuszy ---------------- */
  // key = id panelu i prefiks postępu (ang:rok:<key>:z<N>)
  const P = {
    "pp-2026-05": { key: "pp-2026", view: "rok-2026", label: "PP · maj 2026", date: "6 maja 2026" },
    "pr-2026-05": { key: "pr-2026", view: "rok-2026", label: "PR · maj 2026", date: "7 maja 2026" },
    "pp-2025-05": { key: "pp-2025", view: "rok-2025", label: "PP · maj 2025", date: "7 maja 2025" },
    "pr-2025-05": { key: "pr-2025", view: "rok-2025", label: "PR · maj 2025", date: "8 maja 2025" },
    "pp-2024-05": { key: "pp-2024", view: "rok-2024", label: "PP · maj 2024", date: "9 maja 2024", karta: true },
    "pr-2024-05": { key: "pr-2024", view: "rok-2024", label: "PR · maj 2024", date: "13 maja 2024" },
    "pp-2023-05": { key: "pp-2023", view: "rok-2023", label: "PP · maj 2023", date: "5 maja 2023", noKarta: true },
    "pr-2023-05": { key: "pr-2023", view: "rok-2023", label: "PR · maj 2023", date: "9 maja 2023", noKarta: true },
    "pp-2026-03-probny": { key: "pp-2026-03", view: "rok-inne", label: "PP · marzec 2026 (próbny)", date: "6 marca 2026" },
    "pp-2024-12-diagnostyczny": { key: "pp-2024-12", view: "rok-inne", label: "PP · grudzień 2024 (diagnostyczny)", date: "5 grudnia 2024" },
    "pr-2024-12-diagnostyczny": { key: "pr-2024-12", view: "rok-inne", label: "PR · grudzień 2024 (diagnostyczny)", date: "13 grudnia 2024" },
    "pp-2023-12-diagnostyczny": { key: "pp-2023-12", view: "rok-inne", label: "PP · grudzień 2023 (diagnostyczny)", date: "8 grudnia 2023" },
    "pp-2022-03-pokazowy": { key: "pp-2022-03", view: "rok-inne", label: "PP · marzec 2022 (pokazowy)", date: "marzec 2022", noKarta: true },
  };
  window.ANG_EXAM_LINK = (paper) => P[paper] ? `#${P[paper].view}/${P[paper].key}` : null;

  const DRILL_TYPE = {
    "pp-sluch": "luki / pytania otwarte", "pr-sluch": "luki (odpowiedź otwarta)",
    "pp-czyt": "luki w wiadomości (otwarte)", "pr-czyt": "luki (otwarte)",
    "pp-luki": "luki – jeden wyraz", "pp-forma": "wyraz w odpowiedniej formie", "pp-transf": "transformacje",
    "pp-gram": "wyrazy w nawiasach", "pp-tlum": "tłumaczenie fragmentów", "pr-slowo": "słowotwórstwo",
    "pr-gram": "zdania z wyrazami w nawiasach", "pr-transf": "transformacje",
  };
  const drillSets = {};
  DP.forEach((p) => p.sets.forEach((s) => (drillSets[p.paper + "-z" + s.task] = s)));

  function sections(lv) {
    return lv === "pp"
      ? [[1, 3, "Rozumienie ze słuchu"], [4, 7, "Rozumienie tekstów pisanych"], [8, 11, "Znajomość środków językowych"], [12, 12, "Wypowiedź pisemna"]]
      : [[1, 3, "Rozumienie ze słuchu"], [4, 6, "Rozumienie tekstów pisanych"], [7, 9, "Znajomość środków językowych"], [10, 10, "Wypowiedź pisemna"]];
  }
  const sectionOf = (lv, nr) => sections(lv).find(([a, b]) => nr >= a && nr <= b);
  const plural = (n) => n === 1 ? "punkt" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? "punkty" : "punktów";
  const SHORT = { "Rozumienie ze słuchu": "Słuchanie", "Rozumienie tekstów pisanych": "Czytanie", "Znajomość środków językowych": "Środki językowe", "Wypowiedź pisemna": "Pisanie" };

  function closedKind(t) {
    if (!t.closed) return "";
    const kinds = [];
    t.closed.forEach((c) => {
      const k = c[3] === "tf" ? "prawda / fałsz" : c[3] === "m" ? "dobieranie" : "wybór " + c[2].split("").join("/");
      if (!kinds.includes(k)) kinds.push(k);
    });
    return kinds.join(" + ");
  }

  function writingFor(paper) {
    if (paper.startsWith("pp")) {
      const t = W.pp.find((x) => x.paper === paper);
      return t ? { form: t.form, html: `<div data-ai="w-${paper}"></div>` } : null;
    }
    const ts = W.pr.filter((x) => x.paper === paper);
    if (!ts.length) return null;
    return {
      form: ts.map((t) => t.form.split(" (")[0]).join(" / "),
      html: `<p class="small pad">Wybierz jeden temat. Ramka skopiuje polecenie z kryteriami CKE do sprawdzenia w czacie AI.</p>` +
        ts.map((t) => `<details class="wtopic"><summary>Temat ${t.topic} – ${esc(t.form)}</summary><div class="body"><p class="task-pl small">${esc(t.task)}</p><div data-ai="w-${paper}-t${t.topic}"></div></div></details>`).join(""),
    };
  }

  /* ---------------- karta zadania ---------------- */
  function taskCard(paper, lv, t) {
    const m = P[paper];
    const id = `z-${paper}-${t.nr}`;
    const setId = `${paper}-z${t.nr}`;
    const drill = drillSets[setId];
    const sec = sectionOf(lv, t.nr);
    const isWriting = sec[2] === "Wypowiedź pisemna";
    const wr = isWriting ? writingFor(paper) : null;
    const typ = [SHORT[sec[2]], isWriting ? (wr ? wr.form : "") : [closedKind(t), drill ? DRILL_TYPE[drill.type] || "zadanie otwarte" : ""].filter(Boolean).join(" + ")].filter(Boolean).join(" · ");
    let h = `<article class="task" id="${id}" data-nr="${t.nr}">
      <div class="task-head"><span class="nr">Zadanie ${t.nr}</span><span class="pts">${t.pts} ${plural(t.pts)}</span><span class="typ">${esc(typ)}</span></div>
      <div class="sheet"><img loading="lazy" src="img/${paper}/z${t.nr}.png" width="${t.t[0]}" height="${t.t[1]}" alt="Zadanie ${t.nr} – treść z arkusza CKE (${esc(m.label)})"></div>`;
    if (t.closed) {
      h += `<div class="karta pad" data-task="${t.nr}"><div class="karta-h">Karta odpowiedzi${drill ? ` – zad. ${t.closed[0][0]}–${t.closed[t.closed.length - 1][0]}` : ""}</div>` +
        t.closed.map(([nr, , opts]) => `<div class="sheet-q" data-i="${nr}"><span class="qn">${nr}.</span>` +
          opts.split("").map((o) => `<button type="button" data-v="${o}" aria-pressed="false" aria-label="${nr} ${o}">${o}</button>`).join("") + `</div>`).join("") + `</div>`;
    }
    if (drill) {
      h += `<div class="exam-drill pad"><div class="karta-h">${t.closed ? "Zadania otwarte – wpisz odpowiedzi" : "Wpisz odpowiedzi"} <span class="muted">(sprawdzane z zasadami oceniania CKE)</span></div>
        ${/sluch|czyt/.test(drill.type) ? `<p class="disc">CKE uznaje też inne odpowiedzi merytorycznie poprawne – tu są tylko te wypisane w zasadach oceniania.</p>` : ""}
        <div data-drill="${setId}"></div></div>`;
    }
    if (wr) h += `<div class="exam-writing">${wr.html}</div>`;
    if (t.tr) h += `<details class="tr pad"><summary>Transkrypcja nagrania (zad. ${t.nr})</summary><div class="body ctx">${t.tr}</div></details>`;
    if (t.r) h += `<div class="solution" hidden><div class="label">Rozwiązanie i zasady oceniania (CKE)${isWriting ? " – uwagi do tego tematu" : ""}</div><div class="sheet" data-src="img/${paper}/z${t.nr}-r.png" data-wh="${t.r[0]}x${t.r[1]}" data-alt="Zasady oceniania zadania ${t.nr}"></div></div>`;
    h += `<div class="task-foot">${t.r ? `<button type="button" class="btn sol">Pokaż rozwiązanie</button>` : ""}
        <label class="done-toggle"><input type="checkbox" data-done="ang:rok:${m.key}:z${t.nr}"> Zrobione</label></div></article>`;
    return h;
  }

  /* ---------------- cały arkusz ---------------- */
  function paperPanel(paper) {
    const m = P[paper], lv = paper.slice(0, 2), tasks = E[paper] || [];
    const mins = lv === "pp" ? 120 : 150;
    const f = (kind, txt) => `<a href="pdf/${paper}-${kind}.pdf" target="_blank" rel="noopener">${txt}</a>`;
    const nClosed = tasks.reduce((a, t) => a + (t.closed ? t.closed.length : 0), 0);
    let h = `<div class="paper-panel" id="${m.key}" data-paper="${paper}" hidden>
      <h2 class="paper-title"><span class="lv ${lv}">${lv.toUpperCase()}</span> ${esc(m.label.replace(/^P[PR] · /, ""))}</h2>
      <p class="small muted">${esc(m.date)} · ${mins} minut · 60 pkt · zadania 1–${tasks.length} · PDF: ${f("arkusz", "arkusz")} · ${f("zasady", "zasady oceniania")} · ${f("transkrypcja", "transkrypcja")}${m.noKarta ? "" : " · " + f("karta", "karta odpowiedzi")}</p>
      <p class="progress">Zrobione zadania: <span data-progress="ang:rok:${m.key}:"></span> · <a href="#${m.view}/wynik-${m.key}">karta odpowiedzi i wynik ↓</a></p>
      <details class="howto"><summary>Jak pisać ten arkusz na stronie</summary><div class="body small"><ol>
        <li>Włącz minutnik (${mins} min) i nagranie – leci bez zatrzymywania, przerwy i powtórzenia są w nim (zad. 1–3).</li>
        <li>Zadania zamknięte zaznaczaj na <b>karcie odpowiedzi</b> pod treścią zadania (${nClosed} pozycji), otwarte wpisuj w pola. Na końcu arkusza kliknij <b>Sprawdź kartę</b>.</li>
        <li>Wypowiedź pisemną napisz w ramce i oceń z AI według kryteriów CKE.</li>
        <li>Potem przy każdym zadaniu: <b>Pokaż rozwiązanie</b> (zasady oceniania), przy słuchaniu – transkrypcja. Zaznacz <b>Zrobione</b>.</li></ol></div></details>
      <div class="exam-bar" data-mins="${mins}"><span class="aud" data-src="audio/${paper}.mp3"></span>
        <span class="timer" role="timer" aria-label="Pozostały czas">${mins}:00</span>
        <button type="button" class="btn small t-go">Start</button><button type="button" class="btn ghost small t-rs">Reset</button></div>`;
    let lastSec = "";
    tasks.forEach((t) => {
      const sec = sectionOf(lv, t.nr)[2];
      if (sec !== lastSec) { h += `<h3 class="part-title">${esc(sec)}</h3>`; lastSec = sec; }
      h += taskCard(paper, lv, t);
    });
    h += `<div class="card karta-sum" id="wynik-${m.key}">
        <h3>Karta odpowiedzi – wynik</h3>
        <p class="small muted">Liczy zadania zamknięte z karty (${nClosed}) i zadania otwarte wpisane w pola powyżej. Wypowiedź pisemną (${lv === "pp" ? 12 : 13} pkt) oceń osobno z AI.</p>
        <p class="small k-count"></p>
        <div class="row"><button type="button" class="btn k-chk">Sprawdź kartę</button><button type="button" class="btn ghost k-clr">Wyczyść</button></div>
        <div class="k-res" role="status"></div></div></div>`;
    return h;
  }

  /* ---------------- widoki ---------------- */
  const VIEWS = [
    ["rok-2026", "Maj 2026 – pełne arkusze PP i PR", ["pp-2026-05", "pr-2026-05"]],
    ["rok-2025", "Maj 2025 – pełne arkusze PP i PR", ["pp-2025-05", "pr-2025-05"]],
    ["rok-2024", "Maj 2024 – pełne arkusze PP i PR", ["pp-2024-05", "pr-2024-05"]],
    ["rok-2023", "Maj 2023 – pełne arkusze PP i PR", ["pp-2023-05", "pr-2023-05"]],
    ["rok-inne", "Inne arkusze", ["pp-2026-03-probny", "pp-2024-12-diagnostyczny", "pp-2023-12-diagnostyczny", "pp-2022-03-pokazowy", "pr-2024-12-diagnostyczny"]],
  ];
  VIEWS.forEach(([view, title, papers]) => {
    const host = document.getElementById("v-" + view);
    if (!host) return;
    const inne = view === "rok-inne";
    const lead = inne
      ? "Arkusze spoza sesji majowej: próbny, diagnostyczne i pokazowy – pełne arkusze w tym samym układzie: nagranie, minutnik, treść zadań, karta odpowiedzi sprawdzana automatycznie i zasady oceniania."
      : "Matura z języka angielskiego, poziom podstawowy i rozszerzony – cały arkusz po kolei: nagranie i minutnik u góry, treść każdego zadania, karta odpowiedzi sprawdzana automatycznie, zadania otwarte z kluczem i zasady oceniania CKE. Przełącz poziom:";
    host.innerHTML = `<h1>${esc(title)}</h1><p class="lead">${lead}</p>
      <ul class="pills lvl-switch">${papers.map((p) => `<li><a href="#${view}/${P[p].key}" data-key="${P[p].key}">${esc(inne ? P[p].label : (p.startsWith("pp") ? "PP – podstawowy" : "PR – rozszerzony"))}</a> <span class="progress" data-progress="ang:rok:${P[p].key}:"></span></li>`).join("")}</ul>` +
      papers.map(paperPanel).join("") +
      `<p class="small muted">Treść zadań, zasady oceniania, transkrypcje i nagrania © Centralna Komisja Egzaminacyjna (<a href="https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/arkusze/">cke.gov.pl</a>). Obrazki zadań wycięte z oficjalnych PDF-ów; w razie wątpliwości otwórz PDF arkusza.</p>`;
  });

  /* ---------------- przełączanie poziomu / arkusza ---------------- */
  function applyHash() {
    const raw = decodeURIComponent(location.hash.slice(1));
    const [name, anchor] = raw.split("/");
    const view = document.getElementById("v-" + name);
    if (!view || !/^rok-/.test(name)) return;
    const panels = $$(".paper-panel", view);
    let target = null;
    if (anchor) {
      target = panels.find((p) => p.id === anchor) || null;
      if (!target && (anchor === "pp" || anchor === "pr")) target = panels.find((p) => p.dataset.paper.startsWith(anchor)) || null;
      if (!target) { const el = document.getElementById(anchor); if (el) target = el.closest(".paper-panel"); }
    }
    if (!target) target = panels.find((p) => p.id === store.get("ang:rok:sel:" + name, "")) || panels[0];
    panels.forEach((p) => (p.hidden = p !== target));
    const aud = $(".exam-bar .aud", target);  // the audio player is created when its paper is first shown
    if (aud) { const a = document.createElement("audio"); a.controls = true; a.preload = "none"; a.src = aud.dataset.src; aud.replaceWith(a); }
    $$(".lvl-switch a", view).forEach((a) => a.setAttribute("aria-current", a.dataset.key === target.id ? "true" : "false"));
    store.set("ang:rok:sel:" + name, target.id);
  }
  addEventListener("hashchange", applyHash);
  applyHash();

  /* ---------------- zachowanie kart zadań ---------------- */
  const done = new Set(store.get("done", []));
  $$(".paper-panel .task").forEach((task) => {
    const cb = $("input[data-done]", task);
    task.classList.toggle("done", done.has(cb.dataset.done));
    cb.addEventListener("change", () => task.classList.toggle("done", cb.checked));
    const btn = $(".sol", task), sol = $(".solution", task);
    if (btn) btn.addEventListener("click", () => {
      const sh = $(".sheet", sol);
      if (!$("img", sh)) {  // created on first click, so that hidden solutions cost nothing
        const [w, h] = sh.dataset.wh.split("x");
        const img = new Image(+w, +h);
        img.alt = sh.dataset.alt; img.src = sh.dataset.src;
        sh.appendChild(img);
      }
      sol.hidden = !sol.hidden;
      btn.textContent = sol.hidden ? "Pokaż rozwiązanie" : "Ukryj rozwiązanie";
      btn.classList.toggle("ghost", !sol.hidden);
    });
  });

  /* sticky bar right under the sticky header, whose height depends on wrapping */
  const hdr = $("header.site");
  const setTop = () => { if (hdr) document.documentElement.style.setProperty("--hdr-h", hdr.getBoundingClientRect().height + "px"); };
  setTop();
  if (hdr && window.ResizeObserver) new ResizeObserver(setTop).observe(hdr); else addEventListener("resize", setTop);

  /* ---------------- minutnik ---------------- */
  const fmt = (s) => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
  $$(".exam-bar").forEach((bar) => {
    const key = "ang:timer:" + bar.closest(".paper-panel").id;
    const full = +bar.dataset.mins * 60;
    const out = $(".timer", bar), go = $(".t-go", bar), rs = $(".t-rs", bar);
    let st = store.get(key, null) || { left: full, run: false, at: 0 };
    let iv = null;
    const left = () => st.run ? st.left - (Date.now() - st.at) / 1000 : st.left;
    const draw = () => {
      const l = left();
      out.textContent = l <= 0 ? "0:00 – koniec czasu" : fmt(l);
      out.classList.toggle("over", l <= 0);
      go.textContent = st.run ? "Pauza" : (st.left < full ? "Wznów" : "Start");
      if (l <= 0 && st.run) { st = { left: 0, run: false, at: 0 }; store.set(key, st); stop(); go.textContent = "Start"; }
    };
    const tick = () => { if (!iv) iv = setInterval(draw, 1000); };
    const stop = () => { clearInterval(iv); iv = null; };
    go.addEventListener("click", () => {
      if (st.run) { st = { left: left(), run: false, at: 0 }; stop(); }
      else { if (st.left <= 0) st.left = full; st = { left: st.left, run: true, at: Date.now() }; tick(); }
      store.set(key, st); draw();
    });
    rs.addEventListener("click", () => { st = { left: full, run: false, at: 0 }; stop(); store.set(key, st); draw(); });
    if (st.run) tick();
    draw();
  });

  /* ---------------- karta odpowiedzi ---------------- */
  $$(".paper-panel").forEach((panel) => {
    const paper = panel.dataset.paper, lv = paper.slice(0, 2), tasks = E[paper] || [];
    const skey = "ang:karta:" + panel.id;
    const keyOf = {};
    tasks.forEach((t) => (t.closed || []).forEach(([nr, k]) => (keyOf[nr] = k)));
    let st = store.get(skey, null) || { a: {}, checked: false };
    const rows = $$(".sheet-q", panel);
    const sum = $(".karta-sum", panel), res = $(".k-res", sum), cnt = $(".k-count", sum);
    const save = () => store.set(skey, st);
    const count = () => { cnt.textContent = `Zaznaczone na karcie: ${Object.keys(st.a).length} / ${rows.length}`; };
    function paint(row, marks) {
      const i = row.dataset.i, v = st.a[i];
      $$("button", row).forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.v === v));
        b.classList.toggle("right", !!marks && b.dataset.v === keyOf[i]);
        b.classList.toggle("wrong", !!marks && b.dataset.v === v && v !== keyOf[i]);
      });
      row.classList.toggle("ok", !!marks && v === keyOf[i]);
      row.classList.toggle("no", !!marks && v !== keyOf[i]);
    }
    rows.forEach((row) => {
      row.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        const i = row.dataset.i;
        if (st.a[i] === b.dataset.v) delete st.a[i]; else st.a[i] = b.dataset.v;
        save(); paint(row, false); count();
      });
      paint(row, st.checked);
    });
    function score() {
      const secs = sections(lv).filter((s) => s[2] !== "Wypowiedź pisemna");
      let tc = 0, tcn = 0, to = 0, ton = 0;
      const lines = secs.map(([a, b, name]) => {
        let c = 0, cn = 0, o = 0, on = 0;
        tasks.filter((t) => t.nr >= a && t.nr <= b).forEach((t) => {
          (t.closed || []).forEach(([nr, k]) => { cn++; if (st.a[nr] === k) c++; });
          const ds = `${paper}-z${t.nr}`;
          if (M27.drills[ds]) { const [ok, n] = M27.drillScore(ds); o += ok; on += n; }
        });
        tc += c; tcn += cn; to += o; ton += on;
        return `<tr><td>${esc(SHORT[name])}</td><td>${c} / ${cn}</td><td>${on ? o + " / " + on : "–"}</td><td><b>${c + o} / ${cn + on}</b></td></tr>`;
      });
      const all = tc + to, n = tcn + ton;
      res.innerHTML = `<div class="tbl tight"><table><thead><tr><th>Część</th><th>Zamknięte</th><th>Otwarte</th><th>Razem</th></tr></thead><tbody>${lines.join("")}
        <tr class="tot"><td><b>Razem</b></td><td>${tc} / ${tcn}</td><td>${to} / ${ton}</td><td><b>${all} / ${n}</b></td></tr></tbody></table></div>
        <p class="k-total"><b>Karta: ${tc} / ${tcn} (${Math.round((100 * tc) / tcn)}%)</b> · z zadaniami otwartymi: <b>${all} / ${n} pkt (${Math.round((100 * all) / n)}%)</b> – bez wypowiedzi pisemnej.</p>
        <p class="small muted">Zielone – dobrze, czerwone – Twoja błędna odpowiedź (zielona obwódka pokazuje poprawną). Otwarte liczą się, gdy w polu kliknięto „Sprawdź”.</p>`;
    }
    $(".k-chk", sum).addEventListener("click", () => { st.checked = true; save(); rows.forEach((r) => paint(r, true)); score(); });
    const clr = $(".k-clr", sum);
    let armed = 0;
    clr.addEventListener("click", () => {
      if (Date.now() - armed > 4000) { armed = Date.now(); clr.textContent = "Na pewno? Kliknij jeszcze raz"; setTimeout(() => (clr.textContent = "Wyczyść"), 4000); return; }
      armed = 0; clr.textContent = "Wyczyść";
      st = { a: {}, checked: false }; save();
      rows.forEach((r) => paint(r, false));
      // also reset the open answers typed in this paper
      $$("[data-drill]", panel).forEach((host) => {
        (M27.drills[host.dataset.drill] || []).forEach((it, i) => store.set(`drill:${host.dataset.drill}:${it.id || i}`, null));
        $$(".drill", host).forEach((d) => { d.classList.remove("ok", "no"); $("input", d).value = ""; const fb = $(".fb", d); fb.className = "fb"; fb.textContent = ""; });
      });
      res.innerHTML = ""; count();
      document.dispatchEvent(new CustomEvent("m27:drill"));
    });
    count();
    if (st.checked) document.addEventListener("DOMContentLoaded", score);
  });
})();
