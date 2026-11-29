/* Buduje listy (wypracowania, notatki, lektury, pytania ustne) z danych w polski/data/*.js
   i rejestruje zadania „Sprawdź z AI”. Musi się wykonać PRZED M27.init(). */
(function () {
  "use strict";
  const esc = M27.esc;
  const $ = (s) => document.querySelector(s);
  const LEK = {};
  POL_LEKTURY.forEach((l) => (LEK[l.id] = l));
  const PAPER = {};
  POL_PAPERS.forEach((p) => (PAPER[p.id] = p));
  const lekLink = (id, label) => `<a href="#lektury/${id}">${esc(label || (LEK[id] ? LEK[id].t : id))}</a>`;
  const para = (s) => esc(s).split(/\n+/).map((x) => `<p>${x}</p>`).join("");
  const done = (key, label) => `<label class="done-toggle"><input type="checkbox" data-done="${key}"> ${label || "Zrobione"}</label>`;
  const tasks = {};
  const zagOf = (n) => { const f = POL_JAWNE_Q[n]; const i = f.indexOf(" Omów zagadnienie"); return i > 0 ? f.slice(0, i) : f; };

  /* ---------- odwrotne mapowania: lektura → pytania jawne / tematy ---------- */
  const lekJawne = {}, lekEssays = {};
  POL_JAWNE_GROUPS.forEach(([lek, , nums]) => { (lekJawne[lek] = lekJawne[lek] || []).push(...nums); });
  POL_ESSAYS.forEach((e) => e.ideas.forEach(([lek]) => { (lekEssays[lek] = lekEssays[lek] || []).push(e); }));

  /* =================== WYPRACOWANIA =================== */
  function listHtml(key) {
    const L = POL_LISTS[key];
    return `<p class="small muted">${esc(L.title)}</p>` + L.groups.map(([h, t]) => `<p class="small"><b>${esc(h)}:</b> ${esc(t)}</p>`).join("");
  }
  function listText(key) {
    const L = POL_LISTS[key];
    return L.title + "\n" + L.groups.map(([h, t]) => h + ": " + t).join("\n");
  }
  function renderEssays() {
    const box = $("#essay-list");
    if (!box) return;
    let html = "";
    POL_PAPERS.forEach((p) => {
      const file = p.file || p.id;
      html += `<h3 id="arkusz-${p.id}">${esc(p.name)}</h3>
        <p class="files"><a href="pdf/${file}-arkusz-cz2.pdf" target="_blank" rel="noopener">arkusz 2 (wypracowanie)</a><a href="pdf/${file}-zasady-cz2.pdf" target="_blank" rel="noopener">zasady oceniania</a></p>
        <details class="sub"><summary><span>Lista lektur z tego arkusza</span></summary><div class="body">${listHtml(p.list)}</div></details>`;
      POL_ESSAYS.filter((e) => e.paper === p.id).forEach((e) => {
        const ideas = e.ideas.map(([lek, txt]) => `<li>${lekLink(lek)} – ${esc(txt)}</li>`).join("");
        html += `<details id="${e.id}"><summary><span>Temat ${e.nr}. ${esc(e.topic)}</span><span class="meta">${esc(p.name)}</span></summary><div class="body">
          <p class="topic">${esc(e.topic)}</p>
          <p class="small">W pracy odwołaj się do: ${esc(e.req)}. Co najmniej 300 wyrazów.</p>
          <details class="sub"><summary><span>Jak CKE oceniało ten temat (uszczegółowienia)</span></summary><div class="body">${para(e.rules)}<p class="small muted">Źródło: ${esc(p.name)} – zasady oceniania, arkusz 2.</p></div></details>
          <h4>Pomysły na lekturę (nasze, nie CKE)</h4><ul class="small">${ideas}</ul>
          <p class="small muted">Zanim zaczniesz: konspekt (teza, 2 argumenty ze scenami, inny utwór, 2 konteksty) – zob. <a href="#porady-wypracowanie/metoda">Jak napisać wypracowanie</a>.</p>
          <div data-ai="${e.id}"></div>
          ${done("pol:wyp:" + e.id, "Napisane i sprawdzone")}
        </div></details>`;
        tasks[e.id] = {
          subject: "pol", kind: "essay", max: 35, minWords: 300, maxWords: 500, wordsHint: "min. 300 wyrazów, najlepiej 400–500",
          label: `Sprawdź z AI – wypracowanie (${p.name}, temat ${e.nr})`,
          placeholder: "Wpisz wypracowanie (min. 300 wyrazów, najlepiej 400–500). Na egzaminie piszesz ręcznie – tu przepisz lub podyktuj.",
          task: `Matura z języka polskiego, poziom podstawowy – ${p.name}, zadanie ${p.zad}. Wypracowanie.
Wybierz jeden z tematów i napisz wypracowanie. W wypracowaniu rozważ problem podany w temacie. Przedstaw również swoje zdanie i je uzasadnij. W rozważaniach przedstaw argumenty, odwołując się do utworów literackich oraz do wybranych kontekstów. Jednym z utworów literackich musi być lektura obowiązkowa, wybrana spośród lektur wymienionych w arkuszu. Twoja praca powinna liczyć co najmniej 300 wyrazów.

Temat ${e.nr}. ${e.topic}
W pracy odwołaj się do: ${e.req}.`,
          criteria: POL_CRIT.essay + "\n\nUSZCZEGÓŁOWIENIA ZASAD OCENIANIA DLA TEGO TEMATU (CKE):\n" + e.rules,
          extra: POL_CRIT.essayExtra + "\n\nLISTA LEKTUR OBOWIĄZKOWYCH Z ARKUSZA (lektura obowiązkowa musi być z tej listy):\n" + listText(p.list),
        };
      });
    });
    box.innerHTML = html;
  }

  /* =================== NOTATKI =================== */
  function renderNotatki() {
    const box = $("#notatki-list");
    if (!box) return;
    box.innerHTML = POL_NOTATKI.map((n) => {
      const p = PAPER[n.paper];
      const file = (p && p.file) || n.paper;
      tasks[n.id] = {
        subject: "pol", kind: "note", max: 4, minWords: 60, maxWords: 90,
        label: `Sprawdź z AI – notatka (${n.name})`,
        placeholder: "Notatka syntetyzująca: 60–90 wyrazów, tekst ciągły, własne słowa, stanowisko OBU autorów + zestawienie.",
        task: `Matura z języka polskiego PP – ${n.name}, zadanie ${n.num}. ${n.task}\nUwaga: w ocenie wypowiedzi będzie brana pod uwagę poprawność językowa, ortograficzna i interpunkcyjna.`,
        source: n.source, criteria: POL_CRIT.notatka, model: n.model,
        extra: "Policz wyrazy w notatce ucznia i sprawdź, czy mieści się w 60–90. Sprawdź osobno: czy jest stanowisko autora tekstu 1., czy jest stanowisko autora tekstu 2., czy jest ZESTAWIENIE (podobieństwa/różnice).",
      };
      const [t1, t2] = n.source.split(/\n\n(?=TEKST 2\.)/);
      return `<details id="${n.id}"><summary><span>${esc(n.name)}: ${esc(n.task.replace(/^Na podstawie obu tekstów napisz notatkę syntetyzującą na temat: /, "").replace(/\. Twoja wypowiedź.*$/, ""))}</span><span class="meta">zad. ${esc(n.num)}</span></summary><div class="body">
        <p class="topic">${esc(n.task)}</p>
        <p class="small muted">Teksty: ${esc(n.t1[0])}, „${esc(n.t1[1])}” · ${esc(n.t2[0])}, „${esc(n.t2[1])}”. <a href="pdf/${file}-arkusz-cz1.pdf" target="_blank" rel="noopener">arkusz (PDF)</a> · <a href="pdf/${file}-zasady-cz1.pdf" target="_blank" rel="noopener">zasady</a></p>
        <details class="sub"><summary><span>Tekst 1. – ${esc(n.t1[0])}</span></summary><div class="body"><div class="srctext">${esc(t1)}</div></div></details>
        <details class="sub"><summary><span>Tekst 2. – ${esc(n.t2[0])}</span></summary><div class="body"><div class="srctext">${esc(t2)}</div></div></details>
        <div data-ai="${n.id}"></div>
        <details class="sub"><summary><span>Wskazówki i przykładowe odpowiedzi z klucza CKE (otwórz PO napisaniu)</span></summary><div class="body"><div class="srctext">${esc(n.model)}</div></div></details>
        ${done("pol:notatka:" + n.id, "Napisana i sprawdzona")}
      </div></details>`;
    }).join("");
  }

  /* =================== LEKTURY =================== */
  function lekCard(l) {
    const chars = l.chars.map(([n, d]) => `<li><b>${esc(n)}</b>${d ? " – " + esc(d) : ""}</li>`).join("");
    const motifs = l.motifs.map(([m, s]) => `<li><b>${esc(m)}:</b> ${esc(s)}</li>`).join("");
    const ctx = l.ctx.map(([c, w]) => `<li><b>${esc(c)}</b> – ${esc(w)}</li>`).join("");
    const jn = (lekJawne[l.id] || []).map((n) => `<a href="#ustny/j${n}">${n}. ${esc(zagOf(n))}</a>`).join("");
    const es = (lekEssays[l.id] || []).map((e) => `<a href="#wypracowanie/${e.id}">${esc(PAPER[e.paper].name)}: ${esc(e.topic)}</a>`).join("");
    const tierName = { A: "A – znać bardzo dobrze", B: "B – znać dobrze", C: "C – fabuła + 1 zagadnienie" }[l.tier];
    return `<details id="${l.id}"><summary><span>${esc(l.t)}${l.a ? ` <span class="muted">– ${esc(l.a)}</span>` : ""}</span><span class="meta"><span class="tag ${l.tier}" title="${esc(tierName)}">${l.tier}</span> ${l.whole ? "w całości" : "fragmenty"}</span></summary><div class="body">
      <div id="${l.id}-body">
        <p class="small muted">${esc(l.ep)} · ${l.whole ? "<b>lektura w całości – błąd w fabule może być błędem kardynalnym</b>" : "lektura we fragmentach"}</p>
        <h4>Streszczenie</h4>${para(l.plot)}
        <h4>Bohaterowie</h4><ul class="small">${chars}</ul>
        <h4>Motywy i konkretne sceny</h4><ul>${motifs}</ul>
        <h4>Konteksty – i dlaczego pasują</h4><ul>${ctx}</ul>
        ${l.tip ? `<div class="note warn small"><p>${esc(l.tip)}</p></div>` : ""}
      </div>
      ${jn ? `<h4>Pytania jawne (ustny)</h4><div class="links">${jn}</div>` : ""}
      ${es ? `<h4>Pasuje do tematów wypracowań CKE</h4><div class="links">${es}</div>` : ""}
      <div class="row" style="margin-top:12px"><button type="button" class="btn ghost small" data-ask="#${l.id}-body">Zapytaj AI</button></div>
      ${done("pol:lektury:" + l.id, "Umiem tę lekturę")}
    </div></details>`;
  }
  function renderLektury() {
    ["A", "B", "C"].forEach((t) => {
      const box = $("#lek-" + t);
      if (box) box.innerHTML = POL_LEKTURY.filter((l) => l.tier === t).map(lekCard).join("");
    });
  }

  /* =================== USTNY =================== */
  function renderJawne() {
    const box = $("#jawne-list");
    if (!box) return;
    let html = "";
    POL_JAWNE_GROUPS.forEach(([lek, title, nums]) => {
      html += `<h3 class="lekgroup">${esc(title)} <span class="small muted">(${nums.length}) · ${lekLink(lek, "karta lektury")}</span></h3>`;
      nums.forEach((n) => {
        const full = POL_JAWNE_Q[n];
        const zag = zagOf(n);
        const o = POL_JAWNE[n];
        html += `<details id="j${n}"><summary><span>${n}. ${esc(zag)}</span></summary><div class="body">
          <p class="topic">${esc(full)}</p>
          <div id="j${n}-plan" class="plan">
            <p><b>Teza:</b> ${esc(o.t)}</p>
            <p><b>Argumenty:</b></p><ol>${o.a.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
            <p><b>Kontekst${o.c.length > 1 ? "y (wystarczy jeden, drugi w zapasie)" : ""}:</b></p><ul>${o.c.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
            <p><b>Zakończenie:</b> ${esc(o.z)}</p>
            ${o.r ? `<p class="small muted"><b>Możliwe pytanie komisji:</b> ${esc(o.r)}</p>` : ""}
          </div>
          <div class="row"><button type="button" class="btn ghost small" data-ask="#j${n}-plan">Zapytaj AI o ten konspekt</button> ${lekLink(lek, "→ karta lektury")}</div>
          <div data-ai="j${n}"></div>
          ${done("pol:ustny:j" + n, "Przećwiczone na głos")}
        </div></details>`;
        tasks["j" + n] = {
          subject: "pol", kind: "oral", max: 8,
          label: `Sprawdź z AI – zadanie jawne nr ${n}`,
          placeholder: "Wpisz lub podyktuj, co powiedziałeś (albo swój konspekt). Pamiętaj o kontekście!",
          task: `Część ustna matury z języka polskiego, zadanie 1. (jawne, nr ${n} z listy CKE na lata 2026–2028):\n${full}`,
          criteria: POL_CRIT.oral1, extra: POL_CRIT.oralExtra,
        };
      });
    });
    box.innerHTML = html;
  }
  function renderNiejawne() {
    const box = $("#niejawne-list");
    if (!box) return;
    box.innerHTML = POL_NIEJAWNE.map((z) => {
      tasks[z.id] = {
        subject: "pol", kind: "oral", max: 8,
        label: `Sprawdź z AI – zadanie 2. (${z.nr})`,
        placeholder: "Wpisz lub podyktuj swoją wypowiedź (ok. 4–5 min): odczytanie tekstu + drugi tekst kultury / własne doświadczenia.",
        task: `Część ustna matury z języka polskiego, zadanie 2. (niejawne; przykład ze zbioru CKE, zadanie ${z.nr}):\n${z.task}`,
        source: z.source, criteria: POL_CRIT.oral2, extra: POL_CRIT.oralExtra.replace("(bez kontekstu maks. 4/8!)", "(bez drugiego tekstu kultury / własnych doświadczeń maks. 4/8!)"),
      };
      return `<details id="${z.id}"><summary><span>Zadanie ${esc(z.nr)} (${esc(z.kind)}): ${esc(z.task.split(" Omów")[0])}</span></summary><div class="body">
        <p class="topic">${esc(z.task)}</p>
        <div class="srctext">${esc(z.source)}</div>
        <p class="small muted">Źródło: CKE, „Zadanie 2. w części ustnej egzaminu maturalnego. Literatura. Sztuka. Język” (2022), zadanie ${esc(z.nr)} – w PDF są też dwa przykładowe konspekty: <a href="pdf/ustny-zbior-zadan-materialy-dodatkowe.pdf" target="_blank" rel="noopener">otwórz zbiór</a>.</p>
        <div data-ai="${z.id}"></div>
        ${done("pol:ustny2:" + z.id, "Przećwiczone")}
      </div></details>`;
    }).join("");
  }

  renderEssays();
  renderNotatki();
  renderLektury();
  renderJawne();
  renderNiejawne();
  M27.addTasks(tasks);
  window.POL_TASK_COUNT = Object.keys(tasks).length;
})();
