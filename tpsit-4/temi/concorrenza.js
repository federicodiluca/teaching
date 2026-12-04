/* Concorrenza (TPSIT 4): motore comune dei giochi in cui lo scheduler siete voi. Solo definizioni: va caricato dopo assets/giochi.js.
   Uno scenario: {nome, desc, sem: {nome: valore}, vars: {...}, mon: true, box: {nome: capacità}, procs: [{nome, rip, code: [istr]}],
                  vista(v, st) -> html (facoltativa), missioni: [{t, ok(st, ultimo)}]}
   Istruzioni: {P: 's'} {V: 's'} — semafori di Dijkstra (V sveglia il primo in coda, altrimenti incrementa)
               {t, f(v, L, nome), sc} — operazione su variabili condivise v e locali L; sc = dentro la sezione critica
               {enter: true} {exit: true} {wait: 'c', se: v => ...} {signal: 'c'} — monitor alla Hansen: signal è
               l'ultima istruzione del metodo e passa il monitor al processo svegliato (o lo libera)
               {send: 'mb', val: (v, L) => x} {receive: 'mb', into: 'x'} — mailbox con capacità (0 = rendez-vous stretto)
   - schedLab(el, scenari, etichetta): si sceglie a ogni passo il processo che esegue la prossima istruzione; missioni.
   - CC.esplora(scenario): prova tutti gli interleaving e restituisce i risultati finali, i deadlock e le violazioni
     della mutua esclusione, ciascuno con una sequenza di passi che lo produce.
   - bernLab(el, coppie, etichetta): tutti gli interleaving da scoprire e il verdetto delle condizioni di Bernstein.
   - CC_PARCHEGGIO: il parcheggio con il semaforo posti (P, V, coda e risveglio).
   - pvLab(el, schemi, etichetta): mettete P e V negli schemi, verifica con tutti gli ordini di esecuzione e controesempio.
   - CC_BUFFER: il buffer circolare con vuoto, pieno e mutex, e una soluzione sbagliata da mettere in stallo.
   - CC_LETTORI: la sala di lettura con la prima soluzione (nl, mutex, w).
   - CC_MONITOR: il parcheggio con il monitor alla Hansen (ingresso, wait e signal).
   - CC_MESSAGGI: la mailbox asincrona, con rendez-vous e con buffer da 2.
   Gli stili sono in assets/giochi.css (sezione "concorrenza"). */

const CC = (() => {
  const copia = x => JSON.parse(JSON.stringify(x));
  function inizio(sc) {
    const st = { sem: {}, vars: copia(sc.vars || {}), procs: [], mon: { owner: null, entry: [], cond: {} }, box: {}, log: [], passi: [] };
    Object.entries(sc.sem || {}).forEach(([k, v]) => st.sem[k] = { v, coda: [] });
    Object.entries(sc.box || {}).forEach(([k, cap]) => st.box[k] = { cap, msgs: [], attSend: [], attRecv: [] });
    sc.procs.forEach(() => st.procs.push({ pc: 0, giro: 1, stato: 'pronto', su: null, L: {} }));
    return st;
  }
  const testo = i => i.t || (i.P ? `P(${i.P})` : i.V ? `V(${i.V})` : i.enter ? 'entra nel monitor' : i.exit ? 'esce dal monitor' : i.wait ? `${i.se ? 'se serve, ' : ''}wait(${i.wait})` : i.signal ? `signal(${i.signal})` : i.send ? `send(${i.send}, ${i.vt || 'msg'})` : i.receive ? `${i.into} = receive(${i.receive})` : '');
  function avanza(sc, st, i) {
    const p = st.procs[i], code = sc.procs[i].code, rip = sc.procs[i].rip || 1;
    p.pc++; if (p.pc >= code.length) { if (p.giro < rip) { p.giro++; p.pc = 0; } else p.stato = 'finito'; }
  }
  const sveglia = (sc, st, j) => { st.procs[j].stato = 'pronto'; st.procs[j].su = null; avanza(sc, st, j); };
  function passaMonitor(sc, st) { const m = st.mon; m.owner = null; if (m.entry.length) { const j = m.entry.shift(); m.owner = j; sveglia(sc, st, j); return j; } return null; }
  /* esegue la prossima istruzione del processo i; restituisce {testo, esito: ['ok'|'ko'|'info', msg] o null} */
  function esegui(sc, st, i) {
    const p = st.procs[i], ins = sc.procs[i].code[p.pc], nome = sc.procs[i].nome; let esito = null, nota = '';
    if ((ins.P || ins.V) && ins.se && !ins.se(st.vars)) { avanza(sc, st, i); nota = 'la condizione è falsa: non fa niente'; }
    else if (ins.P) { const s = st.sem[ins.P]; if (s.v > 0) { s.v--; avanza(sc, st, i); nota = `${ins.P} scende a ${s.v}`; } else { p.stato = 'bloccato'; p.su = ins.P; s.coda.push(i); nota = `${ins.P} vale 0: ${nome} si blocca in coda`; } }
    else if (ins.V) { const s = st.sem[ins.V]; if (s.coda.length) { const j = s.coda.shift(); sveglia(sc, st, j); nota = `sveglia ${sc.procs[j].nome}, ${ins.V} resta ${s.v}`; } else { s.v++; nota = `${ins.V} sale a ${s.v}`; } avanza(sc, st, i); }
    else if (ins.enter) { const m = st.mon; if (m.owner === null) { m.owner = i; avanza(sc, st, i); nota = 'entra nel monitor'; } else { p.stato = 'bloccato'; p.su = 'monitor'; m.entry.push(i); nota = 'il monitor è occupato: aspetta all\'ingresso'; } }
    else if (ins.exit) { avanza(sc, st, i); const j = passaMonitor(sc, st); nota = 'esce dal monitor' + (j !== null ? `, entra ${sc.procs[j].nome}` : ''); }
    else if (ins.wait) { if (ins.se && !ins.se(st.vars)) { avanza(sc, st, i); nota = 'non serve aspettare'; }
      else { const m = st.mon; (m.cond[ins.wait] = m.cond[ins.wait] || []).push(i); p.stato = 'bloccato'; p.su = ins.wait; const j = passaMonitor(sc, st); nota = `wait(${ins.wait}): lascia il monitor e aspetta` + (j !== null ? `, entra ${sc.procs[j].nome}` : ''); } }
    else if (ins.signal) { const m = st.mon, q = m.cond[ins.signal] || []; avanza(sc, st, i);
      if (q.length) { const j = q.shift(); m.owner = j; sveglia(sc, st, j); nota = `signal(${ins.signal}): il monitor passa a ${sc.procs[j].nome}`; }
      else { const j = passaMonitor(sc, st); nota = `signal(${ins.signal}) senza nessuno in attesa: va persa` + (j !== null ? `, entra ${sc.procs[j].nome}` : ''); } }
    else if (ins.send) { const b = st.box[ins.send], val = ins.val(st.vars, p.L);
      if (b.attRecv.length) { const j = b.attRecv.shift(); st.procs[j].L[sc.procs[j].code[st.procs[j].pc].into] = val; sveglia(sc, st, j); avanza(sc, st, i); nota = `consegna ${val} direttamente a ${sc.procs[j].nome}`; }
      else if (b.msgs.length < b.cap) { b.msgs.push(val); avanza(sc, st, i); nota = `mette ${val} nella mailbox`; }
      else { p.stato = 'bloccato'; p.su = ins.send; b.attSend.push([i, val]); nota = b.cap ? 'la mailbox è piena: il mittente aspetta' : 'nessuno riceve ancora: il mittente aspetta (rendez-vous)'; } }
    else if (ins.receive) { const b = st.box[ins.receive];
      if (b.msgs.length) { p.L[ins.into] = b.msgs.shift(); avanza(sc, st, i); nota = `riceve ${p.L[ins.into]}`; if (b.attSend.length) { const [j, val] = b.attSend.shift(); b.msgs.push(val); sveglia(sc, st, j); nota += `, ${sc.procs[j].nome} può mettere il suo messaggio`; } }
      else if (b.attSend.length) { const [j, val] = b.attSend.shift(); p.L[ins.into] = val; sveglia(sc, st, j); avanza(sc, st, i); nota = `riceve ${val} direttamente da ${sc.procs[j].nome}`; }
      else { p.stato = 'bloccato'; p.su = ins.receive; b.attRecv.push(i); nota = 'la mailbox è vuota: aspetta un messaggio'; } }
    else { const r = ins.f ? ins.f(st.vars, p.L, nome) : null; if (Array.isArray(r)) esito = r; avanza(sc, st, i); }
    st.passi.push(i); st.log.push(`${nome}: ${testo(ins)}${nota ? ' → ' + nota : ''}`);
    return { testo: testo(ins), nota, esito };
  }
  const inSC = (sc, st) => st.procs.map((p, i) => p.stato !== 'finito' && sc.procs[i].code[p.pc] && sc.procs[i].code[p.pc].sc && p.stato === 'pronto' ? i : -1).filter(i => i >= 0);
  const pronti = st => st.procs.map((p, i) => p.stato === 'pronto' ? i : -1).filter(i => i >= 0);
  const finito = st => st.procs.every(p => p.stato === 'finito');
  /* esplorazione completa: chiave di stato per non ripetere */
  function esplora(sc, limite = 20000) {
    const risultati = new Map(), deadlock = [], violazioni = []; let visti = new Set(), n = 0;
    const chiave = st => JSON.stringify([st.sem, st.vars, st.procs, st.mon, st.box]);
    const giu = (st) => {
      if (++n > limite) return; const k = chiave(st); if (visti.has(k)) return; visti.add(k);
      const dentro = inSC(sc, st); if (dentro.length > 1 && violazioni.length < 3) violazioni.push({ passi: st.passi.slice(), chi: dentro });
      if (finito(st)) { const r = sc.risultato ? sc.risultato(st.vars) : JSON.stringify(st.vars); if (!risultati.has(r)) risultati.set(r, st.passi.slice()); return; }
      const pr = pronti(st); if (!pr.length) { if (deadlock.length < 3) deadlock.push({ passi: st.passi.slice() }); return; }
      pr.forEach(i => { const s2 = copia({ ...st, log: [] }); const r = esegui(sc, s2, i); if (r.esito && r.esito[0] === 'ko') { if (violazioni.length < 3) violazioni.push({ passi: s2.passi.slice(), ko: r.esito[1] }); return; } giu(s2); });
    };
    giu(inizio(sc)); return { risultati, deadlock, violazioni, completo: n <= limite };
  }
  return { inizio, esegui, testo, inSC, pronti, finito, esplora, copia };
})();

/* ---------- lo scheduler siete voi ---------- */
function schedLab(el, scenari, label = 'Lo scheduler siete voi') {
  const st0 = stat(label);
  let si = 0, S, sc, storia, fatte = {}, ultimo;
  el.innerHTML = `<div class="card cclab">${turn()}<div class="row">${scenari.length > 1 ? `<select class="cc-sc">${scenari.map((s, i) => `<option value="${i}">${escH(s.nome)}</option>`).join('')}</select>` : ''}<button class="btn sec" data-a="i">◀ Indietro</button><button class="btn sec" data-a="r">Ricomincia</button></div>
   <p class="q cc-desc"></p><div class="cc-mis"></div><div class="cc-procs"></div><div class="cc-stato"></div><ol class="cc-log"></ol><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.cclab'), $q = x => c.querySelector(x);
  const tot = () => scenari.reduce((n, s) => n + s.missioni.length, 0), fatteN = () => Object.values(fatte).reduce((n, s) => n + s.size, 0);
  const up = () => $q('.stat').textContent = `Missioni completate: ${fatteN()} su ${tot()}`;
  function disegna() {
    const f = fatte[si] || new Set();
    $q('.cc-mis').innerHTML = '<b>Missioni</b><ol>' + sc.missioni.map((m, i) => `<li class="${f.has(i) ? 'fatta' : ''}">${m.t}${f.has(i) ? ' ✓' : ''}</li>`).join('') + '</ol>';
    $q('.cc-procs').innerHTML = sc.procs.map((p, i) => { const P = S.procs[i], stato = P.stato === 'finito' ? 'finito' : P.stato === 'bloccato' ? `bloccato su ${P.su}` : 'pronto';
      return `<div class="cc-p ${P.stato}${ultimo === i ? ' ultimo' : ''}"><div class="cc-pt"><b>${escH(p.nome)}</b><span class="cc-badge ${P.stato}">${stato}</span>${(p.rip || 1) > 1 ? `<small>giro ${P.giro} di ${p.rip}</small>` : ''}</div>
       ${Object.keys(P.L).length ? `<div class="cc-loc">locali: ${Object.entries(P.L).map(([k, v]) => `<code>${escH(k)} = ${escH(JSON.stringify(v))}</code>`).join(' ')}</div>` : ''}<ol class="cc-code">${p.code.map((ins, k) => `<li class="${P.stato !== 'finito' && k === P.pc ? 'pc' : ''}${ins.sc ? ' sc' : ''}">${escH(CC.testo(ins))}</li>`).join('')}</ol>
       <button class="btn${P.stato === 'pronto' ? '' : ' sec'}" data-p="${i}" ${P.stato === 'pronto' ? '' : 'disabled'}>Esegui un passo</button></div>`; }).join('');
    const sem = Object.entries(S.sem).map(([k, s]) => `<div class="cc-sem"><code>${k}</code> = <b>${s.v}</b><span class="cc-coda">coda: ${s.coda.length ? s.coda.map(j => `<i>${escH(sc.procs[j].nome)}</i>`).join('') : '<em>vuota</em>'}</span></div>`).join('');
    const mon = sc.mon ? `<div class="cc-sem"><code>monitor</code> = <b>${S.mon.owner === null ? 'libero' : escH(sc.procs[S.mon.owner].nome)}</b><span class="cc-coda">ingresso: ${S.mon.entry.map(j => `<i>${escH(sc.procs[j].nome)}</i>`).join('') || '<em>vuoto</em>'}${Object.entries(S.mon.cond).map(([k, q]) => ` · ${k}: ${q.map(j => `<i>${escH(sc.procs[j].nome)}</i>`).join('') || '<em>vuota</em>'}`).join('')}</span></div>` : '';
    const box = Object.entries(S.box).map(([k, b]) => `<div class="cc-sem"><code>${k}</code> (capacità ${b.cap >= 999 ? '∞' : b.cap}): <span class="cc-msgs">${b.msgs.map(x => `<i>${escH(x)}</i>`).join('') || '<em>vuota</em>'}</span></div>`).join('');
    $q('.cc-stato').innerHTML = `<div class="cc-sems">${sem}${mon}${box}</div>${sc.vista ? `<div class="cc-vista">${sc.vista(S.vars, S, sc)}</div>` : `<div class="cc-vars">${Object.entries(S.vars).map(([k, v]) => `<code>${k} = ${escH(JSON.stringify(v))}</code>`).join(' ')}</div>`}`;
    $q('.cc-log').innerHTML = S.log.slice(-5).map(r => `<li>${escH(r)}</li>`).join('');
  }
  function carica() { si = $q('.cc-sc') ? +$q('.cc-sc').value : 0; sc = scenari[si]; S = CC.inizio(sc); storia = []; ultimo = null; $q('.cc-desc').innerHTML = sc.desc; $q('.msg').textContent = ''; disegna(); }
  function controlla(r) {
    const m = $q('.msg'), f = fatte[si] = fatte[si] || new Set(); let nuove = [];
    sc.missioni.forEach((mi, i) => { if (!f.has(i) && mi.ok(S, r, sc)) { f.add(i); nuove.push(mi); } });
    const bloccati = !CC.finito(S) && !CC.pronti(S).length;
    if (nuove.length) { st0.tot = tot(); st0.ok = fatteN(); up(); m.innerHTML = 'Missione compiuta! ' + nuove.map(x => x.nota || '').join(' '); m.style.color = 'var(--ok)'; }
    else if (r.esito) { m.textContent = r.esito[1]; m.style.color = r.esito[0] === 'ko' ? 'var(--ko)' : 'var(--ink)'; }
    else if (bloccati) { m.textContent = 'Tutti i processi sono bloccati: è uno stallo (deadlock). Tornate indietro o ricominciate.'; m.style.color = 'var(--ko)'; }
    else if (CC.finito(S)) { m.textContent = 'Tutti i processi hanno finito.' + (sc.fine ? ' ' + sc.fine(S.vars) : ''); m.style.color = 'var(--ink)'; }
    else { m.textContent = r.nota ? r.nota[0].toUpperCase() + r.nota.slice(1) + '.' : ''; m.style.color = 'var(--mute)'; }
    disegna();
  }
  c.addEventListener('click', e => {
    const p = e.target.closest('[data-p]'); if (p) { storia.push(CC.copia(S)); const i = +p.dataset.p; ultimo = i; const r = CC.esegui(sc, S, i); controlla(r); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'r') carica(); if (b.dataset.a === 'i' && storia.length) { S = storia.pop(); ultimo = null; $q('.msg').textContent = ''; disegna(); }
  });
  if ($q('.cc-sc')) $q('.cc-sc').onchange = carica; up(); carica();
}

/* ---------- scenari: il conto in banca (interferenza) ---------- */
const CC_CONTO = (() => {
  const versa = (nome, q, mutex) => ({ nome, code: [...(mutex ? [{ P: 'mutex' }] : []), { t: 'x = conto', f: (v, L) => { L.x = v.conto; }, sc: true }, { t: `x = x + ${q}`, f: (v, L) => { L.x += q; }, sc: true }, { t: 'conto = x', f: (v, L) => { v.conto = L.x; }, sc: true }, ...(mutex ? [{ V: 'mutex' }] : [])] });
  const vista = v => `<div class="cc-conto">🏦 conto = <b>${v.conto} €</b></div>`;
  return [
    { nome: 'Il conto senza protezione', desc: 'Il conto vale 100 €. Anna versa 50 €, Luca versa 30 €: ognuno legge il conto in una variabile locale x, la aumenta e la riscrive. Siete lo scheduler: scegliete chi esegue ogni passo.',
      vars: { conto: 100 }, procs: [versa('Anna', 50), versa('Luca', 30)], vista, fine: v => v.conto === 180 ? 'Il conto è giusto: 180 €.' : `Il conto è ${v.conto} €, ma doveva essere 180 €: un versamento si è perso. È l'interferenza.`,
      missioni: [
        { t: 'Fate finire tutti e due con il conto <b>giusto</b> (180 €).', ok: S => CC.finito(S) && S.vars.conto === 180, nota: 'Funziona se uno dei due fa tutto prima che l\'altro legga il conto.' },
        { t: 'Fate <b>perdere il versamento di Anna</b> (conto finale 130 €).', ok: S => CC.finito(S) && S.vars.conto === 130, nota: 'Anna e Luca hanno letto lo stesso valore; Luca ha scritto per ultimo e ha cancellato il versamento di Anna.' },
        { t: 'Fate <b>perdere il versamento di Luca</b> (conto finale 150 €).', ok: S => CC.finito(S) && S.vars.conto === 150, nota: 'Il risultato dipende dall\'ordine in cui lo scheduler esegue le istruzioni: è una race condition.' }] },
    { nome: 'Il conto con il mutex', desc: 'Lo stesso conto, ma ora ogni versamento è una sezione critica tra P(mutex) e V(mutex), con mutex che parte da 1.',
      sem: { mutex: 1 }, vars: { conto: 100 }, procs: [versa('Anna', 50, true), versa('Luca', 30, true)], vista, fine: v => `Il conto è ${v.conto} €.`,
      missioni: [
        { t: 'Fate <b>bloccare Luca</b> sul mutex mentre Anna è nella sezione critica.', ok: S => S.procs[1].stato === 'bloccato', nota: 'P(mutex) trova 0: Luca aspetta in coda senza consumare CPU.' },
        { t: 'Provate a perdere un versamento: finite con il conto a <b>180 €</b> anche se mescolate i passi.', ok: S => CC.finito(S) && S.vars.conto === 180 && S.passi.some((p, i) => i && p !== S.passi[i - 1]), nota: 'Con il mutex le tre istruzioni di ogni versamento non si mescolano più: qualunque ordine scegliate, il conto è giusto.' }] }
  ];
})();

/* ---------- tutti gli interleaving (Bernstein) ----------
   bernLab(el, coppie, etichetta): due processi con due istruzioni ciascuno; eseguendoli in ordini diversi si scoprono
   i risultati finali possibili (il totale lo calcola CC.esplora). Poi il verdetto delle condizioni di Bernstein:
   se valgono, l'ordine non conta e il risultato è uno solo. Ogni istruzione dichiara dominio d e rango r. */
const CC_BERN = [
  { nome: 'x e y', vars: { x: 1, y: 0 }, procs: [{ nome: 'P1', code: [{ t: 'x = x + 1', d: ['x'], r: ['x'], f: v => { v.x = v.x + 1; } }, { t: 'y = x * 2', d: ['x'], r: ['y'], f: v => { v.y = v.x * 2; } }] }, { nome: 'P2', code: [{ t: 'x = 5', d: [], r: ['x'], f: v => { v.x = 5; } }] }] },
  { nome: 'a e b', vars: { x: 2, y: 3, a: 0, b: 0 }, procs: [{ nome: 'P1', code: [{ t: 'a = x + 1', d: ['x'], r: ['a'], f: v => { v.a = v.x + 1; } }] }, { nome: 'P2', code: [{ t: 'b = y * 2', d: ['y'], r: ['b'], f: v => { v.b = v.y * 2; } }] }] },
  { nome: 'lo scambio', vars: { x: 1, y: 2 }, procs: [{ nome: 'P1', code: [{ t: 'x = y + 1', d: ['y'], r: ['x'], f: v => { v.x = v.y + 1; } }] }, { nome: 'P2', code: [{ t: 'y = x + 1', d: ['x'], r: ['y'], f: v => { v.y = v.x + 1; } }] }] },
  { nome: 'il contatore', vars: { c: 0 }, procs: [{ nome: 'P1', code: [{ t: 't1 = c', d: ['c'], r: ['t1'], f: (v, L) => { L.t = v.c; } }, { t: 'c = t1 + 1', d: ['t1'], r: ['c'], f: (v, L) => { v.c = L.t + 1; } }] }, { nome: 'P2', code: [{ t: 't2 = c', d: ['c'], r: ['t2'], f: (v, L) => { L.t = v.c; } }, { t: 'c = t2 + 1', d: ['t2'], r: ['c'], f: (v, L) => { v.c = L.t + 1; } }] }] },
  { nome: 'letture comuni', vars: { x: 4, a: 0, b: 0 }, procs: [{ nome: 'P1', code: [{ t: 'a = x * 2', d: ['x'], r: ['a'], f: v => { v.a = v.x * 2; } }] }, { nome: 'P2', code: [{ t: 'b = x + 3', d: ['x'], r: ['b'], f: v => { v.b = v.x + 3; } }] }] }
];
function bernLab(el, coppie, label = 'Tutti gli interleaving') {
  const st = stat(label);
  let si, sc, S, trovati, tutti, primo, fatti = new Set();
  el.innerHTML = `<div class="card bnlab">${turn()}<div class="row"><select class="bn-sc">${coppie.map((c, i) => `<option value="${i}">${escH(c.nome)}</option>`).join('')}</select><button class="btn sec" data-a="r">Ricomincia l'esecuzione</button></div>
   <p class="q">Eseguite i due processi in ordini diversi (fate clic su chi esegue il prossimo passo) e scoprite <b>tutti</b> i risultati finali possibili.</p>
   <div class="cc-procs bn-procs"></div><div class="bn-vars"></div><div class="bn-trov"></div><div class="bn-ber" hidden></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.bnlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Coppie esplorate fino in fondo: ${fatti.size} su ${coppie.length}`;
  const ris = v => Object.entries(v).map(([k, x]) => `${k} = ${x}`).join(', ');
  function disegna() {
    $q('.bn-procs').innerHTML = sc.procs.map((p, i) => { const P = S.procs[i]; return `<div class="cc-p ${P.stato}"><div class="cc-pt"><b>${p.nome}</b><span class="cc-badge ${P.stato}">${P.stato}</span></div><ol class="cc-code">${p.code.map((ins, k) => `<li class="${P.stato !== 'finito' && k === P.pc ? 'pc' : ''}">${escH(ins.t)}</li>`).join('')}</ol><button class="btn" data-p="${i}" ${P.stato === 'pronto' ? '' : 'disabled'}>Esegui un passo</button></div>`; }).join('');
    $q('.bn-vars').innerHTML = `Ora: <code>${escH(ris(S.vars))}</code>`;
    $q('.bn-trov').innerHTML = `<b>Risultati trovati: ${trovati.size} su ${tutti.size}</b><ul>${[...trovati.entries()].map(([r, ord]) => `<li><code>${escH(r)}</code> <small>(${ord})</small></li>`).join('')}</ul>`;
  }
  function bernstein() {
    const [a, b] = sc.procs, righe = [], ok = [];
    a.code.forEach(i1 => b.code.forEach(i2 => { const inter = (x, y) => x.filter(z => y.includes(z)); const c1 = inter(i1.r, i2.d), c2 = inter(i1.d, i2.r), c3 = inter(i1.r, i2.r), bene = !c1.length && !c2.length && !c3.length; ok.push(bene);
      righe.push(`<tr><td><code>${escH(i1.t)}</code></td><td><code>${escH(i2.t)}</code></td><td>${c1.length ? '<b>' + c1 + '</b>' : '∅'}</td><td>${c2.length ? '<b>' + c2 + '</b>' : '∅'}</td><td>${c3.length ? '<b>' + c3 + '</b>' : '∅'}</td><td>${bene ? '✓' : '✗'}</td></tr>`); }));
    const tutteOk = ok.every(Boolean);
    return `<b>Le condizioni di Bernstein</b> (R = rango, D = dominio, tra ogni istruzione di P1 e ogni istruzione di P2)<div class="fc-wrap"><table class="bn-t"><tr><th>P1</th><th>P2</th><th>R1 ∩ D2</th><th>D1 ∩ R2</th><th>R1 ∩ R2</th><th></th></tr>${righe.join('')}</table></div><p>${tutteOk ? 'Tutte le intersezioni sono vuote: le condizioni valgono, quindi i processi si possono eseguire in qualsiasi ordine (anche in parallelo) con lo stesso risultato. Infatti il risultato possibile è uno solo.' : `Almeno un'intersezione non è vuota: le condizioni non valgono, e infatti i risultati possibili sono ${tutti.size}. L'ordine conta.`}</p>`;
  }
  function carica() { si = +$q('.bn-sc').value; sc = { ...coppie[si], risultato: v => ris(v) }; tutti = CC.esplora(sc).risultati; trovati = new Map(); primo = true; S = CC.inizio(sc); $q('.bn-ber').hidden = true; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    const p = e.target.closest('[data-p]');
    if (p) { CC.esegui(sc, S, +p.dataset.p); const m = $q('.msg');
      if (CC.finito(S)) { const r = ris(S.vars), nuovo = !trovati.has(r); if (nuovo) trovati.set(r, S.passi.map(i => sc.procs[i].nome).join(' → '));
        m.textContent = nuovo ? `Nuovo risultato: ${r}.` : `Questo risultato l'avevate già trovato: provate un altro ordine.`; m.style.color = nuovo ? 'var(--ok)' : 'var(--mute)';
        if (trovati.size === tutti.size) { if (!fatti.has(si)) { fatti.add(si); st.tot = coppie.length; st.ok = fatti.size; up(); } m.textContent = tutti.size === 1 ? 'Trovato! Il risultato possibile è uno solo: in qualunque ordine eseguiate i processi, finisce sempre così.' : `Trovati tutti i ${tutti.size} risultati possibili!`; m.style.color = 'var(--ok)'; $q('.bn-ber').hidden = false; $q('.bn-ber').innerHTML = bernstein(); }
        else S = CC.inizio(sc); }
      disegna(); return; }
    if (e.target.closest('[data-a=r]')) { S = CC.inizio(sc); disegna(); }
  });
  $q('.bn-sc').onchange = carica; up(); carica();
}

/* ---------- scenari: il parcheggio con il semaforo ---------- */
const CC_PARCHEGGIO = [{
  nome: 'Il parcheggio da 2 posti', desc: 'Il semaforo <code>posti</code> parte da 2: ogni auto fa P(posti) per entrare e V(posti) quando esce. Siete lo scheduler: scegliete quale auto fa il prossimo passo.',
  sem: { posti: 2 }, vars: { dentro: [] },
  procs: ['Auto rossa', 'Auto blu', 'Auto verde', 'Auto gialla'].map(n => ({ nome: n, code: [{ P: 'posti' }, { t: 'parcheggia', f: (v, L, nome) => { v.dentro.push(nome); } }, { t: 'riparte', f: (v, L, nome) => { v.dentro = v.dentro.filter(x => x !== nome); } }, { V: 'posti' }] })),
  vista: v => `<div class="cc-park">${[0, 1].map(i => `<span class="cc-posto">${v.dentro[i] ? '🚗 ' + escH(v.dentro[i].replace('Auto ', '')) : 'libero'}</span>`).join('')}</div>`,
  missioni: [
    { t: 'Riempite il parcheggio: <b>2 auto dentro</b> e <code>posti</code> a 0.', ok: S => S.vars.dentro.length === 2 && S.sem.posti.v === 0, nota: 'Ogni P(posti) ha tolto 1: il valore del semaforo è il numero di posti liberi.' },
    { t: 'Mettete <b>2 auto in coda</b> sul semaforo.', ok: S => S.sem.posti.coda.length === 2, nota: 'P(posti) con il semaforo a 0 blocca il processo e lo mette in coda: non resta a girare a vuoto.' },
    { t: 'Fate uscire un\'auto <b>mentre un\'altra aspetta</b>: guardate che cosa fa V.', ok: (S, r) => r && /sveglia/.test(r.nota), nota: 'Con la coda non vuota, V non incrementa il semaforo: sveglia la prima auto in coda, che entra al posto di quella uscita.' },
    { t: 'Fate parcheggiare e ripartire <b>tutte e 4 le auto</b>.', ok: S => CC.finito(S), nota: 'Alla fine posti torna a 2: tante P quante V.' }]
}];

/* ---------- mettete P e V ----------
   pvLab(el, schemi, etichetta): uno schema con degli spazi da riempire con P, V o niente, e i valori iniziali dei
   semafori. «Verifica» prova TUTTI gli ordini di esecuzione (CC.esplora): se qualcosa va storto mostra un
   controesempio, cioè una sequenza di passi che porta all'errore. */
const PV_SCHEMI = [
  { nome: 'Mutua esclusione', desc: 'Due processi usano la stampante, che deve servire uno alla volta.', sem: ['mutex'], init: { mutex: [0, 1, 2] }, giusto: 'P(mutex), V(mutex), mutex = 1',
    procs: [{ nome: 'P1', code: ['_', { t: 'stampa', sc: true }, '_'] }, { nome: 'P2', code: ['_', { t: 'stampa', sc: true }, '_'] }] },
  { nome: 'Precedenza', desc: 'B può leggere il file solo dopo che A l\'ha scritto.', sem: ['s'], init: { s: [0, 1] }, giusto: 'A: V(s) dopo aver scritto, B: P(s) prima di leggere, s = 0',
    vars: { scritto: false }, procs: [{ nome: 'A', code: [{ t: 'scrive il file', f: v => { v.scritto = true; } }, '_'] }, { nome: 'B', code: ['_', { t: 'legge il file', f: v => v.scritto ? null : ['ko', 'B ha letto il file prima che A lo scrivesse'] }] }] },
  { nome: 'Rendez-vous', desc: 'A e B devono aspettarsi: nessuno dei due riparte finché non sono arrivati tutti e due.', sem: ['a', 'b'], init: { a: [0, 1], b: [0, 1] }, giusto: 'A: V(a), P(b); B: V(b), P(a); a = b = 0',
    vars: { arrivati: 0 }, procs: [{ nome: 'A', code: [{ t: 'A arriva', f: v => { v.arrivati++; } }, '_', '_', { t: 'A riparte', f: v => v.arrivati === 2 ? null : ['ko', 'A è ripartito prima che arrivasse B'] }] }, { nome: 'B', code: [{ t: 'B arriva', f: v => { v.arrivati++; } }, '_', '_', { t: 'B riparte', f: v => v.arrivati === 2 ? null : ['ko', 'B è ripartito prima che arrivasse A'] }] }] },
  { nome: 'Buffer a una cella', desc: 'Il produttore mette un dato nella cella, il consumatore lo toglie, per due volte: mai due dati nella cella, mai togliere da una cella vuota.', sem: ['vuoto', 'pieno'], init: { vuoto: [0, 1], pieno: [0, 1] }, giusto: 'Produttore: P(vuoto), V(pieno); Consumatore: P(pieno), V(vuoto); vuoto = 1, pieno = 0',
    vars: { cella: 0 }, procs: [{ nome: 'Produttore', rip: 2, code: ['_', { t: 'mette un dato nella cella', f: v => { if (v.cella) return ['ko', 'il produttore ha messo un dato nella cella piena']; v.cella = 1; } }, '_'] }, { nome: 'Consumatore', rip: 2, code: ['_', { t: 'toglie il dato dalla cella', f: v => { if (!v.cella) return ['ko', 'il consumatore ha tolto da una cella vuota']; v.cella = 0; } }, '_'] }] }
];
function pvLab(el, schemi, label = 'Mettete P e V') {
  const st = stat(label);
  let si, Sc, scelte, init, primo, fatti = new Set();
  el.innerHTML = `<div class="card pvlab">${turn()}<div class="row"><select class="pv-sc">${schemi.map((s, i) => `<option value="${i}">${escH(s.nome)}</option>`).join('')}</select></div>
   <p class="q pv-q"></p><div class="pv-init"></div><div class="cc-procs pv-procs"></div><div class="row"><button class="btn" data-a="v">Verifica con tutti gli ordini possibili</button></div><div class="pv-esito"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.pvlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Schemi risolti: ${fatti.size} su ${schemi.length}`;
  const opz = () => ['', ...Sc.sem.flatMap(s => [`P(${s})`, `V(${s})`])];
  function disegna() {
    $q('.pv-init').innerHTML = 'Valori iniziali: ' + Sc.sem.map(s => `<label><code>${s}</code> = <select data-i="${s}">${Sc.init[s].map(v => `<option${init[s] === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`).join(' ');
    $q('.pv-procs').innerHTML = Sc.procs.map((p, i) => `<div class="cc-p"><div class="cc-pt"><b>${p.nome}</b>${p.rip > 1 ? `<small>ripete ${p.rip} volte</small>` : ''}</div><ol class="cc-code">${p.code.map((ins, k) => ins === '_' ? `<li><select data-p="${i}" data-k="${k}">${opz().map(o => `<option value="${o}"${scelte[i][k] === o ? ' selected' : ''}>${o || '(niente)'}</option>`).join('')}</select></li>` : `<li class="${ins.sc ? 'sc' : ''}">${escH(ins.t)}</li>`).join('')}</ol></div>`).join('');
  }
  function carica() { si = +$q('.pv-sc').value; Sc = schemi[si]; scelte = Sc.procs.map(p => p.code.map(() => '')); init = Object.fromEntries(Sc.sem.map(s => [s, Sc.init[s][0]])); primo = true; $q('.pv-q').innerHTML = Sc.desc + ' Scegliete che cosa mettere negli spazi e i valori iniziali, poi verificate.'; $q('.pv-esito').innerHTML = ''; $q('.msg').textContent = ''; disegna(); }
  function costruisci() {
    return { sem: { ...init }, vars: Sc.vars || {}, procs: Sc.procs.map((p, i) => ({ nome: p.nome, rip: p.rip, code: p.code.map((ins, k) => { if (ins !== '_') return ins; const s = scelte[i][k]; if (!s) return null; const m = /^(P|V)\((\w+)\)$/.exec(s); return { [m[1]]: m[2] }; }).filter(Boolean) })) };
  }
  function racconta(sc, passi) { const S = CC.inizio(sc); let fine = ''; passi.forEach(i => { const r = CC.esegui(sc, S, i); if (r.esito && r.esito[0] === 'ko') fine = r.esito[1]; }); return { log: S.log, fine, S }; }
  function verifica() {
    const sc = costruisci(), E = CC.esplora(sc), m = $q('.msg'); let prob = null;
    if (E.violazioni.length) { const v = E.violazioni[0]; prob = { titolo: v.ko ? v.ko : `${v.chi.map(i => sc.procs[i].nome).join(' e ')} sono nella sezione critica insieme`, passi: v.passi }; }
    else if (E.deadlock.length) prob = { titolo: 'stallo: tutti i processi restano bloccati per sempre', passi: E.deadlock[0].passi };
    const ok = !prob; if (primo) { st.tot++; if (ok) st.ok++; primo = false; } if (ok && !fatti.has(si)) { fatti.add(si); } st.ok = Math.max(st.ok, 0); up();
    if (ok) { $q('.pv-esito').innerHTML = `<p class="pv-ok">Provati tutti gli ordini di esecuzione possibili: nessuno porta a un errore o a uno stallo.</p>`; m.textContent = `Giusto! Una soluzione: ${Sc.giusto}.`; m.style.color = 'var(--ok)'; return; }
    const R = racconta(sc, prob.passi);
    $q('.pv-esito').innerHTML = `<p class="pv-ko">Non funziona sempre: ${escH(prob.titolo)}. Ecco un ordine di esecuzione che ci arriva:</p><ol class="pv-contro">${R.log.map(l => `<li>${escH(l)}</li>`).join('') || '<li>nessun passo: appena partono, i processi sono già tutti e due nella sezione critica, perché niente li ferma</li>'}</ol>`;
    m.textContent = 'Correggete gli spazi o i valori iniziali e verificate di nuovo.'; m.style.color = 'var(--ko)';
  }
  c.addEventListener('change', e => { const s = e.target; if (s.dataset.i) init[s.dataset.i] = +s.value; else if (s.dataset.p !== undefined) scelte[+s.dataset.p][+s.dataset.k] = s.value; });
  c.addEventListener('click', e => { if (e.target.closest('[data-a=v]')) verifica(); });
  $q('.pv-sc').onchange = carica; up(); carica();
}

/* ---------- scenari: il buffer circolare ---------- */
const CC_BUFFER = (() => {
  const N = 3, prod = (giusto) => ({ nome: 'Produttore', rip: 5, code: [...(giusto ? [{ P: 'vuoto' }, { P: 'mutex' }] : [{ P: 'mutex' }, { P: 'vuoto' }]), { t: 'buffer[in] = dato; in = (in + 1) % 3', f: v => { v.buf[v.in] = '■'; v.in = (v.in + 1) % N; }, sc: true }, { V: 'mutex' }, { V: 'pieno' }] });
  const cons = { nome: 'Consumatore', rip: 5, code: [{ P: 'pieno' }, { P: 'mutex' }, { t: 'dato = buffer[out]; out = (out + 1) % 3', f: v => { v.buf[v.out] = ''; v.out = (v.out + 1) % N; }, sc: true }, { V: 'mutex' }, { V: 'vuoto' }] };
  const vista = v => `<div class="cc-buf">${v.buf.map((x, i) => `<span class="cc-cella${x ? ' piena' : ''}"><small>${i}</small>${x || ''}${v.in === i ? '<em class="in">in</em>' : ''}${v.out === i ? '<em class="out">out</em>' : ''}</span>`).join('')}</div>`;
  return [
    { nome: 'La soluzione giusta', desc: 'Un buffer circolare di 3 celle: vuoto conta le celle libere (parte da 3), pieno quelle occupate (parte da 0), mutex protegge in, out e il buffer.', sem: { vuoto: N, pieno: 0, mutex: 1 }, vars: { buf: ['', '', ''], in: 0, out: 0 }, procs: [prod(true), cons], vista,
      missioni: [
        { t: 'Fate <b>bloccare il consumatore</b> sul buffer vuoto.', ok: S => S.procs[1].su === 'pieno', nota: 'pieno vale 0: non c\'è niente da consumare, il consumatore aspetta.' },
        { t: '<b>Riempite il buffer</b> finché il produttore si blocca.', ok: S => S.procs[0].su === 'vuoto', nota: 'vuoto è arrivato a 0: il produttore aspetta che si liberi una cella.' },
        { t: 'Portate a termine <b>tutti i 5 giri</b> di produttore e consumatore.', ok: S => CC.finito(S), nota: 'in e out girano in tondo grazie al modulo 3: il buffer è circolare.' }] },
    { nome: 'Una soluzione sbagliata', desc: 'Qui il produttore fa prima P(mutex) e poi P(vuoto). Sembra uguale, ma non lo è.', sem: { vuoto: N, pieno: 0, mutex: 1 }, vars: { buf: ['', '', ''], in: 0, out: 0 }, procs: [prod(false), cons], vista,
      missioni: [{ t: 'Provocate uno <b>stallo</b>: tutti e due bloccati per sempre.', ok: S => !CC.finito(S) && !CC.pronti(S).length, nota: 'Il produttore si è bloccato su vuoto tenendo il mutex: il consumatore non può entrare a liberare una cella. Prima si aspetta la risorsa, poi si prende il mutex.' }] }
  ];
})();

/* ---------- scenari: lettori e scrittori ---------- */
const CC_LETTORI = (() => {
  const lettore = n => ({ nome: n, code: [{ P: 'mutex' }, { t: 'nl = nl + 1', f: v => { v.nl++; } }, { P: 'w', se: v => v.nl === 1, t: 'se nl == 1: P(w)' }, { V: 'mutex' },
    { t: 'legge', f: (v, L, nome) => { if (v.dentro.some(x => x.startsWith('S'))) return ['ko', 'un lettore legge mentre uno scrittore scrive!']; v.dentro.push(nome); } }, { t: 'finisce di leggere', f: (v, L, nome) => { v.dentro = v.dentro.filter(x => x !== nome); } },
    { P: 'mutex' }, { t: 'nl = nl - 1', f: v => { v.nl--; } }, { V: 'w', se: v => v.nl === 0, t: 'se nl == 0: V(w)' }, { V: 'mutex' }] });
  const scrittore = n => ({ nome: n, code: [{ P: 'w' }, { t: 'scrive', f: (v, L, nome) => { if (v.dentro.length) return ['ko', 'lo scrittore è entrato con altri dentro!']; v.dentro.push(nome); } }, { t: 'finisce di scrivere', f: (v, L, nome) => { v.dentro = v.dentro.filter(x => x !== nome); } }, { V: 'w' }] });
  return [{ nome: 'La prima soluzione', desc: 'I lettori possono leggere insieme, lo scrittore deve stare da solo. nl conta i lettori dentro; il primo lettore che entra prende w, l\'ultimo che esce lo rilascia.',
    sem: { mutex: 1, w: 1 }, vars: { nl: 0, dentro: [] }, procs: [lettore('Lettore 1'), lettore('Lettore 2'), lettore('Lettore 3'), scrittore('Scrittore')],
    vista: v => `<div class="cc-sala"><b>Nella sala:</b> ${v.dentro.length ? v.dentro.map(x => `<span class="${x.startsWith('S') ? 'scr' : 'let'}">${x.startsWith('S') ? '✍️' : '📖'} ${escH(x)}</span>`).join('') : '<em>nessuno</em>'} <small>nl = ${v.nl}</small></div>`,
    missioni: [
      { t: 'Fate leggere <b>tre lettori insieme</b>.', ok: S => S.vars.dentro.filter(x => x.startsWith('L')).length === 3, nota: 'Solo il primo lettore ha fatto P(w): gli altri sono entrati senza aspettare.' },
      { t: 'Fate <b>aspettare lo scrittore</b> mentre qualcuno legge.', ok: S => S.procs[3].su === 'w' && S.vars.nl > 0, nota: 'w è preso dal gruppo dei lettori: lo scrittore aspetta che esca l\'ultimo.' },
      { t: 'Fate scrivere lo scrittore e <b>aspettare un lettore</b>.', ok: S => S.vars.dentro.includes('Scrittore') && S.procs.slice(0, 3).some(p => p.stato === 'bloccato'), nota: 'Il primo lettore si blocca su w tenendo mutex: gli altri lettori aspettano su mutex.' },
      { t: 'Fate finire <b>tutti</b>.', ok: S => CC.finito(S), nota: 'Con questa soluzione, se arrivano sempre nuovi lettori, lo scrittore rischia di aspettare per sempre: è la starvation.' }] }];
})();

/* ---------- scenari: il monitor del parcheggio ---------- */
const CC_MONITOR = [{
  nome: 'Il parcheggio con il monitor', desc: 'Un parcheggio da 1 posto gestito da un monitor (alla Hansen: signal è l\'ultima istruzione del metodo). entra() aspetta sulla condizione libero se non ci sono posti; esci() libera il posto e fa signal(libero).',
  mon: true, vars: { liberi: 1 },
  procs: ['Auto A', 'Auto B', 'Auto C'].map(n => ({ nome: n, code: [{ enter: true, t: 'entra(): entra nel monitor' }, { wait: 'libero', se: v => v.liberi === 0, t: 'if (liberi == 0) wait(libero)' }, { t: 'liberi = liberi - 1', f: v => { v.liberi--; } }, { exit: true, t: 'esce dal monitor' }, { t: 'parcheggia' }, { enter: true, t: 'esci(): entra nel monitor' }, { t: 'liberi = liberi + 1', f: v => { v.liberi++; } }, { signal: 'libero' }] })),
  vista: v => `<div class="cc-conto">🅿️ posti liberi = <b>${v.liberi}</b></div>`,
  missioni: [
    { t: 'Fate aspettare un\'auto <b>all\'ingresso del monitor</b> mentre un\'altra è dentro.', ok: S => S.mon.entry.length > 0, nota: 'Dentro il monitor può esserci un solo processo alla volta: la mutua esclusione è automatica.' },
    { t: 'Fate aspettare un\'auto <b>sulla condizione libero</b>.', ok: S => (S.mon.cond.libero || []).length > 0, nota: 'wait lascia il monitor e mette il processo in coda sulla condizione: altri possono entrare.' },
    { t: 'Fate una <b>signal che sveglia</b> un\'auto in attesa.', ok: (S, r) => r && /passa a/.test(r.nota), nota: 'Con Hansen la signal è l\'ultima istruzione: il monitor passa subito al processo svegliato, che trova il posto libero.' },
    { t: 'Fate parcheggiare e uscire <b>tutte e tre</b> le auto.', ok: S => CC.finito(S), nota: 'Il monitor ha garantito da solo la mutua esclusione; wait e signal servono solo per aspettare che una condizione diventi vera.' }]
}];

/* ---------- scenari: lo scambio di messaggi ---------- */
const CC_MESSAGGI = (() => {
  const sc = (nome, cap, desc, missioni) => ({ nome, desc, box: { mb: cap }, vars: { n: 0 },
    procs: [{ nome: 'Mittente', rip: 3, code: [{ t: 'prepara un messaggio', f: (v, L) => { v.n++; L.m = 'msg' + v.n; } }, { send: 'mb', vt: 'm', val: (v, L) => L.m }] }, { nome: 'Destinatario', rip: 3, code: [{ receive: 'mb', into: 'x' }, { t: 'usa x' }] }], missioni });
  return [
    sc('Asincrona', 999, 'Comunicazione asincrona: la mailbox ha capienza illimitata, il mittente non aspetta mai.', [
      { t: 'Mettete <b>3 messaggi</b> nella mailbox prima che il destinatario ne legga uno.', ok: S => S.box.mb.msgs.length === 3, nota: 'Il mittente non aspetta il destinatario: i messaggi si accumulano.' },
      { t: 'Fate <b>aspettare il destinatario</b> sulla mailbox vuota.', ok: S => S.procs[1].stato === 'bloccato', nota: 'receive è bloccante: senza messaggi il destinatario aspetta.' }]),
    sc('Rendez-vous', 0, 'Comunicazione sincrona (rendez-vous stretto): la mailbox non ha posti, il messaggio passa solo quando mittente e destinatario si incontrano.', [
      { t: 'Fate <b>aspettare il mittente</b>.', ok: S => S.procs[0].stato === 'bloccato', nota: 'Nessuno sta ricevendo: il mittente aspetta il destinatario.' },
      { t: 'Fate arrivare prima il destinatario: il messaggio passa <b>direttamente</b>.', ok: (S, r) => r && /direttamente a/.test(r.nota), nota: 'Il destinatario aspettava: il messaggio passa subito, senza passare da un buffer.' }]),
    sc('Buffer da 2', 2, 'La mailbox ha 2 posti: il mittente aspetta solo quando è piena.', [
      { t: '<b>Riempite</b> la mailbox finché il mittente si blocca.', ok: S => S.procs[0].stato === 'bloccato' && S.box.mb.msgs.length === 2, nota: 'Con la mailbox piena la send diventa bloccante.' },
      { t: 'Consegnate <b>tutti e 3</b> i messaggi.', ok: S => CC.finito(S), nota: 'Con un buffer limitato il mittente aspetta solo quando la mailbox è piena: è una via di mezzo tra asincrona e rendez-vous.' }])
  ];
})();
