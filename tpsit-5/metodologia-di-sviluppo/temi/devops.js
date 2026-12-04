/* Metodologia di sviluppo (TPSIT 5): giochi ad hoc su CI/CD, DevOps e GitHub. Solo definizioni: va caricato dopo assets/giochi.js.
   - pipelineLab(el, etichetta): un commit entra nella pipeline (CI, Continuous Delivery o Continuous Deployment);
     si prevede dove si ferma, poi la pipeline gira fase per fase, con il suo log.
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
