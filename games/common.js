/* OASC Prep: shared helpers for every training module. No dependencies. */
const OASC = (() => {
  const KEY = 'oascprep.v1';

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = d => localStorage.setItem(KEY, JSON.stringify(d));

  /** Record a finished session: {score, max, accuracy, detail} */
  function record(gameId, result) {
    const d = load();
    (d[gameId] ||= []).push({ t: Date.now(), ...result });
    d[gameId] = d[gameId].slice(-50);
    save(d);
  }
  const history = gameId => load()[gameId] || [];
  const best = gameId => history(gameId).reduce((b, r) => Math.max(b, r.score ?? 0), 0);

  /** Page chrome: top bar + collapsible "about this exercise / sources" panel. */
  function mount({ title, about, sources }) {
    document.title = `${title} · OASC Prep`;
    const h = document.createElement('header');
    h.className = 'top';
    h.innerHTML = `<a class="brand" href="index.html">OASC<span>Prep</span></a><h1>${title}</h1><div class="spacer"></div><a href="index.html">All exercises</a>`;
    document.body.prepend(h);
    const main = document.querySelector('main');
    const info = document.createElement('details');
    info.className = 'info';
    info.innerHTML = `<summary>About this exercise &amp; sources</summary>${about}
      <p><b>Evidence:</b></p><ul>${sources.map(s => `<li>${s}</li>`).join('')}</ul>
      <p><i>Training approximation built from published descriptions. It is not the real RAF test.</i></p>`;
    main.prepend(info);
    const disc = document.createElement('p');
    disc.className = 'disclaimer';
    disc.textContent = 'OASC Prep is an independent training project, not affiliated with the RAF or MOD.';
    document.body.append(disc);
  }

  function historyTable(gameId, el, fmt = r => `${r.score}`) {
    const h = history(gameId).slice(-8).reverse();
    el.innerHTML = h.length
      ? `<table class="hist"><tr><th>When</th><th>Result</th></tr>${h.map(r =>
          `<tr><td>${new Date(r.t).toLocaleString()}</td><td>${fmt(r)}</td></tr>`).join('')}</table>`
      : '<p class="muted">No sessions yet.</p>';
  }

  /** Countdown timer. onTick(secondsLeft), onEnd(). Returns {stop, left}. */
  function countdown(seconds, onTick, onEnd) {
    const end = performance.now() + seconds * 1000;
    let id;
    const tick = () => {
      const left = Math.max(0, (end - performance.now()) / 1000);
      onTick(left);
      if (left <= 0) { onEnd(); return; }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return { stop: () => cancelAnimationFrame(id), left: () => Math.max(0, (end - performance.now()) / 1000) };
  }

  const rint = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;

  /** Multiple-choice renderer. options: [{label, correct}] -> calls done(isCorrect) once. */
  function choices(container, options, done) {
    container.innerHTML = '';
    let answered = false;
    options.forEach((o, i) => {
      const b = document.createElement('button');
      b.innerHTML = `<kbd>${i + 1}</kbd> ${o.label}`;
      b.onclick = () => {
        if (answered) return;
        answered = true;
        b.classList.add(o.correct ? 'correct' : 'wrong');
        if (!o.correct) [...container.children][options.findIndex(x => x.correct)]?.classList.add('correct');
        done(!!o.correct, o);
      };
      container.append(b);
    });
    const key = e => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= options.length && container.isConnected) { container.children[n - 1].click(); }
    };
    document.addEventListener('keydown', key, { once: false });
    return () => document.removeEventListener('keydown', key);
  }

  return { record, history, best, mount, historyTable, countdown, rint, pick, shuffle, fmtTime, pct, choices };
})();
