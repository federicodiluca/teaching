/* Socket (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - socketLab(el, etichetta): client e server, ognuno con le sue chiamate (socket, bind, listen, accept, connect,
     send, recv, close). Si chiamano una alla volta: si vedono lo stato dei socket, l'association che si riempie,
     le chiamate bloccanti e i pacchetti in rete. Missioni con TCP e con UDP.
   - threadLab(el, etichetta): il server e i thread, iterativo, un thread per client o pool, con il diagramma di Gantt.
   - castLab(el, etichetta): chi riceve il pacchetto? Unicast, broadcast e multicast su due reti unite da un router.
   Gli stili sono in assets/giochi.css (sezione "socket"). */

/* ---------- le chiamate del socket ---------- */
const SK_IP = { c: '192.168.1.20', s: '192.168.1.10' }, SK_NOME = { c: 'Client', s: 'Server' };
const SK_OBIETTIVI = {
  TCP: [['ascolto', 'Il server è in ascolto sulla porta 8080'], ['conn', 'La connessione è stabilita (handshake a tre vie)'], ['rs', 'Il server riceve «ciao» dal client'], ['rc', 'Il client riceve la risposta del server'], ['chiusi', 'Tutti i socket sono chiusi']],
  UDP: [['legato', 'Il server è legato alla porta 9000'], ['rs', 'Il server riceve il datagram «ciao»'], ['rc', 'Il client riceve la risposta del server'], ['chiusi', 'Tutti i socket sono chiusi']]
};
function socketLab(el, label = 'Le chiamate del socket') {
  const st = stat(label);
  let modo = 'TCP', L, fatti, errori, finito;
  el.innerHTML = `<div class="card sklab">${turn()}<div class="row"><button class="btn sec" data-m="TCP">Missione TCP</button><button class="btn sec" data-m="UDP">Missione UDP</button></div>
   <p class="q sk-q"></p><ul class="sk-ob"></ul><div class="sk-tre"><div class="sk-lato" data-l="c"></div><div class="sk-rete"><b>In rete</b><ol></ol></div><div class="sk-lato" data-l="s"></div></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.sklab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Missioni completate senza errori: ${st.ok} su ${st.tot}`;
  const chiamate = () => modo === 'TCP' ? ['socket', 'bind', 'listen', 'accept', 'connect', 'send', 'recv', 'close'] : ['socket', 'bind', 'listen', 'accept', 'connect', 'sendto', 'recvfrom', 'close'];
  const porta = l => modo === 'TCP' ? (l === 's' ? 8080 : 50123) : (l === 's' ? 9000 : 50124);
  const altro = l => l === 'c' ? 's' : 'c';
  const rete = (da, testo) => { $q('.sk-rete ol').insertAdjacentHTML('beforeend', `<li class="${da === 'c' ? 'dx' : 'sx'}">${da === 'c' ? '' : '← '}${escH(testo)}${da === 'c' ? ' →' : ''}</li>`); };
  function nuovo(m) {
    modo = m; errori = 0; finito = false; fatti = {};
    L = { c: { socks: [], bloc: null }, s: { socks: [], bloc: null, coda: [], ultimo: null } };
    c.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    $q('.sk-q').innerHTML = m === 'TCP' ? 'Con <b>TCP</b>: il client si connette al server sulla porta 8080, gli manda «ciao», il server risponde, poi tutti chiudono. Chiamate le funzioni nell\'ordine giusto, dal lato giusto.'
      : 'Con <b>UDP</b>: nessuna connessione. Il server aspetta datagram sulla porta 9000, il client gli manda «ciao» e il server risponde a chi gliel\'ha mandato. Poi tutti chiudono.';
    $q('.sk-rete ol').innerHTML = ''; dice('Cominciate da uno dei due lati.', 'var(--mute)'); disegna();
  }
  function dice(t, col) { const m = $q('.msg'); m.textContent = t; m.style.color = col; }
  function sbaglia(t) { errori++; dice(t, 'var(--ko)'); }
  function attivo(l) { return L[l].socks.find(s => s.stato === 'connesso') || L[l].socks.find(s => s.stato !== 'chiuso'); }
  function disegna() {
    for (const l of ['c', 's']) {
      const S = L[l], box = c.querySelector(`.sk-lato[data-l="${l}"]`);
      const socks = S.socks.map(s => `<div class="sk-sock ${s.stato}"><b>${s.nome}</b><span class="sk-st">${s.stato}</span><code>(${s.proto}, ${s.pL ? `${SK_IP[l]}:${s.pL}` : '–'}, ${s.pR ? `${SK_IP[altro(l)]}:${s.pR}` : '–'})</code>${s.buf.length ? `<small>in arrivo: ${s.buf.map(x => `«${escH(x)}»`).join(' ')}</small>` : ''}</div>`).join('') || '<div class="sk-sock vuoto">nessun socket</div>';
      box.innerHTML = `<div class="sk-tit"><b>${SK_NOME[l]}</b> <code>${SK_IP[l]}</code></div>${S.bloc ? `<div class="sk-bloc">⏳ bloccato in ${S.bloc}()</div>` : ''}${socks}<div class="sk-api">${chiamate().map(f => `<button class="btn sec" data-f="${f}" data-l="${l}"${S.bloc || finito ? ' disabled' : ''}>${f}()</button>`).join('')}</div>`;
    }
    $q('.sk-ob').innerHTML = SK_OBIETTIVI[modo].map(([k, t]) => `<li class="${fatti[k] ? 'ok' : ''}">${fatti[k] ? '✓' : '○'} ${t}</li>`).join('');
  }
  function controlla() {
    const tutti = [...L.c.socks, ...L.s.socks];
    if (tutti.length && tutti.every(s => s.stato === 'chiuso') && fatti.rc) fatti.chiusi = true;
    if (L.c.bloc && L.s.bloc && !finito) { finito = true; errori++; st.tot++; up(); return dice(`Stallo! Il client è bloccato in ${L.c.bloc}() e il server in ${L.s.bloc}(): ognuno aspetta l'altro e nessuno può più fare niente. Ricominciate la missione con i pulsanti in alto.`, 'var(--ko)'); }
    if (SK_OBIETTIVI[modo].every(([k]) => fatti[k]) && !finito) { finito = true; st.tot++; if (!errori) st.ok++; up();
      dice(`Missione completata${errori ? ` (con ${errori} chiamat${errori === 1 ? 'a sbagliata' : 'e sbagliate'})` : ', senza errori'}! ${modo === 'TCP' ? 'Con TCP il server ha due socket: quello di ascolto e quello restituito da accept per parlare con il client.' : 'Con UDP non ci sono listen, accept e connect: ogni datagram porta con sé l\'indirizzo del destinatario.'}`, 'var(--ok)'); }
  }
  function ricevi(l, s) {
    const S = L[l], x = s.buf.shift();
    if (l === 's') fatti.rs = fatti.rs || x === 'ciao'; else fatti.rc = true;
    return `${SK_NOME[l]}: ${modo === 'TCP' ? 'recv' : 'recvfrom'}() restituisce «${x}»${modo === 'UDP' && l === 's' ? `, da ${SK_IP.c}:${S.ultimo}` : ''}.`;
  }
  function chiama(l, f) {
    const S = L[l], A = L[altro(l)], s = attivo(l), nome = SK_NOME[l];
    if (f === 'socket') { if (s) return sbaglia(`${nome}: c'è già un socket aperto, usate quello.`);
      S.socks.push({ nome: l === 's' && modo === 'TCP' ? 'socket di ascolto' : 'socket', proto: modo, stato: 'creato', pL: 0, pR: 0, buf: [] }); return dice(`${nome}: socket(${modo === 'TCP' ? 'SOCK_STREAM' : 'SOCK_DGRAM'}) crea un socket ${modo}, ancora senza indirizzo.`, 'var(--ink)'); }
    if (!s) return sbaglia(`${nome}: prima serve un socket: chiamate socket().`);
    if (f === 'bind') { if (s.stato !== 'creato') return sbaglia(`${nome}: bind() si fa una volta sola, subito dopo socket().`);
      if (l === 'c') return sbaglia('Il client di solito non chiama bind(): la sua porta (effimera) la sceglie il sistema operativo quando serve.');
      s.pL = porta(l); s.stato = 'legato'; if (modo === 'UDP') fatti.legato = true; return dice(`Server: bind() lega il socket a ${SK_IP.s}:${s.pL}.`, 'var(--ink)'); }
    if (f === 'listen') { if (modo === 'UDP') return sbaglia('UDP non ha connessioni: listen() non serve.');
      if (l === 'c') return sbaglia('listen() lo chiama chi aspetta le connessioni: il server.');
      if (s.stato !== 'legato') return sbaglia('Server: prima di listen() il socket va legato a una porta con bind().');
      s.stato = 'ascolto'; fatti.ascolto = true; return dice('Server: listen() mette il socket in ascolto. Le connessioni in arrivo aspettano in coda.', 'var(--ink)'); }
    if (f === 'accept') { if (modo === 'UDP') return sbaglia('UDP non ha connessioni: accept() non serve.');
      if (l === 'c') return sbaglia('accept() lo chiama il server, per accettare una connessione.');
      const a = S.socks.find(x => x.stato === 'ascolto'); if (!a) return sbaglia('Server: accept() funziona solo su un socket in ascolto (bind e listen).');
      if (S.coda.length) { S.socks.push(S.coda.shift()); return dice('Server: accept() restituisce un nuovo socket, connesso al client.', 'var(--ink)'); }
      S.bloc = 'accept'; return dice('Server: accept() si blocca finché non arriva una connessione.', 'var(--ink)'); }
    if (f === 'connect') { if (modo === 'UDP') return sbaglia('In questa missione con UDP non ci si connette: si usa sendto() con l\'indirizzo del destinatario.');
      if (l === 's') return sbaglia('connect() lo chiama il client, per connettersi al server.');
      if (s.stato === 'connesso') return sbaglia('Client: il socket è già connesso.');
      if (!A.socks.some(x => x.stato === 'ascolto')) { rete('c', 'SYN'); rete('s', 'RST'); return sbaglia('Connection refused: sulla porta 8080 del server nessuno è in ascolto. Il server deve fare prima bind() e listen().'); }
      s.pL = porta('c'); s.pR = 8080; s.stato = 'connesso'; rete('c', 'SYN'); rete('s', 'SYN + ACK'); rete('c', 'ACK'); fatti.conn = true;
      const nuovoS = { nome: 'socket connesso', proto: 'TCP', stato: 'connesso', pL: 8080, pR: s.pL, buf: [], peer: s }; s.peer = nuovoS;
      if (A.bloc === 'accept') { A.bloc = null; A.socks.push(nuovoS); return dice('Client: connect() fa l\'handshake a tre vie. Il server era bloccato in accept(): ora si sblocca con un nuovo socket connesso.', 'var(--ink)'); }
      A.coda.push(nuovoS); return dice('Client: connect() fa l\'handshake a tre vie. La connessione aspetta in coda finché il server non chiama accept().', 'var(--ink)'); }
    if (f === 'send') {
      if (s.stato !== 'connesso') return sbaglia(l === 's' && s.stato === 'ascolto' ? 'Server: sul socket di ascolto non si fa send(): serve il socket connesso restituito da accept().' : `${nome}: send() funziona solo su un socket connesso.`);
      if (!s.peer || s.peer.stato === 'chiuso') return sbaglia(`${nome}: l'altro lato ha chiuso la connessione.`);
      const t = l === 'c' ? 'ciao' : 'ciao a te'; rete(l, `dati «${t}»`); s.peer.buf.push(t);
      if (A.bloc === 'recv' && attivo(altro(l)) === s.peer) { A.bloc = null; return dice(`${nome}: send() spedisce «${t}». ${ricevi(altro(l), s.peer)} (era bloccato in recv e si sblocca)`, 'var(--ink)'); }
      return dice(`${nome}: send() spedisce «${t}».`, 'var(--ink)'); }
    if (f === 'recv') {
      if (s.stato !== 'connesso') return sbaglia(l === 's' && s.stato === 'ascolto' ? 'Server: sul socket di ascolto non si fa recv(): prima accept(), che restituisce il socket connesso.' : `${nome}: recv() funziona solo su un socket connesso.`);
      if (s.buf.length) return dice(ricevi(l, s), 'var(--ink)');
      if (s.peer && s.peer.stato === 'chiuso') return dice(`${nome}: recv() restituisce 0: l'altro lato ha chiuso la connessione.`, 'var(--ink)');
      S.bloc = 'recv'; return dice(`${nome}: recv() si blocca finché non arrivano dati.`, 'var(--ink)'); }
    if (f === 'sendto') {
      if (l === 's' && !S.ultimo) return sbaglia('Server: a chi rispondere? L\'indirizzo del client si scopre con recvfrom().');
      if (!s.pL) { s.pL = porta(l); s.stato = 'legato'; }
      const t = l === 'c' ? 'ciao' : 'ciao a te', d = A.socks.find(x => x.stato !== 'chiuso' && x.pL === (l === 'c' ? 9000 : S.ultimo)); rete(l, `datagram «${t}»`);
      if (!d) { errori++; return dice(`${nome}: sendto() spedisce il datagram... ma nessun socket è legato a quella porta e va perso, senza errori: UDP non garantisce la consegna. ${l === 'c' ? 'Il server deve fare prima bind().' : ''}`, 'var(--ko)'); }
      d.buf.push(t); if (l === 'c') A.ultimo = s.pL;
      if (A.bloc === 'recvfrom') { A.bloc = null; return dice(`${nome}: sendto() spedisce «${t}». ${ricevi(altro(l), d)}`, 'var(--ink)'); }
      return dice(`${nome}: sendto() spedisce il datagram «${t}» a ${SK_IP[altro(l)]}:${d.pL}.`, 'var(--ink)'); }
    if (f === 'recvfrom') {
      if (!s.pL) return sbaglia(`${nome}: il socket non ha ancora una porta: nessuno può mandargli datagram. ${l === 's' ? 'Prima bind().' : 'Prima mandate qualcosa con sendto().'}`);
      if (s.buf.length) return dice(ricevi(l, s), 'var(--ink)');
      S.bloc = 'recvfrom'; return dice(`${nome}: recvfrom() si blocca finché non arriva un datagram.`, 'var(--ink)'); }
    if (f === 'close') {
      if (modo === 'TCP' && l === 's' && S.socks.some(x => x.stato === 'connesso' && x.buf.length)) return sbaglia('Server: ci sono dati non ancora letti con recv().');
      if (!fatti.rc) return sbaglia(`${nome}: chiudere adesso interromperebbe lo scambio: completate prima la missione.`);
      S.socks.forEach(x => { if (x.stato === 'connesso') rete(l, 'FIN'); x.stato = 'chiuso'; });
      if (A.bloc === 'recv') { A.bloc = null; return dice(`${nome}: close() chiude i socket. L'altro lato era bloccato in recv(), che ora restituisce 0.`, 'var(--ink)'); }
      return dice(`${nome}: close() chiude ${S.socks.length > 1 ? 'i socket' : 'il socket'} e libera la porta.`, 'var(--ink)'); }
  }
  c.addEventListener('click', e => {
    const m = e.target.closest('[data-m]'); if (m) return nuovo(m.dataset.m);
    const b = e.target.closest('[data-f]'); if (!b || b.disabled) return;
    chiama(b.dataset.l, b.dataset.f); controlla(); disegna();
  });
  up(); nuovo('TCP');
}

/* ---------- il server e i thread ----------
   threadLab(el, etichetta): tre versioni di un server Java (iterativo, un thread per client, pool di 2 thread) e
   alcuni client che arrivano con richieste di durata diversa. Si prevede quando un client riceve la risposta, poi
   il diagramma di Gantt mostra attesa e servizio di ogni client, thread per thread. */
const TH_SERVER = [
  { nome: 'Iterativo', k: 1, code: 'ServerSocket ss = new ServerSocket(8080);\nwhile (true) {\n    Socket s = ss.accept();\n    gestisci(s);   // finché non ha finito, nessun altro accept\n}' },
  { nome: 'Un thread per client', k: Infinity, code: 'ServerSocket ss = new ServerSocket(8080);\nwhile (true) {\n    Socket s = ss.accept();\n    new Thread(() -> gestisci(s)).start();\n}' },
  { nome: 'Pool di 2 thread', k: 2, code: 'ExecutorService pool = Executors.newFixedThreadPool(2);\nServerSocket ss = new ServerSocket(8080);\nwhile (true) {\n    Socket s = ss.accept();\n    pool.submit(() -> gestisci(s));\n}' }
];
function thSimula(clienti, k) {
  const liberi = [], out = [];
  for (const [i, c] of clienti.entries()) {
    let t = -1, best = Infinity;
    for (let j = 0; j < Math.min(k, clienti.length); j++) { const f = liberi[j] ?? 0; if (Math.max(f, c.a) < best) { best = Math.max(f, c.a); t = j; } }
    out.push({ ...c, i, ini: best, fine: best + c.d, th: t + 1 }); liberi[t] = best + c.d;
  }
  return out;
}
function threadLab(el, label = 'Il server e i thread') {
  const st = stat(label);
  let S, C, R, chi, primo, fatto;
  el.innerHTML = `<div class="card thlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro scenario</button><span class="th-modo"></span></div>
   <div class="th-due"><pre class="th-code"></pre><table class="th-tab"></table></div><p class="q th-q"></p>
   <div class="row"><input class="th-in" type="number" min="0" max="99" inputmode="numeric" aria-label="Secondo"><button class="btn" data-a="v">Verifica</button></div>
   <div class="th-g"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.thlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function gantt(mostra) {
    const T = Math.max(...R.map(r => r.fine)), W = Math.max(300, Math.min(640, $q(".th-g").clientWidth || 560)), x0 = 70, sc = (W - x0 - 10) / T, h = 26, H = R.length * h + 30;
    let s = '';
    for (let t = 0; t <= T; t++) s += `<line x1="${x0 + t * sc}" y1="4" x2="${x0 + t * sc}" y2="${H - 22}" class="th-griglia"/>${t % (T > 16 ? 2 : 1) ? '' : `<text x="${x0 + t * sc}" y="${H - 8}" class="th-ass">${t}</text>`}`;
    R.forEach((r, i) => { const y = 6 + i * h;
      s += `<text x="4" y="${y + 15}" class="th-nome${r.i === chi ? ' chi' : ''}">Client ${r.i + 1}</text><circle cx="${x0 + r.a * sc}" cy="${y + 10}" r="3.5" class="th-arr"/>`;
      if (mostra) { if (r.ini > r.a) s += `<rect x="${x0 + r.a * sc}" y="${y + 3}" width="${(r.ini - r.a) * sc}" height="14" class="th-att"/>`;
        s += `<rect x="${x0 + r.ini * sc}" y="${y + 1}" width="${r.d * sc}" height="18" rx="4" class="th-srv th${(r.th - 1) % 5}"/><text x="${x0 + (r.ini + r.d / 2) * sc}" y="${y + 14}" class="th-lab">T${r.th}</text>`; } });
    $q('.th-g').innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="th-svg">${s}</svg><div class="th-leg"><span><i class="th-l-arr"></i> arrivo</span>${mostra ? '<span><i class="th-l-att"></i> in attesa</span><span><i class="th-l-srv"></i> servito dal thread T…</span>' : ''}</div>`;
  }
  function nuovo() {
    S = pick(TH_SERVER); const n = rnd(4, 5); let a = 0;
    C = Array.from({ length: n }, (_, i) => { if (i) a += rnd(0, 2); return { a, d: i === 0 || Math.random() < .25 ? rnd(4, 7) : rnd(1, 2) }; });
    R = thSimula(C, S.k); chi = rnd(1, n - 1); primo = true; fatto = false;
    $q('.th-modo').innerHTML = `Server: <b>${S.nome}</b>`; $q('.th-code').textContent = S.code;
    $q('.th-tab').innerHTML = `<tr><th>Client</th><th>arriva al secondo</th><th>la richiesta dura</th></tr>${C.map((x, i) => `<tr${i === chi ? ' class="chi"' : ''}><td>${i + 1}</td><td>${x.a}</td><td>${x.d} s</td></tr>`).join('')}`;
    $q('.th-q').innerHTML = `Con questo server, a che secondo il <b>client ${chi + 1}</b> riceve la risposta completa?`;
    $q('.th-in').value = ''; $q('.msg').textContent = ''; gantt(false);
  }
  function verifica() {
    if (fatto) return; const v = $q('.th-in').value.trim(), m = $q('.msg'); if (v === '') { m.textContent = 'Scrivete un numero.'; m.style.color = 'var(--mute)'; return; }
    const r = R[chi], ok = +v === r.fine; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (!ok) { m.textContent = 'Non è così: riprovate. Chiedetevi quando un thread si libera per lui.'; m.style.color = 'var(--ko)'; return; }
    fatto = true; gantt(true);
    m.textContent = `Esatto: al secondo ${r.fine}. ` + (r.ini > r.a ? `Arriva al secondo ${r.a} ma aspetta ${r.ini - r.a} s, perché ${S.k === 1 ? 'il server iterativo serve un client alla volta' : 'i 2 thread del pool sono occupati'}.` : `Arriva al secondo ${r.a} e viene servito subito, per ${r.d} s.`) + (S.k === Infinity ? ' Con un thread per client nessuno aspetta, ma con migliaia di client i thread diventano troppi: per questo si usa il pool.' : '');
    m.style.color = 'var(--ok)';
  }
  c.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; a.dataset.a === 'n' ? nuovo() : verifica(); });
  $q('.th-in').addEventListener('keydown', e => { if (e.key === 'Enter') verifica(); });
  up(); nuovo();
}

/* ---------- chi riceve il pacchetto? ----------
   castLab(el, etichetta): due reti locali unite da un router; il mittente invia in unicast, in unicast a ogni membro
   del gruppo, in broadcast o in multicast. Si prevede quanti host ricevono il pacchetto e quante copie escono dal
   mittente, poi si vedono i collegamenti usati e chi lo riceve. */
const CA_HOST = [['A1', 160, 'a'], ['A2', 230, 'a'], ['A3', 300, 'a'], ['A4', 370, 'a'], ['B1', 160, 'b'], ['B2', 230, 'b'], ['B3', 300, 'b'], ['B4', 370, 'b']];
const CA_MODI = {
  uni: { nome: 'Unicast', spiega: 'Un pacchetto, un destinatario: lo riceve solo l\'host con quell\'indirizzo IP.' },
  multiuni: { nome: 'Unicast ripetuto', spiega: 'Per raggiungere tutti i membri con l\'unicast il mittente deve mandare una copia per ognuno: tante copie, tanta banda.' },
  broad: { nome: 'Broadcast', spiega: 'Il broadcast arriva a tutti gli host della rete locale, ma il router non lo inoltra: la rete B non lo vede.' },
  multi: { nome: 'Multicast', spiega: 'Una sola copia esce dal mittente; la ricevono solo gli host che si sono iscritti al gruppo (joinGroup), anche oltre il router, che la inoltra solo dove c\'è qualche iscritto.' }
};
function castLab(el, label = 'Chi riceve il pacchetto?') {
  const st = stat(label);
  let M, membri, dest, primo, fatto;
  el.innerHTML = `<div class="card calab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro invio</button></div>
   <p class="q ca-q"></p><div class="ca-rete"></div>
   <div class="row ca-ris"><label>Host che ricevono il pacchetto <input type="number" min="0" max="8" class="ca-h" inputmode="numeric"></label><label>Copie che escono dal mittente <input type="number" min="0" max="8" class="ca-c" inputmode="numeric"></label><button class="btn" data-a="v">Verifica</button></div>
   <p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.calab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function esito() {
    const B = membri.some(h => h[0] === 'B');
    if (M === 'uni') return { ric: [dest], copie: 1, link: new Set(['s', 'a', ...(dest[0] === 'B' ? ['r', 'b'] : [])]) };
    if (M === 'multiuni') return { ric: membri, copie: membri.length, link: new Set(['s', 'a', ...(B ? ['r', 'b'] : [])]) };
    if (M === 'broad') return { ric: CA_HOST.filter(h => h[2] === 'a').map(h => h[0]), copie: 1, link: new Set(['s', 'a']) };
    return { ric: membri, copie: 1, link: new Set(['s', 'a', ...(B ? ['r', 'b'] : [])]) };
  }
  function disegna(E) {
    const y = { a: 70, b: 210 }, on = k => E && E.link.has(k) ? ' on' : '';
    let s = `<line x1="40" y1="70" x2="420" y2="70" class="ca-bus${on('a')}"/><line x1="40" y1="210" x2="420" y2="210" class="ca-bus${on('b')}"/>
      <line x1="420" y1="70" x2="500" y2="140" class="ca-bus${on('r')}"/><line x1="420" y1="210" x2="500" y2="140" class="ca-bus${on('b') && on('r')}"/>
      <rect x="460" y="118" width="84" height="44" rx="10" class="ca-router"/><text x="502" y="145" class="ca-t">router</text>
      <text x="44" y="100" class="ca-rt">rete A</text><text x="44" y="240" class="ca-rt">rete B</text>
      <line x1="60" y1="40" x2="60" y2="70" class="ca-bus${on('s')}"/><rect x="14" y="10" width="92" height="32" rx="8" class="ca-mitt"/><text x="60" y="31" class="ca-t ca-tm">mittente</text>`;
    if (E && E.copie) s += Array.from({ length: E.copie }, (_, i) => `<circle cx="${76 + i * 10}" cy="56" r="4" class="ca-pk" style="animation-delay:${i * .08}s"/>`).join('');
    for (const [n, x, r] of CA_HOST) {
      const yy = r === 'a' ? 26 : 254, yl = r === 'a' ? 42 : 238, m = membri.includes(n), ric = E && E.ric.includes(n), d = M === 'uni' && dest === n;
      s += `<line x1="${x}" y1="${yl}" x2="${x}" y2="${y[r]}" class="ca-bus${ric ? ' on' : ''}"/><rect x="${x - 28}" y="${yy - 16}" width="56" height="32" rx="8" class="ca-host${ric ? ' ric' : ''}${d ? ' dest' : ''}"/><text x="${x}" y="${yy + 5}" class="ca-t">${n}</text>`;
      if (m && M !== 'uni' && M !== 'broad') s += `<text x="${x + 24}" y="${yy - 12}" class="ca-g">★</text>`;
    }
    $q('.ca-rete').innerHTML = `<svg viewBox="0 0 560 280" class="ca-svg">${s}</svg>${M !== 'uni' && M !== 'broad' ? '<small>★ = iscritto al gruppo 230.0.0.1</small>' : ''}`;
  }
  function nuovo() {
    M = pick(['uni', 'multiuni', 'broad', 'multi', 'multi']); membri = shuffle(CA_HOST.map(h => h[0])).slice(0, rnd(2, 4)).sort(); dest = pick(CA_HOST)[0]; primo = true; fatto = false;
    const ind = { uni: `all'host <b>${dest}</b> (unicast)`, multiuni: `a ognuno degli iscritti al gruppo, con un <b>unicast per ciascuno</b>`, broad: 'in <b>broadcast</b> sulla rete A (255.255.255.255)', multi: 'in <b>multicast</b> al gruppo 230.0.0.1' }[M];
    $q('.ca-q').innerHTML = `Il mittente manda un pacchetto ${ind}. Quanti host lo ricevono? Quante copie escono dal mittente?`;
    $q('.ca-h').value = ''; $q('.ca-c').value = ''; $q('.msg').textContent = ''; disegna();
  }
  function verifica() {
    if (fatto) return; const h = $q('.ca-h').value, cp = $q('.ca-c').value, m = $q('.msg');
    if (h === '' || cp === '') { m.textContent = 'Rispondete a tutte e due le domande.'; m.style.color = 'var(--mute)'; return; }
    const E = esito(), okH = +h === E.ric.length, okC = +cp === E.copie, ok = okH && okC; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (!ok) { m.textContent = `${okH ? 'Gli host sono giusti' : 'Gli host non sono giusti'}, ${okC ? 'le copie sono giuste' : 'le copie non sono giuste'}: riprovate.`; m.style.color = 'var(--ko)'; return; }
    fatto = true; disegna(E); m.textContent = `Esatto: ${E.ric.length} host, ${E.copie} ${E.copie === 1 ? 'copia' : 'copie'}. ${CA_MODI[M].spiega}`; m.style.color = 'var(--ok)';
  }
  c.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; a.dataset.a === 'n' ? nuovo() : verifica(); });
  c.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) verifica(); });
  up(); nuovo();
}
