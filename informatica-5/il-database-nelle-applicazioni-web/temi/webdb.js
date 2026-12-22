/* Laboratori e generatori per l'unità «Il database nelle applicazioni web» di Informatica 5.
   Va caricato dopo assets/giochi.js e assets/sql.js: i laboratori eseguono davvero le query con sqlEsegui
   su una copia di SQL_SCUOLA. Il PHP è simulato: si mostra il codice che girerebbe sul server e la query con i parametri. */

const WQ = v => v === null || v === '' ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const wLeg = (s, par) => { let i = 0; return s.replace(/\?/g, () => WQ(par[i++])); };   // come fa execute() con i segnaposto
function wObiettivi(ul, OB, fatti) { ul.innerHTML = OB.map(([k, t]) => `<li class="${fatti[k] ? 'ok' : ''}">${fatti[k] ? '✓' : '○'} ${t}</li>`).join(''); }

/* ---------- il registro: elenco, inserimento, modifica, cancellazione ---------- */
const CRUD_OB = [['ins', 'Inserite uno studente nuovo'], ['mod', 'Cambiate la classe di uno studente'], ['del', 'Cancellate lo studente senza voti (Paolo Gallo)'],
  ['fk', 'Provate a cancellare uno studente che ha dei voti'], ['vuoto', 'Provate a salvare il modulo con il nome vuoto']];
function crudLab(el, label = 'Il registro dal vivo') {
  const st = stat(label); let db, fatti = {}, finito = false, modifica = null;
  el.innerHTML = `<div class="card wlab">${turn()}<ul class="sk-ob w-ob"></ul><div class="row"><button class="btn sec" data-a="reset">⏮ Database come all'inizio</button></div>
   <div class="w-due"><div class="w-browser"><div class="w-url">registro.php</div><div class="w-tab"></div>
     <form class="w-form"><b class="w-ft">Nuovo studente</b><label>Nome <input name="nome" autocomplete="off"></label><label>Cognome <input name="cognome" autocomplete="off"></label>
     <label>Classe <select name="classe"></select></label><div class="row"><button class="btn">Salva</button><button class="btn sec" type="button" data-a="annulla" hidden>Annulla</button></div></form></div>
   <div class="w-server"><small>La richiesta</small><pre class="w-req">GET /registro.php</pre><small>Il PHP sul server</small><pre class="w-php"></pre><small>La query che arriva al database</small><pre class="w-sql"></pre><p class="msg"></p></div></div><div class="stat"></div></div>`;
  const c = el.querySelector('.wlab'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Percorsi completati: ${st.ok} su ${st.tot}`;
  const nomeClasse = id => { const r = db.classi.righe.find(r => r[0] === id); return r ? r[1] : '(nessuna)'; };
  function elenco() {
    const r = sqlEsegui(db, 'SELECT id, nome, cognome, classe_id FROM studenti ORDER BY cognome')[0];
    $q('.w-tab').innerHTML = `<table class="w-t"><tr><th>Cognome</th><th>Nome</th><th>Classe</th><th></th></tr>${r.righe.map(([id, n, cg, cl]) => `<tr><td>${escH(cg)}</td><td>${escH(n)}</td><td>${escH(nomeClasse(cl))}</td><td class="w-az"><button class="btn sec" data-mod="${id}">Modifica</button><button class="btn sec" data-del="${id}">Elimina</button></td></tr>`).join('')}</table>`;
    $q('[name=classe]').innerHTML = '<option value="">(nessuna)</option>' + db.classi.righe.map(r => `<option value="${r[0]}">${escH(r[1])}</option>`).join('');
  }
  function mostra(req, php, sql, par, msg, ok) {
    $q('.w-req').textContent = req; $q('.w-php').textContent = php;
    $q('.w-sql').innerHTML = escH(sql) + (par ? '\n' + par.map(p => `<span class="in-dato">? = ${escH(p === null ? 'NULL' : JSON.stringify(p))}</span>`).join('  ') : '');
    const m = $q('.msg'); m.textContent = msg; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  }
  function esegui(sql, par) { return sqlEsegui(db, wLeg(sql, par))[0]; }
  function fine() { wObiettivi($q('.w-ob'), CRUD_OB, fatti); if (CRUD_OB.every(([k]) => fatti[k]) && !finito) { finito = true; st.tot++; st.ok++; up(); $q('.msg').textContent += ' Percorso completato!'; $q('.msg').style.color = 'var(--ok)'; } }
  function form(id) {
    modifica = id; const f = $q('.w-form'); $q('[data-a=annulla]').hidden = id == null;
    if (id == null) { f.reset(); $q('.w-ft').textContent = 'Nuovo studente'; return; }
    const r = db.studenti.righe.find(r => r[0] === id); f.nome.value = r[1]; f.cognome.value = r[2]; f.classe.value = r[3] ?? ''; $q('.w-ft').textContent = `Modifica: ${r[1]} ${r[2]}`;
  }
  function reset() { db = JSON.parse(JSON.stringify(SQL_SCUOLA)); form(null); elenco(); mostra('GET /registro.php', '$st = $pdo->query("SELECT id, nome, cognome, classe_id\n                     FROM studenti ORDER BY cognome");\nforeach ($st->fetchAll() as $r) { /* una riga <tr> */ }', 'SELECT id, nome, cognome, classe_id FROM studenti ORDER BY cognome', null, 'La pagina mostra l\'elenco: una SELECT e un foreach che scrive le righe della tabella.', true); }
  c.addEventListener('submit', e => {
    e.preventDefault(); const f = $q('.w-form'), nome = f.nome.value.trim(), cognome = f.cognome.value.trim(), cl = f.classe.value === '' ? null : +f.classe.value;
    const post = `POST /registro.php\nnome=${encodeURIComponent(nome)}&cognome=${encodeURIComponent(cognome)}&classe=${cl ?? ''}${modifica != null ? '&id=' + modifica : ''}`;
    const contr = "if (trim($_POST['nome']) === '' || trim($_POST['cognome']) === '') {\n    $errore = 'Nome e cognome sono obbligatori';\n}";
    if (!nome || !cognome) { fatti.vuoto = true; mostra(post, contr + '\n// nessuna query: il controllo ferma tutto prima', '(nessuna query)', null, 'Nome o cognome vuoto: il PHP controlla i dati prima di toccare il database e mostra un errore.', false); return fine(); }
    if (modifica == null) {
      const sql = 'INSERT INTO studenti (nome, cognome, classe_id) VALUES (?, ?, ?)', par = [nome, cognome, cl];
      esegui(sql, par); const id = Math.max(...db.studenti.righe.map(r => r[0]));
      mostra(post, contr + '\n$st = $pdo->prepare(\n  "INSERT INTO studenti (nome, cognome, classe_id) VALUES (?, ?, ?)");\n$st->execute([$nome, $cognome, $classe]);\n$id = $pdo->lastInsertId();', sql, par, `Inserito: lastInsertId() = ${id}. Poi il PHP rimanda il browser all'elenco (redirect), che ora ha una riga in più.`, true); fatti.ins = true;
    } else {
      const vecCl = db.studenti.righe.find(r => r[0] === modifica)[3], sql = 'UPDATE studenti SET nome = ?, cognome = ?, classe_id = ? WHERE id = ?', par = [nome, cognome, cl, modifica];
      const r = esegui(sql, par);
      mostra(post, contr + '\n$st = $pdo->prepare(\n  "UPDATE studenti SET nome = ?, cognome = ?, classe_id = ? WHERE id = ?");\n$st->execute([$nome, $cognome, $classe, $id]);\necho $st->rowCount() . " riga modificata";', sql, par, `Modificato: rowCount() = ${r.n}. Senza WHERE id = ? avrebbe cambiato tutti gli studenti.`, true);
      if (vecCl !== cl) fatti.mod = true;
    }
    form(null); elenco(); fine();
  });
  c.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'reset') return reset(); if (b.dataset.a === 'annulla') return form(null);
    if (b.dataset.mod) { form(+b.dataset.mod); mostra(`GET /modifica.php?id=${b.dataset.mod}`, '$st = $pdo->prepare("SELECT * FROM studenti WHERE id = ?");\n$st->execute([$_GET[\'id\']]);\n$s = $st->fetch();   // una riga sola', 'SELECT * FROM studenti WHERE id = ?', [+b.dataset.mod], 'Il modulo si riempie con i dati letti dal database: cambiate quello che serve e premete «Salva».', true); return; }
    if (b.dataset.del) {
      const id = +b.dataset.del, sql = 'DELETE FROM studenti WHERE id = ?', php = '$st = $pdo->prepare("DELETE FROM studenti WHERE id = ?");\ntry {\n    $st->execute([$_POST[\'id\']]);\n} catch (PDOException $e) {\n    $errore = "Impossibile cancellare";\n}';
      try { esegui(sql, [id]); mostra(`POST /elimina.php\nid=${id}`, php, sql, [id], 'Cancellato: rowCount() = 1. La cancellazione si fa con POST, mai con un semplice link GET.', true); if (id === 13) fatti.del = true; else fatti.delAltro = true; form(null); elenco(); }
      catch (err) { mostra(`POST /elimina.php\nid=${id}`, php, sql, [id], `PDOException: ${err.message}. Il database protegge i voti di questo studente; il PHP cattura l'eccezione e mostra un messaggio.`, false); fatti.fk = true; }
      fine();
    }
  });
  up(); reset(); fine();
}

/* ---------- login, password_hash e ruoli ---------- */
function wHash(pw, sale) { let h = 2166136261; for (const ch of sale + pw) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let s = ''; const A = './ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; for (let i = 0; i < 31; i++) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; s += A[h % 64]; } return '$2y$10$' + sale + s; }
const wSale = () => Array.from({ length: 22 }, () => './ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[rnd(0, 63)]).join('');
const wVerifica = (pw, h) => wHash(pw, h.slice(7, 29)) === h;
const LOGIN_OB = [['reg', 'Registrate un utente nuovo'], ['in', 'Entrate con l\'utente appena creato'], ['err', 'Sbagliate apposta la password'], ['vieta', 'Da studenti, provate ad aprire l\'area docenti'],
  ['doc', 'Entrate come docente (prof / lavagna) e aprite l\'area docenti'], ['out', 'Uscite (logout)']];
function loginLab(el, label = 'Il login dal vivo') {
  const st = stat(label); let db, ses = null, fatti = {}, finito = false, nuovo = null, vista = 'login';
  el.innerHTML = `<div class="card wlab">${turn()}<ul class="sk-ob w-ob"></ul><div class="row"><button class="btn sec" data-a="reset">⏮ Ricomincia</button></div>
   <div class="w-due"><div class="w-browser"><div class="w-url"></div><div class="w-pag"></div></div>
   <div class="w-server"><small>Il PHP sul server</small><pre class="w-php"></pre><small>La query</small><pre class="w-sql"></pre><small>$_SESSION</small><pre class="w-ses"></pre><p class="msg"></p></div></div>
   <small>La tabella utenti nel database</small><div class="w-db"></div><div class="stat"></div></div>`;
  const c = el.querySelector('.wlab'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Percorsi completati: ${st.ok} su ${st.tot}`;
  function fine() { wObiettivi($q('.w-ob'), LOGIN_OB, fatti); if (LOGIN_OB.every(([k]) => fatti[k]) && !finito) { finito = true; st.tot++; st.ok++; up(); $q('.msg').textContent += ' Percorso completato!'; $q('.msg').style.color = 'var(--ok)'; } }
  function info(php, sql, par, msg, ok) {
    $q('.w-php').textContent = php; $q('.w-sql').innerHTML = sql ? escH(sql) + (par ? '\n' + par.map(p => `<span class="in-dato">? = ${escH(JSON.stringify(p))}</span>`).join('  ') : '') : '(nessuna query)';
    const m = $q('.msg'); m.textContent = msg; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  }
  function disegna() {
    $q('.w-ses').textContent = ses ? `[\n  'id' => ${ses.id},\n  'utente' => '${ses.utente}',\n  'ruolo' => '${ses.ruolo}'\n]` : '[ ]  (nessuno ha fatto il login)';
    $q('.w-db').innerHTML = sqlTabellaHTML(sqlEsegui(db, 'SELECT * FROM utenti')[0]);
    const U = { login: 'login.php', reg: 'registrati.php', home: 'index.php', doc: 'docenti.php' }; $q('.w-url').textContent = U[vista];
    const P = $q('.w-pag');
    if (vista === 'login') P.innerHTML = `<form class="w-form" data-f="login"><b>Accedi</b><label>Utente <input name="u" autocomplete="off" spellcheck="false"></label><label>Password <input name="p" type="password" autocomplete="off"></label><button class="btn">Entra</button></form><p><button class="btn sec" data-v="reg">Non avete un account? Registratevi</button></p>`;
    else if (vista === 'reg') P.innerHTML = `<form class="w-form" data-f="reg"><b>Nuovo utente (studente)</b><label>Utente <input name="u" autocomplete="off" spellcheck="false"></label><label>Password <input name="p" type="password" autocomplete="off"></label><button class="btn">Registrati</button></form><p><button class="btn sec" data-v="login">Torna al login</button></p>`;
    else if (vista === 'home') P.innerHTML = `<p class="q">Ciao <b>${escH(ses.utente)}</b>! Siete entrati come <b>${ses.ruolo}</b>.</p><div class="row"><button class="btn sec" data-v="doc">Area docenti</button><button class="btn sec" data-a="out">Esci</button></div>`;
    else P.innerHTML = `<p class="q">📋 Area docenti: qui si inseriscono i voti.</p><div class="row"><button class="btn sec" data-v="home">Torna alla home</button><button class="btn sec" data-a="out">Esci</button></div>`;
  }
  function reset() {
    db = { utenti: { pk: 'id', cols: ['id', 'utente', 'password', 'ruolo'], righe: [[1, 'anna', wHash('gatto42', wSale()), 'studente'], [2, 'prof', wHash('lavagna', wSale()), 'docente']] } };
    ses = null; nuovo = null; vista = 'login'; disegna(); info('session_start();\n// nessun utente in sessione: si mostra il modulo di login', '', null, 'Le password nel database non si leggono: c\'è solo il loro hash.', true);
  }
  c.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, u = f.u.value.trim(), p = f.p.value;
    if (f.dataset.f === 'reg') {
      if (!u || p.length < 6) { info("if (strlen($_POST['p']) < 6) $errore = 'Password troppo corta';", '', null, 'Servono un nome utente e una password di almeno 6 caratteri.', false); return; }
      if (sqlEsegui(db, `SELECT id FROM utenti WHERE utente = ${WQ(u)}`)[0].righe.length) { info('$st = $pdo->prepare("SELECT id FROM utenti WHERE utente = ?");\n$st->execute([$u]);\nif ($st->fetch()) $errore = "Nome già usato";', 'SELECT id FROM utenti WHERE utente = ?', [u], 'Questo nome utente esiste già.', false); return; }
      const h = wHash(p, wSale()); sqlEsegui(db, wLeg('INSERT INTO utenti (utente, password, ruolo) VALUES (?, ?, ?)', [u, h, 'studente'])); nuovo = u; fatti.reg = true; vista = 'login'; disegna();
      info("$hash = password_hash($_POST['p'], PASSWORD_DEFAULT);\n$st = $pdo->prepare(\n  \"INSERT INTO utenti (utente, password, ruolo) VALUES (?, ?, 'studente')\");\n$st->execute([$u, $hash]);", "INSERT INTO utenti (utente, password, ruolo) VALUES (?, ?, 'studente')", [u, h.slice(0, 20) + '...'], 'Registrato. Guardate la tabella: al posto della password c\'è l\'hash, e anche due password uguali danno hash diversi (il sale). Ora fate il login.', true);
    } else {
      const r = sqlEsegui(db, wLeg('SELECT * FROM utenti WHERE utente = ?', [u]))[0].righe[0], ok = r && wVerifica(p, r[2]);
      const php = '$st = $pdo->prepare("SELECT * FROM utenti WHERE utente = ?");\n$st->execute([$_POST[\'u\']]);\n$r = $st->fetch();\nif ($r && password_verify($_POST[\'p\'], $r[\'password\'])) {\n    session_regenerate_id();\n    $_SESSION[\'id\'] = $r[\'id\'];\n    $_SESSION[\'utente\'] = $r[\'utente\'];\n    $_SESSION[\'ruolo\'] = $r[\'ruolo\'];\n} else $errore = \'Utente o password errati\';';
      if (!ok) { if (r) fatti.err = true; info(php, 'SELECT * FROM utenti WHERE utente = ?', [u], `«Utente o password errati». ${r ? 'password_verify ha restituito false.' : 'Nessuna riga trovata.'} Il messaggio non dice quale dei due è sbagliato, così chi attacca non scopre quali utenti esistono.`, false); fine(); return; }
      ses = { id: r[0], utente: r[1], ruolo: r[3] }; if (u === nuovo) fatti.in = true; vista = 'home'; disegna();
      info(php, 'SELECT * FROM utenti WHERE utente = ?', [u], 'password_verify ha restituito true: i dati dell\'utente vanno in $_SESSION e il browser riceve il cookie PHPSESSID.', true);
    }
    fine();
  });
  c.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.closest('form')) return;
    if (b.dataset.a === 'reset') { reset(); return fine(); }
    if (b.dataset.a === 'out') { ses = null; vista = 'login'; fatti.out = true; disegna(); info('session_start();\nsession_destroy();\nheader(\'Location: login.php\');', '', null, 'Sessione distrutta: per rientrare serve un nuovo login.', true); return fine(); }
    const v = b.dataset.v; if (!v) return;
    if (v === 'doc') {
      const php = "session_start();\nif (!isset($_SESSION['ruolo']) || $_SESSION['ruolo'] !== 'docente') {\n    http_response_code(403);\n    exit('Accesso negato');\n}";
      if (ses.ruolo !== 'docente') { fatti.vieta = true; info(php, '', null, '403 Accesso negato: il controllo del ruolo si fa sul server, in ogni pagina protetta. Nascondere il pulsante non basterebbe.', false); return fine(); }
      fatti.doc = true; vista = 'doc'; disegna(); info(php, '', null, 'Il ruolo in sessione è docente: la pagina si apre.', true); return fine();
    }
    vista = v; disegna();
  });
  up(); reset(); fine();
}

/* ---------- generatori ---------- */
function rowCountGen() {
  const t = pick(['upd', 'del', 'sel']), cl = rnd(1, 3), soglia = pick([5, 6, 7]);
  const db = JSON.parse(JSON.stringify(SQL_SCUOLA)), db0 = SQL_SCUOLA;
  let sql, php, exp, sp;
  if (t === 'upd') { sql = `UPDATE studenti SET classe_id = 4 WHERE classe_id = ${cl}`; php = `$st = $pdo->prepare("UPDATE studenti SET classe_id = 4 WHERE classe_id = ?");\n$st->execute([${cl}]);\necho $st->rowCount();`; exp = sqlEsegui(db, sql)[0].n; sp = `rowCount() dice quante righe sono state cambiate: gli studenti della classe con id ${cl} sono ${exp}`; }
  else if (t === 'del') { sql = `DELETE FROM voti WHERE voto < ${soglia}`; php = `$st = $pdo->prepare("DELETE FROM voti WHERE voto < ?");\n$st->execute([${soglia}]);\necho $st->rowCount();`; exp = sqlEsegui(db, sql)[0].n; sp = `si cancellano i voti sotto il ${soglia}: ${exp} righe`; }
  else { sql = `SELECT * FROM voti WHERE voto >= ${soglia + 2}`; php = `$st = $pdo->prepare("SELECT * FROM voti WHERE voto >= ?");\n$st->execute([${soglia + 2}]);\necho count($st->fetchAll());`; exp = sqlEsegui(db, sql)[0].righe.length; sp = `fetchAll() restituisce tutte le righe: i voti da ${soglia + 2} in su sono ${exp}`; }
  return {
    q: `${t === 'upd' ? `Nella tabella studenti la colonna classe_id vale, riga per riga: <code>${db0.studenti.righe.map(r => r[3] ?? 'NULL').join(', ')}</code>.` : `Nella tabella voti la colonna voto vale, riga per riga: <code>${db0.voti.righe.map(r => r[4 - 1]).join(', ')}</code>.`} Che numero stampa?<pre>${escH(php)}</pre>`,
    fields: [{ label: 'Stampa', kind: 'num', exp, tol: 0 }], sl: 'Spiegazione', sol: P(sp)
  };
}
function accessoGen() {
  const chi = pick([null, 'studente', 'docente']), pag = pick(['index.php', 'docenti.php', 'login.php']);
  const r = pag === 'login.php' ? 'la pagina si apre' : !chi ? 'rimanda al login' : pag === 'docenti.php' && chi !== 'docente' ? '403 accesso negato' : 'la pagina si apre';
  return {
    q: `index.php vuole un utente in sessione (altrimenti rimanda a login.php); docenti.php vuole anche il ruolo docente (altrimenti 403); login.php è libera.<br>Che cosa succede se ${chi ? `un utente con ruolo <b>${chi}</b>` : '<b>nessuno ha fatto il login</b>'} apre <code>${pag}</code>?`,
    fields: [{ label: 'Risultato', kind: 'choice', opts: ['', 'la pagina si apre', 'rimanda al login', '403 accesso negato'], exp: r }],
    sl: 'Spiegazione', sol: `<p>${r}. ${pag === 'login.php' ? 'La pagina di login deve essere aperta a tutti.' : !chi ? 'Senza $_SESSION[\'id\'] il controllo in cima alla pagina fa header(\'Location: login.php\').' : pag === 'docenti.php' && chi !== 'docente' ? 'L\'utente è entrato, ma il ruolo non basta.' : 'I controlli sono superati.'}</p>`
  };
}
function huntCrud() {
  return pick([
    { t: 'Deve cambiare la classe di un solo studente. Quale riga è sbagliata?', lines: ['$st = $pdo->prepare("UPDATE studenti SET classe_id = ?");', '$st->execute([$classe]);'], bad: 0, why: 'Manca WHERE id = ?: così cambia la classe a tutti gli studenti.' },
    { t: 'Il nome arriva dal modulo. Quale riga è pericolosa?', lines: ['$nome = $_POST[\'nome\'];', '$pdo->query("SELECT * FROM studenti WHERE nome = \'$nome\'");'], bad: 1, why: 'Il dato dell\'utente finisce dentro la query: SQL injection. Serve prepare con ? ed execute.' },
    { t: 'Deve mostrare uno studente solo. Quale riga è sbagliata?', lines: ['$st = $pdo->prepare("SELECT * FROM studenti WHERE id = ?");', '$st->execute($id);', '$s = $st->fetch();'], bad: 1, why: 'execute vuole un array di parametri: execute([$id]).' },
    { t: 'La cancellazione parte anche quando un motore di ricerca visita i link. Quale riga è sbagliata?', lines: ['<a href="elimina.php?id=7">Elimina</a>', '// elimina.php', '$st = $pdo->prepare("DELETE FROM studenti WHERE id = ?");', '$st->execute([$_GET[\'id\']]);'], bad: 0, why: 'Le azioni che cambiano i dati si fanno con un modulo POST, non con un link GET.' },
    { t: 'Con PHP 7 gli errori del database passano senza avvisare. Dove va aggiunta l\'istruzione che manca?', lines: ['$pdo = new PDO($dsn, $utente, $password);', '// manca qualcosa', '$pdo->query("SELEC * FROM studenti");'], bad: 1, why: 'Serve $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION); così ogni errore diventa una PDOException. Da PHP 8 è già l\'impostazione di partenza.' }
  ]);
}
function huntLogin() {
  return pick([
    { t: 'Quale riga salva male la password?', lines: ['$u = $_POST[\'u\'];', '$p = $_POST[\'p\'];', '$st = $pdo->prepare("INSERT INTO utenti (utente, password) VALUES (?, ?)");', '$st->execute([$u, $p]);'], bad: 3, why: 'Si salva la password in chiaro: serve password_hash($p, PASSWORD_DEFAULT).' },
    { t: 'Il login non funziona mai, anche con la password giusta. Quale riga è sbagliata?', lines: ['$r = $st->fetch();', 'if ($r && password_hash($_POST[\'p\']) == $r[\'password\']) {', '    $_SESSION[\'id\'] = $r[\'id\'];', '}'], bad: 1, why: 'Ogni hash ha un sale diverso, quindi non si confronta con ==: si usa password_verify($_POST[\'p\'], $r[\'password\']).' },
    { t: 'La pagina dei docenti si apre a tutti quelli che hanno fatto il login. Quale riga è sbagliata?', lines: ['session_start();', 'if (!isset($_SESSION[\'id\'])) {', '    header(\'Location: login.php\');', '    exit;', '}'], bad: 1, why: 'Si controlla solo che ci sia un utente: serve anche $_SESSION[\'ruolo\'] === \'docente\'.' },
    { t: '$_SESSION resta vuoto in ogni pagina. Quale riga manca?', lines: ['// docenti.php', '// manca qualcosa', 'echo $_SESSION[\'utente\'];'], bad: 1, why: 'Ogni pagina che usa la sessione deve iniziare con session_start().' },
    { t: 'Il messaggio aiuta chi attacca. Quale riga è sbagliata?', lines: ['if (!$r) {', '    $errore = \'Questo utente non esiste\';', '} elseif (!password_verify($p, $r[\'password\'])) {', '    $errore = \'Utente o password errati\';', '}'], bad: 1, why: 'Così si scopre quali utenti esistono e quali no: il messaggio deve essere lo stesso nei due casi, «Utente o password errati».' }
  ]);
}
