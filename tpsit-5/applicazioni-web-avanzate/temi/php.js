/* Applicazioni web avanzate (TPSIT 5): giochi ad hoc su PHP. Solo definizioni: va caricato dopo assets/giochi.js.
   - arrivaLab(el, etichetta): un file sul server e una richiesta HTTP; si sceglie che cosa arriva al browser
     (il PHP non arriva mai: arriva l'HTML che produce), poi si vede la pagina.
   - arrayLab(el, etichetta): l'array PHP dal vivo, chiavi automatiche, unset, chiavi stringa e foreach.
   - formLab(el, etichetta): il viaggio del form, GET e POST, il cookie di sessione e $_SESSION fino al logout.
   - injLab(el, etichetta): la SQL injection dal vivo, query concatenata contro query preparata.
   Gli stili sono in assets/giochi.css (sezione "php"). */

/* ---------- che cosa arriva al browser? ---------- */
const AR_CASI = [
  { f: 'saluto.php', req: 'GET /saluto.php?nome=Anna', code: '<?php $nome = $_GET[\'nome\']; ?>\n<h1>Ciao <?= htmlspecialchars($nome) ?>!</h1>',
    ok: '<h1>Ciao Anna!</h1>', no: ['<?php $nome = $_GET[\'nome\']; ?>\n<h1>Ciao <?= htmlspecialchars($nome) ?>!</h1>', '<h1>Ciao $nome!</h1>'], y: 'Il server esegue il PHP e manda solo l\'HTML che ne esce, con il nome letto dalla query string.' },
  { f: 'elenco.php', req: 'GET /elenco.php', code: '<ul>\n<?php for ($i = 1; $i <= 3; $i++) {\n  echo "<li>Voce $i</li>";\n} ?>\n</ul>',
    ok: '<ul>\n<li>Voce 1</li><li>Voce 2</li><li>Voce 3</li></ul>', no: ['<ul>\n<li>Voce $i</li></ul>', '<ul>\n<li>Voce 3</li></ul>'], y: 'Il ciclo gira sul server: al browser arrivano tre elementi li già pronti.' },
  { f: 'orario.php', req: 'GET /orario.php (sul server sono le 9)', code: '<?php $ora = 9; ?>\n<p><?php if ($ora < 12) echo "Buongiorno"; else echo "Buonasera"; ?></p>\n<script>document.write("dal browser");</script>',
    ok: '<p>Buongiorno</p>\n<script>document.write("dal browser");</script>', no: ['<p>Buongiorno</p>\ndal browser', '<p>Buongiorno Buonasera</p>\n<script>document.write("dal browser");</script>'], y: 'Il PHP viene eseguito sul server; il JavaScript invece arriva com\'è e lo esegue il browser.' },
  { f: 'contatti.php', req: 'POST /contatti.php (nome=Luca)', code: '<?php if ($_SERVER[\'REQUEST_METHOD\'] === \'POST\') { ?>\n  <p>Grazie, <?= htmlspecialchars($_POST[\'nome\']) ?>!</p>\n<?php } else { ?>\n  <form method="post"><input name="nome"><button>Invia</button></form>\n<?php } ?>',
    ok: '<p>Grazie, Luca!</p>', no: ['<form method="post"><input name="nome"><button>Invia</button></form>', '<p>Grazie, Luca!</p>\n<form method="post"><input name="nome"><button>Invia</button></form>'], y: 'La richiesta è POST: il server esegue solo il ramo if. L\'altro ramo non arriva al browser.' },
  { f: 'contatti.php', req: 'GET /contatti.php', code: '<?php if ($_SERVER[\'REQUEST_METHOD\'] === \'POST\') { ?>\n  <p>Grazie, <?= htmlspecialchars($_POST[\'nome\']) ?>!</p>\n<?php } else { ?>\n  <form method="post"><input name="nome"><button>Invia</button></form>\n<?php } ?>',
    ok: '<form method="post"><input name="nome"><button>Invia</button></form>', no: ['<p>Grazie, !</p>', '<p>Grazie, <?= htmlspecialchars($_POST[\'nome\']) ?>!</p>'], y: 'Con una GET il server esegue il ramo else e manda il form vuoto.' },
  { f: 'commenti.php', req: 'GET /commenti.php', code: '<!-- commento HTML -->\n<?php // commento PHP ?>\n<p>Testo</p>',
    ok: '<!-- commento HTML -->\n<p>Testo</p>', no: ['<!-- commento HTML -->\n<?php // commento PHP ?>\n<p>Testo</p>', '<p>Testo</p>'], y: 'Il commento HTML fa parte dell\'HTML e arriva (si vede con «Visualizza sorgente»); il commento PHP resta sul server.' },
  { f: 'conto.html', req: 'GET /conto.html', code: '<p>Due più due fa <?php echo 2 + 2; ?></p>',
    ok: '<p>Due più due fa <?php echo 2 + 2; ?></p>', no: ['<p>Due più due fa 4</p>', '<p>Due più due fa 2 + 2</p>'], y: 'Attenzione all\'estensione: un file .html viene mandato così com\'è, senza passare dall\'interprete PHP.' }
];
function arrivaLab(el, label = 'Che cosa arriva al browser?') {
  const st = stat(label);
  let mazzo = [], C, ops, primo, fatto;
  el.innerHTML = `<div class="card arlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra richiesta</button></div>
   <div class="ar-flusso"><div class="ar-srv"><b>🖥️ Server</b><small class="ar-f"></small><pre class="ar-code"></pre></div><div class="ar-mezzo"><span class="ar-req"></span><span class="ar-gear">⚙️</span><span class="ar-fr">➜</span></div><div class="ar-br"><b>💻 Browser</b><div class="ar-vista"><em>che cosa riceve?</em></div></div></div>
   <p class="q">Quale di questi codici arriva al browser?</p><div class="ar-ops"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.arlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Risposte giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function nuovo() {
    if (!mazzo.length) mazzo = shuffle(AR_CASI.slice()); C = mazzo.pop(); primo = true; fatto = false; ops = shuffle([C.ok, ...C.no]);
    $q('.ar-f').textContent = C.f; $q('.ar-code').textContent = C.code; $q('.ar-req').textContent = C.req; $q('.ar-vista').innerHTML = '<em>che cosa riceve?</em>';
    c.classList.remove('gira'); $q('.ar-ops').innerHTML = ops.map((o, i) => `<button class="ar-op" data-i="${i}"><pre>${escH(o)}</pre></button>`).join(''); $q('.msg').textContent = '';
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('.ar-op'); if (!b || fatto) return;
    const ok = ops[+b.dataset.i] === C.ok, m = $q('.msg'); if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (!ok) { b.classList.add('no'); m.textContent = 'No: riprovate. Chiedetevi chi esegue ogni pezzo di codice, e quando.'; m.style.color = 'var(--ko)'; return; }
    fatto = true; b.classList.add('ok'); c.classList.add('gira');
    const pagina = C.ok.includes('<?php') ? `<p>Due più due fa </p><small>(il browser non conosce il PHP: il tag resta invisibile nella pagina, ma è nel sorgente)</small>` : C.ok.replace(/<script>[\s\S]*?<\/script>/, '<span class="ar-js">dal browser</span>').replace(/<!--[\s\S]*?-->/, '');
    $q('.ar-vista').innerHTML = `<div class="ar-pag">${pagina}</div>`;
    m.textContent = `Esatto! ${C.y}`; m.style.color = 'var(--ok)';
  });
  c.addEventListener('submit', e => e.preventDefault());
  up(); nuovo();
}

/* ---------- l'array PHP dal vivo ----------
   arrayLab(el, etichetta): un programma su un array PHP, istruzione per istruzione. Prima di eseguire si prevede
   (con quale chiave entra l'elemento, quanti elementi ci sono, che cosa stampa), poi si vede la tabella chiave → valore. */
const pzPush = (a, v) => { const n = a.filter(([k]) => typeof k === 'number'); return [...a, [n.length ? Math.max(...n.map(x => x[0])) + 1 : 0, v]]; };
const pzSet = (a, k, v) => a.some(x => x[0] === k) ? a.map(x => x[0] === k ? [k, v] : x) : [...a, [k, v]];
const PZ_PROGRAMMI = [
  { nome: 'La frutta', v: '$a', passi: [
    { c: "$a = ['mela', 'pera', 'kiwi'];", f: () => [[0, 'mela'], [1, 'pera'], [2, 'kiwi']] },
    { c: "$a[] = 'uva';", q: 'Con quale chiave entra \'uva\'?', ops: ['3', '4', "'uva'", '0'], ok: '3', f: a => pzPush(a, 'uva'), y: 'Con $a[] = la chiave è la più grande chiave intera usata finora più uno.' },
    { c: 'unset($a[1]);', q: 'Dopo unset, quanto vale count($a)?', ops: ['3', '4', '2'], ok: '3', f: a => a.filter(x => x[0] !== 1), y: 'unset toglie l\'elemento e la sua chiave: le altre chiavi non cambiano.' },
    { c: "$a[] = 'fico';", q: 'Con quale chiave entra \'fico\'?', ops: ['1', '4', '3'], ok: '4', f: a => pzPush(a, 'fico'), y: 'Il «buco» lasciato da unset non viene riempito: si parte sempre dalla chiave intera più grande.' },
    { c: "echo isset($a[1]) ? 'sì' : 'no';", q: 'Che cosa stampa?', ops: ['sì', 'no'], ok: 'no', f: a => a, y: 'La chiave 1 non esiste più.' },
    { c: '$a = array_values($a);', q: 'Dopo array_values, che chiave ha \'fico\'?', ops: ['4', '3', '2'], ok: '3', f: a => a.map((x, i) => [i, x[1]]), y: 'array_values rinumera le chiavi da 0, senza buchi.' }] },
  { nome: 'I voti', v: '$v', passi: [
    { c: "$v = ['Anna' => 8, 'Luca' => 6];", f: () => [['Anna', 8], ['Luca', 6]] },
    { c: "$v['Sara'] = 9;", q: 'Quanto vale count($v)?', ops: ['3', '2', '9'], ok: '3', f: a => pzSet(a, 'Sara', 9), y: 'Una chiave nuova aggiunge un elemento.' },
    { c: "$v['Anna'] = 7;", q: 'Quanto vale count($v)?', ops: ['3', '4'], ok: '3', f: a => pzSet(a, 'Anna', 7), y: 'La chiave Anna esiste già: il valore viene sostituito, l\'elemento resta al suo posto.' },
    { c: '$v[] = 10;', q: 'Con quale chiave entra 10?', ops: ['0', '3', "'Sara'", '4'], ok: '0', f: a => pzPush(a, 10), y: 'Non c\'erano chiavi intere: la prima chiave automatica è 0.' },
    { c: 'foreach ($v as $k => $x) echo "$k ";', q: 'Che cosa stampa?', ops: ['Anna Luca Sara 0', 'Anna Sara Luca 0', '0 Anna Luca Sara'], ok: 'Anna Luca Sara 0', f: a => a, y: 'foreach segue l\'ordine di inserimento: Anna è stata modificata ma resta prima.' }] },
  { nome: 'Chiavi strane', v: '$c', passi: [
    { c: '$c = [];', f: () => [] },
    { c: "$c[5] = 'a';", q: 'Quanto vale count($c)?', ops: ['1', '6', '5'], ok: '1', f: a => pzSet(a, 5, 'a'), y: 'Un array PHP non è una sequenza continua: c\'è un solo elemento, con chiave 5.' },
    { c: "$c[] = 'b';", q: 'Con quale chiave entra \'b\'?', ops: ['6', '0', '1'], ok: '6', f: a => pzPush(a, 'b'), y: 'La chiave intera più grande è 5: la prossima è 6.' },
    { c: "$c['8'] = 'c';", q: 'La chiave è l\'intero 8 o la stringa "8"?', ops: ['l\'intero 8', 'la stringa "8"'], ok: 'l\'intero 8', f: a => pzSet(a, 8, 'c'), y: 'PHP converte in intero le stringhe che sono numeri interi validi.' },
    { c: "$c[] = 'd';", q: 'Con quale chiave entra \'d\'?', ops: ['9', '7', '0'], ok: '9', f: a => pzPush(a, 'd'), y: 'La chiave 8 è intera: la prossima è 9.' },
    { c: 'echo count($c);', q: 'Che cosa stampa?', ops: ['4', '10', '9'], ok: '4', f: a => a, y: 'Gli elementi sono quattro, qualunque siano le chiavi.' }] }
];
function arrayLab(el, label = 'L\'array PHP dal vivo') {
  const st = stat(label);
  let n = 0, k, A, prima, errori, primo;
  el.innerHTML = `<div class="card pzlab">${turn()}<div class="row"><select class="mt" aria-label="Programma">${PZ_PROGRAMMI.map((p, i) => `<option value="${i}">${i + 1}. ${p.nome}</option>`).join('')}</select></div>
   <div class="pz-due"><ol class="pz-code"></ol><div><small class="pz-nome"></small><div class="pz-tab"></div></div></div>
   <p class="q pz-q"></p><div class="row pz-ops"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.pzlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste al primo colpo: ${st.ok} su ${st.tot}`;
  const kh = x => typeof x === 'number' ? x : `'${escH(x)}'`, vh = x => typeof x === 'number' ? x : `'${escH(x)}'`;
  function disegna() {
    const P = PZ_PROGRAMMI[n];
    $q('.pz-code').innerHTML = P.passi.map((p, i) => `<li class="${i < k ? 'fatto' : i === k ? 'ora' : ''}"><code>${escH(p.c)}</code></li>`).join('');
    $q('.pz-nome').textContent = `${P.v}  (${A ? A.length : 0} elementi)`;
    const via = prima ? prima.filter(x => !A.some(y => y[0] === x[0])) : [];
    $q('.pz-tab').innerHTML = !A ? '<em>non esiste ancora</em>' : !A.length && !via.length ? '<em>array vuoto</em>' : [...A.map(x => { const p = prima && prima.find(y => y[0] === x[0]); return `<div class="pz-c${!p && prima ? ' nuovo' : p && p[1] !== x[1] ? ' cambia' : ''}"><span>${kh(x[0])}</span><b>${vh(x[1])}</b></div>`; }), ...via.map(x => `<div class="pz-c via"><span>${kh(x[0])}</span><b>${vh(x[1])}</b></div>`)].join('');
  }
  function mostra() {
    const P = PZ_PROGRAMMI[n], p = P.passi[k], m = $q('.msg');
    if (!p) { $q('.pz-q').textContent = errori ? `Programma finito, con ${errori} ${errori === 1 ? 'errore' : 'errori'}.` : 'Programma finito, senza errori!'; $q('.pz-ops').innerHTML = '<button class="btn" data-a="next">Prossimo programma ▶</button>'; return; }
    primo = true;
    if (!p.q) { $q('.pz-q').innerHTML = `Istruzione: <code>${escH(p.c)}</code>`; $q('.pz-ops').innerHTML = '<button class="btn" data-a="x">Esegui ▶</button>'; return; }
    $q('.pz-q').innerHTML = `<code>${escH(p.c)}</code> ${escH(p.q)}`; $q('.pz-ops').innerHTML = p.ops.map(o => `<button class="btn sec" data-o="${escH(o)}">${escH(o)}</button>`).join('');
  }
  function esegui() { const p = PZ_PROGRAMMI[n].passi[k]; prima = A; A = p.f(A || []); k++; disegna(); mostra(); }
  function carica(i) { n = i; $q('.mt').value = i; k = 0; A = null; prima = null; errori = 0; $q('.msg').textContent = ''; disegna(); mostra(); }
  c.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (a) { if (a.dataset.a === 'x') esegui(); else carica((n + 1) % PZ_PROGRAMMI.length); return; }
    const b = e.target.closest('[data-o]'); if (!b) return; const p = PZ_PROGRAMMI[n].passi[k], m = $q('.msg'), ok = b.dataset.o === p.ok;
    if (primo) { st.tot++; if (ok) st.ok++; else errori++; primo = false; up(); }
    if (!ok) { b.classList.add('no'); b.disabled = true; m.textContent = 'No, riprovate.'; m.style.color = 'var(--ko)'; return; }
    m.textContent = `Esatto. ${p.y}`; m.style.color = 'var(--ok)'; esegui();
  });
  $q('.mt').onchange = () => carica(+$q('.mt').value);
  up(); carica(0);
}

/* ---------- il viaggio del form ----------
   formLab(el, etichetta): browser, richiesta HTTP e server affiancati. Si compilano i form (ricerca con GET, login
   con POST), si visita l'area riservata, si esce: si vede dove viaggiano i dati, il cookie di sessione e $_SESSION. */
const FV_OB = [['get', 'Cercate un prodotto: il form usa GET (guardate la barra dell\'indirizzo)'], ['login', 'Fate il login (utente anna, password segreta): il form usa POST'], ['area', 'Aprite l\'area riservata dopo il login: il browser rimanda il cookie'], ['logout', 'Uscite e provate di nuovo l\'area riservata']];
function formLab(el, label = 'Il viaggio del form') {
  const st = stat(label);
  let S;
  el.innerHTML = `<div class="card fvlab">${turn()}<ul class="sk-ob fv-ob"></ul>
   <div class="fv-tre"><div class="fv-br"><b>💻 Browser</b><div class="fv-url"></div><div class="fv-nav"><button class="btn sec" data-v="cerca">Ricerca</button><button class="btn sec" data-v="login">Login</button><button class="btn sec" data-v="area">Area riservata</button><button class="btn sec" data-v="logout">Esci</button></div><div class="fv-pag"></div><div class="fv-jar"></div></div>
   <div class="fv-req"><b>📨 Richiesta HTTP</b><pre></pre><b>📩 Risposta</b><pre class="fv-risp"></pre></div>
   <div class="fv-srv"><b>🖥️ Server PHP</b><pre></pre></div></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.fvlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Percorsi completati: ${st.ok} su ${st.tot}`;
  const arr = o => { const k = Object.keys(o); return k.length ? `[${k.map(x => `'${x}' => '${o[x]}'`).join(', ')}]` : '[]'; };
  function pagina(p, testo) {
    S.pag = p;
    const html = { cerca: '<form data-f="cerca"><label>Cerca <input name="q" value="scarpe"></label> <button class="btn">Cerca</button></form><small>&lt;form action="cerca.php" method="get"&gt;</small>',
      login: '<form data-f="login"><label>Utente <input name="utente" value="anna"></label><label>Password <input name="password" type="password" value="segreta"></label> <button class="btn">Entra</button></form><small>&lt;form action="login.php" method="post"&gt;</small>' }[p];
    $q('.fv-pag').innerHTML = html || `<div class="fv-txt">${testo}</div>`;
  }
  function richiesta(met, path, q = {}, body = {}) {
    const qs = new URLSearchParams(q).toString(), bs = new URLSearchParams(body).toString(), url = path + (qs ? '?' + qs : '');
    $q('.fv-url').innerHTML = `🔒 negozio.example${escH(url)}`;
    $q('.fv-req pre').innerHTML = `<b>${met} ${escH(url)} HTTP/1.1</b>\nHost: negozio.example${S.cookie ? `\n<mark>Cookie: PHPSESSID=${S.cookie}</mark>` : ''}${bs ? `\nContent-Type: application/x-www-form-urlencoded\n\n<mark>${escH(bs)}</mark>` : ''}`;
    const sess = S.cookie && S.sessioni[S.cookie] ? S.sessioni[S.cookie] : null;
    let risp = '', txt = '', setc = '', sessione = sess ? { ...sess } : {}, msg = '';
    if (path === '/cerca.php') { risp = '200 OK'; txt = `Risultati per «${escH(q.q)}»: 12 prodotti.`; S.fatti.get = true; msg = 'Con GET i dati del form finiscono nell\'URL, dopo il punto interrogativo: si vedono, restano nella cronologia e si possono salvare nei preferiti.'; }
    else if (path === '/login.php' && met === 'POST') {
      if (body.utente === 'anna' && body.password === 'segreta') { const id = S.cookie || Math.random().toString(16).slice(2, 10); if (!S.cookie) setc = `Set-Cookie: PHPSESSID=${id}`; S.cookie = id; S.sessioni[id] = { utente: 'anna' }; sessione = { utente: 'anna' };
        risp = '302 Found → /area.php'; txt = 'Login riuscito.'; S.fatti.login = true; msg = 'Con POST i dati viaggiano nel corpo della richiesta, non nell\'URL. Il server salva l\'utente in $_SESSION e manda al browser il cookie con l\'identificativo della sessione.'; }
      else { risp = '200 OK'; txt = 'Utente o password sbagliati.'; msg = 'Credenziali sbagliate: niente sessione. (Utente anna, password segreta.)'; } }
    else if (path === '/area.php') {
      if (sess && sess.utente) { risp = '200 OK'; txt = `Benvenuta, ${sess.utente}! Questa è l'area riservata.`; if (S.fatti.login) S.fatti.area = true; msg = 'Il browser ha rimandato da solo il cookie PHPSESSID: con quello il server ritrova la sessione e sa chi siete. HTTP da solo non ricorda niente.'; }
      else { risp = '302 Found → /login.php'; txt = 'Accesso negato: prima fate il login.'; if (S.fatti.uscito) S.fatti.logout = true; msg = S.fatti.uscito ? 'Dopo session_destroy() la sessione non esiste più: il cookie non basta, l\'area riservata vi rimanda al login.' : 'Nessuna sessione con un utente: il server vi rimanda al login.'; } }
    else if (path === '/logout.php') { if (S.cookie) delete S.sessioni[S.cookie]; sessione = {}; risp = '302 Found → /login.php'; txt = 'Siete usciti.'; S.fatti.uscito = !!S.fatti.login; msg = 'session_destroy() cancella i dati della sessione sul server. Ora riprovate ad aprire l\'area riservata.'; }
    else { risp = '200 OK'; txt = ''; }
    $q('.fv-risp').innerHTML = `<b>HTTP/1.1 ${risp}</b>${setc ? `\n<mark>${setc}</mark>` : ''}`;
    $q('.fv-srv pre').innerHTML = `$_GET     = ${escH(arr(q))}\n$_POST    = ${escH(arr(body))}\n$_COOKIE  = ${escH(arr(S.cookie && met ? { PHPSESSID: S.cookie } : {}))}\n$_SESSION = ${escH(arr(sessione))}`;
    if (path === '/login.php' && met === 'GET') pagina('login'); else if (path === '/cerca.php' && !qs) pagina('cerca'); else pagina('ris', txt);
    if (path === '/cerca.php' && !qs) msg = '';
    return msg;
  }
  function controlla(msg) {
    const m = $q('.msg'); $q('.fv-ob').innerHTML = FV_OB.map(([k, t]) => `<li class="${S.fatti[k] ? 'ok' : ''}">${S.fatti[k] ? '✓' : '○'} ${t}</li>`).join('');
    $q('.fv-jar').innerHTML = `🍪 Cookie salvati: ${S.cookie ? `<code>PHPSESSID=${S.cookie}</code>` : 'nessuno'}`;
    if (FV_OB.every(([k]) => S.fatti[k]) && !S.finito) { S.finito = true; st.tot++; st.ok++; up(); m.textContent = (msg ? msg + ' ' : '') + 'Percorso completato!'; m.style.color = 'var(--ok)'; return; }
    if (msg) { m.textContent = msg; m.style.color = 'var(--ink)'; }
  }
  c.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target.closest('[data-f]'); if (!f) return; const d = Object.fromEntries(new FormData(f));
    controlla(f.dataset.f === 'cerca' ? richiesta('GET', '/cerca.php', d) : richiesta('POST', '/login.php', {}, d));
  });
  c.addEventListener('click', e => {
    const v = e.target.closest('[data-v]'); if (!v) return;
    const p = { cerca: ['/cerca.php'], login: ['/login.php'], area: ['/area.php'], logout: ['/logout.php'] }[v.dataset.v];
    controlla(richiesta('GET', p[0]));
  });
  S = { cookie: null, sessioni: {}, fatti: {}, finito: false };
  up(); controlla(richiesta('GET', '/cerca.php')); $q('.msg').textContent = 'Seguite gli obiettivi: compilate i form e usate i link del browser.'; $q('.msg').style.color = 'var(--mute)';
}

/* ---------- la SQL injection dal vivo ----------
   injLab(el, etichetta): un login su una tabella di utenti. Con la query concatenata l'input diventa codice SQL
   (e si può entrare senza password); con la query preparata resta un dato. Si vedono l'SQL e le righe restituite. */
const IN_UTENTI = [{ id: 1, utente: 'admin', password: 'Zx9!kQ2#lunga' }, { id: 2, utente: 'anna', password: 'segreta' }, { id: 3, utente: 'luca', password: 'pizza123' }];
const IN_OB = [['ok', 'Entrate come anna con la sua password (segreta)'], ['admin', 'Con la query concatenata, entrate come admin senza conoscere la password'], ['tutti', 'Con la query concatenata, fatevi restituire tutte le righe della tabella'], ['difesa', 'Passate alla query preparata e riprovate un attacco: non funziona più']];
function inSql(where, riga) {
  // tokenizzatore e valutatore per WHERE con =, <>, AND, OR, NOT, parentesi e commenti (# e "-- ")
  const T = []; let i = 0;
  while (i < where.length) { const ch = where[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '#' || (where.startsWith('--', i) && (i + 2 >= where.length || /\s/.test(where[i + 2])))) break;
    if (ch === "'") { let s = ''; i++; for (;;) { if (i >= where.length) throw 'stringa non chiusa'; if (where[i] === "'" && where[i + 1] === "'") { s += "'"; i += 2; continue; } if (where[i] === "'") { i++; break; } s += where[i++]; } T.push({ t: 's', v: s }); continue; }
    if (/\d/.test(ch)) { let s = ''; while (i < where.length && /\d/.test(where[i])) s += where[i++]; T.push({ t: 'n', v: +s }); continue; }
    if (/[A-Za-z_]/.test(ch)) { let s = ''; while (i < where.length && /\w/.test(where[i])) s += where[i++]; const u = s.toUpperCase(); T.push(['AND', 'OR', 'NOT'].includes(u) ? { t: u } : { t: 'id', v: s.toLowerCase() }); continue; }
    if (where.startsWith('<>', i) || where.startsWith('!=', i)) { T.push({ t: '<>' }); i += 2; continue; }
    if ('=()'.includes(ch)) { T.push({ t: ch }); i++; continue; }
    throw ch === '-' ? 'simbolo inatteso «-» (in MySQL il commento -- vuole uno spazio dopo)' : `simbolo inatteso «${ch}»`; }
  let p = 0; const pk = () => T[p] || { t: 'fine' };
  const val = () => { const x = T[p++]; if (!x) throw 'query incompleta'; if (x.t === 's' || x.t === 'n') return x.v; if (x.t === 'id') { if (!(x.v in riga)) throw `colonna sconosciuta «${x.v}»`; return riga[x.v]; } throw 'query non valida'; };
  const fattore = () => { if (pk().t === 'NOT') { p++; return !fattore(); } if (pk().t === '(') { p++; const v = expr(); if (pk().t !== ')') throw 'parentesi non chiusa'; p++; return v; }
    const a = val(), op = T[p++]; if (!op || (op.t !== '=' && op.t !== '<>')) throw 'manca un confronto'; const b = val(); const eq = String(a) === String(b); return op.t === '=' ? eq : !eq; };
  const termine = () => { let v = fattore(); while (pk().t === 'AND') { p++; const w = fattore(); v = v && w; } return v; };
  const expr = () => { let v = termine(); while (pk().t === 'OR') { p++; const w = termine(); v = v || w; } return v; };
  const r = expr(); if (p < T.length) throw 'query non valida'; return r;
}
function injLab(el, label = 'La SQL injection dal vivo') {
  const st = stat(label);
  let prep = false, fatti = {}, finito = false;
  el.innerHTML = `<div class="card inlab">${turn()}<ul class="sk-ob in-ob"></ul>
   <div class="row"><button class="btn sec" data-m="0">Query concatenata</button><button class="btn sec" data-m="1">Query preparata (PDO)</button></div>
   <div class="in-due"><form class="in-form"><b>🔐 Login</b><label>Utente <input name="u" autocomplete="off" spellcheck="false" value="anna"></label><label>Password <input name="p" autocomplete="off" spellcheck="false" value=""></label><button class="btn">Entra</button><small>La password si vede in chiaro solo per l'esercizio.</small></form>
   <div><pre class="in-php"></pre><small class="in-tit">La query che arriva al database</small><pre class="in-sql"></pre></div></div>
   <table class="in-tab"></table><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.inlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Percorsi completati: ${st.ok} su ${st.tot}`;
  function codice() {
    c.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', +b.dataset.m === +prep));
    $q('.in-php').textContent = prep ? '$st = $pdo->prepare(\n  "SELECT * FROM utenti WHERE utente = ? AND password = ?");\n$st->execute([$_POST[\'u\'], $_POST[\'p\']]);' : '$sql = "SELECT * FROM utenti WHERE utente = \'" . $_POST[\'u\']\n     . "\' AND password = \'" . $_POST[\'p\'] . "\'";\n$ris = $pdo->query($sql);';
  }
  function tabella(righe) { $q('.in-tab').innerHTML = `<caption>Tabella utenti (le righe restituite sono evidenziate; le password sono nascoste)</caption><tr><th>id</th><th>utente</th><th>password</th></tr>${IN_UTENTI.map(r => `<tr class="${righe && righe.includes(r) ? 'si' : ''}"><td>${r.id}</td><td>${r.utente}</td><td>••••••</td></tr>`).join('')}`; }
  function obiettivi() { $q('.in-ob').innerHTML = IN_OB.map(([k, t]) => `<li class="${fatti[k] ? 'ok' : ''}">${fatti[k] ? '✓' : '○'} ${t}</li>`).join(''); }
  function prova(u, pw) {
    const m = $q('.msg'), att = /['#]|--/.test(u + pw); let righe, err = '';
    if (prep) { $q('.in-sql').innerHTML = `SELECT * FROM utenti WHERE utente = ? AND password = ?\n<span class="in-dato">? = ${escH(JSON.stringify(u))}</span>  <span class="in-dato">? = ${escH(JSON.stringify(pw))}</span>`; righe = IN_UTENTI.filter(r => r.utente === u && r.password === pw); }
    else { const where = `utente = '${u}' AND password = '${pw}'`;
      $q('.in-sql').innerHTML = `SELECT * FROM utenti WHERE utente = '<mark>${escH(u)}</mark>' AND password = '<mark>${escH(pw)}</mark>'`;
      try { righe = IN_UTENTI.filter(r => inSql(where, r)); } catch (e) { err = e; righe = []; } }
    tabella(righe);
    if (err) { m.textContent = `Errore SQL: ${err}. Un errore così con un apice è il primo segnale che l'input finisce dentro la query.`; m.style.color = 'var(--ko)'; }
    else if (!righe.length) { m.textContent = prep && att ? 'Nessuna riga: con la query preparata l\'input è solo un dato, si cerca un utente che si chiama proprio così. Attacco fallito.' : 'Nessuna riga: accesso negato.'; m.style.color = 'var(--ko)'; if (prep && att) fatti.difesa = true; }
    else { const chi = righe[0].utente; m.textContent = `Accesso come ${chi}${righe.length > 1 ? ` (la query ha restituito ${righe.length} righe: il codice prende la prima)` : ''}.` + (att && !prep ? ' L\'input ha cambiato la struttura della query: questa è la SQL injection.' : ''); m.style.color = att && !prep ? 'var(--ko)' : 'var(--ok)';
      if (!att && chi === 'anna') fatti.ok = true; if (!prep && att && chi === 'admin' && pw !== IN_UTENTI[0].password) fatti.admin = true; if (!prep && righe.length === IN_UTENTI.length) fatti.tutti = true; }
    obiettivi();
    if (IN_OB.every(([k]) => fatti[k]) && !finito) { finito = true; st.tot++; st.ok++; up(); m.textContent += ' Percorso completato: per i dati che arrivano dagli utenti si usano sempre le query preparate.'; m.style.color = 'var(--ok)'; }
  }
  c.addEventListener('submit', e => { e.preventDefault(); const d = new FormData($q('.in-form')); prova(d.get('u'), d.get('p')); });
  c.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; prep = b.dataset.m === '1'; codice(); $q('.in-sql').textContent = ''; tabella(null); $q('.msg').textContent = ''; });
  up(); codice(); tabella(null); obiettivi();
}

/* ---------- le query dal vivo (con il motore SQL di assets/sql.js) ----------
   SQ_SFIDE: le sfide sul database d'esempio SQL_SCUOLA, dalla SELECT più semplice fino a JOIN, GROUP BY,
   sottoquery e alle istruzioni che modificano i dati. Si usano con sqlLab(el, { db: SQL_SCUOLA, sfide: SQ_SFIDE }). */
const SQ_SFIDE = [
  { nome: 'Tutta la tabella', t: 'Mostrate <b>tutte le colonne</b> e tutte le righe della tabella <code>studenti</code>.', sol: 'SELECT * FROM studenti', inizio: 'SELECT ', y: 'L\'asterisco vuol dire «tutte le colonne».' },
  { nome: 'Solo due colonne', t: 'Mostrate solo il <b>nome</b> e il <b>cognome</b> di tutti gli studenti.', sol: 'SELECT nome, cognome FROM studenti', y: 'Le colonne si separano con la virgola, nell\'ordine in cui le volete vedere.' },
  { nome: 'In ordine alfabetico', t: 'Nome e cognome di tutti gli studenti, <b>in ordine alfabetico di cognome</b>.', sol: 'SELECT nome, cognome FROM studenti ORDER BY cognome', y: 'ORDER BY ordina in modo crescente (ASC) se non dite altro.' },
  { nome: 'I voti insufficienti', t: 'Dalla tabella <code>voti</code>: <b>studente_id, materia e voto</b> dei voti <b>sotto il 6</b>.', sol: 'SELECT studente_id, materia, voto FROM voti WHERE voto < 6', vista: 'voti', y: 'WHERE tiene solo le righe per cui la condizione è vera.' },
  { nome: 'Due condizioni', t: 'I voti di <b>Informatica</b> che sono <b>almeno 8</b>: mostrate studente_id e voto.', sol: "SELECT studente_id, voto FROM voti WHERE materia = 'Informatica' AND voto >= 8", vista: 'voti', y: 'I testi vanno tra apici; AND vuole vere tutte e due le condizioni.' },
  { nome: 'Cognomi che iniziano con R', t: 'Nome e cognome degli studenti il cui <b>cognome inizia con R</b>.', sol: "SELECT nome, cognome FROM studenti WHERE cognome LIKE 'R%'", y: 'In LIKE il simbolo % vale «qualunque sequenza di caratteri».' },
  { nome: 'Chi non ha la classe', t: 'Nome e cognome degli studenti che <b>non sono ancora in nessuna classe</b> (classe_id vuoto).', sol: 'SELECT nome, cognome FROM studenti WHERE classe_id IS NULL', y: 'NULL non si confronta con =: si usa IS NULL.' },
  { nome: 'Quanti studenti', t: 'Contate <b>quanti studenti</b> ci sono in tutto: il risultato è un solo numero.', sol: 'SELECT COUNT(*) FROM studenti', y: 'COUNT(*) conta le righe.' },
  { nome: 'La media di Informatica', t: 'Calcolate la <b>media dei voti di Informatica</b>.', sol: "SELECT AVG(voto) FROM voti WHERE materia = 'Informatica'", vista: 'voti', y: 'Prima WHERE sceglie le righe, poi AVG fa la media di quelle.' },
  { nome: 'Studenti e classi', t: 'Per ogni studente che ha una classe: <b>nome, cognome e nome della classe</b>. Il nome della classe sta nella tabella <code>classi</code>.', sol: 'SELECT s.nome, s.cognome, c.nome FROM studenti s JOIN classi c ON s.classe_id = c.id', y: 'JOIN ... ON unisce le righe in cui la chiave esterna (classe_id) è uguale alla chiave primaria (id).' },
  { nome: 'Studenti per classe', t: 'Per ogni classe: <b>il nome della classe e quanti studenti ha</b> (le classi senza studenti non servono).', sol: 'SELECT c.nome, COUNT(*) FROM classi c JOIN studenti s ON s.classe_id = c.id GROUP BY c.nome', y: 'GROUP BY forma un gruppo per classe e COUNT conta le righe di ogni gruppo.' },
  { nome: 'La classe vuota', t: 'Trovate il <b>nome della classe che non ha studenti</b>. Suggerimento: LEFT JOIN tiene anche le classi senza corrispondenza.', sol: 'SELECT c.nome FROM classi c LEFT JOIN studenti s ON s.classe_id = c.id WHERE s.id IS NULL', vista: 'classi', y: 'Con LEFT JOIN la classe senza studenti resta, con le colonne dello studente a NULL.' },
  { nome: 'Le medie alte', t: 'Per ogni studente con dei voti: <b>cognome e media</b>, ma <b>solo se la media è almeno 7</b>, dalla media più alta alla più bassa.', sol: 'SELECT s.cognome, AVG(v.voto) AS media FROM studenti s JOIN voti v ON v.studente_id = s.id GROUP BY s.id, s.cognome HAVING AVG(v.voto) >= 7 ORDER BY media DESC', vista: 'voti', y: 'WHERE filtra le righe, HAVING filtra i gruppi dopo il calcolo.' },
  { nome: 'Chi ha un 4', t: 'Cognome degli studenti che hanno <b>almeno un voto sotto il 5</b>. Provate con una sottoquery: <code>WHERE id IN (SELECT ...)</code>.', sol: 'SELECT cognome FROM studenti WHERE id IN (SELECT studente_id FROM voti WHERE voto < 5)', y: 'La sottoquery restituisce gli id; IN controlla se l\'id dello studente è nell\'elenco.' },
  { nome: 'Un voto nuovo', t: 'Inserite un voto: <b>8 in Storia</b> a Giulia Bianchi (id 2), con data <b>2026-12-10</b>. L\'id del voto lo sceglie il database.', sol: "INSERT INTO voti (studente_id, materia, voto, data) VALUES (2, 'Storia', 8, '2026-12-10')", y: 'Le colonne elencate e i valori vanno nello stesso ordine; l\'id si riempie da solo.' },
  { nome: 'Cambio di classe', t: 'Paolo Gallo (id 13) entra nella <b>3B</b> (id 4): aggiornate la sua classe.', sol: 'UPDATE studenti SET classe_id = 4 WHERE id = 13', y: 'Senza WHERE l\'UPDATE cambierebbe tutte le righe: provate a pensarci prima di eseguire.' },
  { nome: 'Via i voti di motoria', t: 'Cancellate tutti i voti di <b>Scienze motorie</b>.', sol: "DELETE FROM voti WHERE materia = 'Scienze motorie'", y: 'DELETE toglie le righe per cui WHERE è vera. Provate anche a cancellare la classe 3A: il vincolo di chiave esterna lo impedisce.' }
];

/* ---------- lo schema ER da costruire (con assets/diagrammi.js) ----------
   ER_SFIDE: tre situazioni da trasformare in schema ER, si usano con diagLab(el, { tipo: 'er', sfide: ER_SFIDE }). */
const ER_SFIDE = [
  { nome: 'Classi e studenti',
    t: '<p>La scuola registra le <b>classi</b> (identificate da un id, con nome, indirizzo e aula) e gli <b>studenti</b> (identificati da un id, con nome, cognome e data di nascita).</p><p>Ogni studente <b>frequenta</b> al più una classe (appena iscritto può non averla ancora); una classe è frequentata da tanti studenti, ma può anche essere vuota.</p>',
    pezzi: [{ id: 'stu', k: 'ent', n: 'Studente' }, { id: 'fre', k: 'rel', n: 'Frequenta' }, { id: 'cla', k: 'ent', n: 'Classe' }, { id: 'aul', k: 'ent', n: 'Aula' },
      { id: 's1', k: 'att', n: 'id' }, { id: 's2', k: 'att', n: 'nome' }, { id: 's3', k: 'att', n: 'cognome' }, { id: 's4', k: 'att', n: 'nascita' },
      { id: 'c1', k: 'att', n: 'id' }, { id: 'c2', k: 'att', n: 'nome' }, { id: 'c3', k: 'att', n: 'indirizzo' }, { id: 'c4', k: 'att', n: 'aula' }],
    falsi: ['aul'],
    sol: { archi: [['s1', 'stu'], ['s2', 'stu'], ['s3', 'stu'], ['s4', 'stu'], ['c1', 'cla'], ['c2', 'cla'], ['c3', 'cla'], ['c4', 'cla'], ['stu', 'fre', '(0,1)'], ['cla', 'fre', '(0,N)']], chiavi: ['s1', 'c1'] },
    pos: { stu: [210, 280], fre: [420, 280], cla: [630, 280], s1: [100, 180], s2: [180, 160], s3: [260, 180], s4: [150, 390], c1: [550, 180], c2: [630, 160], c3: [710, 180], c4: [650, 390] },
    y: 'L\'aula qui è solo un attributo della classe: diventerebbe un\'entità solo se servisse registrare altro sulle aule. Nelle tabelle la chiave esterna classe_id va dalla parte del «molti», cioè in studenti.' },
  { nome: 'I voti',
    t: '<p>Il registro tiene gli <b>studenti</b> (id, nome, cognome), le <b>materie</b> (codice, nome) e i <b>voti</b> (id, valore, data).</p><p>Ogni voto è <b>ricevuto</b> da un solo studente e <b>riguarda</b> una sola materia; uno studente riceve tanti voti (all\'inizio dell\'anno nessuno), su una materia ci sono tanti voti (o ancora nessuno).</p><p>La media non si salva: si calcola dai voti.</p>',
    pezzi: [{ id: 'stu', k: 'ent', n: 'Studente' }, { id: 'ric', k: 'rel', n: 'Riceve' }, { id: 'vot', k: 'ent', n: 'Voto' }, { id: 'rig', k: 'rel', n: 'Riguarda' }, { id: 'mat', k: 'ent', n: 'Materia' },
      { id: 's1', k: 'att', n: 'id' }, { id: 's2', k: 'att', n: 'nome' }, { id: 's3', k: 'att', n: 'cognome' }, { id: 'sm', k: 'att', n: 'media' },
      { id: 'v1', k: 'att', n: 'id' }, { id: 'v2', k: 'att', n: 'valore' }, { id: 'v3', k: 'att', n: 'data' },
      { id: 'm1', k: 'att', n: 'codice' }, { id: 'm2', k: 'att', n: 'nome' }],
    falsi: ['sm'],
    sol: { archi: [['s1', 'stu'], ['s2', 'stu'], ['s3', 'stu'], ['v1', 'vot'], ['v2', 'vot'], ['v3', 'vot'], ['m1', 'mat'], ['m2', 'mat'],
      ['stu', 'ric', '(0,N)'], ['vot', 'ric', '(1,1)'], ['vot', 'rig', '(1,1)'], ['mat', 'rig', '(0,N)']], chiavi: ['s1', 'v1', 'm1'] },
    pos: { stu: [120, 260], ric: [290, 260], vot: [460, 260], rig: [620, 260], mat: [750, 260], s1: [50, 160], s2: [110, 140], s3: [170, 160],
      v1: [400, 160], v2: [460, 140], v3: [530, 160], m1: [680, 370], m2: [760, 390] },
    y: 'Due associazioni uno a molti: nelle tabelle il voto avrà due chiavi esterne, studente_id e materia_id.' },
  { nome: 'La biblioteca',
    t: '<p>Una biblioteca registra i <b>libri</b> (identificati dal codice ISBN, con titolo e anno) e gli <b>autori</b> (id, nome, cognome).</p><p>Ogni libro è <b>scritto</b> da almeno un autore, anche da più di uno; ogni autore registrato ha scritto almeno un libro, spesso più di uno.</p>',
    pezzi: [{ id: 'lib', k: 'ent', n: 'Libro' }, { id: 'scr', k: 'rel', n: 'Scrive' }, { id: 'aut', k: 'ent', n: 'Autore' },
      { id: 'l1', k: 'att', n: 'isbn' }, { id: 'l2', k: 'att', n: 'titolo' }, { id: 'l3', k: 'att', n: 'anno' }, { id: 'ln', k: 'att', n: 'numero di autori' },
      { id: 'a1', k: 'att', n: 'id' }, { id: 'a2', k: 'att', n: 'nome' }, { id: 'a3', k: 'att', n: 'cognome' }],
    falsi: ['ln'],
    sol: { archi: [['l1', 'lib'], ['l2', 'lib'], ['l3', 'lib'], ['a1', 'aut'], ['a2', 'aut'], ['a3', 'aut'], ['lib', 'scr', '(1,N)'], ['aut', 'scr', '(1,N)']], chiavi: ['l1', 'a1'] },
    pos: { lib: [210, 270], scr: [420, 270], aut: [630, 270], l1: [100, 170], l2: [180, 150], l3: [260, 170], a1: [550, 170], a2: [630, 150], a3: [710, 170] },
    y: 'È un\'associazione molti a molti: nelle tabelle diventa una tabella in più, scrive(isbn, autore_id), con due chiavi esterne.' }
];
