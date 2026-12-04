/* Architettura di rete (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - guastiLab(el, etichetta): il sistema regge? Un sistema centralizzato e uno distribuito con i dati replicati:
     si spengono e riaccendono i nodi con un clic e si vede quali servizi restano disponibili. Missioni.
   - flynnLab(el, etichetta): la griglia di Flynn con gli schemi dei quattro quadranti.
   - tierLab(el, etichetta): il viaggio di una richiesta tra browser, web server, application server e database.
   - p2pLab(el, etichetta): client-server contro P2P, la gara a distribuire un file a pezzi.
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

/* ---------- il viaggio di una richiesta (3-tier) ----------
   tierLab(el, etichetta): browser, web server, application server e database; per ogni richiesta si fa clic, passo
   dopo passo, sullo strato che riceve il messaggio, e si vede che cosa viaggia. */
const TR_STRATI = [['br', 'Browser', '💻', 'client · presentazione'], ['ws', 'Web server', '🌐', 'riceve HTTP'], ['as', 'Application server', '⚙️', 'logica applicativa'], ['db', 'Database server', '🗄️', 'dati']];
const TR_CASI = [
  { t: 'Aprite la pagina statica <code>chi-siamo.html</code> del negozio online.', passi: [['ws', 'GET /chi-siamo.html', 'Il web server trova il file HTML già pronto sul disco.'], ['br', '200 OK + il file HTML', 'Per una pagina statica non servono l\'application server né il database.']] },
  { t: 'Cercate «scarpe» nel negozio online.', passi: [['ws', 'GET /cerca?q=scarpe', 'La richiesta HTTP arriva al web server.'], ['as', 'esegui cerca.php con q = scarpe', 'La pagina è dinamica: il web server la passa all\'application server.'], ['db', "SELECT * FROM prodotti WHERE nome LIKE '%scarpe%'", 'La logica applicativa interroga il database con una query SQL.'], ['as', '12 righe di prodotti', 'Il database restituisce i dati, non la pagina.'], ['ws', 'la pagina HTML con i 12 prodotti', 'L\'application server costruisce l\'HTML con i dati.'], ['br', '200 OK + HTML', 'Il browser riceve una pagina normale: non sa che è stata costruita al momento.']] },
  { t: 'Fate il login con utente e password.', passi: [['ws', 'POST /login (utente, password)', 'I dati del form viaggiano nel corpo della richiesta.'], ['as', 'esegui login.php', 'Il controllo della password è logica applicativa.'], ['db', 'SELECT hash FROM utenti WHERE utente = ?', 'Si cerca l\'utente: la password è salvata solo come hash.'], ['as', 'l\'hash della password', ''], ['ws', 'risposta con il cookie di sessione', 'La password è giusta: l\'application server apre la sessione.'], ['br', '302 Redirect + Set-Cookie', 'Il browser salva il cookie e lo rimanda a ogni richiesta successiva.']] },
  { t: 'Il browser chiede il foglio di stile <code>stile.css</code> della pagina.', passi: [['ws', 'GET /stile.css', ''], ['br', '200 OK + il file CSS', 'Un file statico: risponde direttamente il web server.']] },
  { t: 'Aggiungete un prodotto al carrello.', passi: [['ws', 'POST /carrello (prodotto 42)', ''], ['as', 'esegui carrello.php', 'Aggiornare il carrello è logica applicativa.'], ['db', 'INSERT INTO carrelli VALUES (…, 42)', 'Il dato va salvato in modo permanente.'], ['as', '1 riga inserita', ''], ['ws', 'risposta JSON { ok: true }', ''], ['br', '200 OK + JSON', 'La pagina aggiorna il numero nel carrello senza ricaricarsi.']] }
];
function tierLab(el, label = 'Il viaggio di una richiesta') {
  const st = stat(label);
  let mazzo = [], C, k, dove, primo, errori;
  el.innerHTML = `<div class="card trlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra richiesta</button></div>
   <p class="q tr-q"></p><div class="tr-strati"></div><div class="tr-msg"></div><ol class="tr-log"></ol><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.trlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Viaggi senza errori: ${st.ok} su ${st.tot}`;
  function disegna(err) {
    $q('.tr-strati').innerHTML = TR_STRATI.map(([id, nome, ico, sub], i) => `${i ? `<span class="tr-fr${(dove === id || dove === TR_STRATI[i - 1][0]) && k ? ' on' : ''}">⇄</span>` : ''}<button class="tr-s${dove === id ? ' qui' : ''}${err === id ? ' no' : ''}" data-s="${id}"><span class="tr-ico">${ico}</span><b>${nome}</b><small>${sub}</small>${dove === id ? '<em>📨</em>' : ''}</button>`).join('');
  }
  function nuovo() { if (!mazzo.length) mazzo = shuffle(TR_CASI.slice()); C = mazzo.pop(); k = 0; dove = 'br'; primo = true; errori = 0;
    $q('.tr-q').innerHTML = `${C.t} Il messaggio parte dal browser: fate clic sullo strato che lo riceve, passo dopo passo.`; $q('.tr-msg').innerHTML = ''; $q('.tr-log').innerHTML = ''; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('[data-s]'); if (!b || k >= C.passi.length) return;
    const [id, msg, nota] = C.passi[k], m = $q('.msg');
    if (b.dataset.s !== id) { errori++; m.textContent = b.dataset.s === dove ? 'Il messaggio è già lì: a chi lo passa?' : 'No: pensate a chi deve occuparsi di questo messaggio.'; m.style.color = 'var(--ko)'; disegna(b.dataset.s); return; }
    const da = TR_STRATI.find(x => x[0] === dove)[1], a = TR_STRATI.find(x => x[0] === id)[1]; dove = id; k++;
    $q('.tr-msg').innerHTML = `<div class="tr-busta"><small>${da} → ${a}</small><code>${escH(msg)}</code></div>`;
    $q('.tr-log').innerHTML += `<li><b>${da} → ${a}</b>: <code>${escH(msg)}</code>${nota ? ` <span>${escH(nota)}</span>` : ''}</li>`;
    disegna();
    if (k >= C.passi.length) { if (primo) { st.tot++; if (!errori) st.ok++; primo = false; up(); } m.textContent = `Risposta arrivata${errori ? ` (con ${errori} clic sbagliat${errori === 1 ? 'o' : 'i'})` : ', senza errori'}! Ogni strato parla solo con quelli vicini: il browser non parla mai direttamente con il database.`; m.style.color = 'var(--ok)'; }
    else { m.textContent = nota || 'Giusto.'; m.style.color = 'var(--ink)'; }
  });
  up(); nuovo();
}

/* ---------- client-server contro P2P ----------
   p2pLab(el, etichetta): un file di 8 pezzi da distribuire a N computer. Nel client-server solo il server invia
   (2 pezzi per turno in tutto); nel P2P anche ogni peer che ha un pezzo lo passa a un altro (1 per turno).
   Si prevede chi finisce prima, poi la gara si vede turno per turno, pezzo per pezzo. */
const P2_PEZZI = 8, P2_SERVER = 2;
function p2Simula(n, p2p) {
  const ha = Array.from({ length: n }, () => new Set()), storia = [ha.map(s => [...s])];
  let t = 0;
  while (ha.some(s => s.size < P2_PEZZI) && t < 200) {
    t++; const invii = [];
    // il server manda P2_SERVER pezzi: al peer che ne ha meno, il pezzo che manca a più peer
    for (let k = 0; k < P2_SERVER; k++) { const d = ha.map((s, i) => [s.size + invii.filter(x => x[0] === i).length, i]).filter(x => x[0] < P2_PEZZI).sort((a, b) => a[0] - b[0])[0]; if (!d) break;
      const i = d[1], manca = [...Array(P2_PEZZI).keys()].filter(p => !ha[i].has(p) && !invii.some(x => x[0] === i && x[1] === p)); const raro = manca.sort((a, b) => ha.filter(s => s.has(a)).length - ha.filter(s => s.has(b)).length)[0]; invii.push([i, raro]); }
    if (p2p) ha.forEach((s, j) => { const dest = ha.map((o, i) => i).filter(i => i !== j && !invii.some(x => x[0] === i && invii.filter(y => y[0] === i).length >= 2)).find(i => [...s].some(p => !ha[i].has(p) && !invii.some(x => x[0] === i && x[1] === p)));
      if (dest !== undefined) { const p = [...s].find(p => !ha[dest].has(p) && !invii.some(x => x[0] === dest && x[1] === p)); invii.push([dest, p]); } });
    invii.forEach(([i, p]) => ha[i].add(p)); storia.push(ha.map(s => [...s]));
  }
  return { t, storia };
}
function p2pLab(el, label = 'Client-server contro P2P') {
  const st = stat(label);
  let n, A, B, k, timer, fatto, primo;
  el.innerHTML = `<div class="card p2lab">${turn()}<div class="row"><label>Computer che vogliono il file: <select class="p2-n">${[2, 3, 4, 6, 8, 10].map(v => `<option${v === 4 ? ' selected' : ''}>${v}</option>`).join('')}</select></label></div>
   <p class="q">Un file di ${P2_PEZZI} pezzi. Il server può inviare ${P2_SERVER} pezzi per turno. Nel P2P, in più, ogni computer che ha già un pezzo lo può passare a un altro (1 per turno). Chi finisce prima?</p>
   <div class="row p2-prev"><button class="btn sec" data-p="cs">Client-server</button><button class="btn sec" data-p="p2p">P2P</button><button class="btn sec" data-p="pari">Pari</button></div>
   <div class="p2-due"><div><b>Client-server</b><div class="p2-g p2-a"></div><div class="p2-t p2-ta"></div></div><div><b>Peer-to-peer</b><div class="p2-g p2-b"></div><div class="p2-t p2-tb"></div></div></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.p2lab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste: ${st.ok} su ${st.tot}`;
  const griglia = (S, t) => { const u = Math.min(t, S.storia.length - 1), h = S.storia[u], pr = S.storia[Math.max(0, u - 1)];
    return h.map((s, i) => `<div class="p2-r${s.length === P2_PEZZI ? ' pieno' : ''}"><span>PC ${i + 1}</span>${[...Array(P2_PEZZI).keys()].map(p => s.includes(p) ? `<i class="ha${u === t && !pr[i].includes(p) ? ' nuovo' : ''}" style="--h:${p * 45}"></i>` : '<i></i>').join('')}</div>`).join(''); };
  function disegna() { $q('.p2-a').innerHTML = griglia(A, k); $q('.p2-b').innerHTML = griglia(B, k); $q('.p2-ta').textContent = k >= A.t ? `finito in ${A.t} turni` : `turno ${k}`; $q('.p2-tb').textContent = k >= B.t ? `finito in ${B.t} turni` : `turno ${k}`; }
  function nuovo() { clearInterval(timer); n = +$q('.p2-n').value; A = p2Simula(n, false); B = p2Simula(n, true); k = 0; fatto = false; primo = true; c.querySelectorAll('[data-p]').forEach(b => { b.disabled = false; b.classList.remove('on'); }); $q('.msg').textContent = 'Fate la vostra previsione.'; $q('.msg').style.color = 'var(--mute)'; disegna(); }
  c.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b || fatto) return; fatto = true; b.classList.add('on'); c.querySelectorAll('[data-p]').forEach(x => x.disabled = true);
    const g = A.t < B.t ? 'cs' : B.t < A.t ? 'p2p' : 'pari', ok = b.dataset.p === g; $q('.msg').textContent = 'Via! Guardate i pezzi che arrivano...'; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    timer = setInterval(() => { k++; disegna(); if (k >= Math.max(A.t, B.t)) { clearInterval(timer); const m = $q('.msg');
      m.textContent = (ok ? 'Esatto! ' : 'Non proprio. ') + `Client-server: ${A.t} turni, P2P: ${B.t}. ` + (n <= 2 ? 'Con pochi computer la differenza è piccola.' : 'Nel client-server il server deve mandare tutto a tutti, e il tempo cresce con il numero di computer; nel P2P ogni nuovo peer porta anche la sua capacità di invio, e il sistema scala.') + ' Provate con un altro numero di computer.'; m.style.color = ok ? 'var(--ok)' : 'var(--ko)'; } }, Math.min(260, 6000 / Math.max(A.t, B.t)));
  });
  $q('.p2-n').onchange = nuovo; up(); nuovo();
}
