(function () {
  "use strict";

  const LECTURES = window.QUIZ_DATA || [];
  const EXAMS = window.EXAM_DATA || [];
  const PROBLEMS = window.PROBLEMS || [];
  const app = document.getElementById("app");
  const KEYS = ["1", "2", "3", "4", "5", "6"];
  const S = window.Store;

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

  const fmtDate = (ts) => new Date(ts).toLocaleString("el-GR",
    { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const fmtDur = (s) => s == null ? "–" : s < 60 ? `${s}″` : `${Math.floor(s / 60)}′ ${String(s % 60).padStart(2, "0")}″`;

  function setNav(active) {
    const me = S.current();
    const nav = document.getElementById("nav");
    if (!me) { nav.innerHTML = ""; return; }
    nav.innerHTML = `
      <a href="#/" data-nav="home">Quiz</a>
      <a href="#/bank" data-nav="bank">Τράπεζα Θεμάτων</a>
      <a href="#/history" data-nav="history">Ιστορικό</a>
      <a href="#/profile" data-nav="profile" class="me" title="Προφίλ"><span class="avatar">${esc((me.name || me.username).trim().charAt(0).toUpperCase())}</span>${esc(me.name || me.username)}</a>`;
    nav.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.dataset.nav === active));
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
    const best = S.data().best;
    const me = S.current();
    const total = SETS.reduce((s, l) => s + l.questions.length, 0);

    const chips = SETS.map((s) =>
      `<button class="chip ${s.kind === "exam" ? "chip-exam" : ""}" data-key="${s.key}" title="${esc(s.title)}">${esc(s.chip)}</button>`
    ).join("");
    const counts = [10, 20, 30, 50].map((n) => `<button data-count="${n}">${n}</button>`).join("");

    app.innerHTML = `
      <h1>Γεια σου, ${esc(me.name || me.username)} 👋</h1>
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
      key: s.key, kind: s.kind, showSource: false, started: Date.now(),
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
      key: null, kind: "random", showSource: true, started: Date.now(),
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
    S.recordAttempt({
      title: quiz.title, kind: quiz.kind, key: quiz.key, n, right, pct,
      secs: Math.round((Date.now() - quiz.started) / 1000),
      wrong: quiz.items.map((it, i) => ({ it, p: quiz.picks[i] })).filter((x) => x.p !== x.it.answer).map(({ it, p }) => ({
        tag: it.tag, src: it.srcTitle, q: it.q, code: it.code, your: it.options[p], correct: it.options[it.answer], explain: it.explain,
      })),
    });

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
        <a class="btn ghost" href="#/history">Ιστορικό & πρόοδος</a>
      </div>
      ${wrong.length ? `<h2>Λάθη (${wrong.length})</h2><div class="review">${review}</div>` : ""}
    `;
    document.getElementById("retry").onclick = () => quiz.key ? startSet(quiz.key) : startRandom();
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
      const solved = S.data().solved;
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
      S.setSolved(code, e.target.checked);
      draw();
    });
    draw();
  }

  // ---------- αρχική σελίδα: λογαριασμός ----------
  function renderAuth(mode) {
    quiz = null;
    setNav(null);
    const others = Object.entries(S.users());
    mode = mode || (others.length ? "login" : "register");
    const isReg = mode === "register";

    app.innerHTML = `
      <section class="auth">
        <div class="auth-intro">
          <div class="auth-mark">&gt;_</div>
          <h1>quiz4prog</h1>
          <p class="lead">Quiz, διαγωνίσματα προσομοίωσης και τράπεζα θεμάτων για την Εισαγωγή στον Προγραμματισμό.</p>
          <ul class="auth-points">
            <li>Αποθηκεύεται το ιστορικό από κάθε quiz και διαγώνισμα</li>
            <li>Διάγραμμα με την πρόοδό σου</li>
            <li>Σημειώνεις ποιες ασκήσεις της τράπεζας έλυσες</li>
          </ul>
        </div>
        <form class="panel auth-card" id="auth-form" autocomplete="on" novalidate>
          <div class="seg auth-tabs">
            <button type="button" data-mode="login" aria-pressed="${!isReg}">Σύνδεση</button>
            <button type="button" data-mode="register" aria-pressed="${isReg}">Νέος λογαριασμός</button>
          </div>
          ${isReg ? `
          <label class="field"><span>Όνομα εμφάνισης</span>
            <input name="name" type="text" maxlength="40" placeholder="π.χ. Κώστας" autocomplete="nickname"></label>` : ""}
          <label class="field"><span>Όνομα χρήστη</span>
            <input name="username" type="text" maxlength="24" required placeholder="π.χ. kostas" autocomplete="username"
              autocapitalize="none" spellcheck="false" ${!isReg && others.length === 1 ? `value="${esc(others[0][0])}"` : ""}></label>
          <label class="field"><span>Κωδικός</span>
            <input name="password" type="password" required minlength="4" autocomplete="${isReg ? "new-password" : "current-password"}"></label>
          <p class="auth-err" id="auth-err" role="alert" hidden></p>
          <button class="btn auth-submit" type="submit">${isReg ? "Δημιουργία λογαριασμού" : "Σύνδεση"} →</button>
          ${!isReg && others.length ? `<p class="muted auth-small">Προφίλ σε αυτόν τον browser: ${others.map(([u, v]) =>
            `<button type="button" class="linkish" data-pick="${esc(u)}">${esc(v.name || u)}</button>`).join(", ")}</p>` : ""}
          <p class="muted auth-small">🔒 Ο λογαριασμός είναι ιδιωτικός και αποθηκεύεται μόνο σε αυτόν τον browser
            (ο κωδικός κρατιέται κρυπτογραφημένος). Για άλλη συσκευή: Προφίλ → Εξαγωγή.</p>
        </form>
      </section>`;

    app.querySelectorAll("[data-mode]").forEach((b) => b.onclick = () => renderAuth(b.dataset.mode));
    app.querySelectorAll("[data-pick]").forEach((b) => b.onclick = () => {
      app.querySelector("[name=username]").value = b.dataset.pick;
      app.querySelector("[name=password]").focus();
    });
    const form = document.getElementById("auth-form");
    const first = form.querySelector(isReg ? "[name=name]" : (others.length === 1 ? "[name=password]" : "[name=username]"));
    if (first) first.focus();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const err = document.getElementById("auth-err");
      const btn = form.querySelector(".auth-submit");
      btn.disabled = true;
      try {
        if (isReg) await S.register(f.get("username"), f.get("name"), f.get("password"));
        else await S.login(f.get("username"), f.get("password"));
        location.hash = "#/";
        route();
      } catch (ex) {
        err.textContent = ex.message; err.hidden = false; btn.disabled = false;
      }
    });
  }

  // ---------- ιστορικό & πρόοδος ----------
  const KIND_LABEL = { lec: "Διάλεξη", exam: "Διαγώνισμα", random: "Τυχαίο" };
  const histCfg = { kind: "all" };

  function renderHistory() {
    quiz = null;
    setNav("history");
    const d = S.data();
    const hist = d.history.slice().sort((a, b) => a.ts - b.ts);
    const n = hist.length;
    const answered = hist.reduce((s, h) => s + h.n, 0);
    const correct = hist.reduce((s, h) => s + h.right, 0);
    const avg = n ? Math.round(hist.reduce((s, h) => s + h.pct, 0) / n) : null;
    const last5 = hist.slice(-5), prev5 = hist.slice(-10, -5);
    const mean = (a) => a.reduce((s, h) => s + h.pct, 0) / a.length;
    const trend = last5.length && prev5.length ? Math.round(mean(last5) - mean(prev5)) : null;
    const solved = Object.keys(d.solved).length;
    const tried = SETS.filter((s) => s.key in d.best).length;

    const tiles = [
      ["Quiz που έδωσες", n],
      ["Μέσο σκορ", avg == null ? "–" : avg + "%", trend == null ? "" :
        `<span class="trend ${trend >= 0 ? "up" : "down"}">${trend >= 0 ? "▲" : "▼"} ${Math.abs(trend)} μον. στα 5 τελευταία</span>`],
      ["Σωστές απαντήσεις", `${correct}<small>/${answered}</small>`],
      ["Ενότητες που δοκίμασες", `${tried}<small>/${SETS.length}</small>`],
      ["Ασκήσεις τράπεζας", `${solved}<small>/${PROBLEMS.length}</small>`],
    ].map(([k, v, extra]) => `<div class="tile"><div class="tile-k">${k}</div><div class="tile-v">${v}</div>${extra || ""}</div>`).join("");

    const kinds = ["all", "lec", "exam", "random"].map((k) =>
      `<button data-kind="${k}" aria-pressed="${histCfg.kind === k}">${k === "all" ? "Όλα" : KIND_LABEL[k]}</button>`).join("");
    const rows = hist.slice().reverse().filter((h) => histCfg.kind === "all" || h.kind === histCfg.kind).map((h) => `
      <a class="hrow" href="#/history/${esc(h.id)}">
        <span class="hdate">${fmtDate(h.ts)}</span>
        <span class="htitle"><span class="kind kind-${esc(h.kind || "lec")}">${KIND_LABEL[h.kind] || ""}</span>${esc(h.title)}</span>
        <span class="hscore"><span class="meter"><span style="width:${h.pct}%"></span></span><b>${h.pct}%</b><small>${h.right}/${h.n}</small></span>
        <span class="hdur">${fmtDur(h.secs)}</span>
      </a>`).join("");

    app.innerHTML = `
      <h1>Ιστορικό & πρόοδος</h1>
      <p class="lead">Όλα τα quiz και τα διαγωνίσματα που έχεις δώσει, με την πρόοδό σου στον χρόνο.</p>
      ${n === 0 ? `
        <div class="panel empty">
          <p><strong>Δεν έχεις δώσει ακόμα κανένα quiz.</strong></p>
          <p class="muted">Μόλις τελειώσεις το πρώτο, θα εμφανιστεί εδώ μαζί με το διάγραμμα προόδου.</p>
          <a class="btn" href="#/">Ξεκίνα ένα quiz →</a>
        </div>` : `
        <div class="tiles">${tiles}</div>
        <section class="panel chart-panel">
          <div class="chart-head"><h2>Σκορ ανά προσπάθεια</h2>
            <div class="legend"><span><i class="sw" style="background:var(--series-1)"></i>Σκορ</span><span><i class="sw" style="background:var(--series-2)"></i>Μ.Ο. 5 τελευταίων</span></div></div>
          <div id="chart-line"></div>
        </section>
        <section class="panel chart-panel">
          <div class="chart-head"><h2>Καλύτερο σκορ ανά ενότητα</h2><span class="muted">διαλέξεις 00–19 και διαγωνίσματα Δ1–Δ3</span></div>
          <div id="chart-bars"></div>
        </section>
        <div class="hist-head">
          <h2>Όλες οι προσπάθειες</h2>
          <div class="seg" id="kinds">${kinds}</div>
        </div>
        <div class="hlist">
          <div class="hrow hhead"><span>Ημερομηνία</span><span>Quiz</span><span>Σκορ</span><span>Χρόνος</span></div>
          ${rows || `<p class="muted" style="padding:12px 16px">Καμία προσπάθεια σε αυτή την κατηγορία.</p>`}
        </div>`}
    `;
    if (!n) return;

    const drawCharts = () => {
      const css = getComputedStyle(document.documentElement);
      const c1 = css.getPropertyValue("--series-1").trim(), c2 = css.getPropertyValue("--series-2").trim();
      const scores = hist.map((h) => h.pct);
      const rolling = scores.map((_, i) => { const w = scores.slice(Math.max(0, i - 4), i + 1); return w.reduce((a, b) => a + b, 0) / w.length; });
      window.Charts.line(document.getElementById("chart-line"),
        [{ name: "Σκορ", color: c1, values: scores, dots: true }, { name: "Μ.Ο. 5", color: c2, values: rolling }],
        hist.map((h) => ({ title: h.title, date: fmtDate(h.ts) })));
      window.Charts.bars(document.getElementById("chart-bars"),
        SETS.map((s) => ({ label: s.chip, title: s.kind === "lec" ? `${s.label} · ${s.title}` : s.title, value: s.key in d.best ? d.best[s.key] : null })), c1);
    };
    drawCharts();
    let rt; window.onresize = () => { clearTimeout(rt); rt = setTimeout(() => document.getElementById("chart-line") && drawCharts(), 150); };

    document.getElementById("kinds").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      histCfg.kind = b.dataset.kind; renderHistory();
    });
  }

  function renderAttempt(id) {
    quiz = null;
    setNav("history");
    const h = S.data().history.find((x) => x.id === id);
    if (!h) { location.hash = "#/history"; return; }
    const set = h.key ? setByKey(h.key) : null;
    const wrong = (h.wrong || []).map((w) => `
      <div class="review-item">
        ${h.kind === "random" ? `<div class="qsrc">${esc(w.tag)} · ${esc(w.src)}</div>` : ""}
        <p class="qtext">${fmt(w.q)}</p>
        ${w.code ? `<pre class="code">${esc(w.code)}</pre>` : ""}
        <p class="ans-line bad">✗ Η απάντησή σου: ${fmt(w.your)}</p>
        <p class="ans-line good">✓ Σωστό: ${fmt(w.correct)}</p>
        <p class="muted" style="margin:8px 0 0">${fmt(w.explain)}</p>
      </div>`).join("");
    app.innerHTML = `
      <a href="#/history" class="back">← Ιστορικό</a>
      <p class="quiz-title" style="margin-top:14px">${esc(h.title)}</p>
      <div class="score-big">${h.right}<small> / ${h.n} · ${h.pct}%</small></div>
      <p class="muted">${fmtDate(h.ts)} · διάρκεια ${fmtDur(h.secs)}</p>
      <div class="row" style="margin-top:16px">
        ${set ? `<a class="btn" href="${set.href}">Ξανά αυτό το quiz</a>` : `<a class="btn" href="#/random">Νέο τυχαίο quiz</a>`}
      </div>
      ${wrong ? `<h2>Λάθη (${h.wrong.length})</h2><div class="review">${wrong}</div>` : `<p class="lead" style="margin-top:20px">Καμία λάθος απάντηση σε αυτή την προσπάθεια! 🎉</p>`}
    `;
  }

  // ---------- προφίλ ----------
  function renderProfile() {
    quiz = null;
    setNav("profile");
    const me = S.current(), d = S.data();
    app.innerHTML = `
      <h1>Προφίλ</h1>
      <section class="panel profile">
        <div class="prof-head">
          <span class="avatar big">${esc((me.name || me.username).charAt(0).toUpperCase())}</span>
          <div><div class="prof-name">${esc(me.name)}</div>
          <div class="muted">@${esc(me.username)} · μέλος από ${new Date(me.created).toLocaleDateString("el-GR")}</div></div>
        </div>
        <form id="rename" class="row" style="margin-top:16px">
          <label class="field grow"><span>Όνομα εμφάνισης</span><input name="name" value="${esc(me.name)}" maxlength="40"></label>
          <button class="btn ghost" type="submit">Αποθήκευση</button>
        </form>
        <p class="muted">${d.history.length} quiz στο ιστορικό · ${Object.keys(d.solved).length} λυμένες ασκήσεις τράπεζας</p>
      </section>

      <section class="panel profile">
        <h2>Μεταφορά σε άλλη συσκευή</h2>
        <p class="muted">Ο λογαριασμός ζει μόνο σε αυτόν τον browser. Κατέβασε ένα αντίγραφο και φόρτωσέ το σε άλλον υπολογιστή ή browser
          (αφού φτιάξεις λογαριασμό εκεί). Η εισαγωγή <b>προσθέτει</b> στο ιστορικό, δεν σβήνει τίποτα.</p>
        <div class="row">
          <button class="btn ghost" id="export">⬇ Εξαγωγή (.json)</button>
          <label class="btn ghost file-btn">⬆ Εισαγωγή<input type="file" id="import" accept=".json,application/json" hidden></label>
          <span class="muted" id="io-msg"></span>
        </div>
      </section>

      <section class="panel profile">
        <h2>Λογαριασμός</h2>
        <div class="row">
          <button class="btn ghost" id="logout">Αποσύνδεση</button>
          <button class="btn ghost danger" id="clear">Διαγραφή ιστορικού</button>
          <button class="btn ghost danger" id="delete">Διαγραφή λογαριασμού</button>
        </div>
        <p class="muted" id="danger-msg"></p>
      </section>`;

    document.getElementById("rename").addEventListener("submit", (e) => {
      e.preventDefault(); S.rename(new FormData(e.target).get("name")); renderProfile();
    });
    document.getElementById("export").onclick = () => {
      const blob = new Blob([S.exportJSON()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `quiz4prog-${me.username}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    document.getElementById("import").addEventListener("change", async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const msg = document.getElementById("io-msg");
      try { const k = S.importJSON(await f.text()); msg.textContent = `✓ Φορτώθηκαν ${k} εγγραφές ιστορικού.`; }
      catch (ex) { msg.textContent = "✗ " + ex.message; }
    });
    document.getElementById("logout").onclick = () => { S.logout(); location.hash = "#/"; route(); };
    // two-step confirmation without blocking dialogs
    const armed = {};
    const confirmBtn = (id, text, action) => document.getElementById(id).onclick = (e) => {
      if (!armed[id]) { armed[id] = true; e.target.textContent = text; e.target.classList.add("armed");
        document.getElementById("danger-msg").textContent = "Πάτα ξανά για επιβεβαίωση. Δεν αναιρείται."; return; }
      action();
    };
    confirmBtn("clear", "Σίγουρα; Διαγραφή ιστορικού", () => { S.clearHistory(); renderProfile(); });
    confirmBtn("delete", "Σίγουρα; Διαγραφή λογαριασμού", () => { S.deleteAccount(); location.hash = "#/"; route(); });
  }

  // ---------- routing ----------
  function route() {
    const h = location.hash || "#/";
    let m;
    window.onresize = null;
    if (!S.current()) { renderAuth(); window.scrollTo(0, 0); return; }
    if ((m = h.match(/^#\/lec\/(\d+)$/))) startSet("L" + m[1]);
    else if ((m = h.match(/^#\/exam\/(\d+)$/))) startSet("E" + m[1]);
    else if (h === "#/random") startRandom();
    else if (h === "#/bank") renderBank();
    else if (h === "#/history") renderHistory();
    else if ((m = h.match(/^#\/history\/([\w-]+)$/))) renderAttempt(m[1]);
    else if (h === "#/profile") renderProfile();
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
