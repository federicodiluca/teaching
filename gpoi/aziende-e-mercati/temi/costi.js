/* Azienda e costi (GPOI): giochi ad hoc sui costi. Solo definizioni: va caricato dopo assets/giochi.js.
   - costiLab(el, etichetta): un'attività vera (pizzeria, forno, stamperia, app) con costi fissi, costo variabile
     unitario e prezzo. Con il cursore si sceglie la quantità: il grafico mostra CF, CT e ricavi, e si leggono
     costo variabile, costo medio e profitto. Tre obiettivi per attività.
   Gli stili sono in assets/giochi.css (sezione "costi"). */
const CO_ATT = [
  { n: '🍕 La pizzeria', u: 'pizze al mese', cf: 3000, cv: 2.5, p: 8, max: 1500, step: 10, voci: 'affitto, stipendi, forno (fissi); farina, mozzarella, gas (variabili)' },
  { n: '🥖 Il forno', u: 'pagnotte al mese', cf: 1500, cv: 0.8, p: 2.5, max: 2000, step: 10, voci: 'affitto e mutuo del forno (fissi); farina, lievito, energia (variabili)' },
  { n: '👕 La stamperia', u: 'magliette al mese', cf: 2000, cv: 6, p: 15, max: 600, step: 5, voci: 'affitto e macchina da stampa (fissi); magliette vergini e inchiostro (variabili)' },
  { n: '📱 L\'app in abbonamento', u: 'abbonati al mese', cf: 12000, cv: 1, p: 5, max: 6000, step: 50, voci: 'stipendi degli sviluppatori (fissi); server e assistenza per ogni abbonato (variabili)' }
];
function costiLab(el, label = 'Il conto dei costi') {
  const st = stat(label);
  let A, q, ob, fatti, finito, last = -1;
  el.innerHTML = `<div class="card colab">${turn()}<h3 class="co-n"></h3><p class="co-voci"></p><ul class="sk-ob co-ob"></ul>
   <svg class="co-svg" viewBox="0 0 640 260" role="img" aria-label="Grafico di costi fissi, costo totale e ricavi al variare della quantità"></svg>
   <label class="co-cur"><span>Quantità: <b class="co-qv"></b> <span class="co-u"></span></span><input type="range" class="co-r"></label>
   <div class="co-num"></div><p class="msg"></p><div class="row"><button class="btn sec co-alt">Un'altra attività</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.colab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Attività completate: ${st.ok} su ${st.tot}`;
  const e = v => v.toLocaleString('it-IT', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  function disegna() {
    const ymax = Math.max(A.p * A.max, A.cf + A.cv * A.max) * 1.08, X = v => 50 + v / A.max * 570, Y = v => 230 - v / ymax * 210;
    const cv = A.cv * q, ct = A.cf + cv, r = A.p * q, pr = r - ct, cm = q ? ct / q : 0;
    let s = `<line x1="50" y1="230" x2="625" y2="230" class="co-ax"/><line x1="50" y1="15" x2="50" y2="230" class="co-ax"/>`;
    for (let k = 0; k <= 4; k++) { const v = ymax / 4.32 * k; s += `<text x="44" y="${Y(v) + 4}" class="co-t" text-anchor="end">${Math.round(v / 100) * 100 >= 1000 ? (Math.round(v / 100) / 10).toLocaleString('it-IT') + 'k' : Math.round(v)}</text>`; }
    const be = A.cf / (A.p - A.cv);
    if (be <= A.max) s += `<polygon points="${X(be)},${Y(A.p * be)} ${X(A.max)},${Y(A.p * A.max)} ${X(A.max)},${Y(A.cf + A.cv * A.max)}" class="co-utile"/><polygon points="${X(0)},${Y(0)} ${X(be)},${Y(A.p * be)} ${X(0)},${Y(A.cf)}" class="co-perd"/>`;
    s += `<line x1="${X(0)}" y1="${Y(A.cf)}" x2="${X(A.max)}" y2="${Y(A.cf)}" class="co-cf"/><line x1="${X(0)}" y1="${Y(A.cf)}" x2="${X(A.max)}" y2="${Y(A.cf + A.cv * A.max)}" class="co-ct"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(A.max)}" y2="${Y(A.p * A.max)}" class="co-ric"/>`;
    s += `<text x="${X(A.max) - 4}" y="${Y(A.cf) + 14}" class="co-t cf" text-anchor="end">costi fissi</text><text x="${X(A.max) - 4}" y="${Y(A.cf + A.cv * A.max) - 8}" class="co-t ct" text-anchor="end">costo totale</text><text x="${X(A.max) - 4}" y="${Y(A.p * A.max) - 6}" class="co-t rr" text-anchor="end">ricavi</text>`;
    s += `<line x1="${X(q)}" y1="15" x2="${X(q)}" y2="230" class="co-q"/><line x1="${X(q)}" y1="${Y(A.cf)}" x2="${X(q)}" y2="${Y(ct)}" class="co-cvseg"/><circle cx="${X(q)}" cy="${Y(ct)}" r="5" class="co-pct"/><circle cx="${X(q)}" cy="${Y(r)}" r="5" class="co-pr"/>`;
    $q('.co-svg').innerHTML = s; $q('.co-qv').textContent = q.toLocaleString('it-IT');
    $q('.co-num').innerHTML = [['Costi fissi', e(A.cf), 'non cambiano con la quantità'], ['Costi variabili', e(cv), `${e(A.cv)} × ${q.toLocaleString('it-IT')}`], ['Costo totale', e(ct), 'fissi + variabili'], ['Costo medio', q ? e(+cm.toFixed(2)) : '-', 'costo totale / quantità'], ['Ricavi', e(r), `${e(A.p)} × ${q.toLocaleString('it-IT')}`], [pr >= 0 ? 'Profitto' : 'Perdita', e(Math.abs(+pr.toFixed(2))), 'ricavi - costo totale']]
      .map(([t, v, s2], k) => `<div class="co-box${k === 5 ? (pr >= 0 ? ' ok' : ' ko') : ''}"><small>${t}</small><b>${v}</b><span>${s2}</span></div>`).join('');
    if (q && cm <= ob.medio) fatti.medio = true; if (pr > 0) fatti.utile = true; if (cv > A.cf) fatti.var = true;
    $q('.co-ob').innerHTML = [['medio', `Portate il costo medio a ${e(ob.medio)} o meno`], ['utile', 'Trovate una quantità con cui l\'attività guadagna'], ['var', 'Fate in modo che i costi variabili superino quelli fissi']].map(([k, t]) => `<li class="${fatti[k] ? 'ok' : ''}">${fatti[k] ? '✓' : '○'} ${t}</li>`).join('');
    const m = $q('.msg');
    if (['medio', 'utile', 'var'].every(k => fatti[k])) { if (!finito) { finito = true; st.tot++; st.ok++; up(); } m.textContent = `Completata! Più si produce, più i costi fissi si dividono su tante unità e il costo medio scende verso ${e(A.cv)}, il costo variabile unitario. Si comincia a guadagnare da circa ${Math.ceil(be).toLocaleString('it-IT')} ${A.u}.`; m.style.color = 'var(--ok)'; }
    else { m.textContent = q === 0 ? 'Con quantità zero si pagano lo stesso i costi fissi: è la perdita di partenza.' : pr < 0 ? `In perdita: i ricavi non coprono ancora il costo totale.` : 'In guadagno: i ricavi superano il costo totale.'; m.style.color = 'var(--mute)'; }
  }
  function nuovo() {
    let i; do { i = rnd(0, CO_ATT.length - 1); } while (i === last); last = i; A = CO_ATT[i]; q = 0; fatti = {}; finito = false;
    const qq = A.max * pick([.55, .65, .75]); ob = { medio: Math.ceil((A.cv + A.cf / qq) * 2) / 2 };
    $q('.co-n').textContent = `${A.n}: prezzo ${e(A.p)}, costo variabile ${e(A.cv)} per unità, costi fissi ${e(A.cf)} al mese`; $q('.co-voci').textContent = 'Voci: ' + A.voci + '.'; $q('.co-u').textContent = A.u;
    const r = $q('.co-r'); r.min = 0; r.max = A.max; r.step = A.step; r.value = 0; disegna();
  }
  c.addEventListener('input', ev => { if (ev.target.classList.contains('co-r')) { q = +ev.target.value; disegna(); } });
  c.addEventListener('click', ev => { if (ev.target.closest('.co-alt')) nuovo(); });
  up(); nuovo();
}
