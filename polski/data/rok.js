/* Pełne arkusze rok po roku (#rok-2026 … #rok-2023, #inne + #rok-2026-03, #rok-2024-12, #rok-2023-12).
   Dane: polski/data/arkusze.js (POL_EXAMS, POL_EXAM_TEXTS, POL_EXAM_AI – generowane skryptami
   scripts/crop_pol.py + scripts/gen_pol_arkusze.py). Musi się wykonać PO render.js i PRZED M27.init(). */
(function () {
  "use strict";
  const esc = M27.esc;
  const main = document.querySelector("main");
  const PAPER = {};
  POL_PAPERS.forEach((p) => (PAPER[p.id] = p));
  const OTHER = ["2026-03", "2024-12", "2023-12"];
  const pl = (n) => (n === 1 ? "punkt" : n >= 2 && n <= 4 ? "punkty" : "punktów");
  const prefixOf = (e) => "pol:rok:" + (e.id.endsWith("-05") ? e.id.slice(0, 4) : e.id) + ":";
  const short = (e) => e.view.replace(/^rok-/, "r");
  const img = (src, wh, alt, lazySrc) =>
    `<img ${lazySrc ? "data-src" : 'loading="lazy" src'}="img/${src}" width="${wh[0]}" height="${wh[1]}" alt="${esc(alt)}">`;

  /* ---------- AI tasks (open questions) ---------- */
  const ai = {};
  Object.entries(POL_EXAM_AI).forEach(([id, t]) => {
    const pid = id.slice(2, 9);
    ai[id] = Object.assign({}, t, { source: t.source === "@texts1" ? POL_EXAM_TEXTS[pid] : t.source });
  });
  M27.addTasks(ai);

  function typ(it) {
    if (it.notatka) return "notatka syntetyzująca (60–90 wyrazów)";
    if (it.ai) return "zadanie otwarte – krótka odpowiedź";
    return "zadanie zamknięte / uzupełnianie";
  }

  function taskCard(e, it) {
    const id = `${short(e)}-z${it.nr.replace(".", "-")}`;
    const key = prefixOf(e) + "z" + it.nr;
    let extra = "";
    if (it.notatka) {
      extra = `<div class="task-extra"><p class="small">Napisz notatkę na kartce, potem przepisz ją tutaj i sprawdź z AI (kryteria CKE). Teksty i wskazówki z klucza: <a href="#notatki/${it.notatka}">Notatki syntetyzujące</a>.</p><div data-ai="${it.notatka}"></div></div>`;
    } else if (it.ai) {
      extra = `<details class="sub task-extra"><summary><span>Sprawdź swoją odpowiedź z AI</span></summary><div class="body">` +
        (it.img_dep ? `<p class="small muted">To zadanie dotyczy ilustracji – AI jej nie widzi i oceni odpowiedź na podstawie zasad oceniania CKE.</p>` : "") +
        `<div data-ai="${it.ai}"></div></div></details>`;
    }
    return `<article class="task" id="${id}">
      <div class="task-head"><span class="nr">Zadanie ${esc(it.nr)}.</span><span class="pts">${it.pts} ${pl(it.pts)}</span><span class="typ">${typ(it)}</span></div>
      <div class="sheet"><a href="img/${it.img}" target="_blank" rel="noopener" title="Otwórz w pełnym rozmiarze">${img(it.img, it.wh, `Zadanie ${it.nr} – ${e.name}`)}</a></div>
      <div class="solution" hidden><div class="label">Zasady oceniania i rozwiązanie (CKE) – zadanie ${esc(it.nr)}.</div><div class="sheet"><a href="img/${it.key}" target="_blank" rel="noopener">${img(it.key, it.keywh, `Zasady oceniania zadania ${it.nr}`, true)}</a></div></div>
      ${extra}
      <div class="task-foot"><button type="button" class="btn sol-btn">Pokaż rozwiązanie</button><label class="done-toggle"><input type="checkbox" data-done="${key}"> Umiem</label></div>
    </article>`;
  }

  function introCard(e, it, subs) {
    return `<article class="task intro" id="${short(e)}-z${it.nr}">
      <div class="task-head"><span class="nr">Zadanie ${esc(it.nr)}.</span><span class="typ">tekst do zadań ${subs.join(", ")}</span></div>
      <div class="sheet"><a href="img/${it.img}" target="_blank" rel="noopener">${img(it.img, it.wh, `Zadanie ${it.nr} – tekst – ${e.name}`)}</a></div>
    </article>`;
  }

  function essayPart(e) {
    const p = PAPER[e.id];
    const L = POL_LISTS[p.list];
    const topics = POL_ESSAYS.filter((x) => x.paper === e.id).map((x) => `
      <div class="card essay-topic">
        <p class="topic">Temat ${x.nr}. ${esc(x.topic)}</p>
        <p class="small">W pracy odwołaj się do: ${esc(x.req)}. Twoja praca powinna liczyć co najmniej 300 wyrazów.</p>
        <details class="sub"><summary><span>Jak CKE oceniało ten temat (uszczegółowienia z zasad oceniania)</span></summary><div class="body">${esc(x.rules).split(/\n+/).map((s) => `<p class="small">${s}</p>`).join("")}</div></details>
        <details class="sub"><summary><span>Sprawdź wypracowanie z AI</span></summary><div class="body"><div data-ai="${x.id}"></div></div></details>
        <p class="small"><a href="#wypracowanie/${x.id}">Pomysły na lektury do tego tematu →</a></p>
      </div>`).join("");
    return `<h2 class="part-title" id="${short(e)}-wyp">Arkusz 2. Wypracowanie <span class="small muted">(zadanie ${p.zad}., 0–35 pkt)</span></h2>
      <p>Wybierz <b>jeden</b> temat. Rozważ problem z tematu, przedstaw swoje zdanie i je uzasadnij, odwołując się do lektury obowiązkowej z listy w arkuszu, innego utworu literackiego i co najmniej dwóch kontekstów. Kryteria: <a href="#zasady/kryteria">jak oceniają wypracowanie</a>.</p>
      ${topics}
      <details class="sub"><summary><span>Lista lektur obowiązkowych z tego arkusza</span></summary><div class="body"><p class="small muted">${esc(L.title)}</p>${L.groups.map(([h, t]) => `<p class="small"><b>${esc(h)}:</b> ${esc(t)}</p>`).join("")}</div></details>
      <p class="files"><a href="pdf/${e.file}-arkusz-cz2.pdf" target="_blank" rel="noopener">arkusz 2 (PDF)</a><a href="pdf/${e.file}-zasady-cz2.pdf" target="_blank" rel="noopener">zasady oceniania wypracowania (PDF)</a></p>
      <label class="done-toggle"><input type="checkbox" data-done="${prefixOf(e)}wyp"> Wypracowanie napisane i ocenione</label>`;
  }

  function examView(e) {
    const s = short(e);
    const tasks = e.items.filter((i) => i.type === "task");
    const p1 = tasks.filter((t) => t.part === 1);
    const subsOf = (nr) => tasks.filter((t) => t.nr.startsWith(nr + ".")).map((t) => t.nr);
    const part = (n) => e.items.filter((i) => i.part === n).map((i) => (i.type === "intro" ? introCard(e, i, subsOf(i.nr)) : taskCard(e, i))).join("");
    const nOpen = tasks.filter((t) => t.ai).length;
    const sec = document.createElement("section");
    sec.className = "view";
    sec.id = "v-" + e.view;
    sec.hidden = true;
    sec.innerHTML = `
      ${OTHER.includes(e.id) ? `<p class="small"><a href="#inne">← Inne arkusze</a></p>` : ""}
      <h1>${esc(e.name)} – pełny arkusz</h1>
      <p class="lead">Matura z języka polskiego, poziom podstawowy · ${esc(e.date)} r., godz. 9:00 · <b>240 minut</b> na oba arkusze razem · <b>60 pkt</b> (arkusz 1. testy: 25 pkt, arkusz 2. wypracowanie: 35 pkt).</p>
      <p class="files"><a href="pdf/${e.file}-arkusz-cz1.pdf" target="_blank" rel="noopener">arkusz 1 (testy)</a><a href="pdf/${e.file}-zasady-cz1.pdf" target="_blank" rel="noopener">zasady 1</a><a href="pdf/${e.file}-arkusz-cz2.pdf" target="_blank" rel="noopener">arkusz 2 (wypracowanie)</a><a href="pdf/${e.file}-zasady-cz2.pdf" target="_blank" rel="noopener">zasady 2</a></p>
      <div class="exam-bar" data-timer>
        <span class="timer" aria-live="off">4:00:00</span>
        <button type="button" class="btn small t-start">Start</button>
        <button type="button" class="btn ghost small t-reset">Reset</button>
        <span class="small muted prog" title="zadania oznaczone „Umiem”">✓ <span data-progress="${prefixOf(e)}"></span> zadań</span>
      </div>
      <p class="small">Najlepiej: wydrukuj PDF albo pisz na kartce, włącz zegar i rozwiąż wszystko po kolei. Dopiero potem sprawdzaj „Pokaż rozwiązanie”. Obrazek otwiera się w pełnym rozmiarze po dotknięciu. ${nOpen} zadań otwartych ma ramkę „Sprawdź z AI”.</p>
      <p class="small jump"><a href="#${e.view}/${s}-c1">Część 1.</a> · <a href="#${e.view}/${s}-c2">Część 2.</a> · <a href="#${e.view}/${s}-wyp">Wypracowanie</a></p>
      <h2 class="part-title" id="${s}-c1">Część 1. Test „Język polski w użyciu” <span class="small muted">(zadania 1–${esc(p1[p1.length - 1].nr)})</span></h2>
      <article class="task intro" id="${s}-teksty">
        <div class="task-head"><span class="nr">Teksty do części 1.</span><span class="typ">przeczytaj uważnie oba teksty, potem rozwiąż zadania</span></div>
        ${e.texts.map((t, i) => `<div class="sheet"><a href="img/${t.img}" target="_blank" rel="noopener">${img(t.img, t.wh, `Teksty do części 1. – strona ${i + 1}`)}</a></div>`).join("")}
      </article>
      ${part(1)}
      <h2 class="part-title" id="${s}-c2">Część 2. Test historycznoliteracki</h2>
      <p class="small">Przeczytaj uważnie teksty, a następnie wykonaj zadania. Odpowiadaj tylko na podstawie tekstów i tylko własnymi słowami – chyba że w zadaniu polecono inaczej.</p>
      ${part(2)}
      ${essayPart(e)}
      <p class="small muted">Arkusze i zasady oceniania: © Centralna Komisja Egzaminacyjna (cke.gov.pl). Wycinki ze stron PDF.</p>`;
    return sec;
  }

  function otherView() {
    const sec = document.createElement("section");
    sec.className = "view";
    sec.id = "v-inne";
    sec.hidden = true;
    sec.innerHTML = `<h1>Inne arkusze</h1>
      <p class="lead">Arkusze spoza sesji majowej: próbny (marzec 2026) i diagnostyczne (grudzień 2024, grudzień 2023). Taka sama formuła jak w maju.</p>
      ${OTHER.map((id) => {
        const e = POL_EXAMS.find((x) => x.id === id);
        return `<div class="card"><div class="card-head"><h3><a href="#${e.view}">${esc(e.name)}</a></h3></div>
          <p class="small muted">${esc(e.date)} r. · ${e.items.filter((i) => i.type === "task").length} zadań w arkuszu 1. + wypracowanie · umiem: <span data-progress="${prefixOf(e)}"></span></p>
          <p><a class="btn small" href="#${e.view}">Otwórz arkusz</a></p></div>`;
      }).join("")}`;
    return sec;
  }

  POL_EXAMS.forEach((e) => main.appendChild(examView(e)));
  main.appendChild(otherView());

  /* ---------- behaviour ---------- */
  main.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".sol-btn");
    if (!btn) return;
    const card = btn.closest(".task");
    const sol = card.querySelector(".solution");
    const im = sol.querySelector("img[data-src]");
    if (im) { im.src = im.dataset.src; im.removeAttribute("data-src"); }
    sol.hidden = !sol.hidden;
    btn.textContent = sol.hidden ? "Pokaż rozwiązanie" : "Ukryj rozwiązanie";
    btn.classList.toggle("ghost", !sol.hidden);
  });
  main.addEventListener("change", (ev) => {
    const cb = ev.target;
    if (cb.matches && cb.matches(".task input[data-done]")) cb.closest(".task").classList.toggle("done", cb.checked);
  });

  const fmt = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  document.querySelectorAll("[data-timer]").forEach((bar) => {
    const FULL = 240 * 60;
    let left = FULL, iv = null, endAt = 0;
    const out = bar.querySelector(".timer"), start = bar.querySelector(".t-start"), reset = bar.querySelector(".t-reset");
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

  /* after M27.init(): .task.done for saved checkboxes ("Inne arkusze" is highlighted for its sub-views via `also` in data/nav.js) */
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".task input[data-done]").forEach((cb) => cb.closest(".task").classList.toggle("done", cb.checked));
  });
})();
