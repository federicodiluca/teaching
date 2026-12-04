/* Socket (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - socketLab(el, etichetta): client e server, ognuno con le sue chiamate (socket, bind, listen, accept, connect,
     send, recv, close). Si chiamano una alla volta: si vedono lo stato dei socket, l'association che si riempie,
     le chiamate bloccanti e i pacchetti in rete. Missioni con TCP e con UDP.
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
