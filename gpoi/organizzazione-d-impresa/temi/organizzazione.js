/* Organizzazione aziendale (GPOI): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   Meccanica comune: si sceglie una carta e poi si fa clic sul posto dove va (funziona anche al telefono e alla LIM).
   - organigramma(el, casi, etichetta): si costruisce l'organigramma di un'azienda descritta, poi si riconosce la struttura.
   - porter(el, etichetta): la catena del valore di Porter da completare.
   - piramide(el, carte, etichetta): la piramide di Anthony da riempire.
   - corsie(el, etichetta): l'ordine online come processo a corsie (chi fa che cosa, e in che ordine).
   - isoleErp(el, etichetta): lo stesso ordine con i programmi a isole e con l'ERP.
   - erpLab(el, etichetta): il cuore dell'ERP, i moduli coinvolti da ogni evento intorno al database unico.
   - datiLab(el, etichetta): dai dati all'informazione, filtri, raggruppamenti e somme per rispondere a un responsabile.
   Gli stili sono in assets/giochi.css (sezione "simulatori"). */

/* pool di carte: restituisce {disegna(), scelta} e chiama scegli(carta) al clic */
function poolCarte(box, carte, presa) {
  box.innerHTML = carte.map((c, i) => `<button class="og-carta${presa === i ? ' presa' : ''}${c.usata ? ' usata' : ''}" data-c="${i}" ${c.usata ? 'disabled' : ''}>${escH(c.t)}</button>`).join('') || '<em>Tutte le carte sono al loro posto.</em>';
}

/* ---------- organigramma ---------- */
function organigramma(el, casi, label = 'L\'organigramma') {
  const st = stat(label);
  let C, carte, posti, presa, primo, fase;
  el.innerHTML = `<div class="card og">${turn()}<div class="row"><select class="mt">${casi.map((c, i) => `<option value="${i}">${escH(c.nome)}</option>`).join('')}</select></div>
   <p class="q og-t"></p><div class="og-pool"></div><div class="og-alb"></div><div class="og-str"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.og'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Organigrammi giusti al primo colpo: ${st.ok} su ${st.tot}`;
  function carica() {
    C = casi[+$q('.mt').value]; presa = null; primo = true; fase = 'costruisci'; $q('.msg').textContent = ''; $q('.og-str').innerHTML = '';
    posti = []; (function giro(n, padre, liv) { const i = posti.length; posti.push({ padre, liv, giusto: n.t, dentro: liv === 0 ? n.t : null }); (n.f || []).forEach(f => giro(f, i, liv + 1)); })(C.albero, -1, 0);
    carte = shuffle(posti.slice(1).map(p => ({ t: p.giusto, usata: false })));
    $q('.og-t').innerHTML = C.t + ' <b>Scegliete una carta e fate clic sul riquadro vuoto dove va.</b>'; disegna();
  }
  function disegna(ver) {
    poolCarte($q('.og-pool'), carte, presa);
    const html = i => { const p = posti[i], figli = posti.map((q, j) => [q, j]).filter(([q]) => q.padre === i);
      const ok = ver ? (p.dentro && padreGiusto(i)) : null;
      return `<li><button class="og-posto liv${p.liv}${p.dentro ? ' pieno' : ''}${ok === true ? ' ok' : ok === false ? ' ko' : ''}" data-p="${i}" ${i === 0 ? 'disabled' : ''}>${p.dentro ? escH(p.dentro) : '?'}</button>${figli.length ? `<ul>${figli.map(([, j]) => html(j)).join('')}</ul>` : ''}</li>`; };
    $q('.og-alb').innerHTML = `<ul class="og-tree">${html(0)}</ul>`;
  }
  /* giusto se la carta sta sotto la carta che dev'essere suo padre (i fratelli si possono scambiare) */
  function padreGiusto(i) { const p = posti[i], atteso = posti.find(q => q.giusto === p.dentro); return atteso && posti[atteso.padre] && posti[p.padre].dentro === posti[atteso.padre].giusto; }
  c.addEventListener('click', e => {
    if (fase !== 'costruisci') return;
    const k = e.target.closest('.og-carta'); if (k) { presa = +k.dataset.c; disegna(); return; }
    const b = e.target.closest('.og-posto'); if (!b) return; const i = +b.dataset.p, p = posti[i];
    if (p.dentro) { const ci = carte.findIndex(x => x.t === p.dentro); carte[ci].usata = false; p.dentro = null; presa = null; disegna(); return; }
    if (presa === null) { $q('.msg').textContent = 'Prima scegliete una carta.'; $q('.msg').style.color = 'var(--mute)'; return; }
    p.dentro = carte[presa].t; carte[presa].usata = true; presa = null; disegna();
    if (carte.every(x => x.usata)) controlla();
  });
  function controlla() {
    const ok = posti.slice(1).every((_, j) => padreGiusto(j + 1)), m = $q('.msg');
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    disegna(true);
    if (!ok) { m.textContent = 'Alcuni riquadri (in rosso) sono sotto il capo sbagliato: fate clic per toglierli e riprovate.'; m.style.color = 'var(--ko)'; return; }
    m.textContent = 'Organigramma giusto! Ora: che struttura è?'; m.style.color = 'var(--ok)'; fase = 'struttura';
    $q('.og-str').innerHTML = `<div class="row">${['Funzionale', 'Divisionale', 'A matrice'].map(s => `<button class="btn sec" data-s="${s}">${s}</button>`).join('')}</div>`;
  }
  c.addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b || fase !== 'struttura') return; const m = $q('.msg'), ok = b.dataset.s === C.struttura;
    m.textContent = ok ? `Esatto: ${C.struttura.toLowerCase()}. ${C.perche}` : 'No, guardate come sono raggruppate le unità sotto la direzione.'; m.style.color = ok ? 'var(--ok)' : 'var(--ko)'; if (ok) fase = 'fine';
  });
  $q('.mt').onchange = carica; up(); carica();
}
const CASI_ORGANIGRAMMA = [
  { nome: 'Le bici di Marta', struttura: 'Funzionale', t: 'Marta ha una piccola azienda che produce un solo modello di bicicletta. Sotto di lei ci sono tre uffici: chi compra i materiali e produce, chi vende e chi tiene i conti; la produzione ha due reparti, telai e montaggio.',
    perche: 'Le unità sono raggruppate per funzione (produzione, vendite, amministrazione).',
    albero: { t: 'Direzione generale', f: [{ t: 'Produzione', f: [{ t: 'Reparto telai' }, { t: 'Reparto montaggio' }] }, { t: 'Commerciale' }, { t: 'Amministrazione' }] } },
  { nome: 'BiciGroup', struttura: 'Divisionale', t: 'L\'azienda di Marta è cresciuta: ora fa bici da città e bici elettriche, due mercati molto diversi. Ogni linea ha la sua produzione e le sue vendite.',
    perche: 'Le unità sono raggruppate per prodotto: ogni divisione ha le sue funzioni.',
    albero: { t: 'Direzione generale', f: [{ t: 'Divisione bici da città', f: [{ t: 'Produzione bici da città' }, { t: 'Vendite bici da città' }] }, { t: 'Divisione e-bike', f: [{ t: 'Produzione e-bike' }, { t: 'Vendite e-bike' }] }] } },
  { nome: 'Pasta Sole', struttura: 'Divisionale', t: 'Un pastificio vende in Italia e all\'estero, con clienti, leggi e lingue diverse. Per ogni area ha un marketing e una rete di vendita propri.',
    perche: 'Le unità sono raggruppate per area geografica: è una struttura divisionale.',
    albero: { t: 'Direzione generale', f: [{ t: 'Area Italia', f: [{ t: 'Marketing Italia' }, { t: 'Vendite Italia' }] }, { t: 'Area estero', f: [{ t: 'Marketing estero' }, { t: 'Vendite estero' }] }] } }
];

/* ---------- catena del valore di Porter ---------- */
function porter(el, label = 'La catena del valore') {
  const st = stat(label);
  const PRIM = ['Logistica interna', 'Operations', 'Logistica esterna', 'Marketing e vendite', 'Servizi'], SUPP = ['Attività infrastrutturali', 'Gestione delle risorse umane', 'Sviluppo della tecnologia', 'Approvvigionamenti'];
  const DESCR = { 'Logistica interna': 'ricevere e immagazzinare le materie prime', Operations: 'trasformarle nel prodotto', 'Logistica esterna': 'distribuire il prodotto finito', 'Marketing e vendite': 'far conoscere e vendere il prodotto', Servizi: 'assistenza dopo la vendita',
    'Attività infrastrutturali': 'direzione, amministrazione, finanza, qualità', 'Gestione delle risorse umane': 'selezione, formazione, retribuzioni', 'Sviluppo della tecnologia': 'ricerca, progettazione, sistemi informativi', Approvvigionamenti: 'acquisto di tutto ciò che serve' };
  let carte, posti, presa, primo, sbagli;
  el.innerHTML = `<div class="card por">${turn()}<div class="row"><button class="btn sec" data-a="n">Ricomincia</button></div>
   <p class="q">Scegliete un'attività e fate clic sul posto giusto: le <b>attività primarie</b> in basso, in ordine dalle materie prime al cliente; le <b>attività di supporto</b> sopra, perché servono a tutte.</p>
   <div class="og-pool"></div><div class="por-svg"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.por'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Catene completate senza errori: ${st.ok} su ${st.tot}`;
  function nuovo() { carte = shuffle([...PRIM, ...SUPP].map(t => ({ t, usata: false }))); posti = [...SUPP.map(t => ({ giusto: t })), ...PRIM.map(t => ({ giusto: t }))]; presa = null; primo = true; sbagli = false; $q('.msg').textContent = ''; disegna(); }
  function disegna() {
    poolCarte($q('.og-pool'), carte, presa);
    let s = '<path d="M10 10H600L700 165L600 320H10Z" class="corpo"/><text x="655" y="170" class="marg">Margine</text>';
    SUPP.forEach((_, i) => { const p = posti[i], y = 14 + i * 38; s += `<g class="posto${p.dentro ? ' pieno' : ''}" data-p="${i}"><rect x="16" y="${y}" width="${578 + (i < 2 ? 0 : 0)}" height="32" rx="6"/><text x="305" y="${y + 21}">${p.dentro ? escH(p.dentro) : '?'}</text></g>`; });
    PRIM.forEach((_, i) => { const p = posti[4 + i], x = 16 + i * 116; s += `<g class="posto prim${p.dentro ? ' pieno' : ''}" data-p="${4 + i}"><rect x="${x}" y="172" width="110" height="140" rx="6"/>${p.dentro ? testoACapo(p.dentro, x + 55, 230) : `<text x="${x + 55}" y="246">?</text>`}${p.dentro ? `<text x="${x + 55}" y="296" class="dsc">${i + 1}</text>` : ''}</g>`; });
    s += '<text x="300" y="168" class="sez">ATTIVITÀ DI SUPPORTO ↑ · ATTIVITÀ PRIMARIE ↓</text>';
    $q('.por-svg').innerHTML = `<svg viewBox="0 0 720 330" class="por-s">${s}</svg>`;
  }
  function testoACapo(t, x, y) { const p = t.split(' '); const r = p.length > 1 ? [p.slice(0, Math.ceil(p.length / 2)).join(' '), p.slice(Math.ceil(p.length / 2)).join(' ')] : [t]; return r.map((l, i) => `<text x="${x}" y="${y + i * 18}">${escH(l)}</text>`).join(''); }
  c.addEventListener('click', e => {
    const k = e.target.closest('.og-carta'); if (k) { presa = +k.dataset.c; disegna(); return; }
    const g = e.target.closest('.posto'); if (!g) return; const i = +g.dataset.p, p = posti[i], m = $q('.msg');
    if (p.dentro) return; if (presa === null) { m.textContent = 'Prima scegliete un\'attività.'; m.style.color = 'var(--mute)'; return; }
    const t = carte[presa].t;
    if (t !== p.giusto) { sbagli = true; m.textContent = SUPP.includes(t) !== SUPP.includes(p.giusto) ? `No: «${t}» è un'attività ${SUPP.includes(t) ? 'di supporto' : 'primaria'}.` : `No: «${t}» va in un altro posto (${DESCR[t]}).`; m.style.color = 'var(--ko)'; g.classList.add('scossa'); setTimeout(() => g.classList.remove('scossa'), 400); return; }
    p.dentro = t; carte[presa].usata = true; presa = null; m.textContent = `Giusto: ${t.toLowerCase()} = ${DESCR[t]}.`; m.style.color = 'var(--ok)'; disegna();
    if (carte.every(x => x.usata)) { st.tot++; if (!sbagli) st.ok++; up(); m.textContent = 'Catena completa! Le attività primarie creano il prodotto e lo portano al cliente; quelle di supporto le rendono possibili. Il margine è il valore che resta.'; $q('.por-svg svg').classList.add('completa'); }
  });
  $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- piramide di Anthony ---------- */
function piramide(el, carteDati, label = 'La piramide di Anthony') {
  const st = stat(label);
  const LIV = [['s', 'Attività strategiche', 'alta direzione · lungo periodo · decisioni rare e non ripetitive'], ['t', 'Attività tattiche', 'direzioni funzionali · medio periodo · programmazione e controllo'], ['o', 'Attività operative', 'personale esecutivo · giorno per giorno · attività ripetitive']];
  let carte, dentro, presa, primo;
  el.innerHTML = `<div class="card pir">${turn()}<div class="row"><button class="btn sec" data-a="n">Altre carte</button></div>
   <p class="q">Scegliete una carta e fate clic sul livello della piramide a cui appartiene.</p><div class="og-pool"></div><div class="pir-svg"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.pir'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Carte messe giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function nuovo() { carte = shuffle(carteDati).slice(0, 8).map(([t, l]) => ({ t, l, usata: false })); dentro = { s: [], t: [], o: [] }; presa = null; primo = {}; $q('.msg').textContent = ''; disegna(); }
  function disegna() {
    poolCarte($q('.og-pool'), carte, presa);
    const forme = ['M300 10L392 110H208Z', 'M208 110H392L484 220H116Z', 'M116 220H484L576 330H24Z'];
    $q('.pir-svg').innerHTML = `<svg viewBox="0 0 600 340" class="pir-s">${LIV.map(([id, n, d], i) => `<g class="livello l${i}" data-l="${id}"><path d="${forme[i]}"/><text x="300" y="${[78, 168, 278][i]}" class="ln">${n}</text><text x="300" y="${[96, 188, 298][i]}" class="ld">${i === 0 ? '' : d}</text></g>`).join('')}</svg>` +
      `<div class="pir-col">${LIV.map(([id, n, d]) => `<div><b>${n}</b><small>${d}</small><ul>${dentro[id].map(t => `<li>${escH(t)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  c.addEventListener('click', e => {
    const k = e.target.closest('.og-carta'); if (k) { presa = +k.dataset.c; disegna(); return; }
    const g = e.target.closest('.livello'); if (!g) return; const m = $q('.msg');
    if (presa === null) { m.textContent = 'Prima scegliete una carta.'; m.style.color = 'var(--mute)'; return; }
    const cc = carte[presa], ok = cc.l === g.dataset.l;
    if (!(presa in primo)) { primo[presa] = ok; st.tot++; if (ok) st.ok++; up(); }
    if (!ok) { m.textContent = `No: «${cc.t}» non è a quel livello.`; m.style.color = 'var(--ko)'; g.classList.add('scossa'); setTimeout(() => g.classList.remove('scossa'), 400); return; }
    dentro[cc.l].push(cc.t); cc.usata = true; presa = null; m.textContent = carte.every(x => x.usata) ? 'Piramide completa! Salendo le decisioni sono meno frequenti e guardano più lontano; scendendo i dati sono più dettagliati.' : 'Giusto!'; m.style.color = 'var(--ok)'; disegna();
  });
  $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- processo a corsie ---------- */
function corsie(el, label = 'Il processo a corsie') {
  const st = stat(label);
  const LANE = ['Cliente', 'Vendite', 'Magazzino', 'Contabilità'];
  const ATT = [['Invia l\'ordine dal sito', 0], ['Controlla l\'ordine e la disponibilità', 1], ['Prepara e imballa la merce', 2], ['Spedisce il pacco', 2], ['Emette la fattura a merce spedita', 3], ['Riceve il pacco e paga', 0]];
  let carte, griglia, presa, primo, sbagli;
  el.innerHTML = `<div class="card cor">${turn()}<div class="row"><button class="btn sec" data-a="n">Ricomincia</button></div>
   <p class="q">L'ordine online come <b>processo a corsie</b>: ogni corsia è un ufficio, le colonne sono le fasi in ordine. Scegliete un'attività e mettetela nella corsia giusta, nella colonna del suo turno.</p>
   <div class="og-pool"></div><div class="cor-gr"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.cor'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Processi completati senza errori: ${st.ok} su ${st.tot}`;
  function nuovo() { carte = shuffle(ATT.map(([t, l], i) => ({ t, l, ord: i, usata: false }))); griglia = {}; presa = null; sbagli = false; $q('.msg').textContent = ''; disegna(); }
  function disegna() {
    poolCarte($q('.og-pool'), carte, presa);
    $q('.cor-gr').innerHTML = `<table class="cor-t"><tr><th></th>${ATT.map((_, j) => `<th>fase ${j + 1}</th>`).join('')}</tr>${LANE.map((n, i) => `<tr><th>${n}</th>${ATT.map((_, j) => { const v = griglia[i + ',' + j]; return `<td data-i="${i}" data-j="${j}" class="${v ? 'pieno' : ''}">${v ? escH(v) + '<span class="fr">→</span>' : ''}</td>`; }).join('')}</tr>`).join('')}</table>`;
  }
  c.addEventListener('click', e => {
    const k = e.target.closest('.og-carta'); if (k) { presa = +k.dataset.c; disegna(); return; }
    const td = e.target.closest('.cor-t td'); if (!td) return; const m = $q('.msg');
    if (presa === null) { m.textContent = 'Prima scegliete un\'attività.'; m.style.color = 'var(--mute)'; return; }
    const i = +td.dataset.i, j = +td.dataset.j, cc = carte[presa];
    if (cc.l !== i || cc.ord !== j) { sbagli = true; m.textContent = cc.l !== i ? `No: «${cc.t}» non lo fa ${LANE[i].toLowerCase() === 'cliente' ? 'il cliente' : 'l\'ufficio ' + LANE[i].toLowerCase()}.` : 'La corsia è giusta, ma non è il suo turno: guardate che cosa deve succedere prima.'; m.style.color = 'var(--ko)'; td.classList.add('scossa'); setTimeout(() => td.classList.remove('scossa'), 400); return; }
    griglia[i + ',' + j] = cc.t; cc.usata = true; presa = null; m.textContent = 'Giusto!'; m.style.color = 'var(--ok)'; disegna();
    if (carte.every(x => x.usata)) { st.tot++; if (!sbagli) st.ok++; up(); m.textContent = 'Processo completo! Il diagramma a corsie mostra in un colpo d\'occhio chi fa che cosa e i passaggi tra un ufficio e l\'altro.'; }
  });
  $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- isole o ERP: il viaggio di un ordine ---------- */
function isoleErp(el, label = 'Isole o ERP') {
  stat(label);
  const REP = ['Vendite', 'Magazzino', 'Produzione', 'Contabilità'];
  let modo, ordine, archivi, passo, conti;
  el.innerHTML = `<div class="card erp">${turn()}<div class="row"><button class="btn sec on" data-m="isole">Programmi a isole</button><button class="btn sec" data-m="erp">Sistema ERP</button></div>
   <p class="q erp-t"></p><div class="erp-rep"></div><div class="erp-az"></div><p class="msg"></p><table class="res erp-cfr"></table></div>`;
  const c = el.querySelector('.erp'), $q = s => c.querySelector(s), risultati = {};
  function nuovo() {
    ordine = { cliente: pick(['Rossi S.r.l.', 'Bianchi & figli', 'Verdi S.p.A.']), articolo: pick(['TAV-120', 'SED-045', 'LIB-300']), qta: rnd(10, 40) };
    archivi = REP.map(() => null); passo = 0; conti = { ricopiature: 0, errori: 0, modifiche: 0 }; $q('.msg').textContent = '';
    $q('.erp-t').innerHTML = modo === 'isole' ? 'Ogni reparto ha il suo programma e il suo archivio: i dati dell\'ordine si ricopiano a mano dal foglio del reparto precedente. Ricopiateli voi, reparto dopo reparto.' : 'Con l\'ERP c\'è un solo database: l\'ordine si inserisce una volta, e ogni reparto lo vede subito.';
    disegna();
  }
  function disegna() {
    $q('.erp-rep').innerHTML = REP.map((r, i) => { const a = modo === 'erp' ? (archivi[0] ? archivi[0] : null) : archivi[i];
      const diverso = a && modo === 'isole' && archivi[0] && (a.cliente !== archivi[0].cliente || a.articolo !== archivi[0].articolo || a.qta !== archivi[0].qta);
      return `<div class="erp-r${i === passo && passo < 4 ? ' ora' : ''}${diverso ? ' diverso' : ''}"><b>${r}</b>${modo === 'isole' ? '<small>archivio proprio</small>' : '<small>stesso database</small>'}${a ? `<dl><dt>Cliente</dt><dd>${escH(a.cliente)}</dd><dt>Articolo</dt><dd>${escH(a.articolo)}</dd><dt>Quantità</dt><dd>${a.qta}</dd></dl>` : '<em>nessun dato</em>'}</div>`; }).join(modo === 'erp' ? '<span class="erp-db">⇄</span>' : '<span class="erp-fr">→</span>');
    const az = $q('.erp-az');
    if (passo < 4 && (modo === 'isole' || passo === 0)) {
      const fonte = passo === 0 ? ordine : archivi[passo - 1];
      az.innerHTML = `<div class="erp-foglio"><small>${passo === 0 ? 'Ordine arrivato per email' : 'Foglio stampato dal reparto ' + REP[passo - 1]}</small><p>${escH(fonte.cliente)} · ${escH(fonte.articolo)} · quantità ${fonte.qta}</p></div>
       <div class="row erp-campi"><label>Cliente<input data-k="cliente" autocomplete="off"></label><label>Articolo<input data-k="articolo" autocomplete="off"></label><label>Quantità<input data-k="qta" inputmode="numeric" autocomplete="off"></label><button class="btn" data-a="s">Salva in ${REP[passo]}</button></div>`;
    } else if (passo < 4) az.innerHTML = `<div class="row"><button class="btn" data-a="v">Il reparto ${REP[passo]} apre l'ordine</button></div>`;
    else if (!conti.cambio) az.innerHTML = `<div class="row"><button class="btn" data-a="c">Il cliente cambia la quantità a ${ordine.qta + 5}</button></div>`;
    else az.innerHTML = modo === 'isole' ? `<p>Correggete la quantità in ogni archivio: fate clic sui reparti ancora sbagliati.</p>` : '';
  }
  c.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'), m = $q('.msg');
    if (b && b.dataset.a === 's') {
      const v = {}; c.querySelectorAll('.erp-campi input').forEach(i => v[i.dataset.k] = i.value.trim()); v.qta = +v.qta || 0;
      if (!v.cliente || !v.articolo) { m.textContent = 'Compilate tutti i campi.'; m.style.color = 'var(--mute)'; return; }
      archivi[passo] = v; conti.ricopiature++;
      const giusto = ordine; if (v.cliente !== giusto.cliente || v.articolo !== giusto.articolo || v.qta !== giusto.qta) conti.errori++;
      passo++; if (modo === 'erp') { passo = 1; archivi = archivi.map(() => v); }
      m.textContent = modo === 'erp' ? 'Inserito una volta sola.' : ''; disegna(); return;
    }
    if (b && b.dataset.a === 'v') { passo++; m.textContent = `${REP[passo - 1]} vede l'ordine senza ricopiare niente.`; m.style.color = 'var(--ok)'; disegna(); return; }
    if (b && b.dataset.a === 'c') {
      conti.cambio = true; ordine.qta += 5;
      if (modo === 'erp') { archivi = archivi.map(a => ({ ...a, qta: ordine.qta })); conti.modifiche = 1; m.textContent = 'Modificata una volta: tutti i reparti vedono subito la nuova quantità.'; m.style.color = 'var(--ok)'; fine(); }
      else { m.textContent = 'Ora ogni archivio ha la quantità vecchia: va corretto uno per uno.'; m.style.color = 'var(--ko)'; }
      disegna(); return;
    }
    const r = e.target.closest('.erp-r'); if (r && modo === 'isole' && conti.cambio) {
      const i = [...c.querySelectorAll('.erp-r')].indexOf(r); if (archivi[i].qta === ordine.qta) return;
      archivi[i] = { ...archivi[i], qta: ordine.qta }; conti.modifiche++; disegna();
      if (archivi.every(a => a.qta === ordine.qta)) { m.textContent = 'Tutti gli archivi sono di nuovo allineati.'; m.style.color = 'var(--ok)'; fine(); }
    }
  });
  function fine() {
    risultati[modo] = conti;
    $q('.erp-cfr').innerHTML = `<tr><th></th><th>A isole</th><th>ERP</th></tr>` + [['Volte che si sono scritti i dati', 'ricopiature'], ['Ricopiature con errori', 'errori'], ['Correzioni per un cambio di quantità', 'modifiche']].map(([n, k]) => `<tr><td>${n}</td><td>${risultati.isole ? risultati.isole[k] : '-'}</td><td>${risultati.erp ? risultati.erp[k] : '-'}</td></tr>`).join('');
    if (!risultati.erp || !risultati.isole) $q('.msg').textContent += ` Ora provate con ${modo === 'isole' ? 'il sistema ERP' : 'i programmi a isole'} e confrontate.`;
  }
  c.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { modo = b.dataset.m; c.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); nuovo(); });
  modo = 'isole'; nuovo();
}

/* ---------- il cuore dell'ERP ----------
   erpLab(el, etichetta): un'azienda di biciclette con sei moduli intorno al database unico. Arriva un evento e si fa
   clic sui moduli nell'ordine in cui vengono coinvolti; a ogni passo il dato passa dal database, i contatori dei
   moduli cambiano e nel database compare la registrazione. */
const ERP_MOD = [['ven', 'Vendite', '🛒'], ['mag', 'Magazzino', '📦'], ['pro', 'Produzione', '🏭'], ['acq', 'Acquisti', '🚚'], ['con', 'Contabilità', '💶'], ['ru', 'Risorse umane', '👥']];
const ERP_EVENTI = [
  { t: s => `Il negozio Rossi ordina <b>20 biciclette</b>. In magazzino ce ne sono ${s.bici}.`, ok: s => s.bici >= 20,
    passi: [['ven', s => `registra l'ordine n. ${s.n++} di Rossi: 20 bici`, s => { s.ordini++; }], ['mag', 'scarica 20 bici dal magazzino', s => { s.bici -= 20; }], ['con', 'emette la fattura: credito verso Rossi di 6000 €', s => { s.crediti += 6000; }]] },
  { t: s => `Il negozio Bianchi ordina <b>40 biciclette</b>, ma in magazzino ce ne sono solo ${s.bici}.`, ok: s => s.bici < 40,
    passi: [['ven', s => `registra l'ordine n. ${s.n++} di Bianchi: 40 bici`, s => { s.ordini++; }], ['mag', s => `segnala che mancano ${40 - s.bici} bici`, s => { }], ['pro', 'pianifica la produzione delle bici mancanti', s => { s.prod += 40 - s.bici; }], ['acq', 'ordina al fornitore telai e ruote per la produzione', s => { s.ordFor++; }], ['con', 'registra il credito verso Bianchi di 12000 €', s => { s.crediti += 12000; }]] },
  { t: () => 'Arrivano dal fornitore <b>100 ruote</b> ordinate la settimana scorsa.', ok: () => true,
    passi: [['acq', 'chiude l\'ordine al fornitore', s => { s.ordFor = Math.max(0, s.ordFor - 1); }], ['mag', 'carica 100 ruote in magazzino', s => { s.ruote += 100; }], ['con', 'registra la fattura del fornitore: debito di 1500 €', s => { s.debiti += 1500; }]] },
  { t: () => 'Viene <b>assunto un nuovo operaio</b> per il reparto produzione.', ok: () => true,
    passi: [['ru', 'inserisce il nuovo dipendente nell\'anagrafica', s => { s.dip++; }], ['pro', 'aggiunge l\'operaio ai turni: più capacità produttiva', s => { }], ['con', 'aggiunge il suo stipendio ai costi del personale', s => { }]] },
  { t: () => 'È la fine del mese: bisogna <b>pagare gli stipendi</b>.', ok: () => true,
    passi: [['ru', 'calcola le buste paga con le ore lavorate', s => { }], ['con', 'registra il pagamento degli stipendi', s => { s.debiti += 0; }]] },
  { t: () => 'Il negozio Rossi <b>restituisce 2 biciclette</b> difettose.', ok: () => true,
    passi: [['ven', 'registra il reso di Rossi', s => { }], ['mag', 'carica le 2 bici nel magazzino dei resi', s => { s.resi += 2; }], ['con', 'emette una nota di credito di 600 € per Rossi', s => { s.crediti -= 600; }]] }
];
function erpLab(el, label = 'Il cuore dell\'ERP') {
  const st = stat(label);
  let S, E, k, primo, errori, log, mazzo = [];
  el.innerHTML = `<div class="card erplab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro evento</button></div>
   <p class="q erp-q"></p><div class="erp-svg"></div><div class="erp-reg"><b>Database unico: ultime registrazioni</b><ol class="erp-log"></ol></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.erplab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Eventi seguiti senza errori: ${st.ok} su ${st.tot}`;
  /* due disposizioni: a raggiera sugli schermi larghi, database in alto e moduli su due colonne su quelli stretti */
  const LARGO = { w: 600, h: 380, db: [300, 190], pos: ERP_MOD.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [300 + 200 * Math.cos(a), 190 + 140 * Math.sin(a)]; }) };
  const STRETTO = { w: 370, h: 470, db: [185, 52], pos: ERP_MOD.map((_, i) => [i % 2 ? 279 : 91, 160 + Math.floor(i / 2) * 110]) };
  const valore = id => ({ ven: `${S.ordini} ordini`, mag: `${S.bici} bici · ${S.ruote} ruote`, pro: `${S.prod} bici da fare`, acq: `${S.ordFor} ordini aperti`, con: `cr. ${S.crediti} · deb. ${S.debiti} €`, ru: `${S.dip} dipendenti` })[id];
  function disegna(flash, err) {
    const L = (c.clientWidth || window.innerWidth) < 520 ? STRETTO : LARGO, [dx, dy] = L.db;
    let s = ERP_MOD.map(([id], i) => `<line x1="${dx}" y1="${dy}" x2="${L.pos[i][0]}" y2="${L.pos[i][1]}" class="erp-l${flash === id ? ' on' : ''}"/>`).join('');
    s += `<g class="erp-dbc"><rect x="${dx - 62}" y="${dy - 20}" width="124" height="44"/><ellipse cx="${dx}" cy="${dy + 24}" rx="62" ry="14"/><rect x="${dx - 62}" y="${dy - 20}" width="124" height="44" class="corpo"/><ellipse cx="${dx}" cy="${dy - 20}" rx="62" ry="14" class="top"/><text x="${dx}" y="${dy + 12}">Database unico</text></g>`;
    s += ERP_MOD.map(([id, nome, ico], i) => { const [x, y] = L.pos[i]; const fatto = E.passi.slice(0, k).some(p => p[0] === id);
      return `<g class="erp-m${flash === id ? ' on' : ''}${err === id ? ' no' : ''}${fatto ? ' fatto' : ''}" data-m="${id}" transform="translate(${x},${y})"><rect x="-88" y="-32" width="176" height="64" rx="12"/><text y="-8">${ico} ${nome}</text><text y="16" class="v">${escH(valore(id))}</text></g>`; }).join('');
    $q('.erp-svg').innerHTML = `<svg viewBox="0 0 ${L.w} ${L.h}" class="erp">${s}</svg>`;
    $q('.erp-log').innerHTML = log.slice(-6).map(r => `<li>${r}</li>`).join('') || '<li class="vuoto">nessuna registrazione</li>';
  }
  function nuovo() {
    if (!S) S = { bici: 50, ruote: 40, ordini: 12, prod: 0, ordFor: 1, crediti: 18000, debiti: 4000, dip: 25, resi: 0, n: 105 };
    if (!mazzo.length) mazzo = shuffle(ERP_EVENTI.slice());
    let i = mazzo.findIndex(e => e.ok(S)); if (i < 0) { S.bici = 50; i = 0; } E = mazzo.splice(i, 1)[0];
    k = 0; primo = true; errori = 0; log = log || [];
    $q('.erp-q').innerHTML = `${E.t(S)} Fate clic sui moduli nell'ordine in cui vengono coinvolti.`; $q('.msg').textContent = ''; disegna();
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const g = e.target.closest('[data-m]'); if (!g || k >= E.passi.length) return;
    const [id, testo, fn] = E.passi[k], m = $q('.msg'), nome = ERP_MOD.find(x => x[0] === id)[1];
    if (g.dataset.m !== id) { errori++; m.textContent = `Non ancora: adesso tocca a un altro modulo. ${k === 0 ? 'Pensate a chi riceve per primo l\'evento.' : 'Pensate a chi ha bisogno di sapere quello che è appena successo.'}`; m.style.color = 'var(--ko)'; disegna(null, g.dataset.m); return; }
    const t = typeof testo === 'function' ? testo(S) : testo; fn(S);
    log.push(`<b>${nome}</b> ${escH(t)}`); k++; disegna(id);
    if (k >= E.passi.length) { if (primo) { st.tot++; if (!errori) st.ok++; primo = false; up(); }
      m.textContent = `Fatto${errori ? ` (con ${errori} clic sbagliat${errori === 1 ? 'o' : 'i'})` : ', senza errori'}! Ogni modulo ha scritto una sola volta nel database unico e gli altri hanno letto subito il dato aggiornato: niente da ricopiare, niente dati diversi da un ufficio all'altro.`; m.style.color = 'var(--ok)'; }
    else { m.textContent = `${nome}: ${t}.`; m.style.color = 'var(--ink)'; }
  });
  up(); nuovo();
}

/* ---------- dai dati all'informazione ----------
   datiLab(el, etichetta): una tabella di vendite grezze e la domanda di un responsabile (operativo, tattico o
   strategico). Con filtra, raggruppa, calcola e ordina si trasformano i dati nell'informazione che risponde. */
const DI_NEG = ['Bologna', 'Modena', 'Parma'], DI_PROD = [['bici', 300], ['monopattino', 250], ['casco', 40]], DI_MESI = ['gennaio', 'febbraio', 'marzo'];
const DI_DOMANDE = [
  { liv: 'operativo', chi: 'il magazziniere di {neg}', t: '{Quanti} {prodPl} ha venduto il negozio di {neg} a {mese}?', f: { negozio: '{neg}', prodotto: '{prod}', mese: '{mese}' }, g: null, m: 'pezzi' },
  { liv: 'operativo', chi: 'il commesso di {neg}', t: 'Quanti pezzi in tutto ha venduto {neg} a {mese}?', f: { negozio: '{neg}', mese: '{mese}' }, g: null, m: 'pezzi' },
  { liv: 'tattico', chi: 'il responsabile vendite', t: 'Quale negozio ha incassato di più nel trimestre?', f: {}, g: 'negozio', m: 'incasso' },
  { liv: 'tattico', chi: 'il responsabile del negozio di {neg}', t: 'In quale mese {neg} ha incassato di più?', f: { negozio: '{neg}' }, g: 'mese', m: 'incasso' },
  { liv: 'strategico', chi: 'la direzione', t: 'Quale prodotto porta più incasso all\'azienda?', f: {}, g: 'prodotto', m: 'incasso' },
  { liv: 'strategico', chi: 'la direzione', t: 'Quale prodotto vende più pezzi in tutta l\'azienda?', f: {}, g: 'prodotto', m: 'pezzi' },
  { liv: 'tattico', chi: 'il responsabile acquisti', t: 'Quale negozio ha venduto più {prodPl}?', f: { prodotto: '{prod}' }, g: 'negozio', m: 'pezzi' }
];
const DI_CAMPI = ['mese', 'negozio', 'prodotto'];
function datiLab(el, label = 'Dai dati all\'informazione') {
  const st = stat(label);
  let R, Q, F, G, M, ord, primo, fatto;
  el.innerHTML = `<div class="card dilab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra domanda</button></div>
   <p class="q di-q"></p><div class="di-cmd"></div><div class="di-ris"></div>
   <div class="hl-in"><input class="di-in" autocomplete="off" aria-label="Risposta" placeholder="La risposta (un numero o un nome)"><button class="btn" data-a="v">Rispondi</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.dilab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Domande risposte al primo colpo: ${st.ok} su ${st.tot}`;
  const valore = (r, m) => m === 'pezzi' ? r.pezzi : m === 'incasso' ? r.pezzi * r.prezzo : 1;
  function calcola(F, G, M, ord) {
    const righe = R.filter(r => Object.entries(F).every(([k, v]) => !v || r[k] === v));
    if (!G && !M) return { cols: ['mese', 'negozio', 'prodotto', 'pezzi', 'incasso'], rows: righe.map(r => [r.mese, r.negozio, r.prodotto, r.pezzi, r.pezzi * r.prezzo + ' €']) };
    if (!G) { const t = righe.reduce((s, r) => s + valore(r, M), 0); return { cols: [M === 'righe' ? 'righe' : 'totale ' + M], rows: [[M === 'incasso' ? t + ' €' : t]] }; }
    const gr = {}; righe.forEach(r => { gr[r[G]] = (gr[r[G]] || 0) + valore(r, M || 'righe'); });
    let rows = Object.entries(gr); if (ord) rows.sort((a, b) => b[1] - a[1]);
    return { cols: [G, 'totale ' + (M || 'righe')], rows: rows.map(([k, v]) => [k, M === 'incasso' ? v + ' €' : v]) };
  }
  function disegna() {
    const opz = (k, vals) => `<select data-f="${k}"><option value="">tutti</option>${vals.map(v => `<option${F[k] === v ? ' selected' : ''}>${v}</option>`).join('')}</select>`;
    $q('.di-cmd').innerHTML = `<div class="di-r"><b>Filtra</b> mese ${opz('mese', DI_MESI)} negozio ${opz('negozio', DI_NEG)} prodotto ${opz('prodotto', DI_PROD.map(p => p[0]))}</div>
      <div class="di-r"><b>Raggruppa per</b> <select data-g><option value="">niente</option>${DI_CAMPI.map(v => `<option${G === v ? ' selected' : ''}>${v}</option>`).join('')}</select>
      <b>Calcola</b> <select data-m><option value="">niente</option>${['pezzi', 'incasso'].map(v => `<option value="${v}"${M === v ? ' selected' : ''}>somma ${v === 'pezzi' ? 'dei pezzi' : 'dell\'incasso'}</option>`).join('')}</select>
      <label><input type="checkbox" data-o ${ord ? 'checked' : ''}> ordina dal più grande</label></div>`;
    const T = calcola(F, G, M, ord);
    $q('.di-ris').innerHTML = `<div class="di-info">${T.rows.length} rig${T.rows.length === 1 ? 'a' : 'he'}</div><div class="fc-wrap di-wrap"><table class="fc di-t"><thead><tr>${T.cols.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${T.rows.map(r => `<tr>${r.map(x => `<td>${escH(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function nuovo() {
    R = []; DI_MESI.forEach(mese => DI_NEG.forEach(negozio => DI_PROD.forEach(([prodotto, prezzo]) => R.push({ mese, negozio, prodotto, prezzo, pezzi: rnd(prodotto === 'casco' ? 5 : 2, prodotto === 'casco' ? 40 : 18) }))));
    const D = pick(DI_DOMANDE), sost = { neg: pick(DI_NEG), prod: pick(DI_PROD)[0], mese: pick(DI_MESI) }; sost.prodPl = { bici: 'bici', monopattino: 'monopattini', casco: 'caschi' }[sost.prod]; sost.Quanti = sost.prod === 'bici' ? 'Quante' : 'Quanti', s = x => x.replace(/\{(\w+)\}/g, (_, k) => sost[k]);
    Q = { ...D, t: s(D.t), chi: s(D.chi), f: Object.fromEntries(Object.entries(D.f).map(([k, v]) => [k, s(v)])) };
    const T = calcola(Q.f, Q.g, Q.m, true); Q.giusta = String(T.rows[0][Q.g ? 0 : 0]).replace(' €', '');
    if (Q.g && T.rows[1] && T.rows[1][1] === T.rows[0][1]) return nuovo();
    F = { mese: '', negozio: '', prodotto: '' }; G = ''; M = ''; ord = false; primo = true; fatto = false; $q('.di-in').value = ''; $q('.di-in').disabled = false;
    $q('.di-q').innerHTML = `<span class="di-liv ${Q.liv}">livello ${Q.liv}</span> Chiede ${Q.chi}: <b>${Q.t}</b><br><small>Sotto ci sono tutte le vendite del trimestre (${R.length} righe): sono dati, non ancora informazioni.</small>`;
    $q('.msg').textContent = ''; disegna();
  }
  function rispondi() {
    if (fatto) return; const v = $q('.di-in').value.trim().toLowerCase().replace(/\s*€$/, ''), m = $q('.msg'); if (!v) return;
    const ok = v === Q.giusta.toLowerCase(); if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (ok) { fatto = true; $q('.di-in').disabled = true;
      const passi = [Object.keys(Q.f).length ? 'filtrare ' + Object.entries(Q.f).map(([k, x]) => `${k} = ${x}`).join(', ') : '', Q.g ? `raggruppare per ${Q.g}` : '', `sommare ${Q.m === 'pezzi' ? 'i pezzi' : 'l\'incasso'}`, Q.g ? 'ordinare e prendere il primo' : ''].filter(Boolean).join(', poi ');
      m.textContent = `Esatto: ${Q.giusta}. Per passare dai dati all'informazione bisognava ${passi}. ${Q.liv === 'operativo' ? 'Al livello operativo servono informazioni puntuali e dettagliate, su fatti di ogni giorno.' : Q.liv === 'tattico' ? 'Al livello tattico servono dati riassunti per confrontare e controllare.' : 'Al livello strategico servono dati molto aggregati su tutta l\'azienda, per decidere sul lungo periodo.'}`; m.style.color = 'var(--ok)'; }
    else { m.textContent = 'Non è la risposta: usate i filtri e i raggruppamenti per arrivare a una sola riga, o a una classifica.'; m.style.color = 'var(--ko)'; }
  }
  c.addEventListener('change', e => { const t = e.target; if (t.dataset.f !== undefined) F[t.dataset.f] = t.value; else if (t.dataset.g !== undefined) G = t.value; else if (t.dataset.m !== undefined) M = t.value; else if (t.dataset.o !== undefined) ord = t.checked; else return; disegna(); });
  $q('.di-in').addEventListener('keydown', e => { if (e.key === 'Enter') rispondi(); });
  c.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'n') nuovo(); if (b.dataset.a === 'v') rispondi(); });
  up(); nuovo();
}
