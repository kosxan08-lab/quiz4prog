(function () {
  "use strict";

  const LECTURES = window.QUIZ_DATA || [];
  const EXAMS = window.EXAM_DATA || [];
  const PROBLEMS = window.PROBLEMS || [];
  const app = document.getElementById("app");
  const KEYS = ["1", "2", "3", "4", "5", "6"];
  const STORE = "quiz4prog.best.v1";
  const SOLVED = "quiz4prog.solved.v1";

  // Every quizzable set (lecture or practice exam) in one list.
  const SETS = [
    ...LECTURES.map((l) => ({
      key: "L" + l.id, kind: "lec", chip: String(l.id).padStart(2, "0"),
      label: `Διάλεξη ${l.id}`, tag: `ΔΙΑΛΕΞΗ ${String(l.id).padStart(2, "0")}`,
      title: l.title, questions: l.questions, href: `#/lec/${l.id}`,
    })),
    ...EXAMS.map((e, i) => ({
      key: "E" + (i + 1), kind: "exam", chip: e.id,
      label: e.id, tag: `ΔΙΑΓΩΝΙΣΜΑ ${e.id}`,
      title: e.title, questions: e.questions, href: `#/exam/${i + 1}`,
    })),
  ];
  const setByKey = (k) => SETS.find((s) => s.key === k);

  // ---------- helpers ----------
  const esc = (s) => String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  // `inline code` -> <code>, everything else escaped
  const fmt = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function loadJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage unavailable */ }
  }
  function saveBest(key, pct) {
    const b = loadJSON(STORE);
    if (!(key in b) || pct > b[key]) { b[key] = pct; saveJSON(STORE, b); }
  }

  function setNav(active) {
    document.querySelectorAll(".nav a").forEach((a) =>
      a.classList.toggle("active", a.dataset.nav === active));
  }

  // Turn a raw question into a playable one with shuffled options.
  function prepare(q, set) {
    const order = shuffle(q.options.map((_, i) => i));
    return {
      tag: set.tag, srcTitle: set.title,
      q: q.q, code: q.code,
      options: order.map((i) => q.options[i]),
      answer: order.indexOf(q.answer),
      explain: q.explain,
    };
  }

  // ---------- state ----------
  let quiz = null;          // { title, key, items, idx, picks, done, showSource }
  const randomCfg = { sets: new Set(SETS.map((s) => s.key)), count: 20 };

  // ---------- home ----------
  function card(s, best) {
    const b = best[s.key];
    const bestTxt = b == null ? "" : `<span class="best ${b >= 80 ? "good" : ""}">καλύτερο ${b}%</span>`;
    return `<a class="lec ${s.kind === "exam" ? "exam" : ""}" href="${s.href}">
      <span class="lec-num">${esc(s.tag)}</span>
      <span class="lec-title">${esc(s.title)}</span>
      <span class="lec-meta"><span>${s.questions.length} ερωτήσεις</span>${bestTxt}</span>
    </a>`;
  }

  function renderHome() {
    quiz = null;
    setNav("home");
    const best = loadJSON(STORE);
    const total = SETS.reduce((s, l) => s + l.questions.length, 0);

    const chips = SETS.map((s) =>
      `<button class="chip ${s.kind === "exam" ? "chip-exam" : ""}" data-key="${s.key}" title="${esc(s.title)}">${esc(s.chip)}</button>`
    ).join("");
    const counts = [10, 20, 30, 50].map((n) => `<button data-count="${n}">${n}</button>`).join("");

    app.innerHTML = `
      <h1>Quiz για κάθε διάλεξη</h1>
      <p class="lead">${total} ερωτήσεις πολλαπλής επιλογής από τις διαλέξεις 0–19 και διαγωνίσματα προσομοίωσης, με εξήγηση μετά από κάθε απάντηση.</p>

      <section class="panel random-panel">
        <h2>Τυχαίο quiz</h2>
        <p class="muted">Ερωτήσεις ανακατεμένες από τις διαλέξεις και τα διαγωνίσματα που διαλέγεις.</p>
        <div class="row">
          <button class="linkish" data-sel="all">Όλα</button><span class="muted">·</span>
          <button class="linkish" data-sel="none">Κανένα</button><span class="muted">·</span>
          <button class="linkish" data-sel="first">Διαλέξεις 0–9</button><span class="muted">·</span>
          <button class="linkish" data-sel="second">Διαλέξεις 10–19</button><span class="muted">·</span>
          <button class="linkish" data-sel="exams">Μόνο διαγωνίσματα</button>
        </div>
        <div class="chips" id="chips">${chips}</div>
        <div class="row">
          <span class="muted">Ερωτήσεις:</span>
          <div class="seg" id="counts">${counts}</div>
          <span style="flex:1"></span>
          <button class="btn" id="start-random">Ξεκίνα →</button>
        </div>
        <p class="muted" id="pool-info" style="margin:10px 0 0"></p>
      </section>

      <h2>Διαγωνίσματα προσομοίωσης</h2>
      <p class="muted" style="margin-top:-6px">Στο ύφος των θεμάτων Ιανουαρίου/Σεπτεμβρίου 2026 (mystery, ανάλυση κώδικα, πολυπλοκότητα) και των Σημειώσεων.</p>
      <div class="grid">${SETS.filter((s) => s.kind === "exam").map((s) => card(s, best)).join("")}</div>

      <h2>Ανά διάλεξη</h2>
      <div class="grid">${SETS.filter((s) => s.kind === "lec").map((s) => card(s, best)).join("")}</div>

      <a class="bank-cta panel" href="#/bank">
        <span><strong>Τράπεζα Θεμάτων →</strong><br><span class="muted">${PROBLEMS.length} ασκήσεις κώδικα από τις ερωτήσεις συνέντευξης του μαθήματος, με υποδείξεις και λύσεις.</span></span>
      </a>
    `;

    const updatePool = () => {
      const pool = SETS.filter((s) => randomCfg.sets.has(s.key)).reduce((n, s) => n + s.questions.length, 0);
      const n = Math.min(pool, randomCfg.count);
      document.getElementById("pool-info").textContent =
        pool ? `${n} από ${pool} διαθέσιμες ερωτήσεις (${randomCfg.sets.size} ενότητες)` : "Διάλεξε τουλάχιστον μία ενότητα.";
      document.getElementById("start-random").disabled = pool === 0;
      app.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", randomCfg.sets.has(c.dataset.key)));
      app.querySelectorAll("#counts button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.count === randomCfg.count));
    };
    const preds = {
      all: () => true, none: () => false, exams: (s) => s.kind === "exam",
      first: (s) => s.kind === "lec" && +s.key.slice(1) <= 9,
      second: (s) => s.kind === "lec" && +s.key.slice(1) >= 10,
    };
    app.querySelectorAll("[data-sel]").forEach((b) => b.onclick = () => {
      randomCfg.sets = new Set(SETS.filter(preds[b.dataset.sel]).map((s) => s.key)); updatePool();
    });
    document.getElementById("chips").addEventListener("click", (e) => {
      const c = e.target.closest(".chip"); if (!c) return;
      const k = c.dataset.key;
      randomCfg.sets.has(k) ? randomCfg.sets.delete(k) : randomCfg.sets.add(k);
      updatePool();
    });
    document.getElementById("counts").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      randomCfg.count = +b.dataset.count; updatePool();
    });
    document.getElementById("start-random").onclick = () => { location.hash = "#/random"; };
    updatePool();
  }

  // ---------- quiz ----------
  function startSet(key) {
    const s = setByKey(key);
    if (!s) { location.hash = "#/"; return; }
    setNav("home");
    quiz = {
      title: s.kind === "lec" ? `${s.label} · ${s.title}` : s.title,
      key: s.key, showSource: false,
      items: shuffle(s.questions).map((q) => prepare(q, s)),
      idx: 0, picks: [], done: false,
    };
    renderQuestion();
  }

  function startRandom() {
    const pool = [];
    SETS.forEach((s) => { if (randomCfg.sets.has(s.key)) s.questions.forEach((q) => pool.push([q, s])); });
    if (!pool.length) { location.hash = "#/"; return; }
    setNav("home");
    const picked = shuffle(pool).slice(0, randomCfg.count);
    quiz = {
      title: `Τυχαίο quiz · ${picked.length} ερωτήσεις`,
      key: null, showSource: true,
      items: picked.map(([q, s]) => prepare(q, s)),
      idx: 0, picks: [], done: false,
    };
    renderQuestion();
  }

  const srcLine = (it) => `<div class="qsrc">${esc(it.tag)} · ${esc(it.srcTitle)}</div>`;

  function renderQuestion() {
    const it = quiz.items[quiz.idx];
    const picked = quiz.picks[quiz.idx];
    const answered = picked != null;
    const n = quiz.items.length;
    const correctSoFar = quiz.picks.filter((p, i) => p === quiz.items[i].answer).length;

    const opts = it.options.map((o, i) => {
      let cls = "opt";
      if (answered) cls += i === it.answer ? " correct" : i === picked ? " wrong" : " dim";
      return `<button class="${cls}" data-i="${i}" ${answered ? "disabled" : ""}>
        <span class="key">${i + 1}</span><span>${fmt(o)}</span></button>`;
    }).join("");

    const fb = !answered ? "" : (picked === it.answer
      ? `<div class="feedback"><strong>Σωστό!</strong>${fmt(it.explain)}</div>`
      : `<div class="feedback bad"><strong>Λάθος.</strong>${fmt(it.explain)}</div>`);

    const last = quiz.idx === n - 1;
    app.innerHTML = `
      <div class="quiz-head">
        <p class="quiz-title">${esc(quiz.title)}</p>
        <span class="muted">Ερώτηση ${quiz.idx + 1}/${n} · ${correctSoFar} σωστές</span>
      </div>
      <div class="progress"><div style="width:${((quiz.idx + (answered ? 1 : 0)) / n) * 100}%"></div></div>
      ${quiz.showSource ? srcLine(it) : ""}
      <p class="qtext">${fmt(it.q)}</p>
      ${it.code ? `<pre class="code">${esc(it.code)}</pre>` : ""}
      <div class="opts">${opts}</div>
      ${fb}
      <div class="actions">
        <a class="btn ghost" href="#/">← Έξοδος</a>
        <span class="hint">Πλήκτρα <kbd>1</kbd>–<kbd>${it.options.length}</kbd> για απάντηση, <kbd>Enter</kbd> για επόμενη</span>
        <button class="btn" id="next" ${answered ? "" : "disabled"}>${last ? "Αποτελέσματα" : "Επόμενη →"}</button>
      </div>
    `;

    app.querySelector(".opts").addEventListener("click", (e) => {
      const b = e.target.closest(".opt"); if (!b || b.disabled) return;
      choose(+b.dataset.i);
    });
    document.getElementById("next").onclick = next;
    if (answered) document.getElementById("next").focus();
  }

  function choose(i) {
    if (quiz.picks[quiz.idx] != null) return;
    quiz.picks[quiz.idx] = i;
    renderQuestion();
  }

  function next() {
    if (quiz.picks[quiz.idx] == null) return;
    if (quiz.idx < quiz.items.length - 1) { quiz.idx++; renderQuestion(); window.scrollTo(0, 0); }
    else renderResults();
  }

  function renderResults() {
    quiz.done = true;
    const n = quiz.items.length;
    const right = quiz.items.filter((it, i) => quiz.picks[i] === it.answer).length;
    const pct = Math.round((right / n) * 100);
    if (quiz.key) saveBest(quiz.key, pct);

    const msg = pct === 100 ? "Τέλειο σκορ!" : pct >= 80 ? "Πολύ καλά!" : pct >= 50 ? "Καλή βάση, δες τα λάθη παρακάτω." : "Ξαναδιάβασε την ύλη και δοκίμασε ξανά.";

    const wrong = quiz.items.map((it, i) => ({ it, p: quiz.picks[i] })).filter((x) => x.p !== x.it.answer);
    const review = wrong.map(({ it, p }) => `
      <div class="review-item">
        ${quiz.showSource ? srcLine(it) : ""}
        <p class="qtext">${fmt(it.q)}</p>
        ${it.code ? `<pre class="code">${esc(it.code)}</pre>` : ""}
        <p class="ans-line bad">✗ Η απάντησή σου: ${fmt(it.options[p])}</p>
        <p class="ans-line good">✓ Σωστό: ${fmt(it.options[it.answer])}</p>
        <p class="muted" style="margin:8px 0 0">${fmt(it.explain)}</p>
      </div>`).join("");

    app.innerHTML = `
      <p class="quiz-title">${esc(quiz.title)}</p>
      <div class="score-big">${right}<small> / ${n} · ${pct}%</small></div>
      <p class="lead">${msg}</p>
      <div class="row" style="margin-top:16px">
        <button class="btn" id="retry">Ξανά (νέα σειρά)</button>
        <a class="btn ghost" href="#/">Αρχική</a>
      </div>
      ${wrong.length ? `<h2>Λάθη (${wrong.length})</h2><div class="review">${review}</div>` : ""}
    `;
    document.getElementById("retry").onclick = () => route();
    window.scrollTo(0, 0);
  }

  // ---------- Τράπεζα Θεμάτων ----------
  const CHAPTERS = {
    6: "Ροή Ελέγχου", 7: "Επίλυση Προβλημάτων", 9: "Δεδομένα Εισόδου", 10: "Πίνακες",
    11: "Δείκτες & Αναδρομή", 13: "Μνήμη", 14: "Εμβέλεια, Μνήμη & Strings",
    16: "Επίλυση Προβλημάτων #2", 17: "Αναζήτηση & Ταξινόμηση",
  };
  const bankCfg = { chapter: "all", query: "", hideSolved: false };

  function renderBank() {
    quiz = null;
    setNav("bank");
    const chapters = [...new Set(PROBLEMS.map((p) => p.chapter))].sort((a, b) => a - b);
    const chips = [`<button class="chip" data-ch="all">Όλα</button>`]
      .concat(chapters.map((c) => `<button class="chip" data-ch="${c}" title="${esc(CHAPTERS[c] || "")}">Κεφ. ${c}</button>`))
      .join("");

    app.innerHTML = `
      <h1>Τράπεζα Θεμάτων</h1>
      <p class="lead">Οι ${PROBLEMS.length} ερωτήσεις συνέντευξης του μαθήματος ως ασκήσεις κώδικα. Λύσε την καθεμία πρώτα μόνος σου (σε χαρτί ή στο τερματικό) και μετά δες υπόδειξη και ενδεικτική λύση.</p>
      <div class="panel bank-tools">
        <div class="row">
          <input type="search" id="q" placeholder="Αναζήτηση (π.χ. strlen, bits, πίνακας)…" value="${esc(bankCfg.query)}">
          <label class="check"><input type="checkbox" id="hide" ${bankCfg.hideSolved ? "checked" : ""}> Απόκρυψη λυμένων</label>
        </div>
        <div class="chips" id="chchips">${chips}</div>
        <div class="bank-progress"><div id="bp-bar"></div></div>
        <p class="muted" id="bank-count" style="margin:6px 0 0"></p>
      </div>
      <div id="plist" class="plist"></div>
    `;

    const draw = () => {
      const solved = loadJSON(SOLVED);
      const done = PROBLEMS.filter((p) => solved[p.code]).length;
      document.getElementById("bp-bar").style.width = `${(done / PROBLEMS.length) * 100}%`;
      const q = bankCfg.query.trim().toLowerCase();
      const list = PROBLEMS.filter((p) =>
        (bankCfg.chapter === "all" || String(p.chapter) === bankCfg.chapter) &&
        (!bankCfg.hideSolved || !solved[p.code]) &&
        (!q || (p.title + " " + p.statement + " " + p.code).toLowerCase().includes(q)));
      document.getElementById("bank-count").textContent =
        `Λυμένες ${done}/${PROBLEMS.length} · εμφανίζονται ${list.length}`;
      app.querySelectorAll("#chchips .chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.ch === bankCfg.chapter));

      let lastCh = null;
      document.getElementById("plist").innerHTML = list.map((p) => {
        const header = p.chapter !== lastCh
          ? `<h2 class="ch-head">Κεφάλαιο ${p.chapter}${CHAPTERS[p.chapter] ? " · " + esc(CHAPTERS[p.chapter]) : ""}</h2>` : "";
        lastCh = p.chapter;
        const isDone = !!solved[p.code];
        return `${header}
        <article class="problem ${isDone ? "done" : ""}" id="p-${esc(p.code)}">
          <div class="p-head">
            <span class="lec-num">${esc(p.code)}</span>
            <h3>${esc(p.title)}</h3>
            <label class="check solved"><input type="checkbox" data-solve="${esc(p.code)}" ${isDone ? "checked" : ""}> Λύθηκε</label>
          </div>
          <p>${fmt(p.statement)}</p>
          <p class="example"><span class="muted">Παράδειγμα:</span> ${fmt(p.example)}</p>
          <details><summary>Υπόδειξη</summary><p>${fmt(p.hint)}</p></details>
          <details><summary>Ενδεικτική λύση σε C</summary><pre class="code">${esc(p.solution)}</pre></details>
          <a class="orig" href="${esc(p.url)}" target="_blank" rel="noopener">Πρωτότυπη εκφώνηση ↗</a>
        </article>`;
      }).join("") || `<p class="muted">Καμία άσκηση δεν ταιριάζει με το φίλτρο.</p>`;
    };

    document.getElementById("q").addEventListener("input", (e) => { bankCfg.query = e.target.value; draw(); });
    document.getElementById("hide").addEventListener("change", (e) => { bankCfg.hideSolved = e.target.checked; draw(); });
    document.getElementById("chchips").addEventListener("click", (e) => {
      const c = e.target.closest(".chip"); if (!c) return;
      bankCfg.chapter = c.dataset.ch; draw();
    });
    document.getElementById("plist").addEventListener("change", (e) => {
      const code = e.target.dataset && e.target.dataset.solve; if (!code) return;
      const solved = loadJSON(SOLVED);
      if (e.target.checked) solved[code] = 1; else delete solved[code];
      saveJSON(SOLVED, solved);
      draw();
    });
    draw();
  }

  // ---------- routing ----------
  function route() {
    const h = location.hash || "#/";
    let m;
    if ((m = h.match(/^#\/lec\/(\d+)$/))) startSet("L" + m[1]);
    else if ((m = h.match(/^#\/exam\/(\d+)$/))) startSet("E" + m[1]);
    else if (h === "#/random") startRandom();
    else if (h === "#/bank") renderBank();
    else renderHome();
    if (!quiz) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  document.addEventListener("keydown", (e) => {
    if (!quiz || quiz.done || e.metaKey || e.ctrlKey || e.altKey) return;
    const it = quiz.items[quiz.idx];
    const k = KEYS.indexOf(e.key);
    if (k >= 0 && k < it.options.length) { e.preventDefault(); choose(k); }
    else if (e.key === "Enter" && quiz.picks[quiz.idx] != null) { e.preventDefault(); next(); }
  });

  route();
})();
