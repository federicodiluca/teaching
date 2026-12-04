/* Metodologia di sviluppo (TPSIT 5): giochi ad hoc su CI/CD, DevOps e GitHub. Solo definizioni: va caricato dopo assets/giochi.js.
   - pipelineLab(el, etichetta): un commit entra nella pipeline (CI, Continuous Delivery o Continuous Deployment);
     si prevede dove si ferma, poi la pipeline gira fase per fase, con il suo log.
   - budgetLab(el, etichetta): il budget di errore dell'SRE, dallo SLO ai minuti, e la scelta tra rilasciare e congelare.
   - forkLab(el, etichetta): il viaggio di un contributo, fork, branch, push e pull request, poi il fork da aggiornare.
   Gli stili sono in assets/giochi.css (sezione "devops"). */

/* ---------- la pipeline ---------- */
const PL_FASI = [['build', 'Build', '🔨'], ['unit', 'Test unitari', '🧪'], ['lint', 'Analisi statica', '🔍'], ['integ', 'Test di integrazione', '🔗'], ['staging', 'Deploy in staging', '🧰'], ['appr', 'Approvazione manuale', '✋'], ['prod', 'Deploy in produzione', '🚀']];
const PL_MODI = {
  CI: { nome: 'Continuous Integration', fasi: ['build', 'unit', 'lint', 'integ'], fine: 'Il codice è integrato nel ramo principale: con la sola CI il rilascio resta un\'operazione a parte.' },
  CD: { nome: 'Continuous Delivery', fasi: ['build', 'unit', 'lint', 'integ', 'staging', 'appr', 'prod'], fine: '' },
  CDep: { nome: 'Continuous Deployment', fasi: ['build', 'unit', 'lint', 'integ', 'staging', 'prod'], fine: 'Nessuna approvazione: se tutti i controlli passano, il codice va in produzione da solo.' }
};
const PL_COMMIT = [
  { m: 'fix: corretto il calcolo dello sconto', f: null },
  { m: 'feat: aggiunto il filtro per prezzo', f: null },
  { m: 'feat: nuovo carrello (manca un punto e virgola in Carrello.java)', f: 'build', y: 'error: \';\' expected: il codice non compila.' },
  { m: 'refactor: riscritto il calcolo del totale', f: 'unit', y: 'TotaleTest > totaleConIva FAILED: expected 12.20 but was 12.00.' },
  { m: 'feat: esportazione in CSV (con tre variabili mai usate)', f: 'lint', y: '3 problemi bloccanti (variabili inutilizzate, metodo troppo complesso).' },
  { m: 'feat: pagamento con il nuovo servizio della banca', f: 'integ', y: 'PagamentoIT > FAILED: il servizio della banca risponde in un formato diverso da quello atteso.' },
  { m: 'feat: nuova home page, dietro un feature flag spento', f: null, flag: true }
];
function pipelineLab(el, label = 'La pipeline') {
  const st = stat(label);
  let M, C, fasi, stop, primo, fatto, timer, scelto;
  el.innerHTML = `<div class="card pllab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro commit</button><span class="pl-modo"></span></div>
   <div class="pl-commit"></div><p class="q">Dove si ferma la pipeline? Fate clic sulla fase (o sugli utenti, se il commit arriva fino a loro).</p>
   <div class="pl-fasi"></div><pre class="pl-log"></pre><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.pllab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste al primo colpo: ${st.ok} su ${st.tot}`;
  const fase = id => PL_FASI.find(f => f[0] === id);
  function disegna(stato = {}, ora) {
    $q('.pl-fasi').innerHTML = fasi.map((id, i) => { const [, nome, ico] = fase(id); return `${i ? '<span class="pl-fr">➜</span>' : ''}<button class="pl-f ${stato[id] || ''}${scelto === id ? ' scelta' : ''}${ora === id ? ' ora' : ''}" data-f="${id}"><span>${ico}</span><small>${nome}</small></button>`; }).join('')
      + `<span class="pl-fr">➜</span><button class="pl-f pl-u ${stato.utenti || ''}${scelto === 'utenti' ? ' scelta' : ''}${ora === 'utenti' ? ' ora' : ''}" data-f="utenti"><span>${M === 'CI' ? '🌿' : '👥'}</span><small>${M === 'CI' ? 'Nel ramo principale' : 'Gli utenti'}</small></button>`;
  }
  function nuovo() {
    clearInterval(timer); M = pick(Object.keys(PL_MODI)); C = pick(PL_COMMIT); fasi = PL_MODI[M].fasi; primo = true; fatto = false; scelto = null;
    stop = C.f || (M === 'CD' ? 'appr' : C.flag && M !== 'CI' ? 'prod' : 'utenti');
    $q('.pl-modo').innerHTML = `Modalità: <b>${PL_MODI[M].nome}</b>`;
    $q('.pl-commit').innerHTML = `<span>commit</span><code>${escH(C.m)}</code>`;
    $q('.pl-log').textContent = ''; $q('.msg').textContent = ''; disegna();
  }
  function esegui(ok) {
    fatto = true; const passi = [...fasi, 'utenti'], stato = {}, log = []; let i = 0;
    timer = setInterval(() => {
      const id = passi[i];
      if (id === stop && C.f) { stato[id] = 'ko'; log.push(`✗ ${fase(id)[1]}: ${C.y}`); }
      else if (id === stop && id === 'appr') { stato[id] = 'attesa'; log.push('⏸ In attesa: qualcuno deve approvare il rilascio in produzione.'); }
      else if (id === 'utenti') { stato[id] = 'ok'; log.push(M === 'CI' ? '✓ Merge nel ramo principale.' : '✓ La nuova versione è online.'); }
      else { stato[id] = 'ok'; log.push(`✓ ${fase(id)[1]}${id === 'prod' && C.flag ? ': il codice è in produzione, ma il feature flag è spento: gli utenti non vedono ancora la novità.' : ''}`); }
      disegna(stato, id); $q('.pl-log').textContent = log.join('\n');
      if (id === stop || i >= passi.length - 1) { clearInterval(timer); fine(ok); }
      i++;
    }, 380);
  }
  function fine(ok) {
    const m = $q('.msg'), spiega = C.f ? `Una pipeline si ferma al primo controllo che fallisce: il commit non va avanti finché qualcuno non lo corregge.` : stop === 'appr' ? 'Con la Continuous Delivery il codice è sempre pronto per il rilascio, ma il passo in produzione lo decide una persona.' : C.flag && stop === 'prod' ? 'Il feature flag separa il deploy dal rilascio: il codice è online ma la funzione si accende quando si vuole.' : PL_MODI[M].fine;
    m.textContent = `${ok ? 'Esatto!' : 'Non proprio: guardate dove si è fermata.'} ${spiega}`; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('[data-f]'); if (!b || fatto) return;
    const ok = b.dataset.f === stop; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    scelto = b.dataset.f; disegna(); esegui(ok);
  });
  up(); nuovo();
}

/* ---------- il budget di errore (SRE) ----------
   budgetLab(el, etichetta): un servizio con il suo SLO di disponibilità su 30 giorni. Si calcola il budget di errore
   in minuti, poi il mese scorre: guasti e rilasci consumano il budget. Si decide se rilasciare o congelare. */
const BU_SLO = [[99, 432], [99.5, 216], [99.9, 43.2], [99.95, 21.6]];
function budgetLab(el, label = 'Il budget di errore') {
  const st = stat(label);
  let slo, bud, eventi, k, fase, primo;
  el.innerHTML = `<div class="card bulab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro mese</button></div>
   <p class="q bu-q"></p><div class="bu-barra"><i></i><span></span></div><div class="bu-cal"></div>
   <div class="row bu-in"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.bulab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Risposte giuste al primo colpo: ${st.ok} su ${st.tot}`;
  const fmt = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
  const usato = () => eventi.slice(0, k).reduce((s, e) => s + e.min, 0);
  function disegna() {
    const u = usato(), r = Math.max(0, bud - u), p = fase === 'calcolo' ? 100 : Math.max(0, 100 * r / bud);
    const b = $q('.bu-barra i'); b.style.width = p + '%'; b.className = p > 50 ? 'ok' : p > 0 ? 'meta' : 'ko';
    $q('.bu-barra span').textContent = fase === 'calcolo' ? 'budget di errore: ?' : `restano ${fmt(r)} min su ${fmt(bud)}`;
    $q('.bu-cal').innerHTML = Array.from({ length: 30 }, (_, g) => { const e = eventi.find(x => x.g === g + 1), vis = e && eventi.indexOf(e) < k;
      return `<div class="bu-g${vis ? ' ' + e.tipo : ''}${e && eventi.indexOf(e) === k && fase === 'decidi' ? ' ora' : ''}"><small>${g + 1}</small>${vis ? `<b>${{ guasto: '⚡', rilascio: '🚀', congelato: '🧊' }[e.tipo]}</b><span>${fmt(e.min)}′</span>` : e && eventi.indexOf(e) === k && fase === 'decidi' ? '<b>❓</b>' : ''}</div>`; }).join('');
  }
  function nuovo() {
    [slo, bud] = pick(BU_SLO); k = 0; fase = 'calcolo'; primo = true;
    const giorni = shuffle(Array.from({ length: 28 }, (_, i) => i + 2)).slice(0, 5).sort((a, b) => a - b);
    eventi = giorni.map((g, i) => i % 2 ? { g, tipo: 'rilascio', min: Math.round(bud * (rnd(5, 20) / 100) * 10) / 10 } : { g, tipo: 'guasto', min: Math.round(bud * (rnd(15, 45) / 100) * 10) / 10 });
    eventi.push({ g: 30, tipo: 'rilascio', min: Math.round(bud * .1 * 10) / 10 });
    $q('.bu-q').innerHTML = `Lo SLO del servizio è il <b>${String(slo).replace('.', ',')}%</b> di disponibilità su 30 giorni (43 200 minuti). Quanti minuti di disservizio sono concessi in un mese? È il <b>budget di errore</b>.`;
    $q('.bu-in').innerHTML = '<input type="text" inputmode="decimal" class="bu-v" aria-label="Minuti"> <span>minuti</span> <button class="btn" data-a="v">Verifica</button>';
    $q('.msg').textContent = ''; disegna();
  }
  function prossimo() {
    // il mese scorre fino al prossimo rilascio da decidere
    while (k < eventi.length && eventi[k].tipo === 'guasto') k++;
    if (k >= eventi.length) return fineMese();
    fase = 'decidi'; const e = eventi[k], r = bud - usato();
    $q('.bu-q').innerHTML = `Giorno ${e.g}: è pronta una nuova versione. Di solito un rilascio costa circa ${fmt(e.min)} minuti di disservizio. Restano <b>${fmt(Math.max(0, r))}</b> minuti di budget. Che cosa fate?`;
    $q('.bu-in').innerHTML = '<button class="btn" data-a="ril">🚀 Rilasciamo</button><button class="btn sec" data-a="con">🧊 Congeliamo i rilasci</button>'; disegna();
  }
  function fineMese() {
    fase = 'fine'; const u = usato(), m = $q('.msg');
    $q('.bu-q').innerHTML = `Fine del mese: usati ${fmt(u)} minuti su ${fmt(bud)}. ${u <= bud ? 'SLO rispettato.' : 'SLO non rispettato: il servizio è stato giù più del concesso.'}`;
    $q('.bu-in').innerHTML = ''; disegna();
    m.textContent = (m.textContent ? m.textContent + ' ' : '') + 'Con l\'SRE il budget di errore mette d\'accordo sviluppo e operations: finché c\'è budget si rilascia veloce; quando è finito si congelano le novità e si lavora sull\'affidabilità.';
  }
  c.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return; const m = $q('.msg');
    if (a.dataset.a === 'n') return nuovo();
    if (a.dataset.a === 'v') {
      const v = parseFloat($q('.bu-v').value.replace(',', '.')); if (isNaN(v)) { m.textContent = 'Scrivete un numero.'; m.style.color = 'var(--mute)'; return; }
      const ok = Math.abs(v - bud) < .051; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
      if (!ok) { m.textContent = `No. Suggerimento: il ${String(100 - slo).replace('.', ',')}% di 43 200 minuti.`; m.style.color = 'var(--ko)'; return; }
      m.textContent = `Esatto: ${fmt(bud)} minuti al mese. Ora il mese scorre.`; m.style.color = 'var(--ok)'; primo = true; return prossimo();
    }
    const ev = eventi[k], r = bud - usato(), giusto = r - ev.min >= -1e-9 ? 'ril' : 'con', ok = a.dataset.a === giusto;
    if (primo) { st.tot++; if (ok) st.ok++; up(); }
    m.textContent = ok ? (giusto === 'ril' ? `Giusto: c'è budget, si può rilasciare.` : `Giusto: il rilascio sforerebbe il budget, meglio congelare e lavorare sull'affidabilità.`)
      : (giusto === 'ril' ? `Il budget c'era (${fmt(r)} min): congelare qui rallenta lo sviluppo senza motivo.` : `Rischioso: restano ${fmt(r)} min e il rilascio ne costa circa ${fmt(ev.min)}.`);
    m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
    if (a.dataset.a === 'con') { ev.min = 0; ev.tipo = 'congelato'; }
    k++; prossimo();
  });
  up(); nuovo();
}

/* ---------- il viaggio di un contributo (fork e pull request) ----------
   forkLab(el, etichetta): tre repository (l'originale su GitHub, il vostro fork, la copia locale) con i rami
   disegnati come file di commit. Due missioni: contribuire con una pull request e aggiornare il fork. */
const FK_MISSIONI = [
  { nome: 'Contribuire con una pull request', t: 'Volete correggere un refuso in un progetto open source di cui non siete membri. Portate la correzione fino al progetto originale.',
    passi: [
      ['fork', 'Fork (pulsante su GitHub)', S => { S.fork = fkCopia(S.up); }],
      ['clone', 'git clone https://github.com/voi/progetto', S => { S.loc = fkCopia(S.fork); }],
      ['branch', 'git switch -c correzione', S => { S.loc.correzione = S.loc.main.slice(); }],
      ['commit', 'git commit -m "Corretto un refuso nel README"', S => { S.loc.correzione.push('m'); }],
      ['push', 'git push origin correzione', S => { S.fork.correzione = S.loc.correzione.slice(); }],
      ['pr', 'Apri una pull request (su GitHub)', S => { S.pr = 'aperta'; }],
      ['merge', 'Il maintainer revisiona e fa il merge', S => { S.up.main.push('m'); S.pr = 'unita'; }]
    ],
    finti: [['pushup', 'git push (sul progetto originale)', 'Non siete membri del progetto originale: non avete il permesso di push. Per questo si fa il fork.'],
      ['commitmain', 'git commit su main', 'Buona pratica: le modifiche si fanno su un ramo apposta, non su main. Così main resta pulito e la pull request contiene solo la correzione.']],
    perche: { clone: 'Prima serve una copia vostra del progetto su GitHub, su cui potrete fare push.', branch: 'Prima serve il progetto sul vostro computer.', commit: 'Prima create un ramo per la correzione.', push: 'Non c\'è ancora niente di nuovo da inviare.', pr: 'Il vostro fork non ha ancora il ramo con la correzione.', merge: 'Il maintainer può fare il merge solo di una pull request aperta.' } },
  { nome: 'Tenere aggiornato il fork', t: 'Nel frattempo altri hanno aggiunto due commit al progetto originale. Portateli nel vostro repository locale e nel vostro fork.',
    inizio: S => { S.fork = fkCopia(S.up); S.loc = fkCopia(S.up); S.up.main.push('a', 'a'); },
    passi: [
      ['remote', 'git remote add upstream https://github.com/autore/progetto', S => { S.upstream = true; }],
      ['fetch', 'git fetch upstream', S => { S.loc['upstream/main'] = S.up.main.slice(); }],
      ['mergeup', 'git merge upstream/main', S => { S.loc.main = S.up.main.slice(); }],
      ['pushfork', 'git push origin main', S => { S.fork.main = S.loc.main.slice(); }]
    ],
    finti: [['refork', 'Fare di nuovo il fork', 'Il fork esiste già: rifarlo vi farebbe perdere il vostro lavoro. Basta sincronizzarlo.'],
      ['pushupm', 'git push upstream main', 'Su upstream (l\'originale) non avete il permesso di push: i commit vanno presi da lì, non mandati.']],
    perche: { fetch: 'Git non sa ancora dov\'è il progetto originale: aggiungetelo come remote.', mergeup: 'Prima scaricate i commit nuovi dell\'originale con fetch.', pushfork: 'Il vostro main locale non ha ancora i commit nuovi.' } }
];
const fkCopia = r => Object.fromEntries(Object.entries(r).filter(([k]) => !k.includes('/')).map(([k, v]) => [k, v.slice()]));
function forkLab(el, label = 'Il viaggio di un contributo') {
  const st = stat(label);
  let n = 0, S, k, errori, ordine;
  el.innerHTML = `<div class="card fklab">${turn()}<div class="row"><select class="mt" aria-label="Missione">${FK_MISSIONI.map((m, i) => `<option value="${i}">${i + 1}. ${m.nome}</option>`).join('')}</select></div>
   <p class="q fk-q"></p><div class="fk-repo"></div><div class="fk-cmd"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.fklab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Missioni completate senza errori: ${st.ok} su ${st.tot}`;
  const box = (tit, sub, r, cls) => `<div class="fk-r ${cls}${r ? '' : ' vuoto'}"><b>${tit}</b><small>${sub}</small>${r ? Object.entries(r).map(([b, cm]) => `<div class="fk-b"><code>${escH(b)}</code><span>${cm.map(x => `<i class="fk-${x}"></i>`).join('')}</span></div>`).join('') : '<em>non esiste ancora</em>'}</div>`;
  function disegna() {
    const M = FK_MISSIONI[n];
    $q('.fk-repo').innerHTML = box('Progetto originale', 'GitHub · autore/progetto' + (S.upstream ? ' · remote «upstream»' : ''), S.up, 'up')
      + `<div class="fk-pr${S.pr ? ' ' + S.pr : ''}">${S.pr === 'aperta' ? '⇧ pull request aperta' : S.pr === 'unita' ? '✓ pull request unita' : ''}</div>`
      + box('Il vostro fork', 'GitHub · voi/progetto · remote «origin»', S.fork, 'fork') + box('Copia locale', 'il vostro computer', S.loc, 'loc');
    $q('.fk-cmd').innerHTML = ordine.map(([id, lab]) => { const i = M.passi.findIndex(p => p[0] === id); return `<button class="btn sec${i >= 0 && i < k ? ' fatto' : ''}" data-c="${id}"${(i >= 0 && i < k) || k >= M.passi.length ? ' disabled' : ''}>${escH(lab)}</button>`; }).join('');
  }
  function carica(i) {
    n = i; const M = FK_MISSIONI[n]; S = { up: { main: ['o', 'o', 'o'] }, fork: null, loc: null, pr: null, upstream: false }; if (M.inizio) M.inizio(S);
    k = 0; errori = 0; ordine = shuffle([...M.passi.map(p => [p[0], p[1]]), ...M.finti.map(f => [f[0], f[1]])]);
    $q('.fk-q').innerHTML = M.t + ' Fate clic sui comandi nell\'ordine giusto.'; $q('.msg').textContent = ''; disegna();
  }
  c.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b || b.disabled) return;
    const M = FK_MISSIONI[n], id = b.dataset.c, m = $q('.msg'), f = M.finti.find(x => x[0] === id);
    if (f) { errori++; m.textContent = f[2]; m.style.color = 'var(--ko)'; return; }
    if (id !== M.passi[k][0]) { errori++; m.textContent = `Non ancora. ${M.perche[id] || ''}`; m.style.color = 'var(--ko)'; return; }
    M.passi[k][2](S); k++; disegna();
    if (k >= M.passi.length) { st.tot++; if (!errori) st.ok++; up(); m.textContent = `Missione completata${errori ? ` (con ${errori} ${errori === 1 ? 'errore' : 'errori'})` : ', senza errori'}! ${n === 0 ? 'Il vostro commit (in blu) ora è nel progetto originale.' : 'Il fork e la copia locale hanno di nuovo tutti i commit dell\'originale.'}`; m.style.color = 'var(--ok)'; }
    else { m.textContent = 'Giusto.'; m.style.color = 'var(--ok)'; }
  });
  $q('.mt').onchange = () => carica(+$q('.mt').value);
  up(); carica(0);
}
