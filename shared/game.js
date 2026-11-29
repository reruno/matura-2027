/* Matura 2027 – „stadko”: a cockatiel (nimfa) per subject that grows and fills with colour as you earn feathers.
 *
 * Feathers are computed from the saved state every time (M27.store "done", drill:* results, English answer sheets),
 * so old ticks count, unticking takes feathers away and nothing can be counted twice. The values per key come from
 * shared/game-manifest.js (scripts/gen_game_manifest.py – rerun it after adding a new CKE paper); keys missing
 * from the manifest still count by the fallback rule below. Only the streak days and the "already celebrated"
 * milestones are kept separately (M27.store "game").
 *
 * Needs shared/site.js before it and shared/game-manifest.js. Renders:
 *   - a widget at the top of the section sidebar (aside#side),
 *   - the home flock into <div id="stadko-box"> (home page), with export / import of all progress.
 * API: M27.game = { compute(), recompute(), award(el, n), streak() }
 * Art: Microsoft Fluent Emoji (MIT, shared/game/LICENSE), parrot recoloured into cockatiel morphs.
 */
(function () {
  "use strict";
  if (!window.M27) return;
  const store = M27.store, esc = M27.esc;
  const MAN = window.M27_GAME_MANIFEST || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const ART = ((document.currentScript && document.currentScript.src) || "").replace(/game\.js(\?.*)?$/, "") + "game/";
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- rules ---------------- */
  const SUBJ = {
    mat: { name: "Matematyka", href: "matematyka/", morph: "szara", bird: "szara" },
    pol: { name: "Polski", href: "polski/", morph: "lutino", bird: "lutino" },
    ang: { name: "Angielski", href: "angielski/", morph: "perla", bird: "perłowa" },
  };
  // absolute thresholds (feathers) for: hatching, chick, nimfa, full colour – never depend on the total,
  // so new papers in the manifest never "un-fill" a bird. Full colour ≈ 80–85% of the current total.
  const TH = { mat: [15, 60, 180, 900], pol: [10, 40, 120, 520], ang: [15, 60, 200, 1400] };
  const STAGE = ["Jajko", "Wykluwa się", "Pisklę", "Nimfa", "Nimfa w pełnych kolorach"];
  const STAGE_MSG = [null, "Pęka skorupka!", "Twoja nimfa się wykluła!", "Pisklę wyrosło na nimfę!", "Nimfa w pełnych kolorach!"];
  const PAPER_BONUS = 10;
  // keys missing from the manifest (e.g. the manifest was not regenerated after adding a paper)
  function fallback(k) {
    if (/^drill:/.test(k)) return 1;
    if (/^pol:wyp:|:wyp$|^pol:notatka:|^ang:pisz-|^ang:ust:|^pol:ustny2:/.test(k)) return 5;
    if (/^pol:lektury:|^pol:ustny:j|^ang:gram:/.test(k)) return 2;
    return 1;
  }

  const IDX = {}; // key → [feathers, subject]
  Object.entries(MAN).forEach(([s, m]) => (m.items || []).forEach(([k, f]) => (IDX[k] = [f, s])));
  const subjOf = (k) => (IDX[k] ? IDX[k][1] : /^(mat|pol|ang):/.test(k) ? k.slice(0, 3) : /^drill:/.test(k) ? "ang" : null);
  // the grammar drills reuse paper items under another set id (drill:g-<topic>:<paper>-z3-1) – count the item once
  const drillCanon = (k) => { const m = /^drill:g-[^:]+:(.+)-(z(\d+)-.+)$/.exec(k); return m ? `drill:${m[1]}-z${m[3]}:${m[2]}` : k; };

  function compute() {
    const done = new Set(store.get("done", []));
    const res = {};
    Object.keys(SUBJ).forEach((s) => (res[s] = { f: 0, papers: [], total: (MAN[s] && MAN[s].total) || 0 }));
    done.forEach((k) => { const s = subjOf(k); if (res[s]) res[s].f += IDX[k] ? IDX[k][0] : fallback(k); });
    const seen = new Set();
    for (let i = 0; i < localStorage.length; i++) {
      const lk = localStorage.key(i);
      if (!lk || lk.indexOf("m27:drill:") !== 0) continue;
      let v = null;
      try { v = JSON.parse(localStorage.getItem(lk)); } catch (e) {}
      const k = drillCanon(lk.slice(4));
      if (!v || !v.ok || seen.has(k)) continue;
      seen.add(k);
      const s = subjOf(k);
      if (res[s]) res[s].f += IDX[k] ? IDX[k][0] : 1;
    }
    Object.entries(MAN).forEach(([s, m]) => {
      if (!res[s]) return;
      Object.entries(m.karta || {}).forEach(([panel, keys]) => {
        const st = store.get("ang:karta:" + panel, null);
        if (st && st.checked && st.a) Object.entries(keys).forEach(([nr, ans]) => { if (st.a[nr] === ans) res[s].f += 1; });
      });
      (m.papers || []).forEach((p) => { if (p.keys.every((k) => done.has(k))) { res[s].papers.push(p); res[s].f += PAPER_BONUS; } });
    });
    Object.entries(res).forEach(([s, r]) => Object.assign(r, stageOf(s, r.f)));
    return res;
  }
  function stageOf(s, f) {
    const th = TH[s], lo = [0].concat(th);
    let i = 0;
    while (i < th.length && f >= th[i]) i++;
    const frac = i === th.length ? 1 : (f - lo[i]) / (th[i] - lo[i]);
    return { stage: i, frac, next: th[i] || null, fill: i === th.length ? 1 : 0.2 + 0.8 * frac };
  }

  /* ---------------- streak + celebrated milestones (M27.store "game") ---------------- */
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const gs = () => Object.assign({ days: [], stage: {}, papers: [] }, store.get("game", {}));
  function streak() {
    const days = new Set(gs().days);
    const d = new Date();
    if (!days.has(today())) d.setDate(d.getDate() - 1); // nothing yet today – the streak is still alive from yesterday
    let n = 0;
    for (;;) {
      const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      if (!days.has(k)) return n;
      n++; d.setDate(d.getDate() - 1);
    }
  }

  /* ---------------- art ---------------- */
  const MORPHS = {
    szara: { "#F70A8D": "#A7ADB5", "#00A6ED": "#7F8792", "#FFB02E": "#F7D774", "#FF822D": "#E7A07C", "#E6E6E6": "#F1EDE4" },
    lutino: { "#F70A8D": "#FBF0CF", "#00A6ED": "#EBD9A0", "#FFB02E": "#FFE27A", "#FF822D": "#EDB08E", "#E6E6E6": "#FFFFFF" },
    perla: { "#F70A8D": "#BDB6A6", "#00A6ED": "#978E79", "#FFB02E": "#F2D27A", "#FF822D": "#E7A07C", "#E6E6E6": "#F6EFDC" },
  };
  const CREST = { szara: "#F7D774", lutino: "#FFE27A", perla: "#F2D27A" };
  let parrot = null; // flat parrot SVG source, fetched once
  const birds = {};
  // the cockatiel's signatures on top of the MIT parrot: 3-feather crest, yellow face, orange cheek
  function nimfa(morph) {
    if (birds[morph]) return birds[morph];
    const k = CREST[morph];
    let out = Object.entries(MORPHS[morph]).reduce((s, [a, b]) => s.split(`fill="${a}"`).join(`fill="${b}"`), parrot);
    const crest = `<path class="g-crest" d="M11.2 2.6C10.6 0.2 11.6-2 13.6-3.4C13.3-1.5 13.5 0.6 13.3 2.4Z M13.3 2.5C13.8 0.3 15.5-1 17.6-1.3C16.5 0 15.7 1.4 15.2 3.1Z M9.6 3.1C8.6 1.6 8.4 0 8.9-1.4C9.6 0 10.5 1.3 11.5 2.4Z" fill="${k}"/>`;
    const face = `<path d="M6.3 6.4C6.5 3.7 8.6 2.1 11 2C13.1 1.9 14.9 3.1 15.8 4.8C15.4 7.9 13.7 10.3 10.7 10.7C8.6 11 7 9.8 6.3 6.4Z" fill="${k}"/>`;
    const cheek = `<circle cx="12.7" cy="9.4" r="1.75" fill="#F4975A"/>`;
    out = out.replace('viewBox="0 0 32 32"', 'viewBox="0 -4 32 36"').replace(/width="32" height="32"/, 'aria-hidden="true"');
    const i = out.indexOf("<path"); out = out.slice(0, i) + crest + out.slice(i);
    const j = out.indexOf("/>", out.indexOf("<path", out.indexOf(crest) + crest.length)) + 2; out = out.slice(0, j) + face + out.slice(j);
    const e = out.lastIndexOf("<path", out.lastIndexOf("<path") - 1); out = out.slice(0, e) + cheek + out.slice(e);
    return (birds[morph] = out);
  }
  const STAGE_IMG = ["fluent-egg_flat.svg", "fluent-hatching_chick_flat.svg", "fluent-baby_chick_flat.svg"];
  function artHtml(s, stage) {
    let one;
    if (stage < 3) one = `<img src="${ART + STAGE_IMG[stage]}" alt="" draggable="false">`;
    else if (parrot) one = nimfa(SUBJ[s].morph);
    else one = `<img src="${ART}fluent-parrot_flat.svg" alt="" draggable="false">`;
    return `<span class="g-grey">${one}</span><span class="g-col">${one}</span>`;
  }
  function paint(art, s, r) {
    const want = r.stage + (r.stage >= 3 && parrot ? "p" : "");
    if (art.dataset.st !== want) { art.innerHTML = artHtml(s, r.stage); art.dataset.st = want; }
    art.style.setProperty("--cut", Math.round((1 - r.fill) * 100) + "%");
  }

  /* ---------------- words ---------------- */
  const feathers = (n) => { const a = Math.abs(n) % 100, b = a % 10; return n === 1 ? "piórko" : b >= 2 && b <= 4 && (a < 12 || a > 14) ? "piórka" : "piórek"; };
  const days = (n) => (n === 1 ? "dzień" : "dni");
  const pct = (r) => (r.total ? Math.min(100, Math.round((100 * r.f) / r.total)) : 0);
  const nextTxt = (r) => r.next === null ? "Pełne kolory – brawo! Każde kolejne piórko to zapas na maj."
    : `Do etapu „${STAGE[r.stage + 1]}”: jeszcze <b>${r.next - r.f}</b> ${feathers(r.next - r.f)}.`;

  /* ---------------- sidebar widget (section pages) ---------------- */
  const PAGE = (location.pathname.match(/\/(matematyka|polski|angielski)\//) || [])[1];
  const SUB = { matematyka: "mat", polski: "pol", angielski: "ang" }[PAGE] || null;
  let W = null; // widget root
  function buildWidget() {
    const side = $("#side");
    if (!side || !SUB) return;
    W = document.createElement("div");
    W.className = "g-w"; W.dataset.subj = SUB;
    W.innerHTML = `<button type="button" class="g-btn" aria-expanded="false" aria-controls="g-pop" title="Twoja nimfa – piórka za zrobione zadania">
        <span class="g-art"></span>
        <span class="g-txt"><b class="g-stage"></b><span class="g-bar"><i></i></span><span class="g-num"></span></span>
      </button>
      <div class="g-pop" id="g-pop" hidden></div>`;
    side.insertBefore(W, side.firstChild);
    const btn = $(".g-btn", W), pop = $(".g-pop", W);
    btn.addEventListener("click", () => { pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", String(!pop.hidden)); });
  }
  function renderWidget(res) {
    if (!W) return;
    const r = res[SUB], st = streak();
    paint($(".g-art", W), SUB, r);
    $(".g-stage", W).textContent = STAGE[r.stage];
    $(".g-bar i", W).style.width = Math.round(r.frac * 100) + "%";
    $(".g-num", W).innerHTML = `${r.f} ${feathers(r.f)}${st > 1 ? ` · <span class="g-fire">🔥 ${st} ${days(st)}</span>` : ""}`;
    $(".g-pop", W).innerHTML = `<p>${nextTxt(r)}</p>
      <p class="muted">${pct(r)}% wszystkich piórek z tego działu (${r.f} / ${r.total}).${st ? ` Seria: ${st} ${days(st)} z rzędu.` : ""}</p>
      ${r.papers.length ? `<p><b>Odznaki:</b></p><ul class="g-badges">${r.papers.map((p) => `<li>🏅 ${esc(p.label)}</li>`).join("")}</ul>` : `<p class="muted">Odznaka 🏅 i +${PAPER_BONUS} piórek za każdy arkusz z kompletem zaznaczonych zadań.</p>`}
      <p><a href="../#stadko">Całe stadko i zapis postępu →</a></p>`;
  }

  /* ---------------- home flock ---------------- */
  let FLOCK = null;
  function buildFlock() {
    FLOCK = $("#stadko-box");
    if (!FLOCK) return;
    FLOCK.innerHTML = `<div class="g-flock">${Object.entries(SUBJ).map(([s, d]) => `<a class="card g-card" data-subj="${s}" href="${d.href}">
        <span class="g-art"></span><b class="g-name">${d.name}</b><span class="g-stage small muted"></span>
        <span class="g-bar"><i></i></span><span class="g-num small"></span><span class="g-badges small"></span></a>`).join("")}</div>
      <p class="g-streak"></p>
      <div class="g-io">
        <p class="small muted">Postęp (zaznaczenia, odpowiedzi, piórka) zapisuje się <b>tylko w tej przeglądarce</b> na tym urządzeniu. Żeby przenieść go na inny komputer lub telefon albo zrobić kopię – eksportuj i zaimportuj tam.</p>
        <div class="row"><button type="button" class="btn small g-exp">Eksportuj postęp</button><button type="button" class="btn ghost small g-imp">Importuj postęp</button></div>
        <div class="g-io-box" hidden>
          <textarea class="g-code" spellcheck="false" aria-label="Kod postępu"></textarea>
          <div class="row g-io-act"></div>
          <p class="small g-io-msg" role="status"></p>
        </div>
      </div>
      <p class="small muted">Piórka: zadanie z arkusza = tyle, ile punktów CKE · wypracowanie, notatka, wypowiedź pisemna lub ustna = 5 · lektura, pytanie jawne, temat gramatyki = 2 · ćwiczenie sprawdzone dobrze = 1 · komplet zadań arkusza = +${PAPER_BONUS} i odznaka. Grafika: Microsoft Fluent Emoji (MIT).</p>`;
    bindIO();
  }
  function renderFlock(res) {
    if (!FLOCK) return;
    Object.keys(SUBJ).forEach((s) => {
      const c = $(`.g-card[data-subj="${s}"]`, FLOCK), r = res[s];
      paint($(".g-art", c), s, r);
      $(".g-stage", c).textContent = STAGE[r.stage] + (r.stage >= 3 ? " " + SUBJ[s].bird : "");
      $(".g-bar i", c).style.width = Math.round(r.frac * 100) + "%";
      $(".g-num", c).innerHTML = `<b>${r.f}</b> ${feathers(r.f)} · ${pct(r)}% z ${r.total}`;
      $(".g-badges", c).textContent = r.papers.length ? "🏅 " + r.papers.map((p) => p.label).join(" · ") : "";
    });
    const st = streak();
    $(".g-streak", FLOCK).innerHTML = st > 1 ? `🔥 Seria: <b>${st} ${days(st)}</b> nauki z rzędu.` : st === 1 ? "🔥 Dziś (albo wczoraj) coś zrobione – jutro seria 2 dni!" : "Zaznacz dziś cokolwiek zrobionego, żeby zacząć serię 🔥.";
  }

  /* export / import of every m27:* key */
  function exportData() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf("m27:") === 0) data[k] = localStorage.getItem(k); }
    return JSON.stringify({ app: "matura-2027", v: 1, date: new Date().toISOString(), data });
  }
  function importData(txt) {
    let o;
    try { o = JSON.parse(txt.trim()); } catch (e) { throw new Error("To nie jest poprawny kod postępu (zły format)."); }
    if (!o || o.app !== "matura-2027" || !o.data || typeof o.data !== "object") throw new Error("To nie jest kod postępu z tej strony.");
    const keys = Object.keys(o.data).filter((k) => k.indexOf("m27:") === 0 && typeof o.data[k] === "string");
    if (!confirm(`Zastąpić cały postęp w tej przeglądarce postępem z kodu (${keys.length} wpisów, zapis z ${String(o.date || "").slice(0, 10) || "?"})? Obecnego postępu nie da się przywrócić.`)) return false;
    const old = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf("m27:") === 0) old.push(k); }
    old.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem("umiem"); // old maths list – rebuilt from the imported ticks on the next visit
    keys.forEach((k) => localStorage.setItem(k, o.data[k]));
    return true;
  }
  function bindIO() {
    const box = $(".g-io-box", FLOCK), ta = $(".g-code", FLOCK), act = $(".g-io-act", FLOCK), msg = $(".g-io-msg", FLOCK);
    let url = null;
    $(".g-exp", FLOCK).addEventListener("click", async () => {
      const txt = exportData();
      box.hidden = false; ta.readOnly = true; ta.value = txt;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
      act.innerHTML = `<a class="btn small" href="${url}" download="matura2027-postep-${today()}.json">Pobierz plik</a><button type="button" class="btn ghost small g-copy">Kopiuj kod</button>`;
      const ok = await M27.copy(txt);
      msg.textContent = ok ? "Kod skopiowany ✓ Wklej go (albo wczytaj pobrany plik) w „Importuj postęp” na innym urządzeniu." : "Zaznacz kod powyżej i skopiuj go albo pobierz plik.";
      $(".g-copy", act).addEventListener("click", async () => { msg.textContent = (await M27.copy(txt)) ? "Skopiowane ✓" : "Zaznacz i skopiuj ręcznie."; });
    });
    $(".g-imp", FLOCK).addEventListener("click", () => {
      box.hidden = false; ta.readOnly = false; ta.value = ""; ta.placeholder = "Wklej tu kod postępu albo wybierz plik…";
      act.innerHTML = `<button type="button" class="btn small g-load">Wczytaj postęp</button><label class="btn ghost small g-file">Wybierz plik<input type="file" accept=".json,application/json,text/plain" hidden></label>`;
      msg.textContent = "";
      $("input[type=file]", act).addEventListener("change", (e) => { const f = e.target.files[0]; if (f) f.text().then((t) => (ta.value = t)); });
      $(".g-load", act).addEventListener("click", () => {
        try {
          if (importData(ta.value)) { msg.textContent = "Wczytano ✓ Postęp z kodu jest teraz w tej przeglądarce."; ta.value = ""; refresh(null, false); }
        } catch (e) { msg.textContent = e.message; }
      });
      ta.focus();
    });
  }

  /* ---------------- animations ---------------- */
  function hop(el) { if (!el || reduced()) return; el.classList.remove("g-hop"); void el.offsetWidth; el.classList.add("g-hop"); }
  function visible(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight ? r : null;
  }
  function award(el, n) {
    if (!n || n <= 0 || reduced()) return;
    const from = el && visible(el.closest("label") || el);
    const art = W && $(".g-art", W), to = visible(art);
    const f = document.createElement("span");
    f.className = "g-float"; f.textContent = `+${n} 🪶`;
    document.body.appendChild(f);
    const x0 = from ? from.left + Math.min(from.width, 120) / 2 : innerWidth / 2, y0 = from ? from.top : innerHeight / 2;
    f.style.left = x0 + "px"; f.style.top = y0 + "px";
    const dx = to ? to.left + to.width / 2 - x0 : 0, dy = to ? to.top + to.height / 2 - y0 : -44;
    const a = f.animate([
      { transform: "translate(-50%, 0) scale(.8)", opacity: 0 },
      { transform: "translate(-50%, -14px) scale(1.1)", opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${dx}px), ${dy}px) scale(${to ? 0.6 : 1})`, opacity: to ? 0.2 : 0 },
    ], { duration: to ? 850 : 900, easing: "cubic-bezier(.4,.1,.3,1)" });
    a.onfinish = () => { f.remove(); hop(art); };
  }
  let toast = null, toastTimer = 0;
  function celebrate(s, lines) {
    if (toast) toast.remove();
    clearTimeout(toastTimer);
    const r = last[s];
    toast = document.createElement("div");
    toast.className = "g-toast"; toast.setAttribute("role", "status");
    toast.innerHTML = `<span class="g-art"></span><div class="g-tt">${lines.map((l) => `<b>${esc(l[0])}</b><small>${esc(l[1])}</small>`).join("")}</div><button type="button" class="g-x" aria-label="Zamknij">×</button>`;
    document.body.appendChild(toast);
    const art = $(".g-art", toast);
    paint(art, s, Object.assign({}, r, { fill: 1 })); // a full-colour peek as the reward
    const t = toast;
    const close = () => { t.remove(); if (toast === t) toast = null; };
    $(".g-x", t).addEventListener("click", close);
    toastTimer = setTimeout(close, 7000);
    if (reduced()) return;
    art.classList.add("g-proud");
    const ar = art.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const p = document.createElement("img");
      p.src = ART + "fluent-feather_flat.svg"; p.alt = ""; p.className = "g-conf";
      p.style.left = ar.left + ar.width / 2 + "px"; p.style.top = ar.top + ar.height / 3 + "px";
      document.body.appendChild(p);
      const ang = -Math.PI / 2 + (i - 4) * 0.33, d = 70 + (i % 3) * 22;
      p.animate([
        { transform: "translate(-50%,-50%) rotate(0) scale(.5)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) rotate(${(i - 4) * 40}deg) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * d * 1.2}px), calc(-50% + ${Math.sin(ang) * d + 60}px)) rotate(${(i - 4) * 70}deg) scale(.9)`, opacity: 0 },
      ], { duration: 1300, easing: "ease-out" }).onfinish = () => p.remove();
    }
  }

  /* ---------------- refresh ---------------- */
  let last = null;
  function refresh(el, user) {
    const prev = last, now = compute();
    last = now;
    const g = gs();
    let gain = 0;
    const msgs = {};
    Object.keys(SUBJ).forEach((s) => {
      const r = now[s], d = prev ? r.f - prev[s].f : 0;
      if (d > 0) gain += d;
      if (user) {
        if (r.stage > (g.stage[s] || 0) && STAGE_MSG[r.stage]) (msgs[s] = msgs[s] || []).push([STAGE_MSG[r.stage], `${STAGE[r.stage]} – ${r.f} ${feathers(r.f)}`]);
        r.papers.forEach((p) => { if (!g.papers.includes(s + ":" + p.id)) (msgs[s] = msgs[s] || []).push([`Pełny arkusz: ${p.label} ✓`, `Odznaka 🏅 i +${PAPER_BONUS} piórek`]); });
      }
      g.stage[s] = Math.max(g.stage[s] || 0, r.stage);
      r.papers.forEach((p) => { if (!g.papers.includes(s + ":" + p.id)) g.papers.push(s + ":" + p.id); });
    });
    if (user && gain > 0 && !g.days.includes(today())) { g.days.push(today()); g.days = g.days.slice(-400); }
    store.set("game", g);
    renderWidget(now);
    renderFlock(now);
    if (user && gain > 0) {
      const s = SUB && prev && now[SUB].f > prev[SUB].f ? SUB : Object.keys(SUBJ).find((x) => prev && now[x].f > prev[x].f);
      award(el, s ? now[s].f - prev[s].f : gain);
    }
    const cs = Object.keys(msgs);
    if (cs.length) celebrate(cs[0], [].concat(...cs.map((s) => msgs[s])).slice(0, 3));
    return now;
  }

  /* ---------------- hooks into the existing flows (keys are not changed) ---------------- */
  let lastEl = null, pend = 0;
  const later = (el) => { clearTimeout(pend); pend = setTimeout(() => refresh(el, true), 0); }; // after the page's own handlers saved
  document.addEventListener("change", (e) => { const t = e.target; if (t.matches && t.matches("input[data-done]")) later(t); });
  document.addEventListener("pointerdown", (e) => (lastEl = e.target), true);
  document.addEventListener("keydown", (e) => (lastEl = e.target), true);
  document.addEventListener("m27:drill", () => later(lastEl));
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".k-chk, .sheet-q button"); if (b) later(b); });


  /* ---------------- easter egg: a real cockatiel head peeking from the corner (only where #nimfa-peek exists) ---------------- */
  // photo: Richard Taylor, CC BY 2.0; clips: Markyjl (CC0), Nesnad (CC BY-SA 4.0) – credited in the home page footer
  const CLIPS = ["nimfa-1", "nimfa-2"];
  let clipI = Math.floor(Math.random() * CLIPS.length);
  function easterEgg() {
    const host = document.getElementById("nimfa-peek");
    if (!host || host.dataset.ready) return;
    host.dataset.ready = "1";
    host.innerHTML = `<button type="button" class="egg-peek" aria-label="Psst… kliknij nimfę"><span class="egg-bob"><img src="${ART}nimfa-head.webp" alt="" draggable="false"></span></button>`;
    const dlg = document.createElement("dialog");
    dlg.className = "egg-dlg";
    dlg.innerHTML = `<video class="egg-vid" playsinline preload="none"></video><button type="button" class="egg-x" aria-label="Zamknij">✕</button>`;
    document.body.appendChild(dlg);
    const vid = dlg.querySelector("video");
    const close = () => { vid.pause(); if (dlg.open) dlg.close(); };
    host.querySelector(".egg-peek").addEventListener("click", () => {
      clipI = (clipI + 1) % CLIPS.length;
      vid.poster = ART + CLIPS[clipI] + ".jpg"; vid.src = ART + CLIPS[clipI] + ".mp4";
      dlg.showModal(); vid.play().catch(() => {});
    });
    dlg.addEventListener("click", close); // anywhere: video, ✕ or backdrop
    vid.addEventListener("ended", close);
    dlg.addEventListener("close", () => vid.pause());
  }

  function start() {
    buildWidget();
    buildFlock();
    easterEgg();
    refresh(null, false);
    fetch(ART + "fluent-parrot_flat.svg").then((r) => (r.ok ? r.text() : null)).then((t) => { if (t) { parrot = t; refresh(null, false); } }).catch(() => {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  M27.game = { compute, recompute: () => refresh(null, false), award, streak, stageOf, TH };
})();
