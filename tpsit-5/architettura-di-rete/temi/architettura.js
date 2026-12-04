/* Architettura di rete (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - guastiLab(el, etichetta): il sistema regge? Un sistema centralizzato e uno distribuito con i dati replicati:
     si spengono e riaccendono i nodi con un clic e si vede quali servizi restano disponibili. Missioni.
   - flynnLab(el, etichetta): la griglia di Flynn con gli schemi dei quattro quadranti.
   Gli stili sono in assets/giochi.css (sezione "architettura di rete"). */

const GU_SISTEMI = [
  { nome: 'Centralizzato', desc: 'Un solo grande server tiene tutti i servizi: è semplice da gestire, ma è un unico punto di guasto.',
    nodi: [{ id: 'S', nome: 'Server', x: 300, y: 120, servizi: ['Posta', 'Registro', 'Sito', 'File'] }] },
  { nome: 'Distribuito', desc: 'Quattro nodi più piccoli; ogni servizio è replicato su due nodi diversi, che si tengono aggiornati tra loro.',
    nodi: [{ id: 'A', nome: 'Nodo A', x: 150, y: 70, servizi: ['Posta', 'Registro'] }, { id: 'B', nome: 'Nodo B', x: 450, y: 70, servizi: ['Registro', 'Sito'] },
      { id: 'C', nome: 'Nodo C', x: 450, y: 190, servizi: ['Sito', 'File'] }, { id: 'D', nome: 'Nodo D', x: 150, y: 190, servizi: ['File', 'Posta'] }] }
];
const GU_SERVIZI = ['Posta', 'Registro', 'Sito', 'File'];
const GU_MISSIONI = [
  { si: 0, t: 'Nel sistema centralizzato, fate un guasto: quanti servizi restano?', ok: (sp, att) => sp.size === 1 && att === 0, nota: 'Un guasto al server centrale ferma tutto: è il suo punto debole.' },
  { si: 1, t: 'Nel sistema distribuito, <b>spegnete 2 nodi</b> lasciando attivi tutti e 4 i servizi.', ok: (sp, att) => sp.size === 2 && att === 4, nota: 'Funziona se i due nodi spenti non tengono le stesse repliche: ogni servizio ha ancora una copia accesa. È la tolleranza ai guasti.' },
  { si: 1, t: 'Nel sistema distribuito, trovate i <b>2 nodi</b> che, spenti, fanno perdere un servizio.', ok: (sp, att) => sp.size === 2 && att < 4, nota: 'Se cadono proprio i due nodi con le repliche dello stesso servizio, quel servizio si ferma: la replica riduce il rischio, non lo azzera.' },
  { si: 1, t: 'Spegnete <b>3 nodi</b> con ancora almeno <b>2 servizi</b> attivi.', ok: (sp, att) => sp.size === 3 && att >= 2, nota: 'Anche con un solo nodo acceso, i suoi servizi continuano: il sistema degrada poco a poco invece di fermarsi del tutto.' }
];
function guastiLab(el, label = 'Il sistema regge?') {
  const st = stat(label);
  let si = 0, spenti, fatte = new Set();
  el.innerHTML = `<div class="card gulab">${turn()}<div class="row"><select class="gu-sc">${GU_SISTEMI.map((s, i) => `<option value="${i}">${s.nome}</option>`).join('')}</select><button class="btn sec" data-a="r">Riaccendi tutto</button></div>
   <p class="q gu-desc"></p><div class="cc-mis gu-mis"></div><div class="gu-svg"></div><div class="gu-serv"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.gulab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Missioni completate: ${fatte.size} su ${GU_MISSIONI.length}`;
  const attivi = () => { const S = GU_SISTEMI[si]; return GU_SERVIZI.filter(sv => S.nodi.some(n => !spenti.has(n.id) && n.servizi.includes(sv))); };
  function disegna() {
    const S = GU_SISTEMI[si], att = attivi();
    let s = `<g class="gu-utenti">${[0, 1, 2, 3, 4].map(i => `<text x="${60 + i * 120}" y="282">💻</text>`).join('')}</g>`;
    S.nodi.forEach(n => { [0, 1, 2, 3, 4].forEach(i => s += `<line x1="${60 + i * 120}" y1="262" x2="${n.x}" y2="${n.y + 30}" class="gu-l${spenti.has(n.id) ? ' off' : ''}"/>`); });
    if (S.nodi.length > 1) S.nodi.forEach((n, i) => { const m = S.nodi[(i + 1) % S.nodi.length]; s += `<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" class="gu-rep${spenti.has(n.id) || spenti.has(m.id) ? ' off' : ''}"/>`; });
    S.nodi.forEach(n => { const off = spenti.has(n.id);
      s += `<g class="gu-n${off ? ' off' : ''}" data-n="${n.id}" transform="translate(${n.x},${n.y})"><rect x="-80" y="-32" width="160" height="64" rx="12"/><text y="-10" class="t">${off ? '💥 ' : '🖥️ '}${n.nome}</text><text y="14" class="s">${n.servizi.join(' · ')}</text></g>`; });
    $q('.gu-svg').innerHTML = `<svg viewBox="0 0 600 300" class="gu">${s}</svg>`;
    $q('.gu-serv').innerHTML = GU_SERVIZI.map(sv => `<span class="gu-sv${att.includes(sv) ? '' : ' giu'}">${att.includes(sv) ? '✅' : '⛔'} ${sv}</span>`).join('');
    $q('.gu-mis').innerHTML = '<b>Missioni</b><ol>' + GU_MISSIONI.map((m, i) => `<li class="${fatte.has(i) ? 'fatta' : ''}">${m.si !== si ? `<i>(${GU_SISTEMI[m.si].nome})</i> ` : ''}${m.t}${fatte.has(i) ? ' ✓' : ''}</li>`).join('') + '</ol>';
  }
  function carica() { si = +$q('.gu-sc').value; spenti = new Set(); $q('.gu-desc').textContent = GU_SISTEMI[si].desc + ' Fate clic su un nodo per spegnerlo o riaccenderlo.'; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=r]')) { spenti = new Set(); $q('.msg').textContent = ''; disegna(); return; }
    const g = e.target.closest('[data-n]'); if (!g) return; const id = g.dataset.n; spenti.has(id) ? spenti.delete(id) : spenti.add(id);
    const att = attivi().length, m = $q('.msg'); let nuova = null;
    GU_MISSIONI.forEach((mi, i) => { if (!fatte.has(i) && mi.si === si && mi.ok(spenti, att)) { fatte.add(i); nuova = mi; } });
    if (nuova) { st.tot = GU_MISSIONI.length; st.ok = fatte.size; up(); m.textContent = 'Missione compiuta! ' + nuova.nota; m.style.color = 'var(--ok)'; }
    else { m.textContent = `Servizi attivi: ${att} su 4.`; m.style.color = att === 4 ? 'var(--ok)' : att ? 'var(--ink)' : 'var(--ko)'; }
    disegna();
  });
  $q('.gu-sc').onchange = carica; up(); carica();
}

/* ---------- la griglia di Flynn ----------
   flynnLab(el, etichetta): i quattro quadranti di Flynn, ognuno con il suo schema (unità di controllo, unità di
   elaborazione, flussi di istruzioni e di dati); arriva una situazione reale e si fa clic sul quadrante giusto. */
const FL_Q = [['SISD', 1, 1, 'una istruzione alla volta su un dato alla volta'], ['SIMD', 1, 4, 'la stessa istruzione su tanti dati insieme'], ['MISD', 4, 1, 'istruzioni diverse sullo stesso dato'], ['MIMD', 4, 4, 'istruzioni diverse su dati diversi']];
const FL_CASI = [
  ['Un vecchio computer con un processore a un solo core che esegue un programma alla volta.', 'SISD'],
  ['Una calcolatrice tascabile che fa un\'operazione dopo l\'altra.', 'SISD'],
  ['La scheda video schiarisce una foto: la stessa operazione su milioni di pixel insieme.', 'SIMD'],
  ['Le istruzioni vettoriali del processore sommano 8 coppie di numeri con un\'unica istruzione.', 'SIMD'],
  ['Un supercomputer vettoriale calcola le previsioni del tempo sulla stessa griglia di punti.', 'SIMD'],
  ['Sull\'aereo tre computer diversi calcolano la rotta sugli stessi dati dei sensori, per controllarsi a vicenda.', 'MISD'],
  ['Più filtri diversi analizzano lo stesso segnale in arrivo da un radar.', 'MISD'],
  ['Il processore multicore del vostro PC esegue insieme browser, musica e antivirus.', 'MIMD'],
  ['Un cluster di server in cui ogni macchina esegue il suo programma sui suoi dati.', 'MIMD'],
  ['Un sistema distribuito: computer in rete che collaborano, ognuno con la sua memoria.', 'MIMD']
];
function flynnLab(el, label = 'La griglia di Flynn') {
  const st = stat(label);
  let mazzo = [], C, primo, fatto;
  el.innerHTML = `<div class="card fllab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra situazione</button></div>
   <p class="q fl-q"></p><div class="fl-ass"><span>dati singoli</span><span>dati multipli</span></div><div class="fl-grid"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.fllab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Situazioni classificate al primo colpo: ${st.ok} su ${st.tot}`;
  function schema([nome, ni, nd]) {
    const W = 220, cu = Array.from({ length: ni }, (_, i) => 20 + (ni === 1 ? 70 : i * 46)), pu = Array.from({ length: Math.max(ni, nd) }, (_, i) => 20 + (Math.max(ni, nd) === 1 ? 70 : i * 46)), d = Array.from({ length: nd }, (_, i) => 20 + (nd === 1 ? 70 : i * 46));
    let s = cu.map(x => `<rect x="${x}" y="8" width="40" height="22" rx="5" class="fl-cu"/><text x="${x + 20}" y="23">CU</text>`).join('');
    s += pu.map((x, i) => `<line x1="${cu[ni === 1 ? 0 : i] + 20}" y1="30" x2="${x + 20}" y2="56" class="fl-is"/><rect x="${x}" y="56" width="40" height="22" rx="5" class="fl-pu"/><text x="${x + 20}" y="71">PU</text><line x1="${x + 20}" y1="78" x2="${d[nd === 1 ? 0 : i] + 20}" y2="104" class="fl-ds"/>`).join('');
    s += d.map(x => `<rect x="${x}" y="104" width="40" height="22" rx="5" class="fl-d"/><text x="${x + 20}" y="119">dati</text>`).join('');
    return `<svg viewBox="0 0 ${W} 132" class="fl-s">${s}</svg>`;
  }
  function disegna(seg) {
    $q('.fl-grid').innerHTML = `<span class="fl-lab">istruzioni <br>singole</span>${[FL_Q[0], FL_Q[1]].map(q => box(q, seg)).join('')}<span class="fl-lab">istruzioni <br>multiple</span>${[FL_Q[2], FL_Q[3]].map(q => box(q, seg)).join('')}`;
  }
  const box = (q, seg) => `<button class="fl-b${seg && seg.q === q[0] ? ' ' + seg.cl : ''}" data-q="${q[0]}"><b>${q[0]}</b>${schema(q)}<small>${q[3]}</small></button>`;
  function nuovo() { if (!mazzo.length) mazzo = shuffle(FL_CASI.slice()); C = mazzo.pop(); primo = true; fatto = false; $q('.fl-q').innerHTML = `<b>${escH(C[0])}</b> In quale quadrante di Flynn sta?`; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('[data-q]'); if (!b || fatto) return;
    const ok = b.dataset.q === C[1], m = $q('.msg'); if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (ok) { fatto = true; const q = FL_Q.find(x => x[0] === C[1]); m.textContent = `Esatto: ${C[1]}, ${q[3]}. Contate i flussi: quante sequenze di istruzioni (unità di controllo) e quanti flussi di dati.`; m.style.color = 'var(--ok)'; disegna({ q: C[1], cl: 'giusto' }); }
    else { m.textContent = 'No, riprovate: contate quanti flussi di istruzioni e quanti flussi di dati ci sono.'; m.style.color = 'var(--ko)'; disegna({ q: b.dataset.q, cl: 'sbagliato' }); }
  });
  up(); nuovo();
}
