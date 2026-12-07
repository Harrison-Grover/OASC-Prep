/* DAA item generators. Every item is an original, generated in the format described in research/006.
   Each generator returns { stem: html, options: [html...], answer: index, why: html } or a scenario of several items. */
const DAAGen = (() => {
  const {rint, pick, shuffle} = OASC;
  const L = 'ABCDE';
  const uniq = arr => [...new Set(arr)];
  /** Build 5 (or n) options from the correct value and a pool of distractors; returns {options, answer}. */
  function opts(correct, pool, n = 5, fmt = x => String(x)) {
    const vals = [correct];
    for (const d of shuffle(uniq(pool))) { if (vals.length >= n) break; if (!vals.some(v => fmt(v) === fmt(d))) vals.push(d); }
    let k = 1; while (vals.length < n) { const d = typeof correct === 'number' ? correct + k * (k % 2 ? 1 : -1) * Math.max(1, Math.round(Math.abs(correct) * 0.1)) : correct + "'".repeat(k); if (!vals.some(v => fmt(v) === fmt(d))) vals.push(d); k++; }
    const sh = shuffle(vals);
    return { options: sh.map(fmt), answer: sh.findIndex(v => fmt(v) === fmt(correct)) };
  }

  /* ================= VERBAL (logic-style, per daapractice/cogniprep descriptions) ================= */
  const NAMES = ['Alex','Bea','Chris','Dana','Eli','Fran','Gus','Hana','Ivan','Jo','Kai','Lena','Max','Nia','Owen','Pia','Raj','Sam','Tia','Uma'];
  const AUTH = ['not very','moderately','fairly','highly','very highly'];
  function verbalProfiles() {
    const ppl = shuffle(NAMES).slice(0, 5).map(n => ({ n, yrs: rint(2, 18), auth: rint(0, 4), speed: pick(['slow','steady','quick']), team: pick(['popular with colleagues','reserved','well respected']) }));
    if (new Set(ppl.map(p => p.yrs)).size < 5) return verbalProfiles();
    const thr = rint(2, 3);
    const elig = ppl.filter(p => p.auth >= thr);
    if (elig.length < 2) return verbalProfiles();
    const best = elig.reduce((a, b) => (b.yrs > a.yrs ? b : a));
    // decoy: someone more experienced but below threshold must exist for a good item
    if (!ppl.some(p => p.yrs > best.yrs && p.auth < thr)) return verbalProfiles();
    const text = ppl.map(p => `<b>${p.n}</b> has ${p.yrs} years' experience, is ${AUTH[p.auth]} authoritative, works at a ${p.speed} pace and is ${p.team}.`).join('<br>');
    const { options, answer } = opts(best.n, ppl.map(p => p.n));
    return { stem: `<p>${text}</p><p>A team leader is needed who is at least <b>${AUTH[thr]}</b> authoritative. Of those, the <b>most experienced</b> should be chosen. Who should be chosen?</p>`,
      options, answer, why: `Filter first: only ${elig.map(p => p.n).join(', ')} are at least ${AUTH[thr]} authoritative. Of those, ${best.n} has the most experience (${best.yrs} years).` };
  }
  function perms(a) { if (a.length <= 1) return [a]; return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); }
  function verbalOrder() {
    const ppl = shuffle(NAMES).slice(0, 5);
    const truth = shuffle(ppl); // index 0 = first to arrive
    const event = pick(['arrived at the briefing','finished the run','submitted their report','reached the checkpoint']);
    let clues = [];
    for (let i = 0; i < 4; i++) clues.push([truth[i], truth[i + 1]]);
    // add one non-adjacent clue, then possibly drop one adjacent clue to create ambiguity
    clues.push([truth[0], truth[rint(2, 4)]]);
    const ambiguous = Math.random() < 0.3;
    if (ambiguous) clues.splice(rint(1, 3), 1);
    clues = shuffle(clues);
    const consistent = perms(ppl).filter(p => clues.every(([a, b]) => p.indexOf(a) < p.indexOf(b)));
    const pos = rint(1, 3);
    const atPos = uniq(consistent.map(p => p[pos]));
    const ord = ['first','second','third','fourth','fifth'][pos];
    const correct = atPos.length === 1 ? atPos[0] : 'Cannot tell';
    const choices = shuffle(ppl).slice(0, 4);
    if (correct !== 'Cannot tell' && !choices.includes(correct)) choices[0] = correct;
    const options = [...shuffle(choices), 'Cannot tell'];
    const phr = ([a, b]) => pick([`${a} ${event} before ${b}.`, `${b} ${event} after ${a}.`]);
    return { stem: `<p>Five people ${event} one at a time.</p><p>${clues.map(phr).join(' ')}</p><p>Who ${event} <b>${ord}</b>?</p>`,
      options, answer: options.indexOf(correct),
      why: correct === 'Cannot tell' ? `More than one order fits the clues (e.g. ${consistent.slice(0, 2).map(p => p.join('→')).join(' and ')}), so you cannot tell.` : `The only order that fits is ${consistent[0].join(' → ')}.` };
  }
  function verbalRules() {
    const ppl = shuffle(NAMES).slice(0, 5).map(n => ({ n, lic: Math.random() < .6, trn: Math.random() < .6, mgr: Math.random() < .5 }));
    const weekend = Math.random() < .5;
    const ok = p => p.lic && p.trn && (!weekend || p.mgr);
    const yes = ppl.filter(ok);
    if (yes.length !== 1) return verbalRules();
    const desc = p => `<b>${p.n}</b> ${p.lic ? 'holds' : 'does not hold'} a minibus licence, ${p.trn ? 'has' : 'has not'} completed the safety course, and ${p.mgr ? 'has' : 'does not have'} written approval from a manager.`;
    const options = shuffle(ppl.map(p => p.n));
    return { stem: `<p><b>Rule:</b> staff may take the station minibus if they hold a minibus licence and have completed the safety course. <b>Exception:</b> at weekends, they also need written approval from a manager.</p><p>${ppl.map(desc).join('<br>')}</p><p>Who may take the minibus on a <b>${weekend ? 'Saturday' : 'Wednesday'}</b>?</p>`,
      options, answer: options.indexOf(yes[0].n), why: `${yes[0].n} is the only one who meets the licence and course conditions${weekend ? ', plus the weekend manager approval' : ''}.` };
  }
  const verbal = () => pick([verbalProfiles, verbalOrder, verbalRules])();

  /* ================= NUMERICAL 1 (arithmetic, no calculator) ================= */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const F = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const fstr = f => { if (f.d === 1) return String(f.n); const w = Math.trunc(f.n / f.d), r = Math.abs(f.n % f.d); return w ? `${w} <sup>${r}</sup>&frasl;<sub>${f.d}</sub>` : `<sup>${f.n}</sup>&frasl;<sub>${f.d}</sub>`; };
  function num1() {
    const t = pick(['fadd','fmul','dec','pct','eq','ops']);
    if (t === 'fadd') {
      const a = F(rint(1, 11), pick([2,3,4,6,8,9])), b = F(rint(1, 8), pick([2,3,4,6,9])); const sub = Math.random() < .4;
      const r = F(a.n * b.d + (sub ? -1 : 1) * b.n * a.d, a.d * b.d);
      const pool = [F(r.n + 1, r.d), F(r.n - 1, r.d), F(a.n + (sub ? -b.n : b.n), a.d + b.d), F(r.n, r.d + 1), F(r.n + r.d, r.d)].filter(f => f.d > 0);
      const o = opts(fstr(r), pool.map(fstr));
      return { stem: `<p class="big">${fstr(a)} ${sub ? '−' : '+'} ${fstr(b)} = ?</p>`, ...o, why: `Common denominator ${a.d * b.d / gcd(a.d, b.d)}; result ${fstr(r)}.` };
    }
    if (t === 'fmul') {
      const a = F(rint(1, 9), rint(2, 9)), b = F(rint(1, 9), rint(2, 9)); const div = Math.random() < .5;
      const r = div ? F(a.n * b.d, a.d * b.n) : F(a.n * b.n, a.d * b.d);
      const o = opts(fstr(r), [fstr(div ? F(a.n * b.n, a.d * b.d) : F(a.n * b.d, a.d * b.n)), fstr(F(r.n + 1, r.d)), fstr(F(r.n, r.d + 1)), fstr(F(a.n + b.n, a.d + b.d))]);
      return { stem: `<p class="big">${fstr(a)} ${div ? '÷' : '×'} ${fstr(b)} = ?</p>`, ...o, why: div ? 'Divide by a fraction: multiply by its reciprocal.' : 'Multiply numerators and denominators, then simplify.' };
    }
    if (t === 'dec') {
      const a = rint(11, 99) / 10, b = rint(2, 9) / (Math.random() < .5 ? 10 : 1); const op = pick(['×','+','−']);
      const r = op === '×' ? a * b : op === '+' ? a + b : a - b; const R = +r.toFixed(3);
      const o = opts(R, [R * 10, R / 10, +(R + 0.1).toFixed(2), +(R - 1).toFixed(2), +(R + 1).toFixed(2)].map(x => +x.toFixed(3)));
      return { stem: `<p class="big">${a} ${op} ${b} = ?</p>`, ...o, why: `${a} ${op} ${b} = ${R}. Count the decimal places.` };
    }
    if (t === 'pct') {
      const p = pick([5,10,12.5,15,20,25,30,40,75]), base = pick([40,80,120,160,240,320,360,480]); const r = p * base / 100;
      if (!Number.isInteger(r * 2)) return num1();
      const o = opts(r, [r * 2, r / 2, base - r, r + 10, p * base / 10]);
      return { stem: `<p class="big">${p}% of ${base} = ?</p>`, ...o, why: `${p}% = ${p}/100; ${base} × ${p}/100 = ${r}.` };
    }
    if (t === 'eq') {
      const x = rint(-6, 12), a = rint(2, 9), c = rint(1, 7); let b = rint(-20, 20); if (a === c) return num1(); const d = a * x + b - c * x;
      const o = opts(x, [x + 1, x - 1, -x, x + 2, Math.round((d + b) / (a + c))]);
      return { stem: `<p class="big">${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}. &nbsp; x = ?</p>`, ...o, why: `Collect terms: ${a - c}x = ${d - b}, so x = ${x}.` };
    }
    const a = rint(2, 12), b = rint(2, 9), c = rint(2, 9), d = rint(1, 20); const r = a + b * c - d;
    const o = opts(r, [(a + b) * c - d, a + b * (c - d), a + b * c + d, r + 10]);
    return { stem: `<p class="big">${a} + ${b} × ${c} − ${d} = ?</p>`, ...o, why: `Multiply before adding: ${b}×${c} = ${b * c}; ${a} + ${b * c} − ${d} = ${r}.` };
  }

  /* ================= NUMERICAL 2 (data interpretation; scenarios of several questions) ================= */
  const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  function num2Timetable() {
    const ops = shuffle(['Northline','Bayway','Coastal','Harbour Link']).slice(0, 3).map(n => ({ n, dur: pick([70,80,90,100,105,120]), fareWk: rint(4, 9) * 5, fareWe: 0 }));
    ops.forEach(o => o.fareWe = o.fareWk + pick([0,5,10,15]));
    const deps = ops.flatMap(o => [rint(6 * 4, 8 * 4) * 15, rint(9 * 4, 11 * 4) * 15].map(t => ({ o, t })));
    const table = `<table class="tr"><tr><th>Operator</th><th>Departures</th><th>Crossing</th><th>Fare Mon–Fri</th><th>Fare Sat–Sun</th></tr>${ops.map(o => `<tr><td>${o.n}</td><td>${deps.filter(d => d.o === o).map(d => hm(d.t)).join(', ')}</td><td>${Math.floor(o.dur / 60)} h ${o.dur % 60} min</td><td>£${o.fareWk}</td><td>£${o.fareWe}</td></tr>`).join('')}</table>`;
    const items = [];
    // Q1 arrival time
    const d1 = pick(deps);
    items.push({ ...opts(hm(d1.t + d1.o.dur), [hm(d1.t + d1.o.dur + 10), hm(d1.t + d1.o.dur - 10), hm(d1.t + 60), hm(d1.t + d1.o.dur + 60)]), stem: `What time does the ${hm(d1.t)} ${d1.o.n} sailing arrive?`, why: `${hm(d1.t)} + ${d1.o.dur} min = ${hm(d1.t + d1.o.dur)}.` });
    // Q2 cheapest arriving by deadline on weekend
    const arrivals = deps.map(d => d.t + d.o.dur).sort((a, b) => a - b); const deadline = Math.ceil((arrivals[2] + 1) / 15) * 15; const ok = deps.filter(d => d.t + d.o.dur <= deadline);
    { const best = ok.reduce((a, b) => (b.o.fareWe < a.o.fareWe || (b.o.fareWe === a.o.fareWe && b.t > a.t) ? b : a));
      const lbl = d => `${hm(d.t)} ${d.o.n}`; const o = opts(lbl(best), deps.map(lbl));
      items.push({ ...o, stem: `On a Sunday, which sailing is the <b>cheapest</b> that arrives by ${hm(deadline)}? (If fares are equal, choose the later departure.)`, why: `Sailings arriving by ${hm(deadline)}: ${ok.map(d => `${lbl(d)} (£${d.o.fareWe})`).join(', ')}. Cheapest: ${lbl(best)}.` }); }
    // Q3 group cost
    const o3 = pick(ops), n = rint(3, 6); const c = n * o3.fareWk;
    items.push({ ...opts(c, [n * o3.fareWe, c + o3.fareWk, c - o3.fareWk, (n + 1) * o3.fareWk]), stem: `How much do ${n} people pay in total to travel with ${o3.n} on a Tuesday? (£)`, why: `${n} × £${o3.fareWk} = £${c}.` });
    // Q4 percentage increase weekend
    const o4 = ops.find(o => o.fareWe > o.fareWk) || ops[0]; const pct = Math.round((o4.fareWe - o4.fareWk) / o4.fareWk * 100);
    items.push({ ...opts(pct, [pct + 5, pct - 5, Math.round((o4.fareWe - o4.fareWk) / o4.fareWe * 100), o4.fareWe - o4.fareWk], 5, x => x + '%'), stem: `By roughly what percentage is the ${o4.n} weekend fare higher than its weekday fare?`, why: `(£${o4.fareWe} − £${o4.fareWk}) ÷ £${o4.fareWk} × 100 ≈ ${pct}%.` });
    // Q5 average speed
    const dist = pick([42,48,54,60,72]); const fastest = ops.reduce((a, b) => (b.dur < a.dur ? b : a)); const sp = Math.round(dist / (fastest.dur / 60));
    items.push({ ...opts(sp, [sp + 4, sp - 4, Math.round(dist / fastest.dur * 10), Math.round(dist * fastest.dur / 60)], 5, x => x + ' km/h'), stem: `The crossing is ${dist} km. What is the average speed of the <b>fastest</b> operator, to the nearest km/h?`, why: `${fastest.n} takes ${fastest.dur} min. ${dist} ÷ ${(fastest.dur / 60).toFixed(2)} h ≈ ${sp} km/h.` });
    return { data: table, items: items.slice(0, 5) };
  }
  function num2Chart() {
    const cats = shuffle(['Station A','Station B','Station C','Station D','Station E']).slice(0, 5);
    const vals = cats.map(() => rint(4, 24) * 5); const year2 = vals.map(v => v + rint(-4, 6) * 5);
    const max = Math.max(...vals, ...year2); const W = 460, H = 220, bw = 30;
    const bars = cats.map((c, i) => { const x = 50 + i * 80; const h1 = vals[i] / max * 160, h2 = year2[i] / max * 160;
      return `<rect x="${x}" y="${190 - h1}" width="${bw}" height="${h1}" fill="#4da3ff"/><rect x="${x + bw + 2}" y="${190 - h2}" width="${bw}" height="${h2}" fill="#ffc857"/><text x="${x + bw}" y="207" fill="#e6edf5" font-size="11" text-anchor="middle">${c}</text><text x="${x + bw / 2}" y="${186 - h1}" fill="#e6edf5" font-size="10" text-anchor="middle">${vals[i]}</text><text x="${x + bw * 1.5 + 2}" y="${186 - h2}" fill="#e6edf5" font-size="10" text-anchor="middle">${year2[i]}</text>`; }).join('');
    const data = `<svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:100%"><line x1="40" y1="190" x2="${W - 10}" y2="190" stroke="#93a4bb"/>${bars}<rect x="330" y="8" width="10" height="10" fill="#4da3ff"/><text x="345" y="17" fill="#e6edf5" font-size="11">2025</text><rect x="390" y="8" width="10" height="10" fill="#ffc857"/><text x="405" y="17" fill="#e6edf5" font-size="11">2026</text></svg><p class="muted">Recruits processed per station (hundreds)</p>`;
    const items = [];
    const tot = year2.reduce((a, b) => a + b, 0);
    items.push({ ...opts(tot, [tot + 10, tot - 10, vals.reduce((a, b) => a + b, 0), tot + 5]), stem: 'Total recruits processed across all stations in 2026 (hundreds)?', why: `Sum of 2026 bars = ${tot}.` });
    const diffs = cats.map((c, i) => year2[i] - vals[i]); const bi = diffs.indexOf(Math.max(...diffs));
    const o2 = opts(cats[bi], cats); items.push({ ...o2, stem: 'Which station had the largest increase from 2025 to 2026?', why: `Increases: ${cats.map((c, i) => `${c} ${diffs[i] >= 0 ? '+' : ''}${diffs[i]}`).join(', ')}.` });
    const i3 = rint(0, 4); const pc = Math.round((year2[i3] - vals[i3]) / vals[i3] * 100);
    items.push({ ...opts(pc, [pc + 10, pc - 10, -pc, Math.round((year2[i3] - vals[i3]) / year2[i3] * 100)], 5, x => x + '%'), stem: `Percentage change at ${cats[i3]} from 2025 to 2026 (nearest %)?`, why: `(${year2[i3]} − ${vals[i3]}) ÷ ${vals[i3]} × 100 ≈ ${pc}%.` });
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / 5);
    items.push({ ...opts(avg, [avg + 5, avg - 5, Math.round(tot / 5), avg + 10]), stem: 'Mean number processed per station in 2025 (nearest hundred)?', why: `Sum of 2025 = ${vals.reduce((a, b) => a + b, 0)}; ÷ 5 ≈ ${avg}.` });
    const a = rint(0, 4), b = (a + rint(1, 4)) % 5; const ratio = F(year2[a], year2[b]);
    items.push({ ...opts(`${ratio.n}:${ratio.d}`, [`${ratio.d}:${ratio.n}`, `${ratio.n + 1}:${ratio.d}`, `${ratio.n}:${ratio.d + 1}`, `${year2[a] / 5}:${year2[b] / 5 + 1}`]), stem: `Ratio of ${cats[a]} to ${cats[b]} in 2026, in simplest form?`, why: `${year2[a]}:${year2[b]} simplifies to ${ratio.n}:${ratio.d}.` });
    return { data, items };
  }
  function num2Fuel() {
    const veh = shuffle(['Land Rover','Minibus','4-tonne truck','Fuel bowser']).slice(0, 4).map(n => ({ n, lp100: rint(8, 30), tank: pick([60,80,100,150,200]) }));
    const data = `<table class="tr"><tr><th>Vehicle</th><th>Fuel use (litres / 100 km)</th><th>Tank (litres)</th></tr>${veh.map(v => `<tr><td>${v.n}</td><td>${v.lp100}</td><td>${v.tank}</td></tr>`).join('')}</table><p class="muted">Diesel costs £1.50 per litre.</p>`;
    const items = []; const v = pick(veh), d = pick([150,200,250,300,400]); const l = v.lp100 * d / 100;
    items.push({ ...opts(l, [l * 2, l / 2, l + v.lp100, v.lp100 * d / 10]), stem: `How many litres does the ${v.n} use over ${d} km?`, why: `${v.lp100} × ${d}/100 = ${l} L.` });
    const cost = +(l * 1.5).toFixed(2); items.push({ ...opts(cost, [l, +(cost * 1.5).toFixed(2), +(cost + 15).toFixed(2), +(cost / 2).toFixed(2)], 5, x => '£' + x), stem: `What is the fuel cost of that ${d} km journey?`, why: `${l} L × £1.50 = £${cost}.` });
    const rng = veh.map(x => Math.floor(x.tank / x.lp100 * 100)); const bi = rng.indexOf(Math.max(...rng));
    items.push({ ...opts(veh[bi].n, veh.map(x => x.n).concat('All the same')), stem: 'Which vehicle has the longest range on a full tank?', why: veh.map((x, i) => `${x.n} ${rng[i]} km`).join(', ') + '.' });
    const w = pick(veh); const r = Math.floor(w.tank / w.lp100 * 100);
    items.push({ ...opts(r, [r + 50, r - 50, Math.floor(w.tank * w.lp100 / 100), r * 2]), stem: `Range of the ${w.n} on a full tank (km, round down)?`, why: `${w.tank} ÷ ${w.lp100} × 100 ≈ ${r} km.` });
    const a = veh[0], b = veh[1]; const dd = 100 * Math.abs(a.lp100 - b.lp100) / 100 * 3;
    items.push({ ...opts(dd, [dd * 2, dd / 3, Math.abs(a.lp100 - b.lp100), dd + 3]), stem: `Over 300 km, how many more litres does the thirstier of the ${a.n} and ${b.n} use?`, why: `Difference ${Math.abs(a.lp100 - b.lp100)} L/100 km × 3 = ${dd} L.` });
    return { data, items };
  }
  /** returns 15 items in three scenarios of 5 */
  function num2Set() {
    return shuffle([num2Timetable, num2Chart, num2Fuel]).flatMap(g => { const s = g(); return s.items.map(it => ({ ...it, stem: `${s.data}<p>${it.stem}</p>` })); }).slice(0, 15);
  }

  /* ================= WORK RATE (3-row code grid) ================= */
  const SYMS = ['♦','⇔','■','▼','●','✚','★','▲','◆','⬟','☰','✱'];
  function workrate() {
    const cols = 6; const letters = shuffle('ABCDEFGHJKLMNPQRSTUVWXYZ'.split('')).slice(0, cols); const nums = shuffle('123456789'.split('')).slice(0, cols); const syms = shuffle(SYMS).slice(0, cols);
    const grid = `<table class="tr" style="font-size:1.3rem"><tr>${letters.map(x => `<td><b>${x}</b></td>`).join('')}</tr><tr>${nums.map(x => `<td>${x}</td>`).join('')}</tr><tr>${syms.map(x => `<td>${x}</td>`).join('')}</tr></table>`;
    const idx = shuffle([...Array(cols).keys()]).slice(0, 3); const code = idx.map(i => letters[i]).join('');
    const alt = i => Math.random() < .5 ? nums[i] : syms[i];
    const correct = idx.map(alt).join('');
    const pool = [];
    for (let k = 0; k < 12; k++) { const bad = idx.map(alt); const p = rint(0, 2); const wrong = pick([...Array(cols).keys()].filter(j => j !== idx[p])); bad[p] = Math.random() < .5 ? nums[wrong] : syms[wrong]; if (Math.random() < .3) [bad[0], bad[1]] = [bad[1], bad[0]]; pool.push(bad.join('')); }
    const o = opts(correct, pool.filter(s => { const ok = [...s].every((ch, p) => ch === nums[idx[p]] || ch === syms[idx[p]]); return !ok; }));
    return { stem: `${grid}<p style="font-size:1.2rem">Which option is an alternative code for <b>${code.split('').join('-')}</b>?</p>`, ...o, why: `Each letter can be replaced by the number or symbol in its column: ${idx.map(i => `${letters[i]}=${nums[i]}/${syms[i]}`).join(', ')}.` };
  }

  /* ================= SPATIAL 1 (2D assembly with lettered edges; square-grid approximation) ================= */
  const key = (x, y) => x + ',' + y;
  function connected(cells) { if (!cells.length) return false; const S = new Set(cells.map(c => key(...c))); const seen = new Set([key(...cells[0])]); const st = [cells[0]];
    while (st.length) { const [x, y] = st.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const k = key(x + dx, y + dy); if (S.has(k) && !seen.has(k)) { seen.add(k); st.push([x + dx, y + dy]); } } } return seen.size === cells.length; }
  const norm = cells => { const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1])); return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  const rot = cells => cells.map(([x, y]) => [-y, x]);
  const canon = cells => { let c = cells, best = null; for (let i = 0; i < 4; i++) { const s = JSON.stringify(norm(c)); if (best === null || s < best) best = s; c = rot(c); } return best; };
  function polyomino(n) { const cells = [[0, 0]]; const S = new Set(['0,0']); while (cells.length < n) { const [x, y] = pick(cells); const [dx, dy] = pick([[1,0],[-1,0],[0,1],[0,-1]]); const k = key(x + dx, y + dy); if (!S.has(k) && Math.abs(x + dx) < 3 && Math.abs(y + dy) < 3) { S.add(k); cells.push([x + dx, y + dy]); } } return norm(cells); }
  function boundary(A, B) { // unit edges shared between piece A and B: return list of [x1,y1,x2,y2]
    const SB = new Set(B.map(c => key(...c))); const e = [];
    for (const [x, y] of A) { if (SB.has(key(x + 1, y))) e.push([x + 1, y, x + 1, y + 1]); if (SB.has(key(x - 1, y))) e.push([x, y, x, y + 1]); if (SB.has(key(x, y + 1))) e.push([x, y + 1, x + 1, y + 1]); if (SB.has(key(x, y - 1))) e.push([x, y, x + 1, y]); }
    return e; }
  function contiguous(edges) { if (!edges.length) return false; const vert = edges.every(e => e[0] === e[2]), hor = edges.every(e => e[1] === e[3]); if (!vert && !hor) return false;
    const v = edges.map(e => vert ? e[1] : e[0]).sort((a, b) => a - b); return v.every((x, i) => i === 0 || x === v[i - 1] + 1); }
  function svgShape(cells, labels = [], size = 26, color = '#3a5f8f') { // cells normalised; labels: [{x,y,txt}] in cell coords
    const S = new Set(cells.map(c => key(...c))); const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1; const pad = 14;
    let s = `<svg width="${w * size + 2 * pad}" height="${h * size + 2 * pad}" viewBox="0 0 ${w * size + 2 * pad} ${h * size + 2 * pad}">`;
    for (const [x, y] of cells) s += `<rect x="${pad + x * size}" y="${pad + y * size}" width="${size}" height="${size}" fill="${color}"/>`;
    for (const [x, y] of cells) { const X = pad + x * size, Y = pad + y * size; if (!S.has(key(x, y - 1))) s += `<line x1="${X}" y1="${Y}" x2="${X + size}" y2="${Y}" stroke="#fff" stroke-width="2"/>`; if (!S.has(key(x, y + 1))) s += `<line x1="${X}" y1="${Y + size}" x2="${X + size}" y2="${Y + size}" stroke="#fff" stroke-width="2"/>`; if (!S.has(key(x - 1, y))) s += `<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y + size}" stroke="#fff" stroke-width="2"/>`; if (!S.has(key(x + 1, y))) s += `<line x1="${X + size}" y1="${Y}" x2="${X + size}" y2="${Y + size}" stroke="#fff" stroke-width="2"/>`; }
    for (const l of labels) s += `<text x="${pad + l.x * size}" y="${pad + l.y * size + 4}" fill="#ffc857" font-weight="bold" font-size="14" text-anchor="middle">${l.t}</text>`;
    return s + '</svg>'; }
  function spatial1() {
    for (let tries = 0; tries < 200; tries++) {
      const shape = polyomino(rint(7, 9));
      const W = Math.max(...shape.map(c => c[0])) + 1, H = Math.max(...shape.map(c => c[1])) + 1;
      // first cut
      const vert = Math.random() < .5; const k = rint(1, (vert ? W : H) - 1);
      let pieces = [shape.filter(c => (vert ? c[0] : c[1]) < k), shape.filter(c => (vert ? c[0] : c[1]) >= k)];
      if (!pieces.every(connected)) continue;
      // optional second cut on the larger piece, perpendicular
      if (Math.random() < .6) { const big = pieces[0].length >= pieces[1].length ? 0 : 1; const P = pieces[big]; const ax = vert ? 1 : 0; const lo = Math.min(...P.map(c => c[ax])), hi = Math.max(...P.map(c => c[ax])); if (hi > lo) { const k2 = rint(lo + 1, hi); const a = P.filter(c => c[ax] < k2), b = P.filter(c => c[ax] >= k2); if (connected(a) && connected(b)) pieces = [...pieces.filter((_, i) => i !== big), a, b]; } }
      // label each touching pair with a letter; boundaries must be contiguous straight segments
      const letters = shuffle(['P','Q','R','S','T','X','Y','Z']); const labels = pieces.map(() => []); let ok = true, li = 0;
      for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) { const e = boundary(pieces[i], pieces[j]); if (!e.length) continue; if (!contiguous(e)) { ok = false; continue; } const t = letters[li++];
        const mx = (Math.min(...e.map(q => Math.min(q[0], q[2]))) + Math.max(...e.map(q => Math.max(q[0], q[2])))) / 2, my = (Math.min(...e.map(q => Math.min(q[1], q[3]))) + Math.max(...e.map(q => Math.max(q[1], q[3])))) / 2;
        labels[i].push({ x: mx, y: my, t }); labels[j].push({ x: mx, y: my, t }); }
      if (!ok || li < pieces.length - 1) continue;
      // rotate each piece randomly for display (labels rotate with it)
      const shown = pieces.map((p, i) => { const r = rint(0, 3);
        // rotating 90° about the origin: a cell [x,y] (occupying x..x+1, y..y+1) maps to [-y-1, x]; a point maps to [-y, x]
        let cells = p.map(c => [...c]); let lc = labels[i].map(l => [l.x, l.y, l.t]);
        for (let q = 0; q < r; q++) { cells = cells.map(([x, y]) => [-y - 1, x]); lc = lc.map(([x, y, t]) => [-y, x, t]); }
        const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1]));
        return svgShape(cells.map(([x, y]) => [x - mx, y - my]), lc.map(([x, y, t]) => ({ x: x - mx, y: y - my, t })), 24, '#2f5d8a'); });
      // options
      const C = canon(shape); const mirror = norm(shape.map(([x, y]) => [-x, y]));
      const cand = [mirror];
      for (let t = 0; t < 30 && cand.length < 8; t++) { const S = new Set(shape.map(c => key(...c))); const m = shape.map(c => [...c]);
        if (Math.random() < .5 && m.length > 4) { m.splice(rint(0, m.length - 1), 1); } else { const [x, y] = pick(m); const [dx, dy] = pick([[1,0],[-1,0],[0,1],[0,-1]]); if (!S.has(key(x + dx, y + dy))) m.push([x + dx, y + dy]); }
        if (connected(m)) cand.push(norm(m)); }
      const seen = new Set([C]); const distract = [];
      for (const d of shuffle(cand)) { const c = canon(d); if (!seen.has(c)) { seen.add(c); distract.push(d); } if (distract.length === 4) break; }
      if (distract.length < 4) continue;
      const showRot = s => { let c = s; for (let q = rint(0, 3); q > 0; q--) c = c.map(([x, y]) => [-y - 1, x]); return norm(c); };
      const all = shuffle([{ s: shape, ok: true }, ...distract.map(s => ({ s, ok: false }))]);
      return { stem: `<p>Join the pieces so that edges with the <b>same letter</b> meet. Which shape is formed?</p><div class="row" style="gap:18px;justify-content:center">${shown.join('')}</div>`,
        options: all.map(o => svgShape(showRot(o.s), [], 18, '#555f70')), answer: all.findIndex(o => o.ok), why: 'Match each lettered edge to its partner, then compare the outline. Watch for mirror images and shapes with one square added or missing.' };
    }
    return spatial1();
  }

  /* ================= SPATIAL 2 (3D block objects with a dot on one corner; isometric) ================= */
  const R90 = { x: ([a, b, c]) => [a, -c, b], y: ([a, b, c]) => [c, b, -a], z: ([a, b, c]) => [-b, a, c] };
  const ROTS = (() => { const seen = new Set(), out = []; const id = p => p;
    const compose = (f, g) => p => g(f(p));
    const fs = [id]; for (let i = 0; i < fs.length && out.length < 24; i++) { const f = fs[i]; const sig = JSON.stringify([[1,2,3],[4,5,6]].map(f)); if (seen.has(sig)) continue; seen.add(sig); out.push(f); for (const r of Object.values(R90)) fs.push(compose(f, r)); }
    return out; })();
  function polycube(n) { const c = [[0,0,0]]; const S = new Set(['0,0,0']); while (c.length < n) { const [x, y, z] = pick(c); const d = pick([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]); const p = [x + d[0], y + d[1], z + d[2]]; const k = p.join(); if (!S.has(k)) { S.add(k); c.push(p); } } return c; }
  // objects: {cubes:[[x,y,z]], dot:[vx,vy,vz]} where cube occupies [x,x+1]^3 and dot is a lattice vertex
  function applyRot(o, f) {
    // rotate the cube CENTRES and the dot vertex, then convert centres back to min-corners
    const centres = o.cubes.map(([x, y, z]) => f([x + .5, y + .5, z + .5]));
    const dot = f(o.dot);
    const cubes = centres.map(([x, y, z]) => [x - .5, y - .5, z - .5]);
    const mn = [0, 1, 2].map(i => Math.min(...cubes.map(c => c[i])));
    return { cubes: cubes.map(c => c.map((v, i) => Math.round(v - mn[i]))), dot: dot.map((v, i) => Math.round(v - mn[i])) };
  }
  const objKey = o => JSON.stringify([o.cubes.map(c => c.join()).sort(), o.dot.join()]);
  const objCanon = o => ROTS.map(f => objKey(applyRot(o, f))).sort()[0];
  function dotVisible(o) { const S = new Set(o.cubes.map(c => c.join())); const [vx, vy, vz] = o.dot;
    // vertex must belong to a cube
    let touches = false; for (const c of o.cubes) if (vx >= c[0] && vx <= c[0] + 1 && vy >= c[1] && vy <= c[1] + 1 && vz >= c[2] && vz <= c[2] + 1) touches = true; if (!touches) return false;
    for (let t = 0.05; t < 8; t += 0.1) { const p = [vx + t, vy + t, vz + t].map(Math.floor).join(); if (S.has(p)) return false; } return true; }
  function svgObj(o, s = 22) {
    const P = ([x, y, z]) => [(x - y) * s * 0.866, (x + y) * s * 0.5 - z * s];
    const S = new Set(o.cubes.map(c => c.join())); const has = (x, y, z) => S.has([x, y, z].join());
    const faces = []; const cubes = [...o.cubes].sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]) || a[2] - b[2]);
    for (const [x, y, z] of cubes) {
      if (!has(x, y, z + 1)) faces.push({ pts: [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c: '#9fb8d6' });
      if (!has(x + 1, y, z)) faces.push({ pts: [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], c: '#5d7da6' });
      if (!has(x, y + 1, z)) faces.push({ pts: [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c: '#3c5878' }); }
    const all = faces.flatMap(f => f.pts.map(P)).concat([P(o.dot)]); const mnx = Math.min(...all.map(p => p[0])) - 8, mny = Math.min(...all.map(p => p[1])) - 8, mxx = Math.max(...all.map(p => p[0])) + 8, mxy = Math.max(...all.map(p => p[1])) + 8;
    let svg = `<svg width="${mxx - mnx}" height="${mxy - mny}" viewBox="${mnx} ${mny} ${mxx - mnx} ${mxy - mny}">`;
    for (const f of faces) svg += `<polygon points="${f.pts.map(P).map(p => p.join(',')).join(' ')}" fill="${f.c}" stroke="#0a101a" stroke-width="1.2"/>`;
    const d = P(o.dot); return svg + `<circle cx="${d[0]}" cy="${d[1]}" r="4.5" fill="#ff4d4d" stroke="#fff" stroke-width="1"/></svg>`; }
  function makeObj() { for (;;) { const cubes = polycube(rint(3, 5)).map(c => c.map(v => v + 3)); const mn = [0, 1, 2].map(i => Math.min(...cubes.map(c => c[i]))); const cs = cubes.map(c => c.map((v, i) => v - mn[i]));
      const c = pick(cs); const dot = [c[0] + rint(0, 1), c[1] + rint(0, 1), c[2] + rint(0, 1)]; const o = { cubes: cs, dot };
      if (ROTS.some(f => dotVisible(applyRot(o, f)))) return o; } }
  function visibleRot(o) { for (const f of shuffle(ROTS)) { const r = applyRot(o, f); if (dotVisible(r)) return r; } return null; }
  function variantDot(o) { const C = objCanon(o); for (let t = 0; t < 40; t++) { const c = pick(o.cubes); const v = { cubes: o.cubes, dot: [c[0] + rint(0, 1), c[1] + rint(0, 1), c[2] + rint(0, 1)] }; if (objCanon(v) !== C) { const r = visibleRot(v); if (r) return r; } } return null; }
  function variantMirror(o) { const m = { cubes: o.cubes.map(([x, y, z]) => [-x - 1, y, z]), dot: [-o.dot[0], o.dot[1], o.dot[2]] }; const mn = [0, 1, 2].map(i => Math.min(...m.cubes.map(c => c[i]))); const n = { cubes: m.cubes.map(c => c.map((v, i) => v - mn[i])), dot: m.dot.map((v, i) => v - mn[i]) }; return objCanon(n) !== objCanon(o) ? visibleRot(n) : null; }
  function spatial2() {
    for (let t = 0; t < 50; t++) {
      const A = makeObj(), B = makeObj(); const mA = visibleRot(A), mB = visibleRot(B); if (!mA || !mB) continue;
      const good = [visibleRot(A), visibleRot(B)]; const bad = [];
      for (let k = 0; k < 20 && bad.length < 4; k++) { const which = rint(0, 1); const src = which ? B : A; const v = Math.random() < .7 ? variantDot(src) : variantMirror(src); if (!v) continue; const pair = which ? [visibleRot(A), v] : [v, visibleRot(B)]; if (pair.every(Boolean)) bad.push(pair); }
      if (bad.length < 4) continue;
      const pairSvg = p => `<div class="row" style="gap:10px;justify-content:center">${svgObj(p[0], 16)}${svgObj(p[1], 16)}</div>`;
      const all = shuffle([{ p: good, ok: true }, ...bad.map(p => ({ p, ok: false }))]);
      return { stem: `<p>Each object below has a <b style="color:#ff4d4d">dot</b> on one corner. In which option have <b>both</b> objects only been turned, with the dots still on the same corners?</p><div class="row" style="gap:30px;justify-content:center">${svgObj(mA)}${svgObj(mB)}</div>`,
        options: all.map(o => pairSvg(o.p)), answer: all.findIndex(o => o.ok), why: 'Pick a distinctive feature of each object, such as an end or a branch, and track where the dot sits relative to it. Wrong options move a dot to another corner, or show a mirror image.' };
    }
    return spatial2();
  }

  /* ================= ELECTRICAL ================= */
  const sym = {
    cell: (x, y) => `<line x1="${x - 4}" y1="${y - 14}" x2="${x - 4}" y2="${y + 14}" stroke="#fff" stroke-width="2"/><line x1="${x + 4}" y1="${y - 8}" x2="${x + 4}" y2="${y + 8}" stroke="#fff" stroke-width="4"/>`,
    bulb: (x, y, l) => `<circle cx="${x}" cy="${y}" r="11" fill="#0a101a" stroke="#fff" stroke-width="2"/><line x1="${x - 8}" y1="${y - 8}" x2="${x + 8}" y2="${y + 8}" stroke="#fff"/><line x1="${x - 8}" y1="${y + 8}" x2="${x + 8}" y2="${y - 8}" stroke="#fff"/><text x="${x}" y="${y - 16}" fill="#ffc857" font-size="12" text-anchor="middle">${l}</text>`,
    res: (x, y, l) => `<rect x="${x - 16}" y="${y - 7}" width="32" height="14" fill="#0a101a" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y - 12}" fill="#ffc857" font-size="12" text-anchor="middle">${l}</text>`,
    swOpen: (x, y, l) => `<circle cx="${x - 12}" cy="${y}" r="3" fill="#fff"/><circle cx="${x + 12}" cy="${y}" r="3" fill="#fff"/><line x1="${x - 12}" y1="${y}" x2="${x + 10}" y2="${y - 12}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y - 16}" fill="#ffc857" font-size="12" text-anchor="middle">${l}</text>`,
    swClosed: (x, y, l) => `<circle cx="${x - 12}" cy="${y}" r="3" fill="#fff"/><circle cx="${x + 12}" cy="${y}" r="3" fill="#fff"/><line x1="${x - 12}" y1="${y}" x2="${x + 12}" y2="${y}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y - 16}" fill="#ffc857" font-size="12" text-anchor="middle">${l}</text>`
  };
  const gap = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#0a101a" stroke-width="6"/>`;
  function elecParallelSwitches() {
    // battery on left; three parallel branches, each: switch + bulb; plus a main switch in series
    const n = 3, top = 30, bot = 230, W = 440, H = 250; const states = Array.from({ length: n }, () => Math.random() < .5); const main = Math.random() < .75;
    const xs = [0, 1, 2].map(i => 200 + i * 80), xr = xs[n - 1]; const mid = (top + bot) / 2;
    const wire = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="2"/>`;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:100%">`;
    // left side: battery in the vertical wire
    s += wire(40, top, 40, mid - 6) + wire(40, mid + 6, 40, bot);
    s += `<line x1="26" y1="${mid - 4}" x2="54" y2="${mid - 4}" stroke="#fff" stroke-width="2"/><line x1="32" y1="${mid + 4}" x2="48" y2="${mid + 4}" stroke="#fff" stroke-width="4"/><text x="60" y="${mid + 4}" fill="#93a4bb" font-size="11">battery</text>`;
    // top wire with main switch S
    s += wire(40, top, 108, top) + wire(132, top, xr, top) + (main ? sym.swClosed(120, top, 'S') : sym.swOpen(120, top, 'S'));
    s += wire(40, bot, xr, bot);
    xs.forEach((x, i) => { const ys = 80, yb = 170;
      s += wire(x, top, x, ys - 12) + wire(x, ys + 12, x, yb - 11) + wire(x, yb + 11, x, bot);
      s += states[i] ? `<line x1="${x}" y1="${ys - 12}" x2="${x}" y2="${ys + 12}" stroke="#fff" stroke-width="2"/>` : `<line x1="${x}" y1="${ys - 12}" x2="${x + 12}" y2="${ys + 9}" stroke="#fff" stroke-width="2"/>`;
      s += `<circle cx="${x}" cy="${ys - 12}" r="3" fill="#fff"/><circle cx="${x}" cy="${ys + 12}" r="3" fill="#fff"/><text x="${x + 16}" y="${ys + 4}" fill="#ffc857" font-size="12">S${i + 1}</text>`;
      s += `<circle cx="${x}" cy="${yb}" r="11" fill="#0a101a" stroke="#fff" stroke-width="2"/><line x1="${x - 8}" y1="${yb - 8}" x2="${x + 8}" y2="${yb + 8}" stroke="#fff"/><line x1="${x - 8}" y1="${yb + 8}" x2="${x + 8}" y2="${yb - 8}" stroke="#fff"/><text x="${x + 15}" y="${yb + 4}" fill="#ffc857" font-size="12">B${i + 1}</text>`; });
    s += '</svg>';
    const lit = main ? states.map((v, i) => v ? `B${i + 1}` : null).filter(Boolean) : [];
    const fmt = a => a.length ? a.join(' and ') : 'None';
    const correct = fmt(lit);
    const pool = ['B1','B2','B3','B1 and B2','B2 and B3','B1 and B3','B1 and B2 and B3','None'];
    const o = opts(correct, pool);
    return { stem: `<p>Switches are shown as drawn (open or closed). Which bulbs are lit?</p>${s}`, ...o, why: main ? `Main switch S is closed. A bulb lights only if its own branch switch is closed: ${correct}.` : 'Main switch S is open, so no current flows anywhere: None.' };
  }
  function elecOhm() {
    const t = pick(['V','I','R']); const I = pick([0.5,1,1.5,2,2.5,3,4,5]), R = pick([2,3,4,5,6,8,10,12,20]); const V = I * R;
    if (t === 'V') return { stem: `<p>A current of <b>${I} A</b> flows through a <b>${R} Ω</b> resistor. What is the voltage across it?</p>`, ...opts(V, [I / R, R / I, V * 2, V + R].map(x => +x.toFixed(2)), 5, x => x + ' V'), why: `V = I × R = ${I} × ${R} = ${V} V.` };
    if (t === 'I') return { stem: `<p>A <b>${V} V</b> supply is connected across a <b>${R} Ω</b> resistor. What current flows?</p>`, ...opts(I, [V * R, R / V, I * 2, I + 1].map(x => +x.toFixed(2)), 5, x => x + ' A'), why: `I = V ÷ R = ${V} ÷ ${R} = ${I} A.` };
    return { stem: `<p>A <b>${V} V</b> supply drives <b>${I} A</b> through a component. What is its resistance?</p>`, ...opts(R, [V * I, I / V, R * 2, R + 2].map(x => +x.toFixed(2)), 5, x => x + ' Ω'), why: `R = V ÷ I = ${V} ÷ ${I} = ${R} Ω.` };
  }
  function elecResist() {
    if (Math.random() < .5) { const rs = Array.from({ length: rint(2, 3) }, () => pick([2,3,4,5,6,10])); const t = rs.reduce((a, b) => a + b, 0);
      return { stem: `<p>Resistors of ${rs.map(r => r + ' Ω').join(', ')} are connected <b>in series</b>. Total resistance?</p>`, ...opts(t, [Math.max(...rs), t * 2, t - 1, +(1 / rs.reduce((a, b) => a + 1 / b, 0)).toFixed(2)], 5, x => x + ' Ω'), why: `In series, resistances add: ${t} Ω.` }; }
    const pairs = [[6,3,2],[4,4,2],[12,6,4],[10,10,5],[20,5,4],[12,4,3],[8,8,4]]; const [a, b, r] = pick(pairs);
    return { stem: `<p>A <b>${a} Ω</b> and a <b>${b} Ω</b> resistor are connected <b>in parallel</b>. Total resistance?</p>`, ...opts(r, [a + b, (a + b) / 2, Math.min(a, b), r + 1], 5, x => x + ' Ω'), why: `Parallel: (a×b)/(a+b) = ${a * b}/${a + b} = ${r} Ω. It is always less than the smallest branch.` };
  }
  function elecBranch() {
    const parallel = Math.random() < .65; const rs = shuffle([pick([5,10]), pick([20,30]), pick([40,50]), pick([60,80])]);
    const lbl = ['A','B','C','D'];
    if (parallel) { const mi = rs.indexOf(Math.min(...rs)); const options = [...lbl, 'All the same'];
      return { stem: `<p>Four loads are connected <b>in parallel</b> across the same battery: A = ${rs[0]} Ω, B = ${rs[1]} Ω, C = ${rs[2]} Ω, D = ${rs[3]} Ω. Which branch carries the <b>most current</b>?</p>`, options, answer: mi, why: 'In parallel each branch has the same voltage, so I = V/R is largest where R is smallest.' }; }
    const options = [...lbl, 'All the same'];
    return { stem: `<p>Four resistors A = ${rs[0]} Ω, B = ${rs[1]} Ω, C = ${rs[2]} Ω and D = ${rs[3]} Ω are connected <b>in series</b>. Which carries the <b>most current</b>?</p>`, options, answer: 4, why: 'In a series circuit the same current flows through every component.' };
  }
  function elecSymbol() {
    const items = [
      ['Cell', `<svg width="80" height="50">${sym.cell(40, 25)}<line x1="10" y1="25" x2="36" y2="25" stroke="#fff" stroke-width="2"/><line x1="44" y1="25" x2="70" y2="25" stroke="#fff" stroke-width="2"/></svg>`],
      ['Lamp (bulb)', `<svg width="80" height="50"><line x1="5" y1="25" x2="75" y2="25" stroke="#fff" stroke-width="2"/>${sym.bulb(40, 25, '')}</svg>`],
      ['Resistor', `<svg width="80" height="50"><line x1="5" y1="25" x2="75" y2="25" stroke="#fff" stroke-width="2"/>${sym.res(40, 25, '')}</svg>`],
      ['Open switch', `<svg width="80" height="50"><line x1="5" y1="30" x2="28" y2="30" stroke="#fff" stroke-width="2"/><line x1="52" y1="30" x2="75" y2="30" stroke="#fff" stroke-width="2"/>${sym.swOpen(40, 30, '')}</svg>`],
      ['Fuse', `<svg width="80" height="50"><line x1="5" y1="25" x2="75" y2="25" stroke="#fff" stroke-width="2"/><rect x="24" y="18" width="32" height="14" fill="none" stroke="#fff" stroke-width="2"/></svg>`],
      ['Diode', `<svg width="80" height="50"><line x1="5" y1="25" x2="75" y2="25" stroke="#fff" stroke-width="2"/><polygon points="30,13 30,37 50,25" fill="#fff"/><line x1="50" y1="13" x2="50" y2="37" stroke="#fff" stroke-width="3"/></svg>`],
      ['Ammeter', `<svg width="80" height="50"><line x1="5" y1="25" x2="75" y2="25" stroke="#fff" stroke-width="2"/><circle cx="40" cy="25" r="13" fill="#0a101a" stroke="#fff" stroke-width="2"/><text x="40" y="30" fill="#fff" font-size="14" text-anchor="middle">A</text></svg>`],
      ['Voltmeter', `<svg width="80" height="50"><line x1="5" y1="25" x2="75" y2="25" stroke="#fff" stroke-width="2"/><circle cx="40" cy="25" r="13" fill="#0a101a" stroke="#fff" stroke-width="2"/><text x="40" y="30" fill="#fff" font-size="14" text-anchor="middle">V</text></svg>`],
      ['Earth', `<svg width="80" height="50"><line x1="40" y1="5" x2="40" y2="22" stroke="#fff" stroke-width="2"/><line x1="24" y1="22" x2="56" y2="22" stroke="#fff" stroke-width="2"/><line x1="30" y1="29" x2="50" y2="29" stroke="#fff" stroke-width="2"/><line x1="36" y1="36" x2="44" y2="36" stroke="#fff" stroke-width="2"/></svg>`]
    ];
    const [name, svg] = pick(items); const o = opts(name, items.map(i => i[0]));
    return { stem: `<p>What does this circuit symbol represent?</p><div class="center">${svg}</div>`, ...o, why: `The symbol is a ${name.toLowerCase()}.` };
  }
  function elecPower() {
    const t = pick(['p','fuse']);
    if (t === 'p') { const V = pick([6,12,24,230]), I = pick([0.5,2,3,5,10]); const P = V * I;
      return { stem: `<p>A device draws <b>${I} A</b> from a <b>${V} V</b> supply. What power does it use?</p>`, ...opts(P, [V / I, P / 2, P * 2, V + I].map(x => +x.toFixed(1)), 5, x => x + ' W'), why: `P = V × I = ${V} × ${I} = ${P} W.` }; }
    const P = pick([500,700,1000,2000,2500,2800]); const I = P / 230; const fuse = [3,5,13].find(f => f >= I) || 13;
    return { stem: `<p>A <b>${P} W</b> appliance runs on the <b>230 V</b> mains. Which is the most suitable fuse? (Choose the lowest rating above the working current.)</p>`, options: ['1 A','3 A','5 A','13 A','30 A'], answer: ['1 A','3 A','5 A','13 A','30 A'].indexOf(fuse + ' A'), why: `I = P ÷ V = ${P} ÷ 230 ≈ ${I.toFixed(1)} A, so a ${fuse} A fuse.` };
  }
  function elecMeters() {
    const q = pick([
      ['How must an ammeter be connected to measure the current through a lamp?', 'In series with the lamp', ['In parallel with the lamp','Across the battery','In series with the battery only, never the lamp','It does not matter'], 'An ammeter measures the current passing through it, so it goes in series.'],
      ['How must a voltmeter be connected to measure the voltage across a resistor?', 'In parallel with the resistor', ['In series with the resistor','In series with the battery','Between the battery and the switch','It does not matter'], 'A voltmeter measures the potential difference between two points, so it goes in parallel.'],
      ['Two identical lamps are in series with a battery. One lamp blows. What happens to the other?', 'It goes out', ['It gets brighter','It stays the same','It gets dimmer but stays on','It flickers'], 'A series circuit has one path, so a break stops all current.'],
      ['Two identical lamps are in parallel with a battery. One lamp blows. What happens to the other?', 'It stays the same', ['It goes out','It gets brighter','It gets dimmer','It flickers'], 'Each parallel branch gets the full battery voltage independently.'],
      ['What is the purpose of a fuse?', 'To break the circuit if the current is too high', ['To store charge','To increase the voltage','To keep the current constant','To convert AC to DC'], 'The fuse wire melts when the current exceeds its rating.']
    ]);
    const o = opts(q[1], q[2]); return { stem: `<p>${q[0]}</p>`, ...o, why: q[3] };
  }
  const electrical = () => pick([elecParallelSwitches, elecParallelSwitches, elecOhm, elecResist, elecBranch, elecSymbol, elecPower, elecMeters])();

  /* ================= MECHANICAL (3 options per research/006) ================= */
  function gearSvg(gs, arrowFirst) { // gs: [{x,y,r}]
    let s = `<svg viewBox="0 0 460 200" width="460" style="max-width:100%">`;
    gs.forEach((g, i) => { const teeth = Math.round(g.r / 4); for (let k = 0; k < teeth; k++) { const a = k / teeth * Math.PI * 2; s += `<line x1="${g.x + Math.cos(a) * g.r}" y1="${g.y + Math.sin(a) * g.r}" x2="${g.x + Math.cos(a) * (g.r + 6)}" y2="${g.y + Math.sin(a) * (g.r + 6)}" stroke="#93a4bb" stroke-width="4"/>`; }
      s += `<circle cx="${g.x}" cy="${g.y}" r="${g.r}" fill="#2f5d8a" stroke="#fff" stroke-width="2"/><circle cx="${g.x}" cy="${g.y}" r="3" fill="#fff"/><text x="${g.x}" y="${g.y + g.r + 22}" fill="#ffc857" font-size="14" text-anchor="middle">${g.l}</text>`; });
    if (arrowFirst) { const g = gs[0]; s += `<path d="M ${g.x - g.r * 0.6} ${g.y - g.r * 0.6} A ${g.r * 0.85} ${g.r * 0.85} 0 0 1 ${g.x + g.r * 0.6} ${g.y - g.r * 0.6}" stroke="#ff4d4d" stroke-width="3" fill="none" marker-end="url(#ah)"/>`; }
    return s + `<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ff4d4d"/></marker></defs></svg>`;
  }
  function mechGearDir() {
    const jam = Math.random() < .2;
    if (jam) { const gs = [{ x: 150, y: 80, r: 40, l: 'A' }, { x: 240, y: 80, r: 40, l: 'B' }, { x: 195, y: 158, r: 40, l: 'C' }];
      return { stem: `<p>Gear A is turned clockwise (red arrow). Which way does gear C turn?</p>${gearSvg(gs, true)}`, options: ['Clockwise','Anticlockwise','It cannot turn'], answer: 2, why: 'Three gears meshing in a loop each try to turn the next the opposite way. An odd loop locks solid.' }; }
    const n = rint(3, 5); const rs = Array.from({ length: n }, () => rint(22, 38)); const gs = []; let x = 40;
    rs.forEach((r, i) => { x += i ? rs[i - 1] + r + 6 : r; gs.push({ x, y: 95, r, l: String.fromCharCode(65 + i) }); });
    const last = gs[n - 1].l; const cw = (n - 1) % 2 === 0;
    return { stem: `<p>Gear A turns clockwise. Which way does gear <b>${last}</b> turn?</p>${gearSvg(gs, true)}`, options: ['Clockwise','Anticlockwise','It cannot turn'], answer: cw ? 0 : 1, why: `Each meshing gear reverses direction. ${last} is ${n - 1} step${n > 2 ? 's' : ''} from A, so it turns ${cw ? 'clockwise' : 'anticlockwise'}.` };
  }
  function mechGearSpeed() {
    const rA = rint(20, 60), rB = rint(20, 60); if (Math.abs(rA - rB) < 8 && Math.random() < .7) return mechGearSpeed();
    const same = Math.abs(rA - rB) < 3; const gs = [{ x: 60 + rA, y: 100, r: rA, l: 'A' }, { x: 60 + 2 * rA + rB + 6, y: 100, r: rB, l: 'B' }];
    return { stem: `<p>Gears A and B mesh. Which gear makes <b>more turns</b> per minute?</p>${gearSvg(gs, false)}`, options: ['A','B','Both the same'], answer: same ? 2 : (rA < rB ? 0 : 1), why: 'Meshing gears move the same number of teeth past each other, so the smaller gear turns more times.' };
  }
  function mechLever() {
    const wA = pick([10,20,30,40]), dA = pick([1,2,3,4]), wB = pick([10,20,30,40]), dB = pick([1,2,3,4]); const mA = wA * dA, mB = wB * dB;
    const s = `<svg viewBox="0 0 460 150" width="460" style="max-width:100%"><polygon points="230,100 215,130 245,130" fill="#93a4bb"/><line x1="30" y1="100" x2="430" y2="100" stroke="#fff" stroke-width="5"/>${[1,2,3,4].map(i => `<line x1="${230 - i * 45}" y1="95" x2="${230 - i * 45}" y2="105" stroke="#0a101a"/><line x1="${230 + i * 45}" y1="95" x2="${230 + i * 45}" y2="105" stroke="#0a101a"/>`).join('')}<rect x="${230 - dA * 45 - 18}" y="64" width="36" height="34" fill="#2f5d8a" stroke="#fff"/><text x="${230 - dA * 45}" y="86" fill="#fff" font-size="12" text-anchor="middle">${wA} kg</text><rect x="${230 + dB * 45 - 18}" y="64" width="36" height="34" fill="#8a5a2b" stroke="#fff"/><text x="${230 + dB * 45}" y="86" fill="#fff" font-size="12" text-anchor="middle">${wB} kg</text><text x="60" y="140" fill="#ffc857">A side</text><text x="360" y="140" fill="#ffc857">B side</text></svg>`;
    return { stem: `<p>The beam is pivoted at the centre, and the marks are equally spaced. Which way will it tip?</p>${s}`, options: ['Down on side A','Down on side B','It balances'], answer: mA > mB ? 0 : mA < mB ? 1 : 2, why: `Moments: A = ${wA} × ${dA} = ${mA}; B = ${wB} × ${dB} = ${mB}. The larger moment goes down.` };
  }
  function mechPulley() {
    const nA = pick([1,2,3,4]), nB = pick([1,2,3,4]); const load = pick([40,60,120]);
    const draw = (x, n, l) => { let s = `<line x1="${x - 40}" y1="20" x2="${x + 40}" y2="20" stroke="#93a4bb" stroke-width="6"/>`; for (let i = 0; i < n; i++) { const xx = x - 25 + i * (50 / Math.max(1, n - 1 || 1)); s += `<line x1="${n === 1 ? x : xx}" y1="20" x2="${n === 1 ? x : xx}" y2="110" stroke="#fff" stroke-width="2"/>`; } s += `<rect x="${x - 25}" y="110" width="50" height="30" fill="#2f5d8a" stroke="#fff"/><text x="${x}" y="130" fill="#fff" font-size="12" text-anchor="middle">${load} kg</text><text x="${x}" y="160" fill="#ffc857" text-anchor="middle">${l}: ${n} rope${n > 1 ? 's' : ''} support the load</text>`; return s; };
    const s = `<svg viewBox="0 0 460 170" width="460" style="max-width:100%">${draw(120, nA, 'A')}${draw(340, nB, 'B')}</svg>`;
    return { stem: `<p>Two pulley systems lift identical loads. Ignoring friction, which needs the <b>smaller pulling force</b>?</p>${s}`, options: ['A','B','Both the same'], answer: nA > nB ? 0 : nA < nB ? 1 : 2, why: `The effort is roughly the load divided by the number of supporting ropes: A ≈ ${load}/${nA}, B ≈ ${load}/${nB}.` };
  }
  function mechConcept() {
    const q = pick([
      ['Two identical springs hang <b>side by side (in parallel)</b> and share a load (A), or hang <b>one below the other (in series)</b> with the same load (B). Which arrangement stretches further in total?', ['A','B','Both the same'], 1, 'In series each spring carries the full load and the stretches add. In parallel the load is shared.'],
      ['A door handle is fitted near the hinge (A) or at the edge far from the hinge (B). Where is less force needed to open the door?', ['A','B','Both the same'], 1, 'Moment = force × distance from the pivot. A longer distance needs less force.'],
      ['Two pulleys are joined by an <b>open belt</b>. If the left pulley turns clockwise, the right pulley turns…', ['Clockwise','Anticlockwise','It cannot turn'], 0, 'An open (uncrossed) belt keeps the same direction. A crossed belt reverses it.'],
      ['Two pulleys are joined by a <b>crossed belt</b>. If the left pulley turns clockwise, the right pulley turns…', ['Clockwise','Anticlockwise','It cannot turn'], 1, 'A crossed belt reverses the direction.'],
      ['The same force is applied to a small piston (A) and a large piston (B) in two separate hydraulic cylinders. Which produces the higher fluid pressure?', ['A','B','Both the same'], 0, 'Pressure = force ÷ area, so the smaller area gives the higher pressure.'],
      ['A wheelbarrow carries a load placed near the wheel (A) or near the handles (B). Where is the load easier to lift?', ['A','B','Both the same'], 0, 'With the load nearer the pivot (the wheel), its moment is smaller, so less effort is needed at the handles.']
    ]);
    return { stem: `<p>${q[0]}</p>`, options: q[1], answer: q[2], why: q[3] };
  }
  const mechanical = () => pick([mechGearDir, mechGearDir, mechGearSpeed, mechLever, mechLever, mechPulley, mechConcept])();

  /* ================= PART DEFINITIONS (research/006 majority figures) ================= */
  const PARTS = [
    { id: 'verbal', name: 'Verbal Reasoning', q: 20, min: 15, gen: () => Array.from({ length: 20 }, verbal), alt: 'All sources: 20 q / 15 min. Item style is disputed (passages vs logic puzzles); this uses the logic style described by daapractice and cogniprep.' },
    { id: 'num1', name: 'Numerical Reasoning 1', q: 12, min: 4, gen: () => Array.from({ length: 12 }, num1), alt: 'All sources: 12 q / 4 min.' },
    { id: 'num2', name: 'Numerical Reasoning 2', q: 15, min: 11, gen: num2Set, alt: 'All sources: 15 q / 11 min. Data split into 3 scenarios of 5 questions.' },
    { id: 'work', name: 'Work Rate', q: 20, min: 4, gen: () => Array.from({ length: 20 }, workrate), alt: 'All sources: 20 q / 4 min.' },
    { id: 'sp1', name: 'Spatial Reasoning 1', q: 10, min: 4, gen: () => Array.from({ length: 10 }, spatial1), alt: 'All sources: 10 q / 4 min. Real pieces are irregular shapes; this version builds them from squares.' },
    { id: 'sp2', name: 'Spatial Reasoning 2', q: 10, min: 3, gen: () => Array.from({ length: 10 }, spatial2), alt: '10 q / 3 min (4 sources) vs 4 min (daapractice).' },
    { id: 'elec', name: 'Electrical Comprehension', q: 22, min: 15, gen: () => Array.from({ length: 22 }, electrical), alt: '22 q / 15 min (4 sources) vs 21 q / 11 min (how2become, militaryaptitudetests).' },
    { id: 'mech', name: 'Mechanical Comprehension', q: 19, min: 13, gen: () => Array.from({ length: 19 }, mechanical), alt: '19 q / 13 min (4 sources) vs 20 q / 10 min. Usually 3 options (A / B / same).' }
  ];
  return { PARTS, L };
})();
