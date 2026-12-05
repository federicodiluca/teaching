/* PM nei progetti informatici (GPOI): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - reqLab(el, etichetta): il colloquio con il cliente. Le frasi arrivano in chat; si classifica ognuna come requisito
     funzionale, non funzionale, di dominio o «non è un requisito». Il documento dei requisiti si riempie.
   - modelLab(el, etichetta): un progetto con le sue caratteristiche; si sceglie il modello di sviluppo e si guarda
     come va, mese per mese, confrontato con gli altri modelli.
   Gli stili sono in assets/giochi.css (sezione "progetti"). */
const RQ_CAT = [['f', 'Funzionale', 'che cosa fa'], ['n', 'Non funzionale', 'come si comporta'], ['d', 'Di dominio', 'dipende dal settore'], ['x', 'Non è un requisito', 'contesto, opinioni']];
const RQ_STORIE = [
  { chi: '🏋️ Giulia, titolare di una palestra', frasi: [
    ['Buongiorno! Siamo una palestra in centro, aperta dal 2010.', 'x', 'È il contesto: utile da sapere, ma non dice che cosa deve fare il sistema.'],
    ['I clienti devono poter prenotare un corso dal telefono.', 'f', 'Descrive un servizio che il sistema offre: è funzionale.'],
    ['L\'istruttore deve vedere l\'elenco dei prenotati al suo corso.', 'f', 'Un\'altra funzione del sistema.'],
    ['L\'app si deve aprire in meno di due secondi, anche con il 4G.', 'n', 'Riguarda le prestazioni, cioè come si comporta il sistema: non funzionale.'],
    ['Deve funzionare sia su Android sia su iPhone.', 'n', 'È un vincolo sulla piattaforma: non funzionale.'],
    ['Quando un corso è pieno, il cliente si può mettere in lista d\'attesa.', 'f', 'È un comportamento richiesto al sistema: funzionale.'],
    ['I certificati medici sono dati sanitari: vanno trattati come vuole la normativa sulla privacy.', 'd', 'Viene dal settore e dalle sue leggi: requisito di dominio.'],
    ['Mio nipote dice che le app sono tutte uguali.', 'x', 'È un\'opinione, non un requisito.'],
    ['Il sistema deve essere disponibile tutti i giorni dalle 6 alle 23.', 'n', 'Riguarda la disponibilità: non funzionale.']] },
  { chi: '📚 Marco, responsabile della biblioteca comunale', frasi: [
    ['Siamo la biblioteca del comune, abbiamo circa ventimila libri.', 'x', 'È il contesto, non un requisito.'],
    ['Gli utenti devono poter cercare un libro per titolo o per autore.', 'f', 'Un servizio offerto dal sistema: funzionale.'],
    ['Il bibliotecario registra i prestiti e le restituzioni.', 'f', 'Una funzione del sistema.'],
    ['Dopo trenta giorni il sistema manda un promemoria per email.', 'f', 'Un comportamento del sistema: funzionale.'],
    ['La ricerca deve dare i risultati in meno di un secondo.', 'n', 'Prestazioni: non funzionale.'],
    ['Deve essere usabile anche da chi vede poco.', 'n', 'Accessibilità, cioè come si usa: non funzionale.'],
    ['I libri si catalogano secondo le regole del Servizio Bibliotecario Nazionale.', 'd', 'Sono regole del settore delle biblioteche: di dominio.'],
    ['L\'anno scorso abbiamo rifatto il tetto.', 'x', 'Non c\'entra con il sistema.'],
    ['I dati degli iscritti vanno protetti come prevede la legge sulla privacy.', 'd', 'Vincolo che arriva dalle leggi: di dominio.']] },
  { chi: '🍔 Sara, proprietaria di un locale con consegne a domicilio', frasi: [
    ['Facciamo panini da asporto da cinque anni e ci piace molto.', 'x', 'È il contesto, non un requisito.'],
    ['Il cliente sceglie i panini dal menu e paga online.', 'f', 'Un servizio del sistema: funzionale.'],
    ['In cucina deve comparire subito ogni nuovo ordine.', 'f', 'Un comportamento del sistema: funzionale.'],
    ['Il cliente vede a che punto è la consegna.', 'f', 'Un\'altra funzione.'],
    ['Il sito deve reggere cento ordini contemporanei il sabato sera.', 'n', 'Riguarda il carico che deve sopportare: non funzionale.'],
    ['I pagamenti devono passare da una connessione cifrata.', 'n', 'Sicurezza, cioè come si comporta: non funzionale.'],
    ['Per ogni panino vanno indicati gli allergeni, come prevede la normativa alimentare.', 'd', 'Viene dalle regole del settore alimentare: di dominio.'],
    ['Il mio socio preferirebbe il colore verde, ma vedremo.', 'x', 'È un\'idea ancora da decidere, non un requisito.']] }
];
function reqLab(el, label = 'Il colloquio con il cliente') {
  const st = stat(label);
  let S, sel, last = -1;
  el.innerHTML = `<div class="card rqlab">${turn()}<div class="rq-due"><div class="rq-chat"><b class="rq-chi"></b><div class="rq-msg"></div></div>
   <div class="rq-doc"><b>📄 Documento dei requisiti</b>${RQ_CAT.map(([k, t, s]) => `<div class="rq-sez" data-z="${k}"><small>${t} <i>(${s})</i></small><ul></ul></div>`).join('')}</div></div>
   <p class="rq-aiuto">Fate clic su una frase del cliente, poi sul tipo:</p><div class="rq-cat">${RQ_CAT.map(([k, t]) => `<button class="btn sec" data-c="${k}">${t}</button>`).join('')}</div>
   <p class="msg"></p><div class="row"><button class="btn sec rq-alt">Un altro cliente</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.rqlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Classificate giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function disegna() {
    $q('.rq-msg').innerHTML = S.f.map((f, i) => `<button class="rq-f${S.ok[i] ? ' fatta' : ''}${sel === i ? ' sel' : ''}" data-f="${i}" ${S.ok[i] ? 'disabled' : ''}>${escH(f[0])}</button>`).join('');
    RQ_CAT.forEach(([k]) => { $q(`[data-z="${k}"] ul`).innerHTML = S.f.map((f, i) => S.ok[i] && f[1] === k ? `<li>${escH(f[0])}</li>` : '').join(''); });
  }
  function nuovo() { let i; do { i = rnd(0, RQ_STORIE.length - 1); } while (i === last); last = i; const s = RQ_STORIE[i]; S = { f: s.frasi, ok: [], prove: [] }; sel = null; $q('.rq-chi').textContent = s.chi; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    const f = e.target.closest('[data-f]'), k = e.target.closest('[data-c]'), m = $q('.msg');
    if (e.target.closest('.rq-alt')) { nuovo(); return; }
    if (f) { sel = +f.dataset.f; disegna(); return; }
    if (k) {
      if (sel === null) { m.textContent = 'Prima scegliete una frase del cliente.'; m.style.color = 'var(--mute)'; return; }
      const fr = S.f[sel], ok = fr[1] === k.dataset.c;
      if (!S.prove[sel]) { S.prove[sel] = true; st.tot++; if (ok) st.ok++; up(); }
      if (ok) { S.ok[sel] = true; m.textContent = 'Giusto! ' + fr[2]; m.style.color = 'var(--ok)'; sel = null; }
      else { m.textContent = `No, non è «${RQ_CAT.find(x => x[0] === k.dataset.c)[1]}». Riprovate.`; m.style.color = 'var(--ko)'; }
      disegna();
      if (S.f.every((_, i) => S.ok[i])) m.textContent += ' Il documento dei requisiti è completo: si può passare alla specifica.';
    }
  });
  up(); nuovo();
}

/* ---------- quale modello di sviluppo? ---------- */
const MD_MOD = {
  cascata: { n: 'A cascata', col: '#2563eb', fasi: ['Analisi', 'Progetto', 'Codifica', 'Test', 'Rilascio'] },
  incr: { n: 'Incrementale', col: '#0d9488', fasi: ['Analisi', 'Versione 1', 'Versione 2', 'Versione 3'] },
  spirale: { n: 'A spirale', col: '#c026d3', fasi: ['Giro 1', 'Giro 2', 'Giro 3', 'Giro 4'] },
  agile: { n: 'Agile', col: '#ea580c', fasi: ['Sprint'] }
};
const MD_TRATTI = [['instabile', 'I requisiti cambieranno strada facendo', 'I requisiti sono chiari e stabili'], ['rischio', 'Tecnologia nuova, rischi alti', 'Tecnologia conosciuta, pochi rischi'], ['cliente', 'Il cliente è sempre disponibile', 'Il cliente si vede solo all\'inizio e alla fine'], ['grande', 'Progetto grande, con tanti team', 'Team piccolo, nella stessa stanza']];
function mdDurata(m, P) { // mesi, con la parte di rilavorazione
  const r = { cascata: [10, P.instabile ? 6 : 0, P.rischio ? 4 : 0, 0, 0], incr: [11, P.instabile ? 2 : 0, P.rischio ? 2 : 0, 0, P.grande ? 1 : 0], spirale: [12.5, P.instabile ? 1.5 : 0, 0, 0, P.grande ? 1 : 0], agile: [10.5, P.instabile ? .5 : 0, P.rischio ? 1.5 : 0, P.cliente ? 0 : 4, P.grande ? 3 : 0] }[m];
  return { base: r[0], extra: r[1] + r[2] + r[3] + r[4], perche: [r[1] && 'cambi dei requisiti', r[2] && 'rischi scoperti tardi', r[3] && 'cliente assente', r[4] && 'coordinare tanti team'].filter(Boolean) };
}
const MD_Y = {
  cascata: P => P.instabile ? 'Con la cascata i cambi arrivano a codice già scritto: si torna all\'analisi e si rifà quasi tutto.' : 'Con requisiti stabili la cascata è ordinata e documentata: ogni fase si chiude una volta sola.',
  incr: P => 'Con l\'incrementale si rilasciano prima le funzioni più critiche; un cambio tocca solo le versioni successive.',
  spirale: P => P.rischio ? 'La spirale analizza i rischi a ogni giro: costa un po\' di più all\'inizio, ma evita brutte sorprese.' : 'Senza grandi rischi, l\'analisi dei rischi a ogni giro della spirale è un costo in più.',
  agile: P => !P.cliente ? 'L\'agile vive del cliente sempre disponibile: senza di lui gli sprint non hanno chi li valuta.' : P.grande ? 'Con tanti team l\'agile richiede molto coordinamento.' : 'Con il cliente disponibile e requisiti che cambiano, gli sprint brevi assorbono i cambi.'
};
function modelLab(el, label = 'Quale modello di sviluppo?') {
  const st = stat(label);
  let P, scelto;
  el.innerHTML = `<div class="card mdlab">${turn()}<p class="md-tit">Il progetto:</p><ul class="md-tratti"></ul><p class="md-dom">Con quale modello lo sviluppereste?</p>
   <div class="md-opz">${Object.keys(MD_MOD).map(k => `<button class="btn sec" data-m="${k}" style="--c:${MD_MOD[k].col}">${MD_MOD[k].n}</button>`).join('')}</div>
   <div class="md-tl" hidden></div><p class="msg"></p><div class="row"><button class="btn sec md-alt">Un altro progetto</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.mdlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Scelte migliori: ${st.ok} su ${st.tot}`;
  function barra(k, D, max, io) {
    const M = MD_MOD[k], w = v => v / max * 100, fasi = k === 'agile' ? Array.from({ length: Math.round(D.base) }, (_, i) => 'S' + (i + 1)) : M.fasi;
    return `<div class="md-riga${io ? ' io' : ''}"><span class="md-nome">${M.n}${io ? ' (la vostra)' : ''}</span><div class="md-bar" style="--c:${M.col}">${fasi.map((f, i) => `<i style="width:${w(D.base / fasi.length)}%;animation-delay:${i * .04}s" title="${f}">${w(D.base / fasi.length) > 7 ? f : ''}</i>`).join('')}${D.extra ? `<i class="ri" style="width:${w(D.extra)}%;animation-delay:${fasi.length * .04}s">+${String(D.extra).replace('.', ',')}</i>` : ''}</div><b>${String(D.base + D.extra).replace('.', ',')} mesi</b></div>`;
  }
  function nuovo() {
    P = {}; MD_TRATTI.forEach(([k]) => P[k] = Math.random() < .5); scelto = null;
    $q('.md-tratti').innerHTML = MD_TRATTI.map(([k, si, no]) => `<li>${P[k] ? '●' : '○'} ${P[k] ? si : no}</li>`).join('');
    c.querySelectorAll('[data-m]').forEach(b => { b.disabled = false; b.className = 'btn sec'; }); $q('.md-tl').hidden = true; $q('.msg').textContent = '';
  }
  c.addEventListener('click', e => {
    const b = e.target.closest('[data-m]');
    if (b && !scelto) {
      scelto = b.dataset.m; const D = Object.fromEntries(Object.keys(MD_MOD).map(k => [k, mdDurata(k, P)])), tot = k => D[k].base + D[k].extra;
      const best = Math.min(...Object.keys(D).map(tot)), ok = tot(scelto) <= best + .5, max = Math.max(...Object.keys(D).map(tot));
      st.tot++; if (ok) st.ok++; up();
      c.querySelectorAll('[data-m]').forEach(x => { x.disabled = true; x.classList.toggle('ok', tot(x.dataset.m) <= best + .5); x.classList.toggle('ko', x === b && !ok); });
      const tl = $q('.md-tl'); tl.hidden = false; tl.innerHTML = Object.keys(MD_MOD).sort((a, z) => (z === scelto) - (a === scelto)).map(k => barra(k, D[k], max, k === scelto)).join('') + '<small class="md-leg">In rosso i mesi persi a rifare il lavoro.</small>';
      const m = $q('.msg'), d = D[scelto]; m.textContent = (ok ? 'Ottima scelta! ' : 'Si poteva fare meglio. ') + MD_Y[scelto](P) + (d.perche.length ? ` Mesi persi per: ${d.perche.join(', ')}.` : ''); m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
    }
    if (e.target.closest('.md-alt')) nuovo();
  });
  up(); nuovo();
}
