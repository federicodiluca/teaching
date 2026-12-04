/* JSON, Markdown e YAML (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - percorsoLab(el, etichetta): un documento JSON disegnato come albero; dato un percorso (dati.studenti[1].voti[0])
     si fa clic sul nodo giusto, e si vede la strada dalla radice.
   - mdLab(el, etichetta): Markdown dal vivo, l'anteprima mentre si scrive e la pagina obiettivo da rifare.
   - yamlLab(el, etichetta): YAML dal vivo, il JSON che ne esce mentre si scrive e gli errori di indentazione.
   Gli stili sono in assets/giochi.css (sezione "formati"). */

/* ---------- il percorso nel JSON ---------- */
const PJ_DOC = [
  { nome: 'classe', v: { sezione: '5A', indirizzo: 'Informatica', coordinatore: { nome: 'Paola', materia: 'TPSIT' }, studenti: [{ nome: 'Anna', voti: [8, 7, 9], rappresentante: true }, { nome: 'Luca', voti: [6, 7], rappresentante: false }, { nome: 'Sara', voti: [9, 10, 8], rappresentante: false }] } },
  { nome: 'ordine', v: { numero: 1042, pagato: true, cliente: { nome: 'Marco Neri', indirizzo: { via: 'Via Roma 3', citta: 'Torino' } }, righe: [{ prodotto: 'Penna', qta: 3, prezzo: 1.5 }, { prodotto: 'Quaderno', qta: 2, prezzo: 2.8 }], note: null } },
  { nome: 'meteo', v: { citta: 'Bologna', previsioni: [{ giorno: 'lunedì', min: 4, max: 11, cielo: 'sereno' }, { giorno: 'martedì', min: 6, max: 9, cielo: 'pioggia' }], allerta: false, aggiornato: '2026-12-04T08:00' } }
];
const pjTipo = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'object' ? 'oggetto' : typeof v === 'string' ? 'stringa' : typeof v === 'number' ? 'numero' : 'booleano';
function pjNodi(v, p = '', out = []) {
  out.push({ p, v, t: pjTipo(v), prof: (p.match(/[.[]/g) || []).length });
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) pjNodi(x, Array.isArray(v) ? `${p}[${k}]` : p ? `${p}.${k}` : k, out);
  return out;
}
function percorsoLab(el, label = 'Il percorso nel JSON') {
  const st = stat(label);
  let D, nodi, giusto, primo, fatto;
  el.innerHTML = `<div class="card pjlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro percorso</button></div>
   <p class="q pj-q"></p><div class="pj-albero"></div><div class="pj-leg"><span class="pj-t oggetto">oggetto { }</span><span class="pj-t array">array [ ]</span><span class="pj-t stringa">stringa</span><span class="pj-t numero">numero</span><span class="pj-t booleano">booleano</span><span class="pj-t null">null</span></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.pjlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Nodi trovati al primo colpo: ${st.ok} su ${st.tot}`;
  function albero(v, p, chiave) {
    const t = pjTipo(v), lab = chiave === undefined ? D.nome : chiave, val = t === 'oggetto' ? '{ }' : t === 'array' ? `[ ] ${v.length} elementi` : t === 'stringa' ? `"${escH(v)}"` : String(v);
    const figli = v && typeof v === 'object' ? `<ul>${Object.entries(v).map(([k, x]) => albero(x, Array.isArray(v) ? `${p}[${k}]` : p ? `${p}.${k}` : k, Array.isArray(v) ? `[${k}]` : k)).join('')}</ul>` : '';
    return `<li><button class="pj-n" data-p="${escH(p)}"><span class="pj-k">${escH(lab)}</span><span class="pj-t ${t}">${val}</span></button>${figli}</li>`;
  }
  function nuovo() {
    D = pick(PJ_DOC); nodi = pjNodi(D.v).filter(x => x.prof >= 2); const N = pick(nodi); giusto = N.p; primo = true; fatto = false;
    $q('.pj-q').innerHTML = `Nel documento <code>${D.nome}</code>, fate clic sul nodo indicato da <code class="pj-path">${D.nome}.${escH(giusto)}</code>`;
    $q('.pj-albero').innerHTML = `<ul class="pj-rad">${albero(D.v, '')}</ul>`; $q('.msg').textContent = '';
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const b = e.target.closest('.pj-n'); if (!b || fatto) return;
    const p = b.dataset.p, ok = p === giusto, m = $q('.msg'); if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (!ok) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 600); m.textContent = p ? `No: quello è ${D.nome}.${p}. Leggete il percorso un pezzo alla volta, partendo dalla radice.` : 'No: quella è la radice del documento.'; m.style.color = 'var(--ko)'; return; }
    fatto = true; const v = nodi.find(x => x.p === giusto);
    c.querySelectorAll('.pj-n').forEach(x => { const q = x.dataset.p; if (q === '' || giusto === q || giusto.startsWith(q + '.') || giusto.startsWith(q + '[')) x.classList.add('strada'); });
    b.classList.add('ok');
    m.textContent = `Esatto! Il valore è ${v.t === 'oggetto' ? 'un oggetto' : v.t === 'array' ? `un array di ${v.v.length} elementi` : v.t === 'stringa' ? `la stringa "${v.v}"` : `${v.v === null ? 'null' : String(v.v)} (${v.t})`}. Il punto entra in un oggetto, le parentesi quadre scelgono un elemento di un array, contando da 0.`; m.style.color = 'var(--ok)';
  });
  up(); nuovo();
}

/* ---------- Markdown dal vivo ----------
   mdLab(el, etichetta): si scrive Markdown e si vede subito l'anteprima; la missione è rifare una pagina obiettivo.
   Il convertitore copre titoli, paragrafi, grassetto, corsivo, codice, link, liste, citazioni, linee e tabelle. */
const MD_MISSIONI = [
  { nome: 'Titolo e paragrafo', t: 'Un titolo di primo livello e un paragrafo con una parola in grassetto e una in corsivo.', sol: '# Gita a Roma\n\nPartenza **lunedì** alle *8:00*.', da: 'Gita a Roma\n\nPartenza lunedì alle 8:00.' },
  { nome: 'Una lista puntata', t: 'Un titolo di secondo livello e una lista puntata.', sol: '## Da portare\n\n- documento\n- pranzo al sacco\n- ombrello', da: 'Da portare\ndocumento\npranzo al sacco\nombrello' },
  { nome: 'Lista numerata e link', t: 'Una lista numerata e un link. L\'indirizzo del link è <code>https://scuola.example/gita</code>.', sol: '## Programma\n\n1. Colosseo\n2. Fori imperiali\n3. Pantheon\n\nTutte le informazioni sul [sito della scuola](https://scuola.example/gita).', da: '## Programma\n\nColosseo\nFori imperiali\nPantheon\n\nTutte le informazioni sul sito della scuola.' },
  { nome: 'Il codice', t: 'Codice nel testo e un blocco di codice (con tre apici inversi).', sol: 'Per compilare scrivete `javac Main.java`, poi:\n\n```\njavac Main.java\njava Main\n```', da: 'Per compilare scrivete javac Main.java, poi:\n\njavac Main.java\njava Main' },
  { nome: 'Una tabella', t: 'Una tabella con l\'intestazione e due righe.', sol: '| Giorno | Città |\n|---|---|\n| lunedì | Roma |\n| martedì | Firenze |', da: 'Giorno Città\nlunedì Roma\nmartedì Firenze' },
  { nome: 'Citazione e linea', t: 'Una citazione, una linea orizzontale e un paragrafo.', sol: '> Viaggiare è vivere.\n\n---\n\nFine del diario.', da: 'Viaggiare è vivere.\n\nFine del diario.' }
];
function mdInline(s) {
  const cod = []; s = escH(s).replace(/`([^`]+)`/g, (_, x) => `\u0000${cod.push(x) - 1}\u0000`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => /^(https?:\/\/|\/|\.|#)/.test(u) ? `<a href="${u}">${t}</a>` : `[${t}](${u})`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/(^|[\s(])_([^_]+)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${cod[i]}</code>`);
}
function mdRender(src) {
  const L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0;
  const blocco = l => /^(#{1,6})\s|^```|^\s*([-*+]|\d+[.)])\s|^>|^(-{3,}|\*{3,})\s*$|^\|/.test(l);
  const celle = l => l.trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim());
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if (/^```/.test(l)) { const c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]); i++; out.push(`<pre><code>${escH(c.join('\n'))}</code></pre>`); continue; }
    let m = l.match(/^(#{1,6})\s+(.*?)\s*#*$/); if (m) { out.push(`<h${m[1].length}>${mdInline(m[2])}</h${m[1].length}>`); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^>/.test(l)) { const c = []; while (i < L.length && /^>/.test(L[i])) c.push(L[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${mdRender(c.join('\n'))}</blockquote>`); continue; }
    if (/^\s*[-*+]\s/.test(l) || /^\s*\d+[.)]\s/.test(l)) { const ord = /^\s*\d/.test(l), re = ord ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/, c = [];
      while (i < L.length && re.test(L[i])) c.push(`<li>${mdInline(L[i++].replace(re, ''))}</li>`); out.push(`<${ord ? 'ol' : 'ul'}>${c.join('')}</${ord ? 'ol' : 'ul'}>`); continue; }
    if (/^\|/.test(l) && i + 1 < L.length && /^\|?\s*:?-{3,}/.test(L[i + 1])) { const h = celle(l); i += 2; const r = [];
      while (i < L.length && /^\|/.test(L[i])) r.push(celle(L[i++]));
      out.push(`<table><thead><tr>${h.map(x => `<th>${mdInline(x)}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(y => `<td>${mdInline(y)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); continue; }
    const p = []; while (i < L.length && L[i].trim() && !(p.length && blocco(L[i]))) p.push(L[i++].trim()); out.push(`<p>${mdInline(p.join(' '))}</p>`);
  }
  return out.join('');
}
const MD_NOMI = { H1: 'un titolo di livello 1', H2: 'un titolo di livello 2', H3: 'un titolo di livello 3', P: 'un paragrafo', UL: 'una lista puntata', OL: 'una lista numerata', PRE: 'un blocco di codice', BLOCKQUOTE: 'una citazione', HR: 'una linea orizzontale', TABLE: 'una tabella' };
function mdLab(el, label = 'Markdown dal vivo') {
  const st = stat(label), fatte = {};
  let n = 0;
  el.innerHTML = `<div class="card mdlab">${turn()}<div class="row"><select class="mt" aria-label="Missione"></select></div><p class="q md-q"></p>
   <div class="md-tre"><div><small>Il vostro Markdown</small><textarea spellcheck="false" aria-label="Markdown"></textarea></div><div><small>La vostra anteprima</small><div class="md-prev md-vs"></div></div><div><small>L'obiettivo</small><div class="md-prev md-ob"></div></div></div>
   <div class="row"><button class="btn sec" data-a="r">Ricomincia</button><button class="btn sec" data-a="s">Mostra la soluzione</button><button class="btn" data-a="n">Missione successiva ▶</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.mdlab'), $q = x => c.querySelector(x), ta = $q('textarea'), sel = $q('.mt');
  const up = () => { $q('.stat').textContent = `Missioni completate: ${Object.values(fatte).filter(x => x === 'ok').length} su ${MD_MISSIONI.length}`; sel.innerHTML = MD_MISSIONI.map((m, i) => `<option value="${i}">${fatte[i] ? '✓ ' : ''}${i + 1}. ${m.nome}</option>`).join(''); sel.value = n; };
  const norm = h => h.replace(/\s+/g, ' ').trim();
  function aggiorna() {
    const vs = $q('.md-vs'), ob = $q('.md-ob'), m = $q('.msg'); vs.innerHTML = mdRender(ta.value);
    const a = [...vs.children], b = [...ob.children];
    if (norm(vs.innerHTML) === norm(ob.innerHTML)) { c.classList.add('fatto'); m.textContent = 'Identica all\'obiettivo: missione completata!'; m.style.color = 'var(--ok)'; if (!fatte[n]) { fatte[n] = 'ok'; st.tot++; st.ok++; up(); } return; }
    c.classList.remove('fatto');
    const k = b.findIndex((x, j) => !a[j] || a[j].tagName !== x.tagName);
    if (k >= 0) m.textContent = `Blocco ${k + 1}: nell'obiettivo è ${MD_NOMI[b[k].tagName] || b[k].tagName.toLowerCase()}, ${a[k] ? `da voi è ${MD_NOMI[a[k].tagName] || a[k].tagName.toLowerCase()}` : 'da voi manca'}.`;
    else if (a.length > b.length) m.textContent = `Avete un blocco in più: ${MD_NOMI[a[b.length].tagName] || a[b.length].tagName.toLowerCase()}.`;
    else { const j = b.findIndex((x, j) => norm(x.outerHTML) !== norm(a[j].outerHTML)); m.textContent = `I blocchi sono quelli giusti; nel blocco ${j + 1} cambia il testo o la formattazione.`; }
    m.style.color = 'var(--mute)';
  }
  function carica(i) { n = i; const M = MD_MISSIONI[n]; up(); $q('.md-q').innerHTML = `${M.t} Scrivete il Markdown che produce la pagina obiettivo.`; $q('.md-ob').innerHTML = mdRender(M.sol); ta.value = M.da; aggiorna(); }
  ta.addEventListener('input', aggiorna); sel.onchange = () => carica(+sel.value);
  c.addEventListener('click', e => {
    if (e.target.closest('.md-prev a')) { e.preventDefault(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'r') carica(n);
    else if (a.dataset.a === 's') { if (!fatte[n]) { fatte[n] = 'vista'; st.tot++; up(); } ta.value = MD_MISSIONI[n].sol; aggiorna(); }
    else carica((n + 1) % MD_MISSIONI.length);
  });
  carica(0);
}

/* ---------- YAML dal vivo ----------
   yamlLab(el, etichetta): si scrive YAML e si vede subito il JSON corrispondente (o l'errore, con la riga); la
   missione è ottenere il JSON obiettivo. Il parser copre mappe, liste, liste di oggetti, scalari e commenti. */
const YA_MISSIONI = [
  { nome: 'L\'indentazione', t: 'In YAML l\'annidamento si fa con l\'indentazione. Sistemate gli spazi.', da: 'server:\n  host: localhost\n    porta: 8080\n', ob: { server: { host: 'localhost', porta: 8080 } } },
  { nome: 'Niente tabulazioni', t: 'YAML non accetta le tabulazioni per indentare: usate gli spazi.', da: 'database:\n\tnome: scuola\n\tutente: admin\n', ob: { database: { nome: 'scuola', utente: 'admin' } } },
  { nome: 'Una lista', t: 'Scrivete la lista della spesa: ogni elemento su una riga che inizia con un trattino.', da: 'spesa:\n', ob: { spesa: ['latte', 'pane', 'mele'] } },
  { nome: 'I tipi', t: 'YAML capisce da solo numeri e booleani. Ma la versione deve restare una stringa: mettetela tra virgolette.', da: 'porta: 8080\ndebug: true\nversione: 1.10\n', ob: { porta: 8080, debug: true, versione: '1.10' } },
  { nome: 'Una lista di oggetti', t: 'Una lista di studenti, ognuno con nome e voto.', da: 'studenti:\n  - nome: Anna\n    voto: 8\n', ob: { studenti: [{ nome: 'Anna', voto: 8 }, { nome: 'Luca', voto: 7 }] } },
  { nome: 'Una pipeline', t: 'Il file di una pipeline CI: un job build che gira su ubuntu-latest con tre passi.', da: '# pipeline di prova\non: push\njobs:\n', ob: { on: 'push', jobs: { build: { 'runs-on': 'ubuntu-latest', steps: ['checkout', 'compila', 'test'] } } } }
];
function yaScalare(s, n) {
  s = s.trim();
  if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1, -1);
  if (/^\[.*\]$/.test(s)) return s.slice(1, -1).split(',').map(x => x.trim()).filter(Boolean).map(x => yaScalare(x, n));
  if (/^["']/.test(s)) throw `riga ${n}: virgolette non chiuse`;
  if (s === '' || s === '~' || s === 'null') return null;
  if (s === 'true' || s === 'false') return s === 'true';
  if (/^[+-]?\d+$/.test(s)) return parseInt(s, 10);
  if (/^[+-]?(\d+\.\d*|\.\d+)$/.test(s)) return parseFloat(s);
  return s;
}
function yaParse(src) {
  const R = src.replace(/\r/g, '').split('\n'), L = [];
  R.forEach((r, i) => { if (/^\s*\t/.test(r)) throw `riga ${i + 1}: c'è una tabulazione. YAML vuole solo spazi per indentare.`;
    const t = r.replace(/(^|\s)#.*$/, '').replace(/\s+$/, ''); if (t.trim()) L.push({ ind: t.match(/^ */)[0].length, t: t.trim(), n: i + 1 }); });
  let i = 0;
  function blocco(ind) {
    if (i >= L.length) return null;
    if (/^-(\s|$)/.test(L[i].t)) { const a = [];
      while (i < L.length && L[i].ind === ind && /^-(\s|$)/.test(L[i].t)) { const resto = L[i].t.replace(/^-\s*/, ''), n = L[i].n;
        if (!resto) { i++; a.push(i < L.length && L[i].ind > ind ? blocco(L[i].ind) : null); }
        else if (/^[^"'\[][^:]*:(\s|$)/.test(resto)) { L[i] = { ind: ind + 2, t: resto, n }; a.push(blocco(ind + 2)); }
        else { a.push(yaScalare(resto, n)); i++; } }
      if (i < L.length && L[i].ind > ind) throw `riga ${L[i].n}: indentazione inattesa`;
      return a; }
    const o = {};
    while (i < L.length && L[i].ind === ind) { const { t, n } = L[i], m = t.match(/^([^:]+?):(\s+(.*))?$/);
      if (!m) throw /^-/.test(t) ? `riga ${n}: un elemento di lista qui non ci sta (controllate l'indentazione)` : `riga ${n}: manca «chiave: valore» (forse i due punti o lo spazio dopo)`;
      const k = m[1].trim(); if (k in o) throw `riga ${n}: la chiave «${k}» è ripetuta`; i++;
      if (m[3] !== undefined && m[3] !== '') o[k] = yaScalare(m[3], n);
      else o[k] = i < L.length && L[i].ind > ind ? blocco(L[i].ind) : i < L.length && L[i].ind === ind && /^-(\s|$)/.test(L[i].t) ? blocco(ind) : null;
      if (i < L.length && L[i].ind > ind) throw `riga ${L[i].n}: indentazione inattesa`; }
    return o;
  }
  if (!L.length) return null;
  const v = blocco(L[0].ind); if (i < L.length) throw `riga ${L[i].n}: indentazione inattesa`;
  return v;
}
const yaCanon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);
function yaColora(j) { return escH(j).replace(/(&quot;[^&]*?&quot;)(\s*:)?|\b(true|false|null)\b|-?\b\d+(\.\d+)?\b/g, (m, s, col) => s ? `<span class="${col ? 'ya-k' : 'ya-s'}">${s}</span>${col || ''}` : `<span class="${/^(true|false|null)$/.test(m) ? 'ya-b' : 'ya-n'}">${m}</span>`); }
function yamlLab(el, label = 'YAML dal vivo') {
  const st = stat(label), fatte = {};
  let n = 0;
  el.innerHTML = `<div class="card yalab">${turn()}<div class="row"><select class="mt" aria-label="Missione"></select></div><p class="q ya-q"></p>
   <div class="md-tre"><div><small>Il vostro YAML</small><textarea spellcheck="false" aria-label="YAML"></textarea></div><div><small>Il JSON che ne esce</small><pre class="ya-out ya-vs"></pre></div><div><small>Il JSON obiettivo</small><pre class="ya-out ya-ob"></pre></div></div>
   <div class="row"><button class="btn sec" data-a="r">Ricomincia</button><button class="btn sec" data-a="s">Mostra la soluzione</button><button class="btn" data-a="n">Missione successiva ▶</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.yalab'), $q = x => c.querySelector(x), ta = $q('textarea'), sel = $q('.mt');
  const up = () => { $q('.stat').textContent = `Missioni completate: ${Object.values(fatte).filter(x => x === 'ok').length} su ${YA_MISSIONI.length}`; sel.innerHTML = YA_MISSIONI.map((m, i) => `<option value="${i}">${fatte[i] ? '✓ ' : ''}${i + 1}. ${m.nome}</option>`).join(''); sel.value = n; };
  function aggiorna() {
    const M = YA_MISSIONI[n], vs = $q('.ya-vs'), m = $q('.msg'); let v;
    try { v = yaParse(ta.value); } catch (e) { vs.className = 'ya-out ya-vs no'; vs.textContent = '✗ ' + e; c.classList.remove('fatto'); m.textContent = ''; return; }
    vs.className = 'ya-out ya-vs'; vs.innerHTML = yaColora(JSON.stringify(v, null, 2));
    if (yaCanon(v) === yaCanon(M.ob)) { c.classList.add('fatto'); m.textContent = 'Il JSON è uguale all\'obiettivo: missione completata!'; m.style.color = 'var(--ok)'; if (!fatte[n]) { fatte[n] = 'ok'; st.tot++; st.ok++; up(); } }
    else { c.classList.remove('fatto'); m.textContent = 'YAML valido, ma il JSON non è ancora uguale all\'obiettivo.'; m.style.color = 'var(--mute)'; }
  }
  const sol = M => (function y(v, ind) { const p = ' '.repeat(ind); return Array.isArray(v) ? v.map(x => x && typeof x === 'object' ? p + '- ' + y(x, ind + 2).trimStart() : `${p}- ${x}`).join('\n')
    : Object.entries(v).map(([k, x]) => x && typeof x === 'object' ? `${p}${k}:\n${y(x, ind + 2)}` : `${p}${k}: ${typeof x === 'string' && /^[\d.]+$/.test(x) ? `"${x}"` : x}`).join('\n'); })(M.ob, 0);
  function carica(i) { n = i; const M = YA_MISSIONI[n]; up(); $q('.ya-q').innerHTML = M.t; $q('.ya-ob').innerHTML = yaColora(JSON.stringify(M.ob, null, 2)); ta.value = M.da; aggiorna(); }
  ta.addEventListener('input', aggiorna); sel.onchange = () => carica(+sel.value);
  ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); aggiorna(); } });
  c.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'r') carica(n);
    else if (a.dataset.a === 's') { if (!fatte[n]) { fatte[n] = 'vista'; st.tot++; up(); } ta.value = sol(YA_MISSIONI[n]); aggiorna(); }
    else carica((n + 1) % YA_MISSIONI.length);
  });
  carica(0);
}
