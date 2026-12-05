/* Applicazioni web avanzate (TPSIT 5): giochi ad hoc su PHP. Solo definizioni: va caricato dopo assets/giochi.js.
   - arrivaLab(el, etichetta): un file sul server e una richiesta HTTP; si sceglie che cosa arriva al browser
     (il PHP non arriva mai: arriva l'HTML che produce), poi si vede la pagina.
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
