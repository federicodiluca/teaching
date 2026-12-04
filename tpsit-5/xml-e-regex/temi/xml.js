/* XML (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - alberoLab(el, etichetta): si scrive XML e si vede subito l'albero degli elementi (il parser è quello del browser);
     se il documento non è ben formato si vede dove. Missioni da completare modificando il documento.
   - schemaLab(el, etichetta): il validatore, uno schema disegnato come albero e un documento da rendere valido.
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

/* ---------- il validatore XML Schema ----------
   schemaLab(el, etichetta): uno schema (disegnato come albero e scritto in XSD) e un documento da correggere finché
   non è valido. Il validatore copre un sottoinsieme di XSD: sequence, minOccurs/maxOccurs, attributi, tipi semplici
   (string, integer, decimal, date) e intervalli minInclusive/maxInclusive. */
const XS_SCHEMI = {
  studente: { n: 'studente', at: [['matricola', 'xs:integer', 1]], seq: [{ n: 'nome', t: 'xs:string' }, { n: 'cognome', t: 'xs:string' }, { n: 'nascita', t: 'xs:date' }, { n: 'voto', t: 'xs:integer', min: 0, max: Infinity, da: 1, a: 10 }] },
  biblioteca: { n: 'biblioteca', seq: [{ n: 'libro', min: 1, max: Infinity, at: [['isbn', 'xs:string', 1]], seq: [{ n: 'titolo', t: 'xs:string' }, { n: 'autore', t: 'xs:string', min: 1, max: 3 }, { n: 'anno', t: 'xs:integer', min: 0 }, { n: 'prezzo', t: 'xs:decimal' }] }] }
};
const XS_ST = '<studente matricola="1024">\n  <nome>Anna</nome>\n  <cognome>Rossi</cognome>\n  <nascita>2008-03-12</nascita>\n  <voto>8</voto>\n  <voto>7</voto>\n</studente>';
const XS_MISSIONI = [
  { nome: 'Manca qualcosa', s: 'studente', t: 'Il documento non è valido: guardate lo schema e aggiungete l\'elemento che manca (il cognome è Rossi).', xml: XS_ST.replace('  <cognome>Rossi</cognome>\n', ''), sol: XS_ST },
  { nome: 'L\'ordine conta', s: 'studente', t: 'In una <code>xs:sequence</code> gli elementi devono comparire nell\'ordine dello schema.', xml: XS_ST.replace('  <nome>Anna</nome>\n  <cognome>Rossi</cognome>', '  <cognome>Rossi</cognome>\n  <nome>Anna</nome>'), sol: XS_ST },
  { nome: 'Il formato delle date', s: 'studente', t: 'Il tipo <code>xs:date</code> vuole le date nel formato AAAA-MM-GG. Lo studente è nato il 12 marzo 2008.', xml: XS_ST.replace('2008-03-12', '12/03/2008'), sol: XS_ST },
  { nome: 'Fuori intervallo', s: 'studente', t: 'Lo schema limita il voto tra 1 e 10. Correggete il voto sbagliato con 10, senza togliere voti.', xml: XS_ST.replace('<voto>7</voto>', '<voto>11</voto>'), sol: XS_ST.replace('<voto>7</voto>', '<voto>10</voto>'), ok: d => d.querySelectorAll('voto').length === 2 ? '' : 'Lasciate i due voti.' },
  { nome: 'L\'attributo obbligatorio', s: 'studente', t: 'L\'attributo <code>matricola</code> è obbligatorio (<code>use="required"</code>) ed è un intero. Sistemate il documento: la matricola è 1024.', xml: XS_ST.replace(' matricola="1024"', ' matricola="A1024"'), sol: XS_ST },
  { nome: 'Un elemento in più', s: 'studente', t: 'Lo schema non prevede l\'elemento <code>email</code>: un documento valido contiene solo gli elementi dichiarati.', xml: XS_ST.replace('  <nascita>', '  <email>anna@scuola.it</email>\n  <nascita>'), sol: XS_ST },
  { nome: 'Troppi autori', s: 'biblioteca', t: 'Per ogni libro lo schema ammette al massimo tre autori (<code>maxOccurs="3"</code>). Togliete l\'autore di troppo.',
    xml: '<biblioteca>\n  <libro isbn="978-88-04">\n    <titolo>Racconti a più mani</titolo>\n    <autore>Rossi</autore>\n    <autore>Bianchi</autore>\n    <autore>Verdi</autore>\n    <autore>Neri</autore>\n    <prezzo>15.90</prezzo>\n  </libro>\n</biblioteca>',
    sol: '<biblioteca>\n  <libro isbn="978-88-04">\n    <titolo>Racconti a più mani</titolo>\n    <autore>Rossi</autore>\n    <autore>Bianchi</autore>\n    <autore>Verdi</autore>\n    <prezzo>15.90</prezzo>\n  </libro>\n</biblioteca>' },
  { nome: 'Il punto decimale', s: 'biblioteca', t: 'In <code>xs:decimal</code> la parte decimale si separa con il punto, non con la virgola. E l\'anno è facoltativo (<code>minOccurs="0"</code>).',
    xml: '<biblioteca>\n  <libro isbn="978-88-06">\n    <titolo>Marcovaldo</titolo>\n    <autore>Italo Calvino</autore>\n    <anno>1963</anno>\n    <prezzo>12,50</prezzo>\n  </libro>\n</biblioteca>',
    sol: '<biblioteca>\n  <libro isbn="978-88-06">\n    <titolo>Marcovaldo</titolo>\n    <autore>Italo Calvino</autore>\n    <anno>1963</anno>\n    <prezzo>12.50</prezzo>\n  </libro>\n</biblioteca>' },
  { nome: 'Almeno un libro', s: 'biblioteca', t: 'La biblioteca deve contenere almeno un libro (<code>minOccurs="1"</code>). Scrivetene uno valido: isbn, titolo, un autore e il prezzo.',
    xml: '<biblioteca>\n</biblioteca>', sol: '<biblioteca>\n  <libro isbn="978-88-07">\n    <titolo>Il barone rampante</titolo>\n    <autore>Italo Calvino</autore>\n    <prezzo>11.00</prezzo>\n  </libro>\n</biblioteca>' }
];
const xsMin = d => d.min ?? 1, xsMax = d => d.max ?? 1, xsOcc = d => `${xsMin(d)}..${xsMax(d) === Infinity ? '∞' : xsMax(d)}`;
function xsTipo(t, v, d) {
  if (t === 'xs:integer' && !/^[+-]?\d+$/.test(v)) return `«${v}» non è un xs:integer`;
  if (t === 'xs:decimal' && !/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(v)) return `«${v}» non è un xs:decimal`;
  if (t === 'xs:date') { const m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/), dt = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
    if (!m || dt.getUTCMonth() !== m[2] - 1 || dt.getUTCDate() !== +m[3]) return `«${v}» non è un xs:date (AAAA-MM-GG)`; }
  if (d && d.da !== undefined && (+v < d.da || +v > d.a)) return `${v} è fuori dall'intervallo ${d.da}..${d.a}`;
  return '';
}
function xsValida(el, d, id = d.n) {
  for (const [a, t, req] of d.at || []) { if (!el.hasAttribute(a)) { if (req) return { id, msg: `Manca l'attributo obbligatorio ${a} in <${d.n}>.` }; continue; }
    const e = xsTipo(t, el.getAttribute(a)); if (e) return { id, msg: `Attributo ${a}: ${e}.` }; }
  for (const a of el.attributes) if (!(d.at || []).some(x => x[0] === a.name)) return { id, msg: `L'attributo ${a.name} non è dichiarato per <${d.n}>.` };
  if (!d.seq) { if (el.children.length) return { id, msg: `<${d.n}> ha un tipo semplice: non può contenere altri elementi.` }; const e = xsTipo(d.t, el.textContent.trim(), d); return e ? { id, msg: `<${d.n}>: ${e}.` } : null; }
  if ([...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) return { id, msg: `<${d.n}> contiene testo, ma lo schema prevede solo elementi.` };
  const ch = [...el.children]; let i = 0;
  for (const s of d.seq) {
    const sid = id + '/' + s.n; let k = 0;
    while (i < ch.length && ch[i].nodeName === s.n && k < xsMax(s)) { const r = xsValida(ch[i], s, sid); if (r) return r; k++; i++; }
    if (k < xsMin(s) && ch[i] && !d.seq.some(x => x.n === ch[i].nodeName)) return { id, msg: `<${ch[i].nodeName}> non è dichiarato nello schema dentro <${d.n}>.` };
    if (k < xsMin(s)) return { id: sid, msg: ch[i] ? `Dentro <${d.n}> qui ci vuole <${s.n}>, ma c'è <${ch[i].nodeName}>.` : `Dentro <${d.n}> manca <${s.n}>.` };
    if (i < ch.length && ch[i].nodeName === s.n) return { id: sid, msg: `Troppi <${s.n}> dentro <${d.n}>: al massimo ${xsMax(s)}.` };
  }
  if (i < ch.length) { const a = d.seq.some(s => s.n === ch[i].nodeName); return { id, msg: a ? `<${ch[i].nodeName}> è fuori posto dentro <${d.n}>: rispettate l'ordine della sequenza.` : `<${ch[i].nodeName}> non è dichiarato nello schema dentro <${d.n}>.` }; }
  return null;
}
function xsXsd(d, r = 0) {
  const p = '  '.repeat(r), occ = (xsMin(d) !== 1 ? ` minOccurs="${xsMin(d)}"` : '') + (xsMax(d) !== 1 ? ` maxOccurs="${xsMax(d) === Infinity ? 'unbounded' : xsMax(d)}"` : '');
  if (!d.seq && !d.at) { if (d.da === undefined) return `${p}<xs:element name="${d.n}" type="${d.t}"${occ}/>`;
    return `${p}<xs:element name="${d.n}"${occ}>\n${p}  <xs:simpleType>\n${p}    <xs:restriction base="${d.t}">\n${p}      <xs:minInclusive value="${d.da}"/>\n${p}      <xs:maxInclusive value="${d.a}"/>\n${p}    </xs:restriction>\n${p}  </xs:simpleType>\n${p}</xs:element>`; }
  return `${p}<xs:element name="${d.n}"${occ}>\n${p}  <xs:complexType>\n${p}    <xs:sequence>\n${d.seq.map(s => xsXsd(s, r + 3)).join('\n')}\n${p}    </xs:sequence>\n${(d.at || []).map(([a, t, q]) => `${p}    <xs:attribute name="${a}" type="${t}"${q ? ' use="required"' : ''}/>\n`).join('')}${p}  </xs:complexType>\n${p}</xs:element>`;
}
function xsAlbero(d, id = d.n) {
  const tipo = d.seq ? 'complesso' : d.t + (d.da !== undefined ? ` ${d.da}..${d.a}` : '');
  return `<li data-x="${id}"><span class="xs-el">${d.n}</span><span class="xs-t">${tipo}</span>${(d.min !== undefined || d.max !== undefined) ? `<span class="xs-occ">${xsOcc(d)}</span>` : ''}${(d.at || []).map(([a, t, q]) => `<span class="xa-at">@${a}: ${t}${q ? ' obbl.' : ''}</span>`).join('')}${d.seq ? `<ul>${d.seq.map(s => xsAlbero(s, id + '/' + s.n)).join('')}</ul>` : ''}</li>`;
}
function schemaLab(el, label = 'Il validatore') {
  const st = stat(label), fatte = {};
  let n = 0;
  el.innerHTML = `<div class="card xalab xslab">${turn()}<div class="row"><select class="mt" aria-label="Missione"></select></div>
   <p class="q xa-q"></p><div class="xa-due"><div class="xa-ed"><div class="xa-nr"></div><textarea spellcheck="false" autocapitalize="off" aria-label="Documento XML"></textarea></div>
   <div class="xa-vista"><div class="xa-bf"></div><small class="xs-tit">Lo schema</small><ul class="xa-tree xs-tree"></ul><details class="xs-xsd"><summary>Lo schema scritto in XSD</summary><pre></pre></details></div></div>
   <div class="row"><button class="btn sec" data-a="r">Ricomincia</button><button class="btn sec" data-a="s">Mostra la soluzione</button><button class="btn" data-a="n">Missione successiva ▶</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.xslab'), $q = x => c.querySelector(x), ta = $q('textarea'), sel = $q('.mt');
  const up = () => { $q('.stat').textContent = `Missioni completate: ${Object.values(fatte).filter(x => x === 'ok').length} su ${XS_MISSIONI.length}`; sel.innerHTML = XS_MISSIONI.map((m, i) => `<option value="${i}">${fatte[i] ? '✓ ' : ''}${i + 1}. ${escH(m.nome)}</option>`).join(''); sel.value = n; };
  function analizza() {
    const M = XS_MISSIONI[n], S = XS_SCHEMI[M.s], r = xaAnalizza(ta.value), m = $q('.msg'), bf = $q('.xa-bf');
    $q('.xa-nr').innerHTML = Array.from({ length: ta.value.split('\n').length }, (_, i) => `<span${r.err && r.riga === i + 1 ? ' class="no"' : ''}>${i + 1}</span>`).join('');
    c.querySelectorAll('.xs-tree li').forEach(li => li.classList.remove('no')); c.classList.remove('fatto', 'valido');
    if (r.err) { bf.className = 'xa-bf no'; bf.innerHTML = `✗ Non è nemmeno ben formato${r.riga ? ` (riga ${r.riga})` : ''}<small>Prima di essere valido, un documento deve essere ben formato.</small>`; m.textContent = ''; return; }
    const e = r.d.documentElement.nodeName !== S.n ? { id: S.n, msg: `La radice deve essere <${S.n}>.` } : xsValida(r.d.documentElement, S);
    if (e) { bf.className = 'xa-bf no'; bf.innerHTML = `✓ Ben formato, ✗ non valido<small>${escH(e.msg)}</small>`; const li = c.querySelector(`.xs-tree li[data-x="${e.id}"]`); if (li) li.classList.add('no'); m.textContent = ''; return; }
    bf.className = 'xa-bf ok'; bf.innerHTML = '✓ Ben formato e valido'; c.classList.add('valido');
    const h = M.ok ? M.ok(r.d) : '';
    if (h) { m.textContent = h; m.style.color = 'var(--mute)'; return; }
    m.textContent = 'Missione completata: il documento rispetta lo schema!'; m.style.color = 'var(--ok)'; c.classList.add('fatto');
    if (!fatte[n]) { fatte[n] = 'ok'; st.tot++; st.ok++; up(); }
  }
  function carica(i) { n = i; const M = XS_MISSIONI[n], S = XS_SCHEMI[M.s]; up(); $q('.xa-q').innerHTML = M.t; ta.value = M.xml; $q('.xs-tree').innerHTML = xsAlbero(S); $q('.xs-xsd pre').textContent = `<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">\n${xsXsd(S, 1)}\n</xs:schema>`; analizza(); }
  ta.addEventListener('input', analizza); ta.addEventListener('scroll', () => { $q('.xa-nr').scrollTop = ta.scrollTop; });
  ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); analizza(); } });
  sel.onchange = () => carica(+sel.value);
  c.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'r') carica(n);
    else if (a.dataset.a === 's') { if (!fatte[n]) { fatte[n] = 'vista'; st.tot++; up(); } ta.value = XS_MISSIONI[n].sol; analizza(); }
    else carica((n + 1) % XS_MISSIONI.length);
  });
  carica(0);
}
