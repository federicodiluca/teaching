/* HTML (TPSIT 3): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - browserLab(el, etichetta): una pagina HTML e il browser che la mostra. Data una riga del codice si fa clic su dove
     si vede (scheda, icona, pagina, oppure da nessuna parte); data una parte del browser si fa clic sulla riga che la crea.
   - tagLab(el, etichetta): il testo come il modello, con i tag di blocco e in linea da scegliere.
   - linkLab(el, etichetta): dove porta il link, sull'albero delle cartelle del sito.
   - tabLab(el, etichetta): la tabella con le celle unite, colspan e rowspan da regolare.
   - formLab(el, etichetta): il form dal vivo, che cosa parte verso il server (calcolato con FormData).
   - semLab(el, etichetta): etichetta la pagina, i tag semantici sullo schema di una pagina.
   Gli stili sono in assets/giochi.css (sezione "HTML"). */

const BR_SITI = [
  { dom: 'pizzeria-da-mario.it', tit: 'Pizzeria da Mario', ico: '🍕', icoF: 'pizza.png', h1: 'Pizzeria da Mario', p: 'Aperti tutti i giorni, anche a pranzo.', img: 'forno.jpg', alt: 'Il forno a legna', a: 'Il menù', href: 'menu.html' },
  { dom: 'palestra-olimpia.it', tit: 'Palestra Olimpia', ico: '🏋', icoF: 'peso.png', h1: 'Palestra Olimpia', p: 'Corsi di yoga, pilates e sala pesi.', img: 'sala.jpg', alt: 'La sala attrezzi', a: 'Orari dei corsi', href: 'orari.html' },
  { dom: 'biblioteca-civica.it', tit: 'Biblioteca civica', ico: '📚', icoF: 'libro.png', h1: 'Biblioteca civica', p: 'Prestito libri dal lunedì al sabato.', img: 'scaffali.jpg', alt: 'Gli scaffali', a: 'Il catalogo', href: 'catalogo.html' }
];
/* ogni riga: [codice, dove si vede, spiegazione] */
function brRighe(s) {
  return [
    ['<!DOCTYPE html>', 'no', 'Il DOCTYPE dice al browser che è una pagina HTML5: non si vede.'],
    ['<html lang="it">', 'no', 'lang dice la lingua della pagina, utile per i motori di ricerca e i lettori di schermo: non si vede.'],
    ['<head>', 'no', 'L\'head contiene informazioni per il browser, non contenuti della pagina.'],
    ['  <meta charset="UTF-8">', 'no', 'La codifica serve a mostrare bene le lettere accentate, ma la riga non si vede.'],
    [`  <title>${s.tit}</title>`, 'tit', 'Il title si vede nella linguetta della scheda (e nei risultati di Google), non nella pagina.'],
    [`  <link rel="icon" href="${s.icoF}">`, 'ico', 'La favicon è l\'iconcina nella linguetta della scheda.'],
    ['  <link rel="stylesheet" href="stile.css">', 'no', 'Il foglio di stile cambia l\'aspetto di tutta la pagina, ma la riga in sé non si vede.'],
    ['</head>', 'no', ''], ['<body>', 'no', 'Il body contiene tutto quello che si vede nella pagina.'],
    ['  <!-- intestazione -->', 'no', 'I commenti non vengono mostrati.'],
    [`  <h1>${s.h1}</h1>`, 'h1', 'h1 è il titolo principale, dentro la pagina.'],
    [`  <p>${s.p}</p>`, 'p', 'Il paragrafo si vede nella pagina.'],
    [`  <img src="${s.img}" alt="${s.alt}">`, 'img', 'L\'immagine si vede nella pagina; alt si legge solo se l\'immagine non si carica.'],
    [`  <a href="${s.href}">${s.a}</a>`, 'a', 'Il link si vede nella pagina, sottolineato.'],
    ['</body>', 'no', ''], ['</html>', 'no', '']
  ];
}
const BR_ZONE = { tit: 'il titolo nella scheda', ico: 'l\'icona nella scheda', h1: 'il titolo nella pagina', p: 'il paragrafo', img: 'l\'immagine', a: 'il link', no: 'non si vede' };
function browserLab(el, label = 'Che cosa si vede nel browser?') {
  const st = stat(label);
  let s, R, k, modo, primo, fatto;
  el.innerHTML = `<div class="card brlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra domanda</button></div><p class="q br-q"></p>
   <div class="br-due"><ol class="cod br-cod"></ol><div class="br-win"></div></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.brlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Risposte giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function disegna(seg) {
    $q('.br-cod').innerHTML = R.map((r, i) => `<li data-i="${i}" class="${modo === 'riga' && i === k ? 'on' : ''}${seg && seg.riga === i ? ' ' + seg.cl : ''}"><code>${escH(r[0])}</code></li>`).join('');
    const z = (id, html) => `<span class="br-z br-${id}${modo === 'zona' && R[k][1] === id ? ' on' : ''}${seg && seg.zona === id ? ' ' + seg.cl : ''}" data-z="${id}">${html}</span>`;
    $q('.br-win').innerHTML = `<div class="br-tabs">${z('ico', s.ico)}${z('tit', escH(s.tit))}<i>✕</i></div><div class="br-addr">🔒 ${s.dom}/index.html</div>
      <div class="br-page">${z('h1', `<b>${escH(s.h1)}</b>`)}${z('p', escH(s.p))}${z('img', `<span class="br-foto">🖼 ${escH(s.img)}</span>`)}${z('a', `<u>${escH(s.a)}</u>`)}</div>
      ${modo === 'riga' ? z('no', 'Non si vede: è un\'informazione per il browser') : ''}`;
  }
  function nuovo() {
    s = pick(BR_SITI); R = brRighe(s); modo = Math.random() < 0.6 ? 'riga' : 'zona';
    const cand = R.map((r, i) => i).filter(i => modo === 'zona' ? R[i][1] !== 'no' : R[i][2]);
    k = pick(cand); primo = true; fatto = false;
    $q('.br-q').innerHTML = modo === 'riga' ? 'La riga evidenziata nel codice: dove si vede nel browser? Fate clic sul punto giusto del browser.' : 'La parte evidenziata nel browser: quale riga del codice la crea? Fate clic sulla riga.';
    $q('.msg').textContent = ''; disegna();
  }
  function rispondi(ok, seg) {
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    const m = $q('.msg');
    if (ok) { fatto = true; m.textContent = 'Esatto! ' + R[k][2]; m.style.color = 'var(--ok)'; disegna({ ...seg, cl: 'giusto' }); }
    else { m.textContent = 'No, riprovate. ' + (modo === 'riga' ? `Quella zona è ${BR_ZONE[seg.zona]}.` : 'Quella riga crea un\'altra cosa.'); m.style.color = 'var(--ko)'; disegna({ ...seg, cl: 'sbagliato' }); }
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    if (fatto) return;
    const zz = e.target.closest('[data-z]'), li = e.target.closest('.br-cod li');
    if (modo === 'riga' && zz) rispondi(zz.dataset.z === R[k][1], { zona: zz.dataset.z });
    if (modo === 'zona' && li) rispondi(R[+li.dataset.i][1] === R[k][1], { riga: +li.dataset.i });
  });
  up(); nuovo();
}

/* ---------- il testo come il modello ----------
   tagLab(el, etichetta): a sinistra il modello, a destra la vostra pagina. Per ogni riga si sceglie il tag di blocco
   (h1, h2, h3, p) e per la parte evidenziata il tag in linea (strong, em, mark, sup, sub, del, code). */
const TL_RIGHE = [
  ['La formula dell\'acqua è H', '2', 'O.', 'sub'], ['Einstein ha scritto E = mc', '2', '.', 'sup'], ["L'area del quadrato è l", '2', '.', 'sup'],
  ['Prezzo: ', '10 €', ' 8 €, in offerta.', 'del'], ['Attenzione: ', 'non toccare', ' la pentola calda.', 'strong'], ['La pasta va cotta ', 'al dente', ', come dicono a Napoli.', 'em'],
  ['Per stampare si usa ', 'console.log()', ' in JavaScript.', 'code'], ['', 'Importante', ': portate il libro di testo.', 'mark'], ['L\'anidride carbonica è CO', '2', '.', 'sub'],
  ['Il film è ', 'davvero', ' bello, credetemi.', 'em'], ['Scadenza: ', 'venerdì', ', senza eccezioni.', 'strong'], ['Il comando ', 'git commit', ' salva le modifiche.', 'code']
];
const TL_TITOLI = [['La chimica in cucina', ['Gli ingredienti', 'La cottura', 'I prezzi']], ['Il giornalino della scuola', ['Notizie', 'Avvisi', 'Il cinema']], ['Appunti di informatica', ['I comandi', 'Le formule', 'Le scadenze']]];
const TL_IN = ['nessuno', 'strong', 'em', 'mark', 'sup', 'sub', 'del', 'code'];
function tlHTML(doc, st) {
  return doc.map((r, i) => { const b = st[i].b, x = st[i].x;
    const inner = r.p ? escH(r.p[0]) + (x !== 'nessuno' ? `<${x}>${escH(r.p[1])}</${x}>` : escH(r.p[1])) + escH(r.p[2]) : escH(r.t);
    return `<${b}>${inner}</${b}>`; }).join('');
}
function tlCodice(doc, st) {
  return doc.map((r, i) => { const b = st[i].b, x = st[i].x; const inner = r.p ? r.p[0] + (x !== 'nessuno' ? `<${x}>${r.p[1]}</${x}>` : r.p[1]) + r.p[2] : r.t; return `<${b}>${inner}</${b}>`; });
}
function tagLab(el, label = 'Il testo come il modello') {
  const st = stat(label);
  let doc, ob, mio, clic, diff, primo, fatto;
  el.innerHTML = `<div class="card tllab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro testo</button></div>
   <p class="q">Scegliete per ogni riga il tag di blocco e, per la parte sottolineata a puntini, il tag in linea, finché la vostra pagina non è uguale al modello.</p>
   <div class="tl-righe"></div><div class="tl-due"><div><b>Il modello</b><div class="tl-pag tl-ob"></div></div><div><b>La vostra pagina</b><div class="tl-pag tl-mio"></div></div></div>
   <details class="tl-cod"><summary>Il codice HTML</summary><div class="tl-html"></div></details><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.tllab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Testi ricopiati senza clic a vuoto: ${st.ok} su ${st.tot}`;
  const uguali = () => mio.every((m, i) => m.b === ob[i].b && m.x === ob[i].x);
  function aggiorna() {
    $q('.tl-righe').innerHTML = doc.map((r, i) => `<div class="tl-r"><select data-i="${i}" data-k="b" ${fatto ? 'disabled' : ''}>${['h1', 'h2', 'h3', 'p'].map(t => `<option${mio[i].b === t ? ' selected' : ''}>${t}</option>`).join('')}</select>
      <span class="tl-t">${r.p ? `${escH(r.p[0])}<u>${escH(r.p[1])}</u>${escH(r.p[2])}` : escH(r.t)}</span>${r.p ? `<select data-i="${i}" data-k="x" ${fatto ? 'disabled' : ''}>${TL_IN.map(t => `<option${mio[i].x === t ? ' selected' : ''}>${t}</option>`).join('')}</select>` : ''}</div>`).join('');
    $q('.tl-mio').innerHTML = tlHTML(doc, mio); $q('.tl-html').innerHTML = `<ol class="cod">${tlCodice(doc, mio).map(l => `<li><code>${escH(l)}</code></li>`).join('')}</ol>`;
    if (uguali() && !fatto) { fatto = true; const pulito = clic <= diff; if (primo) { st.tot++; if (pulito) st.ok++; primo = false; up(); }
      const m = $q('.msg'); m.textContent = `Uguale al modello${pulito ? ', senza clic a vuoto' : ` (con ${clic} cambi, ne bastavano ${diff})`}! Aprite il codice HTML per vedere come si scrive.`; m.style.color = 'var(--ok)'; $q('.tl-due').classList.add('ok'); aggiorna(); }
  }
  function nuovo() {
    const [tit, sez] = pick(TL_TITOLI), righe = shuffle(TL_RIGHE); let k = 0;
    doc = [{ t: tit, b: 'h1' }]; ob = [{ b: 'h1', x: 'nessuno' }];
    shuffle(sez).slice(0, 2).forEach((s, n) => { const sotto = n > 0 && Math.random() < 0.5; doc.push({ t: s }); ob.push({ b: sotto ? 'h3' : 'h2', x: 'nessuno' });
      for (let j = 0; j < rnd(1, 2); j++) { const r = righe[k++]; doc.push({ p: r }); ob.push({ b: 'p', x: r[3] }); } });
    mio = doc.map(() => ({ b: 'p', x: 'nessuno' }));
    diff = ob.reduce((n, o, i) => n + (o.b !== mio[i].b) + (o.x !== mio[i].x), 0); clic = 0; primo = true; fatto = false;
    $q('.tl-ob').innerHTML = tlHTML(doc, ob); $q('.msg').textContent = ''; $q('.tl-due').classList.remove('ok'); aggiorna();
  }
  c.addEventListener('change', e => { const s = e.target.closest('.tl-righe select'); if (!s || fatto) return; mio[+s.dataset.i][s.dataset.k] = s.value; clic++; aggiorna(); });
  $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- dove porta il link? ----------
   linkLab(el, etichetta): l'albero delle cartelle di un sito e la pagina in cui ci si trova; dato l'href di un link si
   fa clic sul file di arrivo (o su «stessa pagina», «sito esterno», «posta»). Il percorso lo risolve il browser con new URL. */
const LK_FILE = ['index.html', 'contatti.html', 'img/logo.png', 'notizie/index.html', 'notizie/gita.html', 'notizie/foto/panorama.jpg', 'corsi/informatica.html', 'corsi/inglese.html'];
function lkRel(da, a) {
  const d = da.split('/').slice(0, -1), t = a.split('/'); let i = 0;
  while (i < d.length && i < t.length - 1 && d[i] === t[i]) i++;
  return '../'.repeat(d.length - i) + t.slice(i).join('/');
}
function linkLab(el, label = 'Dove porta il link?') {
  const st = stat(label);
  let da, href, giusta, primo, fatto;
  el.innerHTML = `<div class="card lklab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro link</button></div>
   <p class="q lk-q"></p><div class="lk-due"><div class="lk-albero"></div><div class="lk-spec"><button class="btn sec" data-d="#">Un punto della stessa pagina</button><button class="btn sec" data-d="ext">Un altro sito</button><button class="btn sec" data-d="mail">Il programma di posta</button></div></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.lklab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Link giusti al primo colpo: ${st.ok} su ${st.tot}`;
  function albero(seg) {
    const righe = [['sito/', 0, null]], vis = new Set();
    LK_FILE.forEach(f => { const p = f.split('/'); p.slice(0, -1).forEach((dir, i) => { const k = p.slice(0, i + 1).join('/'); if (!vis.has(k)) { vis.add(k); righe.push([dir + '/', i + 1, null]); } }); righe.push([p[p.length - 1], p.length, f]); });
    righe.sort((a, b) => 0);
    $q('.lk-albero').innerHTML = righe.map(([n, l, f]) => f ? `<button class="lk-f${f === da ? ' qui' : ''}${seg && seg.f === f ? ' ' + seg.cl : ''}" data-d="${f}" style="padding-left:${8 + l * 18}px">${/\.html$/.test(f) ? '📄' : '🖼'} ${escH(n)}${f === da ? ' <i>← siete qui</i>' : ''}</button>` : `<div class="lk-dir" style="padding-left:${8 + l * 18}px">📁 ${escH(n)}</div>`).join('');
  }
  function nuovo() {
    da = pick(LK_FILE.filter(f => f.endsWith('.html'))); const r = Math.random(); let a;
    if (r < 0.1) { href = pick(['#orari', '#programma', '#contatti']); giusta = '#'; }
    else if (r < 0.18) { href = pick(['https://www.google.it', 'https://it.wikipedia.org/wiki/HTML']); giusta = 'ext'; }
    else if (r < 0.24) { href = 'mailto:segreteria@scuola.it'; giusta = 'mail'; }
    else { a = pick(LK_FILE.filter(f => f !== da)); const forma = Math.random();
      href = forma < 0.15 ? '/' + a : forma < 0.25 && !lkRel(da, a).startsWith('.') ? './' + lkRel(da, a) : lkRel(da, a);
      if (Math.random() < 0.15 && a.endsWith('.html')) href += '#orari';
      giusta = new URL(href, 'https://sito.it/' + da).pathname.slice(1); }
    primo = true; fatto = false;
    $q('.lk-q').innerHTML = `Siete nella pagina <code>${da}</code> e fate clic sul link <code>&lt;a href="${escH(href)}"&gt;</code>. Dove arrivate?`;
    $q('.msg').textContent = ''; albero();
  }
  function spiega() {
    if (giusta === '#') return 'Un href che comincia con # porta a un elemento della stessa pagina con quell\'id.';
    if (giusta === 'ext') return 'Un URL assoluto, con il protocollo https://, porta a un altro sito.';
    if (giusta === 'mail') return 'mailto: apre il programma di posta con l\'indirizzo già scritto.';
    const pezzi = href.replace(/#.*/, '');
    if (pezzi.startsWith('/')) return `Lo / iniziale fa partire il percorso dalla radice del sito: si arriva a ${giusta}.`;
    const su = (pezzi.match(/\.\.\//g) || []).length;
    return `Si parte dalla cartella della pagina attuale${su ? `, ogni ../ sale di una cartella (qui ${su})` : ''}, poi si scende nel percorso: si arriva a ${giusta}${href.includes('#') ? ', al punto con id="orari"' : ''}.`;
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('[data-d]'); if (!b || fatto) return;
    const ok = b.dataset.d === giusta; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    const m = $q('.msg');
    if (ok) { fatto = true; m.textContent = 'Esatto! ' + spiega(); m.style.color = 'var(--ok)'; if (b.classList.contains('lk-f')) albero({ f: giusta, cl: 'giusto' }); }
    else { m.textContent = 'No, riprovate.'; m.style.color = 'var(--ko)'; if (b.classList.contains('lk-f')) albero({ f: b.dataset.d, cl: 'sbagliato' }); }
  });
  up(); nuovo();
}

/* ---------- la tabella con le celle unite ----------
   tabLab(el, etichetta): il modello è una tabella con colspan e rowspan; nella vostra si seleziona una cella e si
   cambiano colspan e rowspan, le celle coperte spariscono. Accanto il codice HTML dal vivo. */
const TB_MODELLI = [
  { r: 3, c: 4, sp: { '0,0': [1, 4] }, t: { '0,0': 'Orario di lunedì', '1,0': '8:00', '1,1': 'Italiano', '1,2': 'Storia', '1,3': 'Inglese', '2,0': '9:00', '2,1': 'Matematica', '2,2': 'Fisica', '2,3': 'Arte' } },
  { r: 3, c: 3, sp: { '1,0': [2, 1] }, t: { '0,0': 'Reparto', '0,1': 'Nome', '0,2': 'Ruolo', '1,0': 'Vendite', '1,1': 'Anna', '1,2': 'Responsabile', '2,1': 'Luca', '2,2': 'Venditore' } },
  { r: 4, c: 3, sp: { '0,0': [1, 3], '2,0': [2, 1] }, t: { '0,0': 'Risultati del torneo', '1,0': 'Girone', '1,1': 'Squadra', '1,2': 'Punti', '2,0': 'A', '2,1': 'Leoni', '2,2': '9', '3,1': 'Tigri', '3,2': '6' } },
  { r: 3, c: 4, sp: { '0,1': [1, 3], '0,0': [2, 1] }, t: { '0,0': 'Studente', '0,1': 'Voti del trimestre', '1,1': 'Ita', '1,2': 'Mat', '1,3': 'Inf', '2,0': 'Anna', '2,1': '7', '2,2': '8', '2,3': '9' } },
  { r: 4, c: 4, sp: { '0,0': [1, 4], '1,3': [3, 1] }, t: { '0,0': 'Listino', '1,0': 'Pizza', '1,1': 'Media', '1,2': '6 €', '1,3': 'Bibita inclusa', '2,0': 'Pizza', '2,1': 'Grande', '2,2': '9 €', '3,0': 'Calzone', '3,1': 'Unica', '3,2': '8 €' } }
];
function tbCoperte(M, sp) { const cop = new Set(); Object.entries(sp).forEach(([k, [rs, cs]]) => { const [r, c] = k.split(',').map(Number); for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) if (i || j) cop.add(`${r + i},${c + j}`); }); return cop; }
function tbRighe(M, sp, sel, testi) {
  const cop = tbCoperte(M, sp), out = [];
  for (let r = 0; r < M.r; r++) { const celle = []; for (let c = 0; c < M.c; c++) { const k = `${r},${c}`; if (cop.has(k)) continue; const [rs, cs] = sp[k] || [1, 1]; celle.push({ k, rs, cs, t: testi[k] || '' }); } out.push(celle); }
  return out;
}
function tabLab(el, label = 'La tabella con le celle unite') {
  const st = stat(label);
  let M, sp, sel, clic, diff, primo, fatto;
  el.innerHTML = `<div class="card tblab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra tabella</button></div>
   <p class="q">Selezionate una cella della vostra tabella, poi allargatela con colspan (verso destra) o rowspan (verso il basso) finché non è uguale al modello.</p>
   <div class="tb-due"><div><b>Il modello</b><div class="tb-ob"></div></div><div><b>La vostra tabella</b><div class="tb-mio"></div>
   <div class="row tb-cmd"><span>colspan</span><button class="btn sec" data-d="c-">−</button><button class="btn sec" data-d="c+">+</button><span>rowspan</span><button class="btn sec" data-d="r-">−</button><button class="btn sec" data-d="r+">+</button></div></div></div>
   <details class="tb-cod" open><summary>Il codice HTML</summary><div class="tb-html"></div></details><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.tblab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Tabelle giuste senza clic a vuoto: ${st.ok} su ${st.tot}`;
  const tab = (righe, sel) => `<table class="tb-t">${righe.map(r => `<tr>${r.map(x => `<td data-k="${x.k}"${x.rs > 1 ? ` rowspan="${x.rs}"` : ''}${x.cs > 1 ? ` colspan="${x.cs}"` : ''} class="${sel === x.k ? 'sel' : ''}">${escH(x.t)}</td>`).join('')}</tr>`).join('')}</table>`;
  const chiave = s => Object.entries(s).filter(([, v]) => v[0] > 1 || v[1] > 1).map(([k, v]) => k + ':' + v).sort().join(';');
  function aggiorna() {
    const righe = tbRighe(M, sp, sel, M.t);
    $q('.tb-mio').innerHTML = tab(righe, sel);
    $q('.tb-html').innerHTML = `<ol class="cod">${['<table>', ...righe.flatMap(r => ['  <tr>', ...r.map(x => `    <td${x.rs > 1 ? ` rowspan="${x.rs}"` : ''}${x.cs > 1 ? ` colspan="${x.cs}"` : ''}>${x.t}</td>`), '  </tr>']), '</table>'].map(l => `<li><code>${escH(l)}</code></li>`).join('')}</ol>`;
    if (chiave(sp) === chiave(M.sp) && !fatto) { fatto = true; const pulito = clic <= diff; if (primo) { st.tot++; if (pulito) st.ok++; primo = false; up(); }
      const m = $q('.msg'); m.textContent = `Uguale al modello${pulito ? ', senza clic a vuoto' : ` (con ${clic} clic, ne bastavano ${diff})`}! Nel codice alcune righe hanno meno td: le celle coperte da una cella unita non si scrivono.`; m.style.color = 'var(--ok)'; }
  }
  function nuovo() {
    M = pick(TB_MODELLI); sp = {}; sel = null; clic = 0; primo = true; fatto = false;
    diff = Object.values(M.sp).reduce((n, [rs, cs]) => n + rs - 1 + cs - 1, 0);
    $q('.tb-ob').innerHTML = tab(tbRighe(M, M.sp, null, M.t), null); $q('.msg').textContent = ''; aggiorna();
  }
  function cambia(d) {
    const m = $q('.msg');
    if (!sel) { m.textContent = 'Prima selezionate una cella della vostra tabella.'; m.style.color = 'var(--mute)'; return; }
    const [r, cc] = sel.split(',').map(Number), [rs, cs] = sp[sel] || [1, 1], nrs = rs + (d === 'r+') - (d === 'r-'), ncs = cs + (d === 'c+') - (d === 'c-');
    if (nrs < 1 || ncs < 1) return;
    if (r + nrs > M.r || cc + ncs > M.c) { m.textContent = 'La cella uscirebbe dalla tabella.'; m.style.color = 'var(--ko)'; return; }
    const prova = { ...sp, [sel]: [nrs, ncs] }; const cop = tbCoperte(M, Object.fromEntries(Object.entries(prova).filter(([k]) => k !== sel)));
    for (let i = 0; i < nrs; i++) for (let j = 0; j < ncs; j++) { const k = `${r + i},${cc + j}`; if (cop.has(k) || (k !== sel && prova[k] && (prova[k][0] > 1 || prova[k][1] > 1))) { m.textContent = 'Così si sovrappone a un\'altra cella unita.'; m.style.color = 'var(--ko)'; return; } }
    sp = prova; clic++; m.textContent = ''; aggiorna();
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo(); if (fatto) return;
    const td = e.target.closest('.tb-mio td'); if (td) { sel = td.dataset.k; aggiorna(); return; }
    const b = e.target.closest('[data-d]'); if (b) cambia(b.dataset.d);
  });
  up(); nuovo();
}

/* ---------- il form dal vivo ----------
   formLab(el, etichetta): un form vero, già compilato, con method get o post. Si prevede che cosa parte verso il server,
   poi «Invia» mostra la richiesta: la calcola il browser con FormData, quindi valgono le regole vere
   (senza name non si invia, checkbox non spuntata e campi disabled non si inviano, spazi codificati con +). */
const FM_CAMPI = [
  () => ({ h: `<label>Nome <input name="nome" value="${pick(['Anna', 'Luca', 'Sara'])}"></label>`, t: 'nome' }),
  () => ({ h: `<label>Cognome <input name="cognome" value="${pick(['De Luca', 'Rossi', 'Di Marco'])}"></label>`, t: 'cognome' }),
  () => ({ h: `<label>Email <input type="email" id="email" value="anna@scuola.it"></label>`, t: 'senza name', trap: 'email=anna%40scuola.it' }),
  () => ({ h: `<label>Classe <select name="classe">${['3A', '3B', '3C'].map((x, i) => `<option${i === 1 ? ' selected' : ''}>${x}</option>`).join('')}</select></label>`, t: 'select' }),
  () => { const on = Math.random() < 0.5; return { h: `<label><input type="checkbox" name="newsletter" value="si"${on ? ' checked' : ''}> Voglio la newsletter</label>`, t: 'checkbox', trap: on ? null : 'newsletter=si' }; },
  () => ({ h: `<span>Turno: <label><input type="radio" name="turno" value="mattina"> mattina</label> <label><input type="radio" name="turno" value="pomeriggio" checked> pomeriggio</label></span>`, t: 'radio', trap: 'turno=mattina' }),
  () => ({ h: `<label>Scuola <input name="scuola" value="ITIS Gobetti" disabled></label>`, t: 'disabled', trap: 'scuola=ITIS+Gobetti' }),
  () => ({ h: `<input type="hidden" name="corso" value="tpsit">`, t: 'hidden' }),
  () => ({ h: `<label>Età <input type="number" name="eta" value="${rnd(15, 19)}"></label>`, t: 'number' })
];
function formLab(el, label = 'Il form dal vivo') {
  const st = stat(label);
  let metodo, campi, giusta, primo, fatto;
  el.innerHTML = `<div class="card fmolab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro form</button></div>
   <div class="fmo-due"><div><div class="fmo-cod"></div></div><div><b>Nel browser</b><div class="fmo-win"></div></div></div>
   <p class="q fmo-q"></p><div class="fmo-opz"></div><div class="fmo-net" hidden></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.fmolab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Richieste previste al primo colpo: ${st.ok} su ${st.tot}`;
  const richiesta = () => new URLSearchParams(new FormData($q('.fmo-win form'))).toString();
  const testo = q => metodo === 'get' ? `GET /iscrizione.php${q ? '?' + q : ''}` : `POST /iscrizione.php\n\n${q || '(corpo vuoto)'}`;
  function nuovo() {
    metodo = pick(['get', 'post']); const scelti = shuffle(FM_CAMPI).slice(0, rnd(3, 4)).map(f => f());
    if (!scelti.some(x => x.trap)) scelti[0] = FM_CAMPI[pick([2, 6])]();
    campi = scelti; primo = true; fatto = false;
    const corpo = campi.map(x => '  ' + x.h).join('\n');
    const codice = `<form action="iscrizione.php" method="${metodo}">\n${corpo}\n  <button>Invia</button>\n</form>`;
    $q('.fmo-cod').innerHTML = `<ol class="cod">${codice.split('\n').map(l => `<li><code>${escH(l)}</code></li>`).join('')}</ol>`;
    $q('.fmo-win').innerHTML = `<form action="iscrizione.php" method="${metodo}" novalidate>${campi.map(x => `<div>${x.h}</div>`).join('')}<div><button class="fmo-invia">Invia</button></div></form>`;
    giusta = richiesta();
    const alt = new Set([giusta]);
    campi.filter(x => x.trap).forEach(x => { const p = new URLSearchParams(giusta); const [k, v] = x.trap.split('='); if (x.t === 'radio') p.set(k, decodeURIComponent(v)); else p.append(k, decodeURIComponent(v.replace(/\+/g, ' '))); alt.add(p.toString()); });
    alt.add(giusta.replace(/\+/g, '%20')); alt.add(giusta.replace(/\+/g, ' '));
    const tutte = new URLSearchParams(giusta); campi.filter(x => x.trap).forEach(x => { const [k, v] = x.trap.split('='); if (!tutte.has(k)) tutte.append(k, decodeURIComponent(v.replace(/\+/g, ' '))); }); alt.add(tutte.toString());
    const pp = [...new URLSearchParams(giusta)];
    if (pp.length > 1) alt.add(new URLSearchParams(pp.slice(1)).toString());
    alt.add(new URLSearchParams(pp.map(([k, v]) => [k[0].toUpperCase() + k.slice(1), v])).toString());
    const opz = shuffle([...alt].filter((x, i, a) => a.indexOf(x) === i)).slice(0, 4); if (!opz.includes(giusta)) opz[0] = giusta;
    $q('.fmo-q').innerHTML = `Premendo «Invia» con questi valori, che cosa parte verso il server? (method="${metodo}")`;
    $q('.fmo-opz').innerHTML = shuffle(opz).map(o => `<button class="ex-o" data-o="${escH(o)}"><pre>${escH(testo(o))}</pre></button>`).join('');
    $q('.fmo-net').hidden = true; $q('.msg').textContent = '';
  }
  function invia() {
    const q = richiesta();
    $q('.fmo-net').hidden = false;
    $q('.fmo-net').innerHTML = `<b>Richiesta inviata</b><pre>${escH(testo(q))}</pre><small>${metodo === 'get' ? 'Con GET i dati sono nell\'URL, visibili nella barra degli indirizzi e nella cronologia.' : 'Con POST i dati viaggiano nel corpo della richiesta, non nell\'URL.'} Cambiate i valori del form e premete di nuovo «Invia» per vedere che cosa cambia.</small>`;
  }
  c.addEventListener('submit', e => { e.preventDefault(); invia(); });
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const o = e.target.closest('.ex-o'); if (!o || fatto) return;
    fatto = true; const ok = o.dataset.o === giusta; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    c.querySelectorAll('.ex-o').forEach(b => { b.disabled = true; if (b.dataset.o === giusta) b.classList.add('giusto'); else if (b === o) b.classList.add('sbagliato'); });
    const nomi = { 'senza name': 'un campo senza name non viene inviato (id non basta)', checkbox: 'una checkbox si invia solo se è spuntata', radio: 'dei radio con lo stesso name si invia solo quello scelto', disabled: 'un campo disabled non viene inviato', hidden: 'un campo hidden si invia anche se non si vede' };
    const regole = [...new Set(campi.map(x => nomi[x.t]).filter(Boolean))];
    const m = $q('.msg'); m.textContent = (ok ? 'Esatto! ' : 'Non proprio. ') + 'Si inviano le coppie name=valore' + (regole.length ? '; ' + regole.join('; ') : '') + '. Gli spazi diventano + e i caratteri speciali si codificano. Premete «Invia» nel form per vedere la richiesta.';
    m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  });
  up(); nuovo();
}

/* ---------- etichetta la pagina ----------
   semLab(el, etichetta): lo schema di una pagina con le sue zone; si fa clic su una zona e poi sul tag semantico giusto.
   Alla fine si vede lo scheletro HTML. */
const SEM_TAG = ['header', 'nav', 'main', 'article', 'section', 'aside', 'footer'];
const SEM_PAGINE = [
  { tit: 'Il giornale della scuola', zone: [
    ['header', 'Logo e nome del giornale', 'a / 1 / 2 / 3'], ['nav', 'Menu: Home · Sport · Cultura · Contatti', '2 / 1 / 3 / 3'],
    ['main', '', '3 / 1 / 6 / 2', [['article', 'Articolo: «Vinto il torneo di basket»'], ['article', 'Articolo: «La gita a Torino»']]],
    ['aside', 'Box laterale: articoli più letti', '3 / 2 / 6 / 3'], ['footer', 'Copyright, indirizzo della scuola', '6 / 1 / 7 / 3']] },
  { tit: 'Il sito di un ristorante', zone: [
    ['header', 'Nome del ristorante e foto', 'a'], ['nav', 'Menu: Chi siamo · Il menù · Prenota', 'b'],
    ['main', '', 'c', [['section', 'Sezione «Antipasti»'], ['section', 'Sezione «Primi piatti»']]],
    ['aside', 'Box: orari di apertura', 'd'], ['footer', 'Telefono, partita IVA, social', 'e']] },
  { tit: 'Un blog di viaggi', zone: [
    ['header', 'Titolo del blog', 'a'], ['nav', 'Menu: Europa · Asia · Chi sono', 'b'],
    ['main', '', 'c', [['article', 'Post: «Una settimana a Lisbona»']]], ['aside', 'Box: chi sono, con la foto', 'd'], ['footer', 'Contatti e privacy', 'e']] }
];
function semLab(el, label = 'Etichetta la pagina') {
  const st = stat(label);
  let P, Z, scelte, sel, primo, fatto;
  el.innerHTML = `<div class="card semlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra pagina</button></div>
   <p class="q">Fate clic su una zona della pagina, poi sul tag semantico giusto. Quando avete etichettato tutto, verificate.</p>
   <div class="sem-tag">${SEM_TAG.map(t => `<button class="btn sec" data-tag="${t}">&lt;${t}&gt;</button>`).join('')}</div>
   <div class="sem-pag"></div><div class="row"><button class="btn" data-a="v">Verifica</button></div><div class="sem-cod"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.semlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Pagine giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function disegna(esito) {
    const z = (i, cls) => `<div class="sem-z ${cls}${sel === i ? ' sel' : ''}${esito ? (scelte[i] === Z[i].tag ? ' giusto' : ' sbagliato') : ''}" data-z="${i}"><span class="sem-et">${scelte[i] ? '&lt;' + scelte[i] + '&gt;' : '?'}</span>${escH(Z[i].txt)}`;
    let h = '';
    P.zone.forEach(([tag, txt, , figli]) => {
      const i = Z.findIndex(x => x.txt === txt && x.tag === tag);
      if (figli) { h += `${z(i, 'sem-main')}<div class="sem-figli">${figli.map(([, t]) => { const j = Z.findIndex(x => x.txt === t); return z(j, 'sem-fig') + '</div>'; }).join('')}</div></div>`; }
      else h += z(i, 'sem-' + tag) + '</div>';
    });
    $q('.sem-pag').innerHTML = `<div class="sem-grid">${h}</div>`;
  }
  function nuovo() {
    P = pick(SEM_PAGINE); Z = [];
    P.zone.forEach(([tag, txt, , figli]) => { Z.push({ tag, txt }); (figli || []).forEach(([t, x]) => Z.push({ tag: t, txt: x })); });
    scelte = Z.map(() => null); sel = 0; primo = true; fatto = false; $q('.msg').textContent = ''; $q('.sem-cod').innerHTML = ''; disegna();
  }
  function scheletro() {
    const r = ['<body>']; P.zone.forEach(([tag, txt, , figli]) => { if (figli) { r.push(`  <${tag}>`); figli.forEach(([t, x]) => r.push(`    <${t}>${x.replace(/^[^:]*: /, '')}</${t}>`)); r.push(`  </${tag}>`); } else r.push(`  <${tag}>${txt}</${tag}>`); }); r.push('</body>');
    return `<ol class="cod">${r.map(l => `<li><code>${escH(l)}</code></li>`).join('')}</ol>`;
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo(); if (fatto) return;
    const z = e.target.closest('[data-z]'); if (z) { e.stopPropagation(); sel = +z.dataset.z; disegna(); return; }
    const t = e.target.closest('[data-tag]'); if (t && sel !== null) { scelte[sel] = t.dataset.tag; const prossima = scelte.findIndex(x => !x); sel = prossima >= 0 ? prossima : sel; disegna(); return; }
    if (e.target.closest('[data-a=v]')) {
      const m = $q('.msg'); if (scelte.some(x => !x)) { m.textContent = 'Etichettate prima tutte le zone.'; m.style.color = 'var(--mute)'; return; }
      const giuste = scelte.filter((x, i) => x === Z[i].tag).length, ok = giuste === Z.length;
      if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
      disegna(true);
      if (ok) { fatto = true; m.textContent = 'Esatto! header e footer per testata e piè di pagina, nav per il menu, main per il contenuto principale (uno solo per pagina), article per contenuti che stanno in piedi da soli, section per le parti di un tutto, aside per i contenuti a lato.'; m.style.color = 'var(--ok)'; $q('.sem-cod').innerHTML = '<b>Lo scheletro HTML</b>' + scheletro(); }
      else { m.textContent = `${Z.length - giuste} zon${Z.length - giuste === 1 ? 'a è sbagliata' : 'e sono sbagliate'} (in rosso): correggetele e verificate di nuovo.`; m.style.color = 'var(--ko)'; }
    }
  });
  up(); nuovo();
}
