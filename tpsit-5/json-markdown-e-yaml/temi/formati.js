/* JSON, Markdown e YAML (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - percorsoLab(el, etichetta): un documento JSON disegnato come albero; dato un percorso (dati.studenti[1].voti[0])
     si fa clic sul nodo giusto, e si vede la strada dalla radice.
   - mdLab(el, etichetta): Markdown dal vivo, l'anteprima mentre si scrive e la pagina obiettivo da rifare.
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
