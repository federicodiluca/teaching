/* XML (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - alberoLab(el, etichetta): si scrive XML e si vede subito l'albero degli elementi (il parser è quello del browser);
     se il documento non è ben formato si vede dove. Missioni da completare modificando il documento.
   Gli stili sono in assets/giochi.css (sezione "albero XML"). */

/* ---------- l'albero XML ---------- */
const XA_MISSIONI = [
  { nome: 'Chiudete i tag', t: 'Il documento non è ben formato: manca un tag di chiusura. Sistematelo.',
    xml: '<libro>\n  <titolo>Il barone rampante</titolo>\n  <autore>Italo Calvino\n</libro>',
    ok: d => d.documentElement.nodeName === 'libro' && d.querySelector('libro > autore') && d.querySelector('libro > titolo') ? '' : 'Il libro deve avere ancora titolo e autore.',
    sol: '<libro>\n  <titolo>Il barone rampante</titolo>\n  <autore>Italo Calvino</autore>\n</libro>' },
  { nome: 'Maiuscole e minuscole', t: 'XML distingue le maiuscole dalle minuscole: un tag aperto come <code>&lt;Titolo&gt;</code> va chiuso con <code>&lt;/Titolo&gt;</code>. Rendete il documento ben formato usando solo nomi minuscoli.',
    xml: '<libro>\n  <Titolo>Marcovaldo</titolo>\n  <autore>Italo Calvino</autore>\n</libro>',
    ok: d => d.querySelector('libro > titolo') && ![...d.getElementsByTagName('*')].some(e => e.nodeName !== e.nodeName.toLowerCase()) ? '' : 'Usate solo nomi minuscoli: titolo, non Titolo.',
    sol: '<libro>\n  <titolo>Marcovaldo</titolo>\n  <autore>Italo Calvino</autore>\n</libro>' },
  { nome: 'Una radice sola', t: 'Un documento XML ha un solo elemento radice. Racchiudete i due libri in un elemento <code>&lt;biblioteca&gt;</code>.',
    xml: '<libro>\n  <titolo>Il barone rampante</titolo>\n</libro>\n<libro>\n  <titolo>Marcovaldo</titolo>\n</libro>',
    ok: d => d.documentElement.nodeName !== 'biblioteca' ? 'La radice deve essere biblioteca.' : d.querySelectorAll('biblioteca > libro').length !== 2 ? 'Dentro la biblioteca devono esserci i due libri.' : '',
    sol: '<biblioteca>\n  <libro>\n    <titolo>Il barone rampante</titolo>\n  </libro>\n  <libro>\n    <titolo>Marcovaldo</titolo>\n  </libro>\n</biblioteca>' },
  { nome: 'Da elemento ad attributo', t: 'Trasformate l\'elemento <code>&lt;anno&gt;</code> in un attributo <code>anno</code> del libro, con lo stesso valore.',
    xml: '<libro>\n  <titolo>Il barone rampante</titolo>\n  <anno>1957</anno>\n</libro>',
    ok: d => d.querySelector('anno') ? 'L\'elemento anno c\'è ancora: toglietelo.' : d.documentElement.getAttribute('anno') !== '1957' ? 'Il libro deve avere l\'attributo anno="1957".' : '',
    sol: '<libro anno="1957">\n  <titolo>Il barone rampante</titolo>\n</libro>' },
  { nome: 'Le virgolette degli attributi', t: 'Il valore di un attributo va sempre tra virgolette. Correggete il documento.',
    xml: '<libro anno=1957 lingua="it">\n  <titolo>Il barone rampante</titolo>\n</libro>',
    ok: d => d.documentElement.getAttribute('anno') === '1957' && d.documentElement.getAttribute('lingua') === 'it' ? '' : 'Tenete i due attributi: anno 1957 e lingua it.',
    sol: '<libro anno="1957" lingua="it">\n  <titolo>Il barone rampante</titolo>\n</libro>' },
  { nome: 'Caratteri speciali', t: 'Il carattere <code>&amp;</code> non può stare da solo nel testo: va scritto come entità. Fate in modo che il titolo sia «Tom &amp; Jerry».',
    xml: '<cartone>\n  <titolo>Tom & Jerry</titolo>\n</cartone>',
    ok: d => (d.querySelector('titolo') || {}).textContent === 'Tom & Jerry' ? '' : 'Il testo del titolo deve essere Tom & Jerry.',
    sol: '<cartone>\n  <titolo>Tom &amp; Jerry</titolo>\n</cartone>' },
  { nome: 'Tag annidati bene', t: 'I tag vanno chiusi nell\'ordine inverso a quello in cui si aprono. Sistemate l\'annidamento.',
    xml: '<libro>\n  <titolo><b>Il barone</titolo></b>\n</libro>',
    ok: d => d.querySelector('libro > titolo > b') ? '' : 'Il tag b deve stare dentro il titolo.',
    sol: '<libro>\n  <titolo><b>Il barone</b></titolo>\n</libro>' },
  { nome: 'Costruite l\'albero', t: 'Scrivete una <code>&lt;classe&gt;</code> con l\'attributo <code>sezione</code> e almeno tre <code>&lt;studente&gt;</code>, ognuno con <code>&lt;nome&gt;</code> e <code>&lt;cognome&gt;</code>.',
    xml: '<?xml version="1.0" encoding="UTF-8"?>\n<classe sezione="A">\n  <studente>\n    <nome>Anna</nome>\n    <cognome>Rossi</cognome>\n  </studente>\n</classe>',
    ok: d => { const r = d.documentElement, s = d.querySelectorAll('classe > studente');
      return r.nodeName !== 'classe' ? 'La radice deve essere classe.' : !r.hasAttribute('sezione') ? 'Manca l\'attributo sezione.' : s.length < 3 ? `${s.length === 1 ? 'C\'è 1 studente' : `Ci sono ${s.length} studenti`}: ne servono almeno tre.` : [...s].some(x => !x.querySelector(':scope > nome') || !x.querySelector(':scope > cognome')) ? 'Ogni studente deve avere nome e cognome.' : ''; },
    sol: '<?xml version="1.0" encoding="UTF-8"?>\n<classe sezione="A">\n  <studente>\n    <nome>Anna</nome>\n    <cognome>Rossi</cognome>\n  </studente>\n  <studente>\n    <nome>Luca</nome>\n    <cognome>Bianchi</cognome>\n  </studente>\n  <studente>\n    <nome>Sara</nome>\n    <cognome>Verdi</cognome>\n  </studente>\n</classe>' }
];
function xaAnalizza(s) {
  const d = new DOMParser().parseFromString(s, 'application/xml'), pe = d.getElementsByTagName('parsererror')[0];
  if (!pe) return { d };
  const t = pe.textContent, m = t.match(/line (\d+)/i) || t.match(/riga (\d+)/i);
  const det = (pe.querySelector('div') || pe).textContent.replace(/\s+/g, ' ').trim();
  return { err: true, riga: m ? +m[1] : 0, det };
}
function xaAlbero(n) {
  if (n.nodeType === 3) { const t = n.nodeValue.trim(); return t ? `<li class="xa-txt">«${escH(t)}»</li>` : ''; }
  if (n.nodeType === 8) return `<li class="xa-com">&lt;!-- ${escH(n.nodeValue.trim())} --&gt;</li>`;
  if (n.nodeType !== 1) return '';
  const at = [...n.attributes].map(a => `<span class="xa-at">${escH(a.name)} = "${escH(a.value)}"</span>`).join(''), f = [...n.childNodes].map(xaAlbero).join('');
  return `<li><span class="xa-el">${escH(n.nodeName)}</span>${at}${f ? `<ul>${f}</ul>` : ''}</li>`;
}
function alberoLab(el, label = 'L\'albero XML') {
  const st = stat(label), fatte = {};
  let n = 0;
  el.innerHTML = `<div class="card xalab">${turn()}<div class="row"><select class="mt" aria-label="Missione">${XA_MISSIONI.map((m, i) => `<option value="${i}">${i + 1}. ${escH(m.nome)}</option>`).join('')}</select><span class="xa-stato"></span></div>
   <p class="q xa-q"></p><div class="xa-due"><div class="xa-ed"><div class="xa-nr"></div><textarea spellcheck="false" autocapitalize="off" aria-label="Documento XML"></textarea></div><div class="xa-vista"><div class="xa-bf"></div><ul class="xa-tree"></ul></div></div>
   <div class="row"><button class="btn sec" data-a="r">Ricomincia</button><button class="btn sec" data-a="s">Mostra la soluzione</button><button class="btn" data-a="n">Missione successiva ▶</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.xalab'), $q = x => c.querySelector(x), ta = $q('textarea'), sel = $q('.mt');
  const up = () => { $q('.stat').textContent = `Missioni completate: ${Object.values(fatte).filter(x => x === 'ok').length} su ${XA_MISSIONI.length}`; [...sel.options].forEach((o, i) => o.textContent = `${fatte[i] ? '✓ ' : ''}${i + 1}. ${XA_MISSIONI[i].nome}`); };
  function analizza() {
    const M = XA_MISSIONI[n], r = xaAnalizza(ta.value), righe = ta.value.split('\n').length, m = $q('.msg');
    $q('.xa-nr').innerHTML = Array.from({ length: righe }, (_, i) => `<span${r.err && r.riga === i + 1 ? ' class="no"' : ''}>${i + 1}</span>`).join('');
    const bf = $q('.xa-bf');
    if (r.err) { bf.className = 'xa-bf no'; bf.innerHTML = `✗ Non è ben formato${r.riga ? ` (il parser si ferma alla riga ${r.riga})` : ''}<small>Messaggio del parser (in inglese): ${escH(r.det)}</small>`; $q('.xa-tree').innerHTML = ''; c.classList.remove('fatto'); m.textContent = ''; return; }
    bf.className = 'xa-bf ok'; bf.innerHTML = '✓ Ben formato'; $q('.xa-tree').innerHTML = xaAlbero(r.d.documentElement);
    const h = M.ok(r.d);
    if (h) { m.textContent = h; m.style.color = 'var(--mute)'; c.classList.remove('fatto'); return; }
    m.textContent = 'Missione completata!'; m.style.color = 'var(--ok)'; c.classList.add('fatto');
    if (!fatte[n]) { fatte[n] = 'ok'; st.tot++; st.ok++; up(); }
  }
  const scorri = () => { $q('.xa-nr').scrollTop = ta.scrollTop; };
  function carica(i) { n = i; sel.value = i; const M = XA_MISSIONI[n]; $q('.xa-q').innerHTML = M.t; ta.value = M.xml; $q('.xa-stato').textContent = fatte[n] ? '✓ già completata' : ''; analizza(); }
  ta.addEventListener('input', analizza); ta.addEventListener('scroll', scorri);
  ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const a = ta.selectionStart; ta.setRangeText('  ', a, ta.selectionEnd, 'end'); analizza(); } });
  sel.onchange = () => carica(+sel.value);
  c.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'r') carica(n);
    else if (a.dataset.a === 's') { if (!fatte[n]) { fatte[n] = 'vista'; st.tot++; up(); } ta.value = XA_MISSIONI[n].sol; analizza(); }
    else carica((n + 1) % XA_MISSIONI.length);
  });
  up(); carica(0);
}
