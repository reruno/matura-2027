/* Matura 2027 – shared behaviour for every section page.
 *
 * Usage on a page (after this script):
 *   M27.addTasks({ id: {...} })   – register (task fields: subject, kind, label, task, source, criteria, model, max, minWords, maxWords, wordsHint, placeholder, extra)
 *                                    "Sprawdź z AI" tasks, rendered into <div data-ai="id">
 *   M27.addDrills({ setId: [...] }) – register auto-checked gap drills, rendered into <div data-drill="setId">
 *   M27.init()                    – call once at the end of the page
 *
 * Markup conventions (all optional):
 *   <section class="view" id="v-NAME">     a view, shown for #NAME (or #NAME/anchor – scrolls to #anchor)
 *   M27.tree([...]) / M27.alias({old: "new"}) – left sidebar page tree and old view names (before M27.init(), see router below)
 *   <nav class="sec"><div class="wrap"><a href="#NAME">…</a>…  simple section nav, gets aria-current
 *   <input type="checkbox" data-done="key"> progress checkbox (saved on this device)
 *   <span data-progress="prefix"></span>   shows "x / y" of data-done keys starting with prefix
 *   <button data-ask="#elementId">         "Zapytaj AI" about the text of #elementId
 */
(function () {
  "use strict";
  const NS = "m27:";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(NS + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} },
  };
  const tasks = {};
  const drills = {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const words = (s) => (s.trim().match(/\S+/g) || []).length;

  /* ---------------- clipboard ---------------- */
  async function copy(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* fall through */ }
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "-1000px";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    ta.remove(); return ok;
  }

  const AI_LINKS = [
    ["ChatGPT", "https://chatgpt.com/"],
    ["Claude", "https://claude.ai/new"],
    ["Gemini", "https://gemini.google.com/app"],
  ];
  function aiLinks() {
    return '<span class="ai-open">' + AI_LINKS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n} ↗</a>`).join("") + "</span>";
  }

  /* ---------------- prompt builders ---------------- */
  const SUBJ = {
    pol: "język polski (poziom podstawowy, formuła 2023)",
    ang: "język angielski (formuła 2023)",
    "ang-pp": "język angielski, poziom podstawowy (formuła 2023)",
    "ang-pr": "język angielski, poziom rozszerzony (formuła 2023)",
    mat: "matematyka, poziom podstawowy (formuła 2023)",
  };
  function gradePrompt(t, answer) {
    const subj = SUBJ[t.subject] || t.subject || "";
    const lines = [];
    lines.push(`Jesteś doświadczonym egzaminatorem CKE. Przedmiot: ${subj}. Oceń odpowiedź maturzysty DOKŁADNIE według oficjalnych kryteriów CKE podanych niżej – tak, jak na prawdziwym egzaminie. Nie zawyżaj ocen.`);
    lines.push("", "### ZADANIE", t.task.trim());
    if (t.source) lines.push("", "### TEKST(Y) ŹRÓDŁOWE", t.source.trim());
    lines.push("", `### KRYTERIA OCENIANIA CKE${t.max ? ` (maks. ${t.max} pkt)` : ""}`, t.criteria.trim());
    if (t.model) lines.push("", "### PRZYKŁADOWA / AKCEPTOWANA ODPOWIEDŹ Z ZASAD OCENIANIA", t.model.trim());
    lines.push("", "### ODPOWIEDŹ UCZNIA", answer.trim() || "(uczeń nie wpisał odpowiedzi – wyjaśnij, jak powinna wyglądać dobra odpowiedź)");
    if (t.kind === "essay" || t.kind === "writing") lines.push("", `(Liczba wyrazów policzona przez stronę: ${words(answer)}.)`);
    lines.push("", "### CO MASZ ZROBIĆ");
    lines.push("1. Podaj punkty za każde kryterium osobno i sumę" + (t.max ? ` (na ${t.max})` : "") + ". Przy każdym kryterium jedno zdanie uzasadnienia.");
    lines.push("2. Wskaż konkretne miejsca, które obniżyły ocenę – zacytuj fragment i powiedz, co jest nie tak.");
    lines.push("3. Podaj 3 najważniejsze poprawki, które dadzą najwięcej punktów.");
    lines.push("4. Napisz poprawioną wersję najsłabszego fragmentu.");
    if (t.subject === "pol") lines.push("5. Jeśli w odpowiedzi jest błąd rzeczowy dotyczący lektury (imiona, wydarzenia, losy bohaterów) – wyraźnie go wskaż, bo na maturze to może kosztować bardzo dużo.");
    if (String(t.subject).startsWith("ang")) lines.push("5. Wypisz błędy językowe (gramatyka, ortografia, słownictwo) z poprawną wersją.");
    if (t.extra) lines.push("", t.extra.trim());
    lines.push("", "Odpowiadaj po polsku, zwięźle i konkretnie.");
    return lines.join("\n");
  }
  function askPrompt(context, question) {
    return [
      "Uczę się do matury 2027 (formuła 2023). Poniżej fragment moich materiałów do nauki.",
      "",
      "### MATERIAŁ",
      context.trim(),
      "",
      "### MOJE PYTANIE",
      (question || "").trim() || "Wyjaśnij mi to prościej, na przykładach. Sprawdź też, czy w tym materiale nie ma błędów rzeczowych – jeśli są, wskaż je.",
      "",
      "Odpowiadaj po polsku. Jeśli czegoś nie jesteś pewien (np. szczegółów lektury), napisz to wprost zamiast zgadywać.",
    ].join("\n");
  }

  /* ---------------- "Sprawdź z AI" box ---------------- */
  function renderAI(el) {
    const id = el.dataset.ai;
    const t = tasks[id];
    if (!t) { el.innerHTML = `<p class="muted small">[brak zadania ${esc(id)}]</p>`; return; }
    const key = "ans:" + id;
    const range = t.wordsHint ? ` · ${t.wordsHint}` : t.minWords ? ` · ${t.minWords}${t.maxWords ? "–" + t.maxWords : "+"} wyrazów` : "";
    el.classList.add("ai");
    el.innerHTML = `
      <div class="ai-title">${esc(t.label || "Sprawdź z AI")}</div>
      <p class="hint">Wpisz (albo wklej / podyktuj) swoją odpowiedź. Przycisk skopiuje gotowe polecenie z zadaniem i <b>oficjalnymi kryteriami CKE</b> – wklej je do czatu AI w nowej karcie lub w telefonie.${range}</p>
      <textarea placeholder="${esc(t.placeholder || "Twoja odpowiedź…")}"></textarea>
      <div class="row"><button type="button" class="btn copy">Kopiuj polecenie dla AI</button>${aiLinks()}<span class="count"></span></div>
      <div class="row"><span class="status" role="status"></span></div>
      <textarea class="prompt-out" readonly hidden></textarea>`;
    const ta = $("textarea", el), out = $(".prompt-out", el), count = $(".count", el), status = $(".status", el);
    ta.value = store.get(key, "");
    if (t.kind === "oral") ta.style.minHeight = "90px";
    const upd = () => { count.textContent = words(ta.value) + " wyr."; };
    upd();
    let timer;
    ta.addEventListener("input", () => { upd(); clearTimeout(timer); timer = setTimeout(() => store.set(key, ta.value), 300); });
    $(".copy", el).addEventListener("click", async () => {
      store.set(key, ta.value);
      const p = gradePrompt(t, ta.value);
      const ok = await copy(p);
      status.classList.toggle("err", !ok);
      if (ok) { status.textContent = "Skopiowane ✓ Otwórz czat AI i wklej (przytrzymaj → Wklej)."; out.hidden = true; }
      else { status.textContent = "Nie udało się skopiować automatycznie – zaznacz tekst poniżej i skopiuj ręcznie."; out.hidden = false; out.value = p; out.focus(); out.select(); }
    });
  }

  /* ---------------- "Zapytaj AI" about a piece of content ---------------- */
  function bindAsk(btn) {
    btn.addEventListener("click", () => {
      let box = btn.nextElementSibling;
      if (box && box.classList.contains("ai")) { box.hidden = !box.hidden; return; }
      const sel = btn.dataset.ask;
      const src = sel && sel !== "" ? $(sel) : btn.closest(".card, details, section");
      box = document.createElement("div");
      box.className = "ai";
      box.innerHTML = `<div class="ai-title">Zapytaj AI o ten fragment</div>
        <input type="text" placeholder="Twoje pytanie (puste = „wyjaśnij prościej i sprawdź błędy”)">
        <div class="row"><button type="button" class="btn small copy">Kopiuj pytanie z materiałem</button>${aiLinks()}</div>
        <div class="row"><span class="status" role="status"></span></div>
        <textarea class="prompt-out" readonly hidden></textarea>`;
      btn.after(box);
      $(".copy", box).addEventListener("click", async () => {
        const text = src ? src.innerText.replace(/Zapytaj AI.*$/gm, "").trim() : "";
        const p = askPrompt(text, $("input", box).value);
        const ok = await copy(p);
        const st = $(".status", box), out = $(".prompt-out", box);
        st.classList.toggle("err", !ok);
        if (ok) { st.textContent = "Skopiowane ✓ Wklej w czacie AI."; out.hidden = true; }
        else { st.textContent = "Skopiuj ręcznie z pola poniżej."; out.hidden = false; out.value = p; out.select(); }
      });
      $("input", box).focus();
    });
  }

  /* ---------------- auto-checked drills ---------------- */
  const norm = (s) => String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").replace(/^[\s.,;!?]+|[\s.,;!?]+$/g, "").trim();
  function renderDrills(el) {
    const set = drills[el.dataset.drill];
    if (!set) { el.innerHTML = `<p class="muted small">[brak zestawu ${esc(el.dataset.drill)}]</p>`; return; }
    el.innerHTML = "";
    set.forEach((it, i) => {
      const key = `drill:${el.dataset.drill}:${it.id || i}`;
      const d = document.createElement("div");
      d.className = "drill";
      d.innerHTML = `<p class="q">${it.q}</p>${it.src ? `<div class="src">${esc(it.src)}</div>` : ""}
        <div class="row"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="odpowiedź">
        <button type="button" class="btn small chk">Sprawdź</button><button type="button" class="btn ghost small show">Pokaż</button></div>
        <div class="fb" role="status"></div>`;
      const inp = $("input", d), fb = $(".fb", d);
      const accepted = it.answers || [];
      const show = (msg, cls) => { fb.className = "fb " + (cls || ""); fb.innerHTML = msg; };
      const listAns = () => "Akceptowane: <b>" + accepted.map(esc).join("</b> / <b>") + "</b>" + (it.note ? `<br><span class="muted">${it.note}</span>` : "");
      const check = () => {
        const v = norm(inp.value);
        if (!v) return;
        const ok = accepted.some((a) => norm(a) === v);
        d.classList.toggle("ok", ok); d.classList.toggle("no", !ok);
        show(ok ? "✓ Dobrze. " + (accepted.length > 1 ? listAns() : (it.note ? `<span class="muted">${it.note}</span>` : "")) : "✗ Nie ta forma. Spróbuj jeszcze raz albo kliknij „Pokaż”.", ok ? "ok" : "no");
        store.set(key, { v: inp.value, ok });
        document.dispatchEvent(new CustomEvent("m27:drill"));
      };
      $(".chk", d).addEventListener("click", check);
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      $(".show", d).addEventListener("click", () => show(listAns(), ""));
      const saved = store.get(key, null);
      if (saved) { inp.value = saved.v; d.classList.add(saved.ok ? "ok" : "no"); }
      el.appendChild(d);
    });
  }
  function drillScore(setId) {
    const set = drills[setId] || [];
    let ok = 0;
    set.forEach((it, i) => { const s = store.get(`drill:${setId}:${it.id || i}`, null); if (s && s.ok) ok++; });
    return [ok, set.length];
  }

  /* ---------------- progress checkboxes ---------------- */
  function bindDone() {
    const done = new Set(store.get("done", []));
    $$("input[data-done]").forEach((cb) => {
      const k = cb.dataset.done;
      cb.checked = done.has(k);
      const host = cb.closest(".card, details, .drill");
      if (host) host.classList.toggle("done", cb.checked);
      cb.addEventListener("change", () => {
        const s = new Set(store.get("done", []));
        cb.checked ? s.add(k) : s.delete(k);
        store.set("done", [...s]);
        if (host) host.classList.toggle("done", cb.checked);
        updProgress();
      });
    });
    updProgress();
  }
  function updProgress() {
    const done = new Set(store.get("done", []));
    $$("[data-progress]").forEach((el) => {
      const p = el.dataset.progress;
      const all = new Set($$(`input[data-done^="${p}"]`).map((c) => c.dataset.done));
      const n = [...all].filter((k) => done.has(k)).length;
      el.textContent = `${n} / ${all.size}`;
    });
    $$("[data-drill-progress]").forEach((el) => {
      const [ok, n] = drillScore(el.dataset.drillProgress);
      el.textContent = `${ok} / ${n}`;
    });
  }
  document.addEventListener("m27:drill", updProgress);

  /* ---------------- hash router ---------------- */
  /* Old view names that no longer exist → new view (M27.alias({ old: "new" })). With an anchor
     (#old/anchor) the view holding that anchor wins. Any #view/anchor whose anchor lives in another
     view is also redirected there, so links survive content being moved between views. */
  const aliases = {};
  function resolve(name, anchor) {
    const viewEl = (n) => n && $("#v-" + CSS.escape(n));
    const holder = (a) => { const el = a && document.getElementById(a); const v = el && el.closest(".view"); return v ? v.id.slice(2) : null; };
    if (viewEl(name)) {
      const h = holder(anchor);
      return h && h !== name ? [h, anchor] : [name, anchor];
    }
    if (name && aliases[name]) {
      if (anchor && viewEl(anchor)) return [anchor, ""];
      const h = holder(anchor);
      return h ? [h, anchor] : [aliases[name], ""];
    }
    return [null, ""];
  }
  function route() {
    const views = $$(".view");
    if (!views.length) return;
    const raw = decodeURIComponent(location.hash.slice(1));
    let [name, anchor] = raw.split("/");
    const [rn, ra] = resolve(name, anchor);
    if (rn && (rn !== name || (ra || "") !== (anchor || ""))) {
      history.replaceState(null, "", "#" + rn + (ra ? "/" + ra : ""));
      name = rn; anchor = ra;
    }
    let target = rn && $("#v-" + CSS.escape(rn));
    if (!target) target = views[0];
    views.forEach((v) => (v.hidden = v !== target));
    const vname = target.id.slice(2);
    $$("nav.sec a").forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + vname ? "true" : "false"));
    syncSide(vname, anchor);
    if (anchor) {
      const el = document.getElementById(anchor);
      if (el) { if (el.tagName === "DETAILS") el.open = true; requestAnimationFrame(() => el.scrollIntoView({ block: "start" })); return; }
    }
    window.scrollTo(0, 0);
  }

  /* ---------------- sidebar (Notion-like page tree) ----------------
     M27.tree([{ id, icon, title, items: [{ href: "#view", t: "Label", also: ["view2"], sub: [{ href: "#view/anchor", t }] }] }])
     Rendered into <aside class="side"> before <main>; groups and sub-lists remember open/closed
     state (M27.store "side:open"). Below 900 px the sidebar is an off-canvas drawer (☰ in the header). */
  let TREE = null;
  function renderSide() {
    if (!TREE) return;
    document.body.classList.add("has-side");
    const st = store.get("side:open", {});
    const side = document.createElement("aside");
    side.className = "side"; side.id = "side"; side.setAttribute("aria-label", "Spis treści działu");
    let uid = 0;
    const link = (it, cls) => `<a class="${cls}" href="${esc(it.href)}">${esc(it.t)}</a>`;
    side.innerHTML = `<nav class="tree">` + TREE.map((g) => {
      const gid = "g-" + g.id;
      const open = st[gid] !== false;
      return `<div class="grp" data-key="${gid}">
        <button type="button" class="grp-h" aria-expanded="${open}"><span class="car" aria-hidden="true">▸</span><span class="ico" aria-hidden="true">${g.icon || ""}</span>${esc(g.title)}</button>
        <ul class="pages"${open ? "" : " hidden"}>` + g.items.map((it) => {
          const sk = "p-" + it.href.slice(1);
          const sopen = st[sk] === true;
          const sid = "side-sub-" + (++uid);
          return `<li class="page"${it.also ? ` data-also="${esc(it.also.join(" "))}"` : ""}><div class="prow">` +
            (it.sub ? `<button type="button" class="sub-t" data-key="${esc(sk)}" aria-expanded="${sopen}" aria-controls="${sid}" aria-label="Podstrony: ${esc(it.t)}"><span class="car" aria-hidden="true">▸</span></button>` : `<span class="sub-sp"></span>`) +
            link(it, "pl") + `</div>` +
            (it.sub ? `<ul class="subs" id="${sid}"${sopen ? "" : " hidden"}>` + it.sub.map((s) => `<li>${link(s, "sl")}</li>`).join("") + `</ul>` : "") +
            `</li>`;
        }).join("") + `</ul></div>`;
    }).join("") + `</nav>`;
    const main = $("main");
    main.parentNode.insertBefore(side, main);
    const bd = document.createElement("div");
    bd.className = "side-backdrop"; bd.hidden = true;
    document.body.appendChild(bd);
    const hdr = $("header.site .wrap");
    const burger = document.createElement("button");
    burger.type = "button"; burger.className = "burger"; burger.setAttribute("aria-label", "Spis treści"); burger.setAttribute("aria-controls", "side"); burger.setAttribute("aria-expanded", "false");
    burger.innerHTML = '<span aria-hidden="true">☰</span>';
    if (hdr) hdr.insertBefore(burger, hdr.firstChild);
    const setTop = () => { const h = $("header.site"); if (h) document.documentElement.style.setProperty("--side-top", h.getBoundingClientRect().height + "px"); };
    setTop(); addEventListener("resize", setTop);
    const setDrawer = (on) => {
      document.body.classList.toggle("side-open", on);
      bd.hidden = !on;
      burger.setAttribute("aria-expanded", String(on));
      if (on) { const cur = $("a.cur", side) || $("a", side); if (cur) cur.focus({ preventScroll: true }); revealCur(); }
    };
    burger.addEventListener("click", () => setDrawer(!document.body.classList.contains("side-open")));
    bd.addEventListener("click", () => setDrawer(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("side-open")) { setDrawer(false); burger.focus(); } });
    const save = (k, v) => { const o = store.get("side:open", {}); o[k] = v; store.set("side:open", o); };
    side.addEventListener("click", (e) => {
      const gh = e.target.closest(".grp-h");
      if (gh) {
        const on = gh.getAttribute("aria-expanded") !== "true";
        gh.setAttribute("aria-expanded", String(on));
        gh.nextElementSibling.hidden = !on;
        save(gh.parentNode.dataset.key, on);
        return;
      }
      const sb = e.target.closest(".sub-t");
      if (sb) {
        const on = sb.getAttribute("aria-expanded") !== "true";
        sb.setAttribute("aria-expanded", String(on));
        document.getElementById(sb.getAttribute("aria-controls")).hidden = !on;
        save(sb.dataset.key, on);
        return;
      }
      if (e.target.closest("a")) setDrawer(false);
    });
  }
  function revealCur() {
    const side = $("#side"), cur = side && ($(".sl.cur", side) || $(".pl.cur", side));
    if (!cur || !side.offsetParent && getComputedStyle(side).position !== "fixed") return;
    const r = cur.getBoundingClientRect(), sr = side.getBoundingClientRect();
    if (r.top < sr.top + 8 || r.bottom > sr.bottom - 8) side.scrollTop += r.top - sr.top - sr.height / 3;
  }
  function syncSide(vname, anchor) {
    const side = $("#side");
    if (!side) return;
    const parse = (a) => decodeURIComponent(a.getAttribute("href").slice(1)).split("/");
    $$("a", side).forEach((a) => { a.classList.toggle("cur", false); a.classList.toggle("in", false); a.removeAttribute("aria-current"); });
    // back to the saved open/closed state, then open only what holds the current page
    const st = store.get("side:open", {});
    $$(".grp-h", side).forEach((gh) => { const on = st[gh.parentNode.dataset.key] !== false; gh.setAttribute("aria-expanded", String(on)); gh.nextElementSibling.hidden = !on; });
    $$(".sub-t", side).forEach((sb) => { const on = st[sb.dataset.key] === true; sb.setAttribute("aria-expanded", String(on)); document.getElementById(sb.getAttribute("aria-controls")).hidden = !on; });
    $$("li.page", side).forEach((li) => {
      const pl = $(".pl", li);
      const [v] = parse(pl);
      const also = (li.dataset.also || "").split(" ");
      if (v !== vname && !also.includes(vname)) return;
      let subHit = null;
      $$(".sl", li).forEach((s) => {
        const [sv, sa] = parse(s);
        if (sv === vname && (sa ? sa === anchor : true)) subHit = s;
      });
      if (subHit) { subHit.classList.add("cur"); subHit.setAttribute("aria-current", "page"); pl.classList.add("in"); }
      else { pl.classList.add("cur"); pl.setAttribute("aria-current", "page"); }
      // open the group (and the page's sub-list) holding the current item – not saved, the user's choice stays
      const gh = $(".grp-h", li.closest(".grp"));
      gh.setAttribute("aria-expanded", "true"); gh.nextElementSibling.hidden = false;
      const sb = $(".sub-t", li);
      if (sb) { sb.setAttribute("aria-expanded", "true"); $(".subs", li).hidden = false; }
    });
    requestAnimationFrame(revealCur);
  }

  function backTop() {
    const b = document.createElement("button");
    b.className = "btn back-top"; b.type = "button"; b.textContent = "↑"; b.setAttribute("aria-label", "Do góry"); b.hidden = true;
    b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(b);
    addEventListener("scroll", () => { b.hidden = scrollY < 900; }, { passive: true });
  }

  /* ---------------- colour switcher: palettes from Sanzo Wada (shared/palettes.js) ---------------- */
  const DEF_PAL = "pastel", DEF_THEME = "dark"; // site default: Wada no. 162, dark
  function bindPalettes() {
    const pals = window.M27_PALETTES;
    if (!pals || !pals.length) return;
    const root = document.documentElement;
    const apply = () => {
      const p = store.get("palette", DEF_PAL), t = store.get("theme", DEF_THEME);
      if (p) root.dataset.palette = p; else delete root.dataset.palette;
      if (t) root.dataset.theme = t; else delete root.dataset.theme;
    };
    apply();
    const btn = document.createElement("button");
    btn.className = "pal-btn"; btn.type = "button"; btn.textContent = "🎨";
    btn.title = "Kolory strony"; btn.setAttribute("aria-label", "Kolory strony"); btn.setAttribute("aria-expanded", "false");
    const panel = document.createElement("div");
    panel.className = "pal-panel"; panel.hidden = true;
    const kolory = (location.pathname.match(/\/(polski|angielski|matematyka)\//) ? "../" : "") + "kolory.html";
    const sw = (arr) => '<span class="pal-sw">' + arr.map((h) => `<i style="background:${h}"></i>`).join("") + "</span>";
    const render = () => {
      const cur = store.get("palette", DEF_PAL), th = store.get("theme", DEF_THEME);
      panel.innerHTML = `<h4>Kolory strony</h4>
        <div class="pal-theme">${[["dark", "Ciemny"], ["light", "Jasny"], ["", "Auto (jak system)"]].map(([v, l]) => `<button type="button" data-theme-opt="${v}" aria-pressed="${th === v}">${l}</button>`).join("")}</div>
        <button type="button" class="pal-opt" data-pal="" aria-pressed="${cur === ""}"><b>Zieleń</b>${sw(["#23614f", "#8a3b2e", "#2459a6", "#f6f7f5"])}<small>pierwotne kolory strony</small></button>
        ${pals.map((p) => `<button type="button" class="pal-opt" data-pal="${p.id}" aria-pressed="${cur === p.id}"><b>${esc(p.label)}${p.id === DEF_PAL ? " · domyślna" : ""}</b>${sw(p.book.map((c) => c.hex))}<small>Wada, kombinacja nr ${p.combo}: ${p.book.map((c) => esc(c.name)).join(" · ")}</small></button>`).join("")}
        <p class="small muted" style="margin:6px 0 0">Palety z książki Sanzo Wady „A Dictionary of Color Combinations” (1933). <a href="${kolory}">Porównanie i analiza →</a></p>`;
    };
    panel.addEventListener("click", (e) => {
      const o = e.target.closest("[data-pal]"), t = e.target.closest("[data-theme-opt]");
      if (o) store.set("palette", o.dataset.pal);
      if (t) store.set("theme", t.dataset.themeOpt);
      if (o || t) { apply(); render(); }
    });
    btn.addEventListener("click", () => { panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); if (!panel.hidden) render(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") panel.hidden = true; });
    document.addEventListener("click", (e) => { if (!panel.hidden && !panel.contains(e.target) && e.target !== btn) panel.hidden = true; });
    document.body.append(btn, panel);
  }

  function init() {
    $$("[data-ai]").forEach(renderAI);
    $$("[data-drill]").forEach(renderDrills);
    $$("[data-ask]").forEach(bindAsk);
    bindDone();
    renderSide();
    if ($$(".view").length) { addEventListener("hashchange", route); route(); }
    backTop();
    bindPalettes();
  }

  window.M27 = {
    store, copy, esc, words, init, route,
    tree: (t) => { TREE = t; },
    alias: (o) => Object.assign(aliases, o),
    addTasks: (o) => Object.assign(tasks, o),
    addDrills: (o) => Object.assign(drills, o),
    tasks, drills, gradePrompt, askPrompt, drillScore, updProgress, renderAI,
  };
})();
