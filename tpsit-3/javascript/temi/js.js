/* JavaScript (TPSIT 3): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - alberoDOM(el, etichetta): un pezzo di HTML diventa l'albero del DOM; data una chiamata come querySelector('nav a')
     si fa clic sui nodi che restituisce. La risposta la calcola il browser sullo stesso HTML.
   - eventLoop(el, etichetta): console.log, setTimeout e Promise.then: si prevede l'ordine di stampa, poi si segue
     il passo passo con stack, coda dei microtask e coda dei task.
   - espressioniLab(el, etichetta): la macchina delle espressioni, l'operatore da calcolare per primo.
   - catenaLab(el, etichetta): la catena degli array, il risultato di filter, map e reduce anello per anello.
   - erroriLab(el, etichetta): il percorso dell'errore, l'output di try, catch e finally eseguito davvero.
   Gli stili sono in assets/giochi.css (sezione "simulatori"). */

const ALBERI_DOM = [
  { html: `<nav id="menu">
  <ul class="lista">
    <li class="voce attiva"><a href="/">Home</a></li>
    <li class="voce"><a href="/news">Notizie</a></li>
    <li class="voce"><a href="/contatti">Contatti</a></li>
  </ul>
</nav>
<main>
  <h1 class="titolo">Benvenuti</h1>
  <p class="intro">Il sito della <b>classe</b></p>
  <ul class="lista"><li>Uno</li><li>Due</li></ul>
</main>`, sel: ['li', 'ul > li', '.voce', '#menu li', 'li.attiva a', 'main li', '.lista li:first-child', 'a', 'nav a', 'main .lista', 'p b', '.titolo', 'ul', 'li:last-child', 'h2', 'main > ul li', '.voce a', '#menu', '.lista'] },
  { html: `<div id="negozio">
  <div class="card">
    <h2>Mouse</h2>
    <p class="prezzo">15 €</p>
    <button class="compra">Compra</button>
  </div>
  <div class="card offerta">
    <h2>Tastiera</h2>
    <p class="prezzo">25 €</p>
    <button class="compra">Compra</button>
  </div>
</div>
<footer><p>Contatti</p></footer>`, sel: ['.card', '.offerta .prezzo', 'button', '.card h2', '#negozio p', 'p', '.card:last-child button', 'footer p', 'div > p', '.card.offerta', 'div', '.prezzo', '.compra', 'h3', '#negozio > div', '.offerta h2'] },
  { html: `<form id="iscrizione">
  <label for="nome">Nome</label>
  <input id="nome" type="text">
  <label for="mail">Email</label>
  <input id="mail" type="email" class="obbligatorio">
  <input type="checkbox" class="obbligatorio">
  <button type="submit">Invia</button>
</form>`, sel: ['input', '[type="text"]', '.obbligatorio', 'label', '#mail', 'form > :first-child', 'button[type="submit"]', 'label + input', 'textarea', 'input.obbligatorio', '#iscrizione input', 'input[type="email"]'] }
];
function alberoDOM(el, label = "L'albero del DOM") {
  const st = stat(label);
  let T, frag, nodi, chiamata, giusti, tutti, scelti, primo, fatto;
  el.innerHTML = `<div class="card dom-al">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra chiamata</button></div>
   <details class="dt-src"><summary>Il codice HTML</summary><pre class="dt-html"></pre></details>
   <p class="q dt-q"></p><div class="dt-albero"></div><div class="row"><button class="btn" data-a="v">Verifica</button><button class="btn sec" data-a="null">Nessun elemento</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.dom-al'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Chiamate giuste al primo colpo: ${st.ok} su ${st.tot}`;
  const etichetta = n => { let s = '&lt;' + n.tagName.toLowerCase(); for (const a of n.attributes) s += ` <span class="dt-at">${a.name}</span>="${escH(a.value)}"`; s += '&gt;';
    if (!n.children.length && n.textContent.trim()) s += ` <span class="dt-tx">"${escH(n.textContent.trim())}"</span>`;
    else { const t = [...n.childNodes].filter(x => x.nodeType === 3 && x.textContent.trim()).map(x => x.textContent.trim()); if (t.length) s += ` <span class="dt-tx">"${escH(t.join(' … '))}"</span>`; }
    return s; };
  function ramo(lista) { return '<ul>' + lista.map(n => `<li><button class="dt-n" data-k="${nodi.indexOf(n)}">${etichetta(n)}</button>${n.children.length ? ramo([...n.children]) : ''}</li>`).join('') + '</ul>'; }
  function nuovo() {
    T = pick(ALBERI_DOM); const t = document.createElement('template'); t.innerHTML = T.html; frag = t.content; nodi = [...frag.querySelectorAll('*')];
    const s = pick(T.sel), r = Math.random();
    const id = s.match(/^#([\w-]+)$/), cl = s.match(/^\.([\w-]+)$/), tg = s.match(/^[a-z][a-z0-9]*$/);
    if (id && r < 0.6) chiamata = { t: `document.getElementById('${id[1]}')`, tutti: false };
    else if (cl && r < 0.5) chiamata = { t: `document.getElementsByClassName('${cl[1]}')`, tutti: true };
    else if (tg && r < 0.4) chiamata = { t: `document.getElementsByTagName('${s}')`, tutti: true };
    else chiamata = Math.random() < 0.5 ? { t: `document.querySelector('${s}')`, tutti: false } : { t: `document.querySelectorAll('${s}')`, tutti: true };
    chiamata.s = s; tutti = chiamata.tutti; const ris = tutti ? [...frag.querySelectorAll(s)] : [frag.querySelector(s)].filter(Boolean);
    giusti = new Set(ris.map(n => nodi.indexOf(n))); scelti = new Set(); primo = true; fatto = false;
    $q('.dt-html').textContent = T.html;
    $q('.dt-q').innerHTML = `Che cosa restituisce <code>${escH(chiamata.t)}</code>? ${tutti ? 'Fate clic su <b>tutti</b> gli elementi della lista' : 'Fate clic sull\'<b>unico</b> elemento restituito'}, poi verificate.`;
    $q('.dt-albero').innerHTML = `<div class="dt-rad">document</div>` + ramo([...frag.children]);
    $q('.msg').textContent = ''; c.querySelectorAll('[data-a=v],[data-a=null]').forEach(b => b.disabled = false);
  }
  function segna() { c.querySelectorAll('.dt-n').forEach(b => b.classList.toggle('on', scelti.has(+b.dataset.k))); }
  function verifica(vuoto) {
    if (fatto) return;
    if (vuoto) scelti = new Set();
    else if (!scelti.size) { const m = $q('.msg'); m.textContent = 'Non avete scelto nessun nodo: se pensate che non ci sia, premete «Nessun elemento».'; m.style.color = 'var(--mute)'; return; }
    const ok = scelti.size === giusti.size && [...giusti].every(k => scelti.has(k));
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    fatto = true; c.querySelectorAll('[data-a=v],[data-a=null]').forEach(b => b.disabled = true);
    c.querySelectorAll('.dt-n').forEach(b => { const k = +b.dataset.k; b.classList.toggle('giusto', giusti.has(k)); b.classList.toggle('sbagliato', scelti.has(k) && !giusti.has(k)); });
    const m = $q('.msg'), nomi = giusti.size;
    const cosa = !nomi ? (tutti ? 'una lista vuota (length 0)' : 'null: nessun elemento corrisponde') : tutti ? `una lista di ${nomi} element${nomi === 1 ? 'o' : 'i'}, in ordine di documento` : 'il primo elemento che corrisponde, in ordine di documento';
    m.innerHTML = (ok ? 'Esatto! ' : 'Non proprio. ') + `La chiamata restituisce ${cosa}.` + (!ok && !tutti && [...frag.querySelectorAll(chiamata.s)].some(x => scelti.has(nodi.indexOf(x))) ? ' Ricordate: querySelector e getElementById restituiscono solo il primo, non una lista.' : '');
    m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  }
  c.addEventListener('click', e => {
    const n = e.target.closest('.dt-n'); if (n && !fatto) { const k = +n.dataset.k; if (tutti) scelti.has(k) ? scelti.delete(k) : scelti.add(k); else scelti = scelti.has(k) ? new Set() : new Set([k]); segna(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'n') nuovo(); else if (a.dataset.a === 'v') verifica(false); else if (a.dataset.a === 'null') verifica(true);
  });
  up(); nuovo();
}

/* ---------- l'event loop: chi stampa prima? ----------
   eventLoop(el, etichetta): un programma con console.log, setTimeout e Promise.then. Si mette in ordine l'output
   facendo clic sulle lettere, poi si guarda l'esecuzione passo passo con stack, coda dei microtask e coda dei task.
   Un'istruzione è ['log', 'A'] | ['timer', ritardo, [istruzioni]] | ['then', [istruzioni]]. */
function programmaEL(liv) {
  let lettera = 0; const L = () => 'ABCDEFGH'[lettera++];
  const foglia = () => ['log', L()];
  for (let t = 0; t < 200; t++) {
    lettera = 0; const n = rnd(4, liv === 1 ? 5 : 6), P = [];
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      if (r < 0.34) P.push(foglia());
      else if (r < 0.67) P.push(['timer', liv === 1 ? 0 : pick([0, 0, 100, 50]), liv === 2 && Math.random() < 0.35 ? [foglia(), Math.random() < 0.5 ? ['then', [foglia()]] : foglia()] : [foglia()]]);
      else P.push(['then', liv === 2 && Math.random() < 0.35 ? [foglia(), Math.random() < 0.5 ? ['timer', 0, [foglia()]] : ['then', [foglia()]]] : [foglia()]]);
    }
    const tipi = new Set(P.map(x => x[0]));
    if (tipi.size === 3 && lettera <= 7) return P;
  }
}
function codiceEL(P, ind = '') {
  return P.flatMap(x => x[0] === 'log' ? [`${ind}console.log('${x[1]}');`]
    : x[0] === 'timer' ? [`${ind}setTimeout(() => {`, ...codiceEL(x[2], ind + '  '), `${ind}}, ${x[1]});`]
    : [`${ind}Promise.resolve().then(() => {`, ...codiceEL(x[1], ind + '  '), `${ind}});`]);
}
/* simulazione: restituisce l'output e le fotografie per il passo passo */
function simulaEL(P) {
  const out = [], micro = [], task = [], foto = []; let seq = 0, ora = 0;
  const nome = b => b.map(x => x[0] === 'log' ? x[1] : x[0] === 'timer' ? 'timer' : 'then').join(' ');
  const scatta = (stack, txt) => foto.push({ stack, micro: micro.map(m => m.et), task: task.slice().sort((a, b) => a.due - b.due || a.seq - b.seq).map(t => t.et), out: out.slice(), txt });
  const esegui = (b, dove) => b.forEach(x => {
    if (x[0] === 'log') { out.push(x[1]); scatta(dove, `${dove}: console.log('${x[1]}') stampa ${x[1]} subito.`); }
    else if (x[0] === 'timer') { const et = `timer ${x[1]} ms → ${nome(x[2])}`; task.push({ b: x[2], due: ora + x[1], seq: seq++, et }); scatta(dove, `${dove}: setTimeout non esegue niente adesso, mette la funzione nella coda dei task${x[1] ? ` (pronta tra ${x[1]} ms)` : ''}.`); }
    else { const et = `then → ${nome(x[1])}`; micro.push({ b: x[1], et }); scatta(dove, `${dove}: la Promise è già risolta, quindi la funzione del then va nella coda dei microtask.`); }
  });
  scatta('script principale', 'Parte lo script principale.');
  esegui(P, 'script principale');
  scatta('', 'Lo script principale è finito: lo stack è vuoto e l\'event loop guarda le code. Prima tutti i microtask.');
  const svuota = () => { while (micro.length) { const m = micro.shift(); scatta('microtask', `Dal fronte della coda dei microtask: ${m.et}.`); esegui(m.b, 'microtask'); } };
  svuota();
  while (task.length) {
    task.sort((a, b) => a.due - b.due || a.seq - b.seq); const t = task.shift(); ora = Math.max(ora, t.due);
    scatta('task', `Nessun microtask in attesa: l'event loop prende il primo task pronto, ${t.et}.`); esegui(t.b, 'task'); svuota();
  }
  scatta('', 'Code vuote: il programma è finito.');
  return { out, foto };
}
function eventLoop(el, label = 'Chi stampa prima?') {
  const st = stat(label);
  let P, S, ord, primo, k, fatto;
  el.innerHTML = `<div class="card evl">${turn()}<div class="row"><select class="el-liv"><option value="1">Livello 1: tutto subito</option><option value="2">Livello 2: ritardi e annidamenti</option></select><button class="btn sec" data-a="n">Altro programma</button></div>
   <ol class="cod el-cod"></ol><p class="q">In che ordine compaiono le lettere nella console? Fate clic sulle lettere nell'ordine giusto.</p>
   <div class="el-lettere"></div><div class="el-scelta"></div><div class="row"><button class="btn" data-a="v">Verifica</button><button class="btn sec" data-a="r">Cancella</button></div>
   <div class="el-sim" hidden><div class="el-col"><b>Stack</b><div class="el-stack"></div></div><div class="el-col"><b>Coda dei microtask</b><div class="el-micro"></div></div><div class="el-col"><b>Coda dei task</b><div class="el-task"></div></div><div class="el-col"><b>Console</b><div class="el-out"></div></div></div>
   <p class="el-txt"></p><div class="row el-pas"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.evl'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Ordini giusti al primo colpo: ${st.ok} su ${st.tot}`;
  function nuovo() {
    P = programmaEL(+$q('.el-liv').value); S = simulaEL(P); ord = []; primo = true; k = -1; fatto = false;
    $q('.el-cod').innerHTML = codiceEL(P).map(r => `<li><code>${escH(r)}</code></li>`).join('');
    $q('.el-lettere').innerHTML = S.out.slice().sort().map(l => `<button class="btn sec el-l" data-l="${l}">${l}</button>`).join('');
    $q('.el-sim').hidden = true; $q('.el-txt').textContent = ''; $q('.el-pas').innerHTML = ''; $q('.msg').textContent = ''; scelta();
  }
  function scelta() { $q('.el-scelta').innerHTML = `Console: ${ord.length ? ord.map(l => `<span class="el-chip">${l}</span>`).join('') : '<i>vuota</i>'}`; c.querySelectorAll('.el-l').forEach(b => b.disabled = fatto || ord.includes(b.dataset.l)); }
  function passo() {
    const f = S.foto[k], lista = (a, cl) => a.length ? a.map(x => `<span class="${cl}">${escH(x)}</span>`).join('') : '<i>vuota</i>';
    $q('.el-sim').hidden = false;
    $q('.el-stack').innerHTML = f.stack ? `<span class="el-s">${escH(f.stack)}</span>` : '<i>vuoto</i>';
    $q('.el-micro').innerHTML = lista(f.micro, 'el-m'); $q('.el-task').innerHTML = lista(f.task, 'el-t'); $q('.el-out').innerHTML = f.out.map(l => `<span class="el-chip">${l}</span>`).join('') || '<i>vuota</i>';
    $q('.el-txt').textContent = f.txt;
    $q('.el-pas').innerHTML = k + 1 < S.foto.length ? '<button class="btn" data-a="p">Passo ▶</button><button class="btn sec" data-a="f">Fino alla fine</button>' : '';
  }
  c.addEventListener('click', e => {
    const l = e.target.closest('.el-l'); if (l && !fatto) { ord.push(l.dataset.l); scelta(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return; const m = $q('.msg');
    if (a.dataset.a === 'n') return nuovo();
    if (a.dataset.a === 'r' && !fatto) { ord = []; scelta(); }
    if (a.dataset.a === 'v' && !fatto) {
      if (ord.length < S.out.length) { m.textContent = 'Mancano alcune lettere.'; m.style.color = 'var(--mute)'; return; }
      const ok = ord.join('') === S.out.join(''); if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
      fatto = true; scelta();
      m.innerHTML = (ok ? 'Esatto!' : `No: l'ordine giusto è <b>${S.out.join(' ')}</b>.`) + ' Seguite l\'esecuzione passo passo: prima tutto lo script, poi tutti i microtask (then), poi un task (setTimeout) alla volta.'; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
      k = 0; passo();
    }
    if (a.dataset.a === 'p') { k++; passo(); }
    if (a.dataset.a === 'f') { k = S.foto.length - 1; passo(); }
  });
  $q('.el-liv').onchange = nuovo; up(); nuovo();
}

/* ---------- la macchina delle espressioni ----------
   espressioniLab(el, etichetta): un'espressione JavaScript; si fa clic sull'operatore che viene calcolato per primo,
   l'espressione si riduce un passo alla volta. I valori li calcola JavaScript vero (Function), l'ordine segue
   precedenza, parentesi, sinistra-destra e il cortocircuito di && e ||. */
const ESPR = ['"5" + 3 * 2', '("5" + 3) * 2', '10 / 4 + "1"', '2 + 3 + "4"', '"2" + 3 + 4', '7 % 3 * 2 > 1', '"10" - 2 + "5"', '5 > 3 && "ciao"', '0 || "vuoto"',
  '!true || 4 > 2 * 3', '3 == "3" && 3 === "3"', 'true + 1 + "1"', '"3" * "4" - 2', '8 / 2 / 2', '(1 + 2) * (3 + 4)', '"a" + 1 + 2 * 3', 'null || 0 || "fine"', '!(2 > 1) || "no"',
  '10 - 2 - 3', '"8" / 2 + 1', '4 + 4 === "8"', '1 < 2 && 2 < 3', '"" || 5 * 2', '6 % 4 + 10 % 3'];
const ESP_PREC = { '||': 1, '&&': 2, '==': 3, '!=': 3, '===': 3, '!==': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
function espParse(s) {
  const T = s.match(/"[^"]*"|\d+(?:\.\d+)?|true|false|null|===|!==|==|!=|<=|>=|&&|\|\||[-+*/%<>!()]/g); let i = 0, id = 0;
  function prim() { const t = T[i++];
    if (t === '(') { const e = expr(0); i++; return { k: 'par', a: e, id: id++ }; }
    if (t === '!') return { k: 'un', op: '!', a: prim(), id: id++ };
    return { k: 'lit', v: t[0] === '"' ? t.slice(1, -1) : t === 'true' ? true : t === 'false' ? false : t === 'null' ? null : +t };
  }
  function expr(min) { let a = prim(); while (i < T.length && ESP_PREC[T[i]] > min) { const op = T[i++]; const b = expr(ESP_PREC[op]); a = { k: 'bin', op, a, b, id: id++ }; } return a; }
  return expr(0);
}
const espSrc = v => typeof v === 'string' ? JSON.stringify(v) : String(v);
function espProssimo(n) {
  if (n.k === 'lit') return null;
  if (n.k === 'par') return espProssimo(n.a);
  if (n.k === 'un') return n.a.k === 'lit' ? n : espProssimo(n.a);
  if (n.a.k !== 'lit') return espProssimo(n.a);
  if (n.op === '&&' || n.op === '||') return n;
  return n.b.k === 'lit' ? n : espProssimo(n.b);
}
function espRiduci(n, bers) {
  if (n === bers) {
    if (n.k === 'un') return { k: 'lit', v: !n.a.v };
    if (n.op === '&&') return n.a.v ? n.b : n.a;
    if (n.op === '||') return n.a.v ? n.a : n.b;
    return { k: 'lit', v: new Function('return ' + espSrc(n.a.v) + ' ' + n.op + ' ' + espSrc(n.b.v))() };
  }
  if (n.k === 'lit') return n;
  if (n.k === 'par') { const a = espRiduci(n.a, bers); return a.k === 'lit' ? a : { ...n, a }; }
  if (n.k === 'un') return { ...n, a: espRiduci(n.a, bers) };
  return { ...n, a: espRiduci(n.a, bers), b: espRiduci(n.b, bers) };
}
function espTrova(n, id) { if (!n || n.k === 'lit') return null; if (n.id === id) return n; return espTrova(n.a, id) || espTrova(n.b, id); }
function espNota(n) {
  const a = n.a && n.a.v, b = n.b && n.b.v;
  if (n.op === '&&') return a ? `${espSrc(a)} è «vero» (truthy), quindi && restituisce il secondo operando.` : `${espSrc(a)} è «falso» (falsy): && si ferma e restituisce il primo operando, senza calcolare il resto.`;
  if (n.op === '||') return a ? `${espSrc(a)} è «vero» (truthy): || si ferma e lo restituisce, senza calcolare il resto.` : `${espSrc(a)} è «falso» (falsy), quindi || restituisce il secondo operando.`;
  if (n.k === 'un') return '! rovescia il valore di verità.';
  if (n.op === '+' && (typeof a === 'string' || typeof b === 'string')) return 'Con una stringa, + unisce i testi: l\'altro operando diventa una stringa.';
  if ('-*/%'.includes(n.op) && (typeof a === 'string' || typeof b === 'string')) return `${n.op} funziona solo con i numeri: le stringhe vengono convertite in numeri.`;
  if (n.op === '==' || n.op === '!=') return '== confronta dopo aver convertito i tipi: "3" == 3 è true.';
  if (n.op === '===' || n.op === '!==') return '=== confronta anche il tipo, senza conversioni: "3" === 3 è false.';
  if (typeof a === 'boolean' || typeof b === 'boolean') return 'Nei calcoli true vale 1 e false vale 0.';
  return '';
}
function espressioniLab(el, label = 'La macchina delle espressioni') {
  const st = stat(label);
  let E, primo, errori, passi;
  el.innerHTML = `<div class="card esplab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra espressione</button></div>
   <p class="q">Fate clic sull'operatore che JavaScript calcola per primo. L'espressione si riduce un passo alla volta.</p>
   <div class="esp-riga"></div><ol class="esp-passi"></ol><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.esplab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Espressioni risolte senza errori: ${st.ok} su ${st.tot}`;
  function mostra(n) {
    if (n.k === 'lit') return `<span class="esp-v ${typeof n.v}">${escH(espSrc(n.v))}</span>`;
    if (n.k === 'par') return `<span class="esp-p">(</span>${mostra(n.a)}<span class="esp-p">)</span>`;
    if (n.k === 'un') return `<button class="esp-op" data-id="${n.id}">!</button>${mostra(n.a)}`;
    return `${mostra(n.a)} <button class="esp-op" data-id="${n.id}">${escH(n.op)}</button> ${mostra(n.b)}`;
  }
  const testo = n => n.k === 'lit' ? espSrc(n.v) : n.k === 'par' ? '(' + testo(n.a) + ')' : n.k === 'un' ? '!' + testo(n.a) : testo(n.a) + ' ' + n.op + ' ' + testo(n.b);
  function disegna() { $q('.esp-riga').innerHTML = mostra(E); }
  function nuovo() { const s = pick(ESPR); E = espParse(s); primo = true; errori = 0; passi = [s]; $q('.esp-passi').innerHTML = ''; $q('.msg').textContent = ''; disegna(); }
  function perche(cl, giusto) {
    if (espProssimo(cl) !== cl) return 'Questo operatore non si può ancora calcolare: prima vanno calcolati i suoi operandi.';
    const pc = ESP_PREC[cl.op] || 9, pg = ESP_PREC[giusto.op] || 9;
    if (pc < pg) return `${giusto.op} ha la precedenza su ${cl.op}.`;
    return 'A parità di precedenza si va da sinistra a destra (e prima le parentesi).';
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('.esp-op'); if (!b || E.k === 'lit') return;
    const giusto = espProssimo(E), cl = espTrova(E, +b.dataset.id), m = $q('.msg');
    if (cl !== giusto) { errori++; m.textContent = 'Non ancora: ' + perche(cl, giusto); m.style.color = 'var(--ko)'; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); return; }
    const nota = espNota(giusto); E = espRiduci(E, giusto); passi.push(testo(E));
    $q('.esp-passi').innerHTML = passi.map((p, i) => `<li><code>${escH(p)}</code>${i === passi.length - 1 && nota ? `<small>${escH(nota)}</small>` : ''}</li>`).join('');
    disegna();
    if (E.k === 'lit') { if (primo) { st.tot++; if (!errori) st.ok++; primo = false; up(); } m.innerHTML = `Risultato: <code>${escH(espSrc(E.v))}</code>${errori ? ` (con ${errori} clic sbagliat${errori === 1 ? 'o' : 'i'})` : ', senza errori'}!`; m.style.color = 'var(--ok)'; }
    else { m.textContent = nota || 'Giusto.'; m.style.color = 'var(--ink)'; }
  });
  up(); nuovo();
}

/* ---------- la catena degli array ----------
   catenaLab(el, etichetta): un array e una catena di filter, map e reduce. A ogni anello si sceglie il risultato,
   poi si vede l'array che passa all'anello dopo. I risultati li calcola JavaScript vero sullo stesso codice. */
const CT_ANELLI = {
  filter: [['n => n % 2 === 0', 'tiene i pari', 'n => n % 2 !== 0'], ['n => n > 5', 'tiene i maggiori di 5', 'n => n <= 5'], ['n => n >= 3', 'tiene quelli da 3 in su', 'n => n < 3'], ['n => n % 3 === 0', 'tiene i multipli di 3', 'n => n % 3 !== 0']],
  map: [['n => n * 10', 'moltiplica per 10', 'n => n + 10'], ['n => n + 1', 'aggiunge 1', 'n => n - 1'], ['n => n * n', 'fa il quadrato', 'n => n * 2'], ['n => n / 2', 'divide per 2', 'n => n * 2']],
  reduce: [['(a, n) => a + n, 0', 'somma tutto', '(a, n) => a * n, 1'], ['(a, n) => Math.max(a, n), 0', 'trova il massimo', '(a, n) => Math.min(a, n), 100'], ['(a, n) => a + 1, 0', 'conta gli elementi', '(a, n) => a + n, 0']]
};
const ctMostra = v => Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v);
function catenaLab(el, label = 'La catena degli array') {
  const st = stat(label);
  let arr, catena, valori, k, primo, errori;
  el.innerHTML = `<div class="card ctlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra catena</button></div>
   <div class="ct-cod"></div><div class="ct-flusso"></div><p class="q ct-q"></p><div class="ct-opz"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.ctlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Catene previste senza errori: ${st.ok} su ${st.tot}`;
  function nuovo() {
    arr = Array.from({ length: rnd(4, 6) }, () => rnd(1, 9));
    const tipi = pick([['filter', 'map'], ['map', 'filter'], ['filter', 'map', 'reduce'], ['map', 'reduce'], ['filter', 'reduce'], ['map', 'filter', 'reduce']]);
    catena = tipi.map(t => [t, ...pick(CT_ANELLI[t])]);
    valori = [arr]; catena.forEach(([t, f]) => { const v = valori[valori.length - 1]; valori.push(new Function('v', `return v.${t}(${f});`)(v)); });
    if (catena.some(([t], i) => t !== 'reduce' && valori[i + 1].length === 0) && Math.random() < 0.8) return nuovo();
    k = 0; primo = true; errori = 0; $q('.msg').textContent = '';
    $q('.ct-cod').innerHTML = `<ol class="cod">${[`const numeri = [${arr.join(', ')}];`, 'const risultato = numeri', ...catena.map(([t, f], i) => `  .${t}(${f})${i === catena.length - 1 ? ';' : ''}`)].map(l => `<li><code>${escH(l)}</code></li>`).join('')}</ol>`;
    passo();
  }
  function passo() {
    $q('.ct-flusso').innerHTML = valori.slice(0, k + 1).map((v, i) => `${i ? `<div class="ct-fr">↓ <code>.${catena[i - 1][0]}</code> ${catena[i - 1][2]}</div>` : ''}<div class="ct-arr">${Array.isArray(v) ? (v.length ? v.map(x => `<span>${x}</span>`).join('') : '<i>[ ] vuoto</i>') : `<span class="ct-num">${v}</span>`}</div>`).join('');
    if (k >= catena.length) { $q('.ct-q').innerHTML = ''; $q('.ct-opz').innerHTML = ''; return; }
    const [t, f, , sbagliata] = catena[k], prima = valori[k], giusta = ctMostra(valori[k + 1]);
    const alt = new Set([giusta]);
    const prova = g => { try { alt.add(ctMostra(new Function('v', `return v.${t}(${g});`)(prima))); } catch (e) { } };
    prova(sbagliata);
    if (t === 'map') alt.add(ctMostra(prima)); if (t === 'filter') { alt.add(ctMostra(prima)); alt.add(ctMostra(prima.filter((x, i) => i % 2 === 0))); }
    if (t === 'reduce') { alt.add(ctMostra(prima.length)); alt.add(ctMostra(prima)); }
    const opz = shuffle([...alt].slice(0, 4)); if (!opz.includes(giusta)) opz[0] = giusta;
    $q('.ct-q').innerHTML = `Che cosa restituisce <code>.${t}(${escH(f)})</code>?`;
    $q('.ct-opz').innerHTML = shuffle(opz).map(o => `<button class="ex-o" data-o="${escH(o)}"><pre>${escH(o)}</pre></button>`).join('');
    c.dataset.giusta = giusta;
  }
  const spiega = t => t === 'filter' ? 'filter tiene solo gli elementi per cui la funzione restituisce true.' : t === 'map' ? 'map applica la funzione a ogni elemento: l\'array resta lungo uguale.' : 'reduce combina tutti gli elementi in un solo valore, partendo dal valore iniziale.';
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const o = e.target.closest('.ex-o'); if (!o || k >= catena.length) return;
    const m = $q('.msg'), t = catena[k][0];
    if (o.dataset.o !== c.dataset.giusta) { errori++; o.classList.add('sbagliato'); o.disabled = true; m.textContent = 'No: ' + spiega(t); m.style.color = 'var(--ko)'; return; }
    k++; m.textContent = 'Giusto! ' + spiega(t); m.style.color = 'var(--ok)'; passo();
    if (k >= catena.length) { if (primo) { st.tot++; if (!errori) st.ok++; primo = false; up(); } m.innerHTML = `Catena completata: <code>risultato = ${escH(ctMostra(valori[k]))}</code>${errori ? ` (con ${errori} errori)` : ', senza errori'}. Ogni metodo restituisce un nuovo valore e l'array di partenza non cambia.`; }
  });
  up(); nuovo();
}

/* ---------- il percorso dell'errore ----------
   erroriLab(el, etichetta): un programma con try, catch e finally (JSON.parse, throw, TypeError); si prevede che
   cosa scrive la console. Il programma viene eseguito davvero (Function con una console finta), quindi la risposta
   giusta la decide JavaScript. */
function erScenario() {
  const fin = Math.random() < 0.6;
  if (Math.random() < 0.55) {
    const testo = pick(["'{\"nome\": \"Anna\"}'", "'{\"nome\": \"luca\", \"eta\": 16}'", "'{nome: \"Anna\"}'", "'{\"eta\": 16}'", "'[1, 2, 3]'", "'ciao'"]);
    return ['const testo = ' + testo + ';', 'try {', '  const dati = JSON.parse(testo);', '  console.log(dati.nome.toUpperCase());', '  console.log("Fatto");', '} catch (e) {', '  console.log("Errore: " + e.name);',
      ...(fin ? ['} finally {', '  console.log("Fine");'] : []), '}', 'console.log("Ciao");'];
  }
  const a = rnd(6, 20), b = pick([0, 2, 3, 0, 4]);
  return ['function dividi(a, b) {', '  if (b === 0) {', '    throw new Error("divisione per zero");', '  }', '  return a / b;', '}', 'try {', `  console.log(dividi(${a}, ${b}));`, `  console.log(dividi(${b}, ${a}).toFixed(1));`, '} catch (e) {', '  console.log("Attenzione: " + e.message);',
    ...(fin ? ['} finally {', '  console.log("Calcolo finito");'] : []), '}', 'console.log("Ciao");'];
}
function erEsegui(code) { const out = []; try { new Function('console', code.join('\n'))({ log: (...x) => out.push(x.map(String).join(' ')) }); } catch (e) { out.push('Uncaught ' + e.name + ': ' + e.message); } return out; }
function erroriLab(el, label = 'Il percorso dell\'errore') {
  const st = stat(label);
  let code, out, primo, fatto;
  el.innerHTML = `<div class="card erlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro programma</button></div>
   <div class="er-cod"></div><p class="q">Che cosa scrive la console?</p><div class="er-opz"></div><pre class="er-out" hidden></pre><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.erlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Output previsti al primo colpo: ${st.ok} su ${st.tot}`;
  function nuovo() {
    code = erScenario(); out = erEsegui(code); primo = true; fatto = false;
    const g = out.join('\n'), alt = new Set([g]), extra = code.join('\n').includes('JSON') ? 'Fatto' : 'Attenzione: divisione per zero';
    const varianti = [out.filter(x => !/^(Fine|Calcolo finito)$/.test(x)), out.filter(x => x !== 'Ciao'), [...out.filter(x => !/^(Errore|Attenzione)/.test(x)), extra].filter((x, i, a) => a.indexOf(x) === i),
      out.map(x => x.replace(/SyntaxError/, 'TypeError').replace(/^Errore: TypeError$/, 'Errore: SyntaxError')), out.map(x => /^[A-Z]+$/.test(x) ? x.toLowerCase() : x), out.map(x => x === 'Infinity' ? 'Attenzione: divisione per zero' : x), [out[0], 'Ciao']];
    varianti.forEach(v => { if (alt.size < 4 && v.length && v.every(Boolean)) alt.add(v.join('\n')); });
    if (alt.size < 3) alt.add([...out, extra].join('\n'));
    $q('.er-cod').innerHTML = `<ol class="cod">${code.map(l => `<li><code>${escH(l)}</code></li>`).join('')}</ol>`;
    $q('.er-opz').innerHTML = shuffle([...alt]).map(o => `<button class="ex-o" data-o="${escH(o)}"><pre>${escH(o)}</pre></button>`).join('');
    $q('.er-out').hidden = true; $q('.msg').textContent = '';
  }
  function spiega() {
    const t = code.join('\n'), r = [];
    if (/JSON\.parse/.test(t)) { if (out.some(x => /SyntaxError/.test(x))) r.push('Il testo non è JSON valido (in JSON le chiavi e le stringhe vogliono le virgolette doppie): JSON.parse lancia SyntaxError.');
      else if (out.some(x => /TypeError/.test(x))) r.push('Il JSON è valido ma non ha la proprietà nome: dati.nome è undefined e chiamare toUpperCase su undefined lancia TypeError.');
      else r.push('Il JSON è valido e ha la proprietà nome: nessun errore.'); }
    else { if (out.some(x => /Attenzione/.test(x))) r.push('throw lancia l\'errore: le righe dopo nel try vengono saltate e si passa al catch, dove e.message è il testo dell\'errore.'); else r.push('Nessun divisore è zero, quindi nessun throw.'); }
    r.push('Quando c\'è un errore il resto del try viene saltato; il catch prende tutti gli errori; il finally si esegue sempre; dopo il blocco il programma continua.');
    return r.join(' ');
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const o = e.target.closest('.ex-o'); if (!o || fatto) return;
    fatto = true; const g = out.join('\n'), ok = o.dataset.o === g; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    c.querySelectorAll('.ex-o').forEach(b => { b.disabled = true; if (b.dataset.o === g) b.classList.add('giusto'); else if (b === o) b.classList.add('sbagliato'); });
    $q('.er-out').hidden = false; $q('.er-out').textContent = '> console\n' + g;
    const m = $q('.msg'); m.textContent = (ok ? 'Esatto! ' : 'Non proprio. ') + spiega(); m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  });
  up(); nuovo();
}
