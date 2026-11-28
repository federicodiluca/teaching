/* La rappresentazione delle informazioni (TPSIT 3): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - decoLab(el, etichetta): decodifica a lunghezza variabile, lettera per lettera, e confronto con la lunghezza fissa.
   - campLab(el, etichetta): campionare e quantizzare dal vivo, con errore e peso dei dati e missioni.
   - odoLab(el, etichetta): il contachilometri in base 2, 8, 10 e 16, il numero successivo e i riporti.
   - divLab(el, etichetta): le divisioni successive riga per riga, poi i resti dal basso.
   - paletteLab(el, etichetta): la profondità di colore minima che non perde colori, con il peso dell'immagine.
   Gli stili sono in assets/giochi.css (sezione "rappresentazione delle informazioni"). */

/* ---------- decodifica a lunghezza variabile ----------
   decoLab(el, etichetta): un codice a prefisso (nessun codice è l'inizio di un altro) e una sequenza di bit; si fa clic
   sulle lettere nell'ordine, i bit letti si colorano. Alla fine il confronto con la lunghezza fissa. */
const DC_CODICI = [{ A: '0', B: '10', C: '110', D: '111' }, { E: '00', S: '01', T: '10', O: '110', N: '111' }, { R: '1', O: '01', M: '001', A: '000' }, { I: '0', L: '10', C: '110', A: '1110', O: '1111' }];
function decoLab(el, label = 'Decodifica a lunghezza variabile') {
  const st = stat(label);
  let K, parola, bit, letto, letti, primo, errori;
  el.innerHTML = `<div class="card dclab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro messaggio</button></div>
   <p class="q">Leggete i bit da sinistra e fate clic sulla lettera che corrisponde, una dopo l'altra.</p>
   <div class="dc-tab"></div><div class="dc-bit"></div><div class="dc-lett"></div><div class="dc-par"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.dclab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Messaggi letti senza errori: ${st.ok} su ${st.tot}`;
  function disegna() {
    $q('.dc-tab').innerHTML = `<table class="dc-t"><tr><th>Lettera</th>${Object.keys(K).map(l => `<td>${l}</td>`).join('')}</tr><tr><th>Codice</th>${Object.values(K).map(v => `<td><code>${v}</code></td>`).join('')}</tr></table>`;
    $q('.dc-bit').innerHTML = [...bit].map((b, i) => `<span class="${i < letto ? 'letto' : ''}">${b}</span>`).join('');
    $q('.dc-lett').innerHTML = Object.keys(K).map(l => `<button class="btn sec" data-l="${l}" ${letto >= bit.length ? 'disabled' : ''}>${l}</button>`).join('');
    $q('.dc-par').innerHTML = `Messaggio: <b>${letti.join('') || '…'}</b>`;
  }
  function nuovo() { K = pick(DC_CODICI); const L = Object.keys(K); parola = Array.from({ length: rnd(4, 6) }, () => pick(L)).join(''); bit = [...parola].map(l => K[l]).join(''); letto = 0; letti = []; primo = true; errori = 0; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('[data-l]'); if (!b || letto >= bit.length) return;
    const l = b.dataset.l, m = $q('.msg');
    if (bit.startsWith(K[l], letto)) { letto += K[l].length; letti.push(l); m.textContent = ''; disegna();
      if (letto >= bit.length) { if (primo) { st.tot++; if (!errori) st.ok++; primo = false; up(); }
        const n = Object.keys(K).length, fisso = Math.ceil(Math.log2(n));
        m.innerHTML = `Messaggio: <b>${parola}</b>. Con questo codice servono ${bit.length} bit; con la lunghezza fissa ne servirebbero ${fisso} per lettera (${n} simboli), cioè ${fisso * parola.length}. Si può leggere senza separatori perché nessun codice è l'inizio di un altro.`; m.style.color = 'var(--ok)'; } }
    else { errori++; m.textContent = `I prossimi bit non cominciano con ${K[l]}, il codice di ${l}.`; m.style.color = 'var(--ko)'; }
  });
  up(); nuovo();
}

/* ---------- campionare e quantizzare ----------
   campLab(el, etichetta): un segnale analogico; si scelgono il numero di campioni e i bit per campione e si vedono i
   campioni, i livelli e il segnale ricostruito a gradini, con l'errore massimo e il peso dei dati. Missioni. */
const CP_ONDA = x => 0.5 + 0.35 * Math.sin(2 * Math.PI * x) + 0.12 * Math.sin(6 * Math.PI * x + 1);
const CP_MISSIONI = [
  { t: 'Usate esattamente <b>8 livelli</b> di quantizzazione e 16 campioni.', ok: S => S.bit === 3 && S.n === 16, nota: 'Con n bit si hanno 2ⁿ livelli: 2³ = 8.' },
  { t: 'Con 12 campioni, scegliete il <b>minimo numero di bit</b> che dà almeno 16 livelli.', ok: S => S.n === 12 && S.bit === 4, nota: '2⁴ = 16: con 3 bit i livelli sarebbero solo 8.' },
  { t: 'Ottenete un <b>errore massimo sotto il 30%</b> usando <b>al massimo 30 bit</b> in tutto.', ok: S => S.err < 0.3 && S.n * S.bit <= 30, nota: 'Più campioni e più bit riducono l\'errore, ma aumentano il peso: bisogna trovare un compromesso.' },
  { t: 'Partendo da 32 campioni da 5 bit (160 bit), <b>dimezzate il peso</b> (al massimo 80 bit) tenendo l\'errore sotto il 20%.', ok: S => S.n * S.bit <= 80 && S.err < 0.2, nota: 'Si può togliere precisione ai campioni o prenderne di meno: il peso è campioni × bit.' }
];
function cpCalcola(n, bit) {
  const L = 2 ** bit, q = v => Math.min(L - 1, Math.max(0, Math.round(v * (L - 1)))) / (L - 1);
  const camp = Array.from({ length: n }, (_, i) => ({ x: i / n, v: q(CP_ONDA(i / n)) }));
  let err = 0; for (let k = 0; k <= 400; k++) { const x = k / 400, i = Math.min(n - 1, Math.floor(x * n)); err = Math.max(err, Math.abs(CP_ONDA(x) - camp[i].v)); }
  return { camp, err, L };
}
function campLab(el, label = 'Campionare e quantizzare') {
  const st = stat(label);
  let mi = 0, S, fatte = new Set();
  el.innerHTML = `<div class="card cplab">${turn()}<div class="row"><select class="cp-mis">${CP_MISSIONI.map((m, i) => `<option value="${i}">Missione ${i + 1}</option>`).join('')}<option value="-1">Prova libera</option></select></div>
   <p class="q cp-q"></p><div class="cp-cmd"><label class="bx-r"><b>Campioni</b><input type="range" min="4" max="32" step="1" data-k="n"><span></span></label><label class="bx-r"><b>Bit per campione</b><input type="range" min="1" max="5" step="1" data-k="bit"><span></span></label></div>
   <div class="cp-svg"></div><p class="cp-dati"></p><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.cplab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Missioni completate: ${fatte.size} su ${CP_MISSIONI.length}`;
  function disegna() {
    const R = cpCalcola(S.n, S.bit); S.err = R.err; const W = 560, H = 220, X = x => 20 + x * (W - 40), Y = v => H - 20 - v * (H - 40);
    let s = ''; for (let l = 0; l < R.L && R.L <= 32; l++) s += `<line x1="20" x2="${W - 20}" y1="${Y(l / (R.L - 1))}" y2="${Y(l / (R.L - 1))}" class="cp-liv"/>`;
    s += `<polyline class="cp-onda" points="${Array.from({ length: 201 }, (_, k) => `${X(k / 200)},${Y(CP_ONDA(k / 200))}`).join(' ')}"/>`;
    s += `<polyline class="cp-grad" points="${R.camp.flatMap((p, i) => { const x2 = i + 1 < R.camp.length ? R.camp[i + 1].x : 1; return [`${X(p.x)},${Y(p.v)}`, `${X(x2)},${Y(p.v)}`]; }).join(' ')}"/>`;
    s += R.camp.map(p => `<line x1="${X(p.x)}" x2="${X(p.x)}" y1="${Y(0)}" y2="${Y(p.v)}" class="cp-st"/><circle cx="${X(p.x)}" cy="${Y(p.v)}" r="3.5" class="cp-pt"/>`).join('');
    $q('.cp-svg').innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="cp">${s}</svg>`;
    c.querySelectorAll('.cp-cmd input').forEach(i => { i.value = S[i.dataset.k]; i.nextElementSibling.textContent = S[i.dataset.k]; });
    $q('.cp-dati').innerHTML = `Livelli: 2<sup>${S.bit}</sup> = <b>${R.L}</b> · peso: ${S.n} × ${S.bit} = <b>${S.n * S.bit} bit</b> · errore massimo: <b>${Math.round(R.err * 100)}%</b> dell'ampiezza`;
    const M = CP_MISSIONI[mi];
    if (M && S.mosse && M.ok(S) && !fatte.has(mi)) { fatte.add(mi); st.tot = CP_MISSIONI.length; st.ok = fatte.size; up(); const m = $q('.msg'); m.textContent = 'Missione compiuta! ' + M.nota; m.style.color = 'var(--ok)'; }
  }
  function carica() { mi = +$q('.cp-mis').value; S = mi === 3 ? { n: 32, bit: 5, mosse: 0 } : { n: 8, bit: 2, mosse: 0 }; const M = CP_MISSIONI[mi]; $q('.cp-q').innerHTML = M ? M.t : 'Provate liberamente: più campioni e più bit, meno errore ma più peso.'; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('input', e => { const i = e.target.closest('[data-k]'); if (!i) return; S[i.dataset.k] = +i.value; S.mosse++; disegna(); });
  $q('.cp-mis').onchange = carica; fatte = new Set(Array.from({ length: Math.min(st.ok || 0, CP_MISSIONI.length) }, (_, i) => i)); up(); carica();
}

/* ---------- il contachilometri ----------
   odoLab(el, etichetta): un contachilometri in base 2, 8, 10 o 16; si scrive il numero che viene dopo, poi le ruote
   girano e si vedono i riporti. */
const OD_CIFRE = '0123456789ABCDEF';
function odoLab(el, label = 'Il contachilometri') {
  const st = stat(label);
  let base, n, cifre, primo, fatto;
  el.innerHTML = `<div class="card odlab">${turn()}<div class="row"><select class="od-base"><option value="2">Base 2</option><option value="8">Base 8</option><option value="16">Base 16</option><option value="10">Base 10</option></select><button class="btn sec" data-a="n">Altro numero</button></div>
   <p class="q od-q"></p><div class="od-ruote"></div><div class="hl-in"><input type="text" class="od-in" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Numero successivo"><button class="btn" data-a="v">Controlla</button><button class="btn sec" data-a="p">+1</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.odlab'), $q = x => c.querySelector(x), inp = $q('.od-in'), up = () => $q('.stat').textContent = `Numeri successivi giusti al primo colpo: ${st.ok} su ${st.tot}`;
  const scrivi = v => v.toString(base).toUpperCase().padStart(cifre, '0');
  function ruote(prima) { const s = scrivi(n), p = prima !== undefined ? scrivi(prima) : s; $q('.od-ruote').innerHTML = [...s].map((d, i) => `<span class="od-r${d !== p[i] ? ' gira' : ''}"><small>${base}<sup>${cifre - 1 - i}</sup></small>${d}</span>`).join('') + `<span class="od-b">(base ${base})</span>`; }
  function nuovo() {
    base = +$q('.od-base').value; cifre = base === 2 ? 6 : 4;
    const max = base ** cifre - 2, tipi = [() => rnd(0, max), () => { const k = rnd(1, cifre - 1); return (rnd(0, base ** (cifre - k) - 2) + 1) * base ** k - 1; }];
    n = Math.random() < 0.6 ? tipi[1]() : tipi[0](); n = Math.min(Math.max(n, 0), max); primo = true; fatto = false; inp.value = ''; inp.disabled = false;
    $q('.od-q').innerHTML = `Il contachilometri in base ${base} segna <b>${scrivi(n)}</b>. Che numero segna dopo il prossimo scatto?`; $q('.msg').textContent = ''; ruote();
  }
  function verifica() {
    if (fatto) return; const v = inp.value.trim().toUpperCase().replace(/^0+(?=.)/, ''), g = (n + 1).toString(base).toUpperCase(), m = $q('.msg');
    if (!v) return; const ok = v === g; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (ok) { fatto = true; inp.disabled = true; const prima = n; n++; ruote(prima); m.textContent = `Esatto: ${scrivi(n)}. ${g.length > 1 && /0$/.test(scrivi(n)) ? `Quando una ruota arriva alla cifra più alta (${OD_CIFRE[base - 1]}) torna a 0 e fa avanzare quella a sinistra: è il riporto.` : 'Avanza solo la ruota più a destra.'}`; m.style.color = 'var(--ok)'; }
    else { m.textContent = `No: in base ${base} le cifre vanno da 0 a ${OD_CIFRE[base - 1]}. Premete +1 per vedere le ruote girare, poi provate con un altro numero.`; m.style.color = 'var(--ko)'; }
  }
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') verifica(); });
  c.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'n') nuovo(); if (b.dataset.a === 'v') verifica();
    if (b.dataset.a === 'p') { if (n + 1 >= base ** cifre) return; const prima = n; n++; ruote(prima); if (!fatto) { fatto = true; inp.disabled = true; if (primo) { st.tot++; primo = false; up(); } } } });
  $q('.od-base').onchange = nuovo; up(); nuovo();
}

/* ---------- le divisioni successive ----------
   divLab(el, etichetta): da decimale a base 2, 8 o 16; per ogni riga si scrivono quoziente e resto, poi si leggono i
   resti dal basso verso l'alto. */
function divLab(el, label = 'Le divisioni successive') {
  const st = stat(label);
  let N, b, righe, k, primo, errori, fase;
  el.innerHTML = `<div class="card dvlab">${turn()}<div class="row"><select class="dv-base"><option value="2">In base 2</option><option value="8">In base 8</option><option value="16">In base 16</option></select><button class="btn sec" data-a="n">Altro numero</button></div>
   <p class="q dv-q"></p><table class="dv-t"></table><div class="dv-fin"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.dvlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Conversioni senza errori: ${st.ok} su ${st.tot}`;
  function disegna() {
    $q('.dv-t').innerHTML = '<tr><th>Numero</th><th></th><th>Quoziente</th><th>Resto</th></tr>' + righe.slice(0, k + 1).map((r, i) => i < k
      ? `<tr><td>${r.n}</td><td>: ${b} =</td><td>${r.q}</td><td class="dv-resto">${OD_CIFRE[r.r]}</td></tr>`
      : `<tr><td>${r.n}</td><td>: ${b} =</td><td><input class="dv-qi" inputmode="numeric" aria-label="Quoziente"></td><td><input class="dv-r" aria-label="Resto" autocapitalize="characters"></td></tr>`).join('');
    const q = c.querySelector(".dv-qi"); if (q && fase === 'div') q.focus();
  }
  function nuovo() {
    b = +$q('.dv-base').value; N = b === 2 ? rnd(13, 100) : rnd(40, 900); righe = []; let x = N; while (x > 0) { righe.push({ n: x, q: Math.floor(x / b), r: x % b }); x = Math.floor(x / b); }
    k = 0; primo = true; errori = 0; fase = 'div'; $q('.dv-q').innerHTML = `Convertite <b>${N}</b> in base ${b}: dividete per ${b} finché il quoziente diventa 0.${b === 16 ? ' I resti da 10 a 15 si scrivono A-F.' : ''}`;
    $q('.dv-fin').innerHTML = ''; $q('.msg').textContent = ''; disegna();
  }
  function controlla() {
    const m = $q('.msg');
    if (fase === 'div') { const q = c.querySelector(".dv-qi"), r = c.querySelector('.dv-r'), R = righe[k];
      const okq = +q.value === R.q, okr = r.value.trim().toUpperCase() === OD_CIFRE[R.r];
      if (!okq || !okr) { errori++; m.textContent = `${R.n} : ${b} fa ${R.q} con resto ${R.r}${R.r > 9 ? ' (cioè ' + OD_CIFRE[R.r] + ')' : ''}: il resto è quello che avanza, sempre minore di ${b}.`; m.style.color = 'var(--ko)'; return; }
      k++; m.textContent = '';
      if (k >= righe.length) { fase = 'leggi'; k = righe.length; disegna(); $q('.dv-fin').innerHTML = `<p>Quoziente 0: finito. Ora scrivete il risultato leggendo i resti:</p><div class="hl-in"><input class="dv-ris" autocapitalize="characters" aria-label="Risultato"><button class="btn" data-a="v">Controlla</button></div>`; c.querySelector('.dv-ris').focus(); }
      else disegna(); return; }
    const v = c.querySelector('.dv-ris').value.trim().toUpperCase(), g = N.toString(b).toUpperCase();
    if (v === g) { fase = 'fine'; if (primo) { st.tot++; if (!errori) st.ok++; primo = false; up(); } m.textContent = `Esatto: ${N} = ${g} in base ${b}. I resti si leggono dal basso verso l'alto: l'ultimo resto è la cifra più a sinistra.`; m.style.color = 'var(--ok)'; }
    else { errori++; m.textContent = v === [...g].reverse().join('') ? 'Avete letto i resti dall\'alto: vanno letti dal basso verso l\'alto.' : 'Non è giusto: leggete i resti della colonna in ordine, dal basso verso l\'alto.'; m.style.color = 'var(--ko)'; }
  }
  c.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { if (e.target.matches(".dv-qi")) c.querySelector('.dv-r').focus(); else controlla(); } });
  c.addEventListener('click', e => { const b2 = e.target.closest('[data-a]'); if (!b2) return; if (b2.dataset.a === 'n') nuovo(); if (b2.dataset.a === 'v') controlla(); });
  $q('.dv-base').onchange = nuovo; up(); nuovo();
}

/* ---------- la profondità di colore ----------
   paletteLab(el, etichetta): un'immagine di 16×16 pixel; scegliendo la profondità (bit per pixel) l'immagine si ridisegna
   con al massimo 2^n colori e si vede il peso. Si cerca la profondità minima che non perde colori. */
const PL_IMG = [
  { nome: 'una bandiera', f: (x, y) => x < 5 ? '#009246' : x < 11 ? '#f1f2f1' : '#ce2b37' },
  { nome: 'un faccino', f: (x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 7.6) return '#87ceeb'; if (d > 6.6) return '#b8860b'; if ((x === 5 || x === 10) && y === 5) return '#222222'; if (y === 10 && x > 4 && x < 11) return '#c0392b'; return '#ffd700'; } },
  { nome: 'un tramonto', f: (x, y) => y < 4 ? '#ffb347' : y < 8 ? '#ff7f50' : y < 10 ? '#e9573f' : y < 12 ? '#1e3a5f' : '#0b1d33' },
  { nome: 'una scacchiera', f: (x, y) => (Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? '#111111' : '#eeeeee' },
  { nome: 'un albero', f: (x, y) => y > 12 ? '#6b8e23' : (x >= 7 && x <= 8 && y > 8) ? '#8b4513' : Math.hypot(x - 7.5, y - 5) < 4.6 ? (x + y) % 5 ? '#228b22' : '#32cd32' : '#add8e6' }
];
function paletteLab(el, label = 'La profondità di colore') {
  const st = stat(label);
  let I, px, colori, d, primo, fatto;
  el.innerHTML = `<div class="card pllab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra immagine</button></div>
   <p class="q pl-q"></p><div class="pl-due"><div><b>L'originale</b><div class="pl-img pl-ob"></div></div><div><b>Con <span class="pl-d"></span> bit per pixel</b><div class="pl-img pl-mio"></div></div></div>
   <div class="pl-cmd">${[1, 2, 3, 4, 8, 24].map(v => `<button class="btn sec jf-b" data-d="${v}">${v} bit</button>`).join('')}</div><p class="pl-dati"></p><div class="row"><button class="btn" data-a="v">È la minima che non perde colori</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.pllab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Profondità giuste al primo colpo: ${st.ok} su ${st.tot}`;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dist = (a, b) => rgb(a).reduce((s, v, i) => s + (v - rgb(b)[i]) ** 2, 0);
  const griglia = p => `<div class="pl-g">${p.map(h => `<i style="background:${h}"></i>`).join('')}</div>`;
  function disegna() {
    const k = d >= 24 ? Infinity : 2 ** d, freq = {}; px.forEach(h => freq[h] = (freq[h] || 0) + 1);
    const tenuti = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, k), q = px.map(h => tenuti.includes(h) ? h : tenuti.reduce((m, t) => dist(h, t) < dist(h, m) ? t : m, tenuti[0]));
    $q('.pl-mio').innerHTML = griglia(q); $q('.pl-d').textContent = d;
    c.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', +b.dataset.d === d));
    const bit = 256 * d; $q('.pl-dati').innerHTML = `Colori possibili: 2<sup>${d}</sup> = <b>${d >= 24 ? '16 777 216' : 2 ** d}</b> · colori nell'immagine: <b>${colori}</b> · peso: 16 × 16 × ${d} = ${bit} bit = <b>${bit / 8} byte</b>`;
  }
  function nuovo() { I = pick(PL_IMG); px = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px.push(I.f(x, y)); colori = new Set(px).size; d = 1; primo = true; fatto = false;
    $q('.pl-q').innerHTML = `L'immagine è ${I.nome}. Scegliete la <b>profondità di colore minima</b> che conserva tutti i suoi colori, poi confermate.`; $q('.pl-ob').innerHTML = griglia(px); $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('[data-d]'); if (b && !fatto) { d = +b.dataset.d; disegna(); return; }
    if (e.target.closest('[data-a=v]') && !fatto) { const g = Math.max(1, Math.ceil(Math.log2(colori))), giusta = [1, 2, 3, 4, 8, 24].find(v => v >= g), ok = d === giusta, m = $q('.msg');
      if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
      if (ok) { fatto = true; m.textContent = `Esatto: ${colori} colori stanno in 2^${d} = ${2 ** d} combinazioni. Con un bit in meno (${2 ** (d - 1)} colori) qualche colore andrebbe perso; con più bit l'immagine pesa di più senza migliorare.`; m.style.color = 'var(--ok)'; }
      else { m.textContent = d < giusta ? `Con ${d} bit ci stanno solo ${2 ** d} colori, ma l'immagine ne ha ${colori}: guardate quali colori cambiano.` : `Funziona, ma non è la minima: con meno bit i ${colori} colori ci stanno ancora e l'immagine pesa meno.`; m.style.color = 'var(--ko)'; }
    }
  });
  up(); nuovo();
}
