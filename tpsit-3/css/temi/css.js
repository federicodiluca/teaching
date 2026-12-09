/* CSS (TPSIT 3): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - duelloCSS(el, etichetta): un pezzo di HTML con un elemento evidenziato e alcune regole che gli danno colori diversi.
     Si sceglie il colore finale; poi la pagina viene disegnata davvero (in uno shadow DOM, quindi decide il browser)
     e si vede per ogni regola se colpisce l'elemento, la sua specificità e chi vince.
   - flexLab(el, etichetta): scatole da portare nelle posizioni tratteggiate scegliendo le proprietà flex del contenitore.
   - selettoreLab(el, etichetta): colpisci i nodi, un selettore da scrivere che prenda esattamente gli elementi indicati.
   - boxLab(el, etichetta): il box model da regolare con i cursori finché la scatola non è uguale al modello.
   - coloreLab(el, etichetta): il colore giusto, con i cursori R, G, B e il codice esadecimale dal vivo.
   - mediaLab(el, etichetta): le media query, prevedere la pagina a una larghezza e poi trascinare la larghezza.
   Gli stili sono in assets/giochi.css (sezione "simulatori"). */

const DUELLO_HTML = [
  { righe: ['<nav id="menu">', '  <ul class="lista">', '    <li class="voce"><a class="link" href="#">Notizie</a></li>', '    <li class="voce"><a class="link attivo" href="#">Home</a></li>', '  </ul>', '</nav>'], riga: 3, bersaglio: 'a.attivo', nome: 'il link «Home»',
    si: ['a', '.link', '.attivo', 'a.attivo', '#menu a', 'nav .link', 'li a', 'ul li a.link', '#menu .attivo', '.lista .voce a', 'nav ul li a', '.voce .attivo', '#menu li .link'],
    no: ['p a', '.voce.attivo', '#main a', 'ul > a', 'span.link', '.menu a', 'nav > a', '#attivo'] },
  { righe: ['<main id="main">', '  <article class="card">', '    <p class="testo">Ciao <span class="evid">mondo</span></p>', '  </article>', '</main>'], riga: 2, bersaglio: 'span.evid', nome: 'la parola «mondo»',
    si: ['span', '.evid', 'p span', '.card .evid', '#main span', 'article p .evid', 'p.testo span.evid', '#main .card span', '.testo span', 'main article span'],
    no: ['section span', '.testo.evid', '#menu span', 'article > span', '.card > .evid', 'span.testo', '#evid'] },
  { righe: ['<form id="iscrizione">', '  <label class="etichetta">Nome</label>', '  <input type="text" class="campo">', '  <button class="invia">Invia</button>', '</form>'], riga: 2, bersaglio: 'input', nome: 'la casella di testo',
    si: ['input', '[type="text"]', 'input.campo', '#iscrizione input', 'form .campo', 'input[type="text"]', '#iscrizione [type="text"]', 'form input', '.campo', 'form > input.campo'],
    no: ['textarea', '.campo.errore', '#login input', 'label input', '.invia', 'input[type="email"]', 'form > .etichetta'] }
];
const COLORI_DUELLO = [['red', 'rosso'], ['blue', 'blu'], ['green', 'verde'], ['darkorange', 'arancione'], ['purple', 'viola']];
function specCSS(s) {
  const id = (s.match(/#[\w-]+/g) || []).length, cl = (s.match(/\.[\w-]+/g) || []).length + (s.match(/\[[^\]]*\]/g) || []).length;
  const tg = (s.replace(/\[[^\]]*\]/g, '').replace(/[#.][\w-]+/g, ' ').match(/(^|[\s>+~])[a-z][a-z0-9]*/g) || []).length;
  return [id, cl, tg];
}
function duelloCSS(el, label = 'Il duello delle regole') {
  const st = stat(label);
  let T, regole, inline, primo, giocato;
  el.innerHTML = `<div class="card duello">${turn()}<div class="row"><select class="du-liv"><option value="1">Livello 1: solo selettori</option><option value="2">Livello 2: con !important e stile inline</option></select><button class="btn sec" data-a="n">Altro duello</button></div>
   <p class="q du-q"></p><ol class="cod du-html"></ol><div class="du-reg"></div><p class="q">Di che colore sarà?</p><div class="du-col"></div><div class="du-vista" hidden></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.duello'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Duelli indovinati al primo colpo: ${st.ok} su ${st.tot}`;
  function nuovo() {
    const liv = +$q('.du-liv').value; T = pick(DUELLO_HTML);
    const nsi = rnd(2, 3), sel = [...shuffle(T.si).slice(0, nsi), ...shuffle(T.no).slice(0, 4 - nsi)], col = shuffle(COLORI_DUELLO);
    regole = shuffle(sel).map((s, i) => ({ s, col: col[i], imp: false }));
    inline = null;
    if (liv === 2) {
      const r = Math.random();
      if (r < 0.45) { const deboli = regole.filter(x => T.si.includes(x.s)).sort((a, b) => cmpSpec(specCSS(a.s), specCSS(b.s))); deboli[0].imp = true; }
      else if (r < 0.8) inline = col[4];
      else { regole.filter(x => T.si.includes(x.s))[0].imp = true; inline = col[4]; }
    }
    primo = true; giocato = false; disegna();
  }
  function cmpSpec(a, b) { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }
  function disegna() {
    $q('.du-q').innerHTML = `Le regole qui sotto sono scritte in quest'ordine nel foglio di stile. Di che colore diventa <b>${T.nome}</b>, la riga evidenziata?`;
    const righe = T.righe.map((r, i) => i === T.riga && inline ? r.replace(/<(a|span|input)\b/, `<$1 style="color: ${inline[0]}"`) : r);
    $q('.du-html').innerHTML = righe.map((r, i) => `<li class="${i === T.riga ? 'on' : ''}"><code>${escH(r)}</code></li>`).join('');
    $q('.du-reg').innerHTML = regole.map((r, i) => `<div class="du-r" data-i="${i}"><span class="du-n">${i + 1}</span><code>${escH(r.s)} { color: <span class="du-sw" style="background:${r.col[0]}"></span>${r.col[0]}${r.imp ? ' !important' : ''}; }</code><span class="du-esito"></span></div>`).join('');
    const opz = [...regole.map(r => r.col), ...(inline ? [inline] : [])];
    $q('.du-col').innerHTML = opz.map(o => `<button class="btn sec du-c" data-c="${o[0]}"><span class="du-sw" style="background:${o[0]}"></span>${o[1]}</button>`).join('') + '<button class="btn sec du-c" data-c="nessuno">nessuna regola: colore di partenza</button>';
    $q('.du-vista').hidden = true; $q('.msg').textContent = '';
  }
  /* il browser decide: la pagina vera dentro uno shadow DOM */
  function vero() {
    const box = $q('.du-vista'); box.hidden = false; box.innerHTML = '<p class="du-lab">Così la disegna il browser:</p><div class="du-host"></div>';
    const host = box.querySelector('.du-host'), sh = host.attachShadow({ mode: 'open' });
    const css = regole.map(r => `${r.s} { color: ${r.col[0]}${r.imp ? ' !important' : ''}; }`).join('\n');
    const righe = T.righe.map((r, i) => i === T.riga && inline ? r.replace(/<(a|span|input)\b/, `<$1 style="color: ${inline[0]}"`) : r);
    sh.innerHTML = `<style>:host{display:block;color:#888;font:16px system-ui,sans-serif} ul{margin:0;padding-left:20px} input{font:inherit;padding:4px} ${T.bersaglio}{outline:3px dashed #f59e0b;outline-offset:3px} ${css}</style>${righe.join('')}`;
    const t = sh.querySelector(T.bersaglio); if (t.tagName === 'INPUT') t.value = 'Testo di prova';
    const finale = getComputedStyle(t).color, prova = document.createElement('span'); box.appendChild(prova);
    const rgb = n => { prova.style.color = n; return getComputedStyle(prova).color; };
    const vince = [...regole.map(r => r.col), ...(inline ? [inline] : [])].find(o => rgb(o[0]) === finale); prova.remove();
    regole.forEach((r, i) => { const colpisce = t.matches(r.s), s = specCSS(r.s), d = $q(`.du-r[data-i="${i}"]`);
      d.classList.toggle('fuori', !colpisce); d.classList.toggle('vince', !!vince && vince[0] === r.col[0]);
      d.querySelector('.du-esito').textContent = colpisce ? `colpisce · specificità (${s.join(', ')})${r.imp ? ' · !important' : ''}` : 'non colpisce l\'elemento'; });
    return { t, vince, regole };
  }
  c.addEventListener('click', e => {
    const b = e.target.closest('.du-c'); if (!b || giocato) return;
    giocato = true; const { t, vince } = vero(), m = $q('.msg'), scelta = b.dataset.c, giusto = vince ? vince[0] : 'nessuno', ok = scelta === giusto;
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    c.querySelectorAll('.du-c').forEach(x => x.classList.toggle('giusto', x.dataset.c === giusto));
    if (!ok) b.classList.add('sbagliato');
    const r = vince && regole.find(x => x.col[0] === vince[0]);
    let perche = !vince ? 'Nessuna regola colpisce l\'elemento.' : !r ? 'Lo stile inline (attributo style) batte qualunque selettore; solo !important può superarlo.'
      : r.imp ? `La regola ${regole.indexOf(r) + 1} ha !important: batte tutte le altre, anche lo stile inline, qualunque sia la specificità.`
      : (() => { const pari = regole.filter(x => t.matches(x.s) && !x.imp && cmpSpec(specCSS(x.s), specCSS(r.s)) === 0).length > 1;
        return pari ? `Le regole con la specificità più alta (${specCSS(r.s).join(', ')}) sono pari: vince quella scritta per ultima, la ${regole.indexOf(r) + 1}.` : `La regola ${regole.indexOf(r) + 1} ha la specificità più alta (${specCSS(r.s).join(', ')}) tra quelle che colpiscono l\'elemento.`; })();
    m.innerHTML = (ok ? 'Esatto! ' : `No: diventa ${vince ? vince[1] : 'del colore di partenza'}. `) + perche; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  });
  $q('.du-liv').onchange = nuovo; $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- il flexbox da regolare ----------
   flexLab(el, etichetta): le scatole tratteggiate mostrano dove devono finire; si scelgono i valori delle proprietà
   del contenitore e le scatole vere si spostano dal vivo. Il controllo confronta le posizioni disegnate dal browser,
   quindi vale anche una combinazione diversa che porta allo stesso risultato. */
const FLEX_PROP = [
  ['flex-direction', ['row', 'column', 'row-reverse', 'column-reverse']],
  ['justify-content', ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly']],
  ['align-items', ['flex-start', 'center', 'flex-end']]
];
function flexLab(el, label = 'Il flexbox da regolare') {
  const st = stat(label);
  let n, obiettivo, scelta, primo, fatto, usate, clic;
  el.innerHTML = `<div class="card flexlab">${turn()}<div class="row"><select class="fx-liv"><option value="1">Livello 1: justify-content</option><option value="2">Livello 2: anche align-items</option><option value="3">Livello 3: anche flex-direction</option></select><button class="btn sec" data-a="n">Altro schema</button></div>
   <p class="q">Scegliete i valori delle proprietà del contenitore finché le scatole colorate non finiscono dentro quelle tratteggiate.</p>
   <div class="fx-area"><div class="fx-box fx-ob"></div><div class="fx-box fx-vero"></div></div><div class="fx-prop"></div><pre class="fx-css"></pre><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.flexlab'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Schemi risolti senza tentativi a vuoto: ${st.ok} su ${st.tot}`;
  const stile = v => usate.map(([p], i) => `${p}: ${v[i]};`).join(' ');
  function nuovo() {
    const liv = +$q('.fx-liv').value; usate = liv === 1 ? [FLEX_PROP[1]] : liv === 2 ? FLEX_PROP.slice(1) : FLEX_PROP;
    n = rnd(2, 4);
    do { obiettivo = usate.map(([, vals]) => pick(vals)); } while (obiettivo.every((v, i) => v === usate[i][1][0]));
    scelta = usate.map(([, vals]) => vals[0]); primo = true; fatto = false; clic = 0;
    const scatole = Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join('');
    $q('.fx-ob').innerHTML = scatole; $q('.fx-vero').innerHTML = scatole; $q('.fx-ob').style.cssText = stile(obiettivo);
    $q('.fx-prop').innerHTML = usate.map(([p, vals], i) => `<div class="fx-p"><code>${p}</code><div class="fx-v">${vals.map(v => `<button class="btn sec" data-i="${i}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('');
    $q('.msg').textContent = ''; aggiorna();
  }
  function aggiorna() {
    $q('.fx-vero').style.cssText = stile(scelta);
    $q('.fx-css').textContent = `.contenitore {\n  display: flex;\n${usate.map(([p], i) => `  ${p}: ${scelta[i]};`).join('\n')}\n}`;
    c.querySelectorAll('.fx-v button').forEach(b => b.classList.toggle('on', scelta[+b.dataset.i] === b.dataset.v));
    const a = [...$q('.fx-ob').children].map(x => x.getBoundingClientRect()), b = [...$q('.fx-vero').children].map(x => x.getBoundingClientRect());
    const ok = clic > 0 && a.every((r, i) => Math.abs(r.left - b[i].left) < 2 && Math.abs(r.top - b[i].top) < 2);
    $q('.fx-area').classList.toggle('ok', ok);
    if (ok && !fatto) { fatto = true; const pulito = clic <= usate.length; if (primo) { st.tot++; if (pulito) st.ok++; primo = false; up(); }
      const m = $q('.msg'), diverso = scelta.some((v, i) => v !== obiettivo[i]);
      m.innerHTML = `Perfetto, le scatole sono al loro posto${pulito ? ' al primo colpo' : ` (con ${clic} clic)`}!` + (diverso ? ` Avete trovato una strada diversa da quella pensata (${usate.map(([p], i) => `<code>${p}: ${obiettivo[i]}</code>`).join(', ')}) ma il risultato è lo stesso.` : ''); m.style.color = 'var(--ok)'; }
  }
  c.addEventListener('click', e => { const b = e.target.closest('.fx-v button'); if (!b || fatto) return; if (scelta[+b.dataset.i] !== b.dataset.v) clic++; scelta[+b.dataset.i] = b.dataset.v; aggiorna(); });
  $q('.fx-liv').onchange = nuovo; $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- colpisci i nodi ----------
   selettoreLab(el, etichetta): un pezzo di HTML con alcuni elementi da colpire; si scrive un selettore CSS e il browser
   evidenzia subito gli elementi che seleziona (querySelectorAll sullo stesso HTML). Vale qualunque selettore giusto. */
const SL_HTML = [
  { html: `<header>\n  <h1 class="titolo">Il blog</h1>\n  <nav>\n    <a href="/" class="attivo">Home</a>\n    <a href="/post">Post</a>\n  </nav>\n</header>\n<main>\n  <article class="post">\n    <h2>Primo post</h2>\n    <p class="intro">Benvenuti!</p>\n    <p>Testo del post.</p>\n  </article>\n  <article class="post evidenza">\n    <h2>Secondo post</h2>\n    <p class="intro">Novità</p>\n  </article>\n</main>`,
    sel: ['h2', 'nav a', '.intro', '.post', '.evidenza h2', 'article p', 'p:not(.intro)', 'a.attivo', 'article > h2', '.titolo', 'main p', '.evidenza .intro', 'header a'] },
  { html: `<ul id="spesa">\n  <li class="frutta">Mele</li>\n  <li class="verdura">Carote</li>\n  <li class="frutta scontato">Pere</li>\n  <li>Pane</li>\n</ul>\n<ol>\n  <li>Accendere il forno</li>\n  <li class="scontato">Infornare</li>\n</ol>`,
    sel: ['li', '#spesa li', '.frutta', '.scontato', 'ol li', 'li.frutta.scontato', 'ul li:first-child', 'li:last-child', '#spesa > .verdura', 'ul .scontato'] },
  { html: `<form>\n  <label for="nome">Nome</label>\n  <input id="nome" type="text">\n  <label for="mail">Email</label>\n  <input id="mail" type="email" required>\n  <input type="checkbox" required>\n  <button type="submit">Invia</button>\n</form>`,
    sel: ['input', 'label', '[required]', '#mail', 'input[type="text"]', 'button', 'label + input', 'input:not([required])', 'form > *'] }
];
function selettoreLab(el, label = 'Colpisci i nodi') {
  const st = stat(label);
  let T, frag, nodi, target, primo, fatto, tentativi;
  el.innerHTML = `<div class="card sllab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro bersaglio</button></div>
   <p class="q">Scrivete un selettore CSS che colpisca <b>esattamente</b> gli elementi con il bersaglio 🎯: né uno di più, né uno di meno.</p>
   <div class="sl-cod"></div><div class="hl-in"><input type="text" class="sl-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="per esempio .intro" aria-label="Selettore CSS"><button class="btn" data-a="v">Verifica</button></div>
   <p class="sl-info"></p><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.sllab'), $q = x => c.querySelector(x), inp = $q('.sl-in'), up = () => $q('.stat').textContent = `Bersagli colpiti al primo colpo: ${st.ok} su ${st.tot}`;
  function righe() {
    const out = [], giu = (n, l) => { [...n.children].forEach(e => { const i = nodi.indexOf(e), ap = e.outerHTML.slice(0, e.outerHTML.indexOf('>') + 1);
      if (!e.children.length) out.push([l, e.outerHTML, i]); else { out.push([l, ap, i]); giu(e, l + 1); out.push([l, `</${e.tagName.toLowerCase()}>`, -1]); } }); };
    giu(frag, 0); return out;
  }
  function disegna(presi) {
    $q('.sl-cod').innerHTML = `<ol class="cod">${righe().map(([l, t, i]) => `<li class="${i >= 0 && target.has(i) ? 'bers' : ''}${i >= 0 && presi && presi.has(i) ? ' preso' : ''}"><code>${'  '.repeat(l)}${escH(t)}</code>${i >= 0 && target.has(i) ? '<span class="sl-b">🎯</span>' : ''}</li>`).join('')}</ol>`;
  }
  function prova(s) { try { return new Set([...frag.querySelectorAll(s)].map(n => nodi.indexOf(n))); } catch (e) { return null; } }
  function nuovo() {
    T = pick(SL_HTML); const t = document.createElement('template'); t.innerHTML = T.html; frag = t.content; nodi = [...frag.querySelectorAll('*')];
    const s = pick(T.sel); target = prova(s); primo = true; fatto = false; tentativi = 0; inp.value = ''; inp.disabled = false;
    $q('.sl-info').textContent = `Bersagli da colpire: ${target.size}.`; $q('.msg').textContent = ''; disegna(); T.sol = s;
  }
  function live() { const s = inp.value.trim(); if (!s) { disegna(); $q('.sl-info').textContent = `Bersagli da colpire: ${target.size}.`; return; }
    const p = prova(s); if (!p) { disegna(); $q('.sl-info').textContent = 'Selettore non valido (per ora).'; return; }
    disegna(p); const presi = [...p].filter(i => target.has(i)).length; $q('.sl-info').textContent = `Il selettore prende ${p.size} element${p.size === 1 ? 'o' : 'i'}: ${presi} bersagl${presi === 1 ? 'io' : 'i'} su ${target.size}${p.size - presi ? `, e ${p.size - presi} di troppo` : ''}.`; }
  function verifica() {
    if (fatto) return; const s = inp.value.trim(), p = s && prova(s), m = $q('.msg');
    if (!p) { m.textContent = 'Scrivete un selettore valido.'; m.style.color = 'var(--mute)'; return; }
    const ok = p.size === target.size && [...p].every(i => target.has(i)); tentativi++;
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (ok) { fatto = true; inp.disabled = true; m.innerHTML = `Colpiti tutti, e solo quelli!${s.replace(/\s+/g, ' ') !== T.sol ? ` Un'altra soluzione possibile: <code>${escH(T.sol)}</code>.` : ''}`; m.style.color = 'var(--ok)'; }
    else { m.innerHTML = 'Non ancora: guardate quali elementi sono evidenziati e correggete.' + (tentativi >= 3 ? ` Un aiuto: <code>${escH(T.sol)}</code>.` : ''); m.style.color = 'var(--ko)'; }
  }
  inp.addEventListener('input', live); inp.addEventListener('keydown', e => { if (e.key === 'Enter') verifica(); });
  c.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'n') nuovo(); if (b.dataset.a === 'v') verifica(); });
  up(); nuovo();
}

/* ---------- il box model da regolare ----------
   boxLab(el, etichetta): il modello è una scatola disegnata (margine, bordo, padding, contenuto); con i cursori si
   regolano width, padding, border, margin e box-sizing della vostra. Il controllo confronta le misure disegnate dal
   browser, quindi vale anche una combinazione diversa che dà la stessa scatola. */
const BX_P = [['width', 100, 260, 10], ['padding', 0, 40, 5], ['border', 0, 12, 2], ['margin', 0, 40, 5]];
function bxStile(v) { return `width:${v.width}px;padding:${v.padding}px;border:${v.border}px solid #2b6cb0;margin:${v.margin}px;box-sizing:${v.bs}`; }
function boxLab(el, label = 'Il box model da regolare') {
  const st = stat(label);
  let ob, mio, primo, fatto, mosse;
  el.innerHTML = `<div class="card bxlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra scatola</button></div>
   <p class="q bx-q"></p><div class="bx-cmd"></div>
   <div class="bx-due"><div><b>Il modello</b><div class="bx-area bx-ob"></div><div class="bx-mis bx-mob"></div></div><div><b>La vostra scatola</b><div class="bx-area bx-mio"></div><div class="bx-mis bx-mmio"></div></div></div>
   <pre class="bx-css"></pre><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.bxlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Scatole regolate: ${st.ok} su ${st.tot}`;
  const scatola = v => `<div class="bx-m"><div class="bx-b" style="${bxStile(v)}"><div class="bx-c">contenuto</div></div></div>`;
  const misure = v => { const tot = v.bs === 'border-box' ? v.width : v.width + 2 * v.padding + 2 * v.border, cont = v.bs === 'border-box' ? v.width - 2 * v.padding - 2 * v.border : v.width;
    return `contenuto <b>${cont}</b> · totale con bordo <b>${tot}</b> · con il margine <b>${tot + 2 * v.margin}</b> px`; };
  function comandi() {
    $q('.bx-cmd').innerHTML = BX_P.map(([k, a, b, s]) => `<label class="bx-r"><code>${k}</code><input type="range" min="${a}" max="${b}" step="${s}" value="${mio[k]}" data-k="${k}" ${fatto ? 'disabled' : ''}><span>${mio[k]}px</span></label>`).join('') +
      `<div class="bx-r"><code>box-sizing</code>${['content-box', 'border-box'].map(x => `<button class="btn sec jf-b${mio.bs === x ? ' on' : ''}" data-bs="${x}" ${fatto ? 'disabled' : ''}>${x}</button>`).join('')}</div>`;
  }
  function rett(sel) { const b = $q(sel + ' .bx-b'), cc = $q(sel + ' .bx-c'), a = $q(sel).getBoundingClientRect(), rb = b.getBoundingClientRect(), rc = cc.getBoundingClientRect(); return [rb.left - a.left, rb.width, rc.left - a.left, rc.width, b.clientLeft]; }
  function aggiorna() {
    $q('.bx-mio').innerHTML = scatola(mio); $q('.bx-mmio').innerHTML = misure(mio);
    $q('.bx-css').textContent = `.scatola {\n  width: ${mio.width}px;\n  padding: ${mio.padding}px;\n  border: ${mio.border}px solid;\n  margin: ${mio.margin}px;\n  box-sizing: ${mio.bs};\n}`;
    const a = rett('.bx-ob'), b = rett('.bx-mio'), ok = a.every((x, i) => Math.abs(x - b[i]) < 1.5);
    if (ok && !fatto && mosse) { fatto = true; if (primo) { st.tot++; st.ok++; primo = false; up(); } comandi();
      const m = $q('.msg'); m.textContent = `Uguale al modello! ${mio.bs === 'border-box' ? 'Con border-box la width comprende padding e bordo.' : 'Con content-box (il valore normale) la width è solo il contenuto: padding e bordo si aggiungono.'}`; m.style.color = 'var(--ok)'; $q('.bx-due').classList.add('ok'); }
  }
  function nuovo() {
    const r = ([, a, b, s]) => a + s * rnd(0, (b - a) / s);
    do { ob = { width: r(BX_P[0]), padding: r(BX_P[1]), border: r(BX_P[2]), margin: r(BX_P[3]), bs: pick(['content-box', 'border-box']) }; } while (ob.bs === 'border-box' && ob.width - 2 * ob.padding - 2 * ob.border < 40);
    mio = { width: 160, padding: 0, border: 2, margin: 0, bs: 'content-box' }; primo = true; fatto = false; mosse = 0;
    $q('.bx-q').innerHTML = `Il modello ha <code>box-sizing: ${ob.bs}</code>. Regolate la vostra scatola finché bordo e contenuto non coincidono con quelli del modello.`;
    $q('.bx-ob').innerHTML = scatola(ob); $q('.bx-mob').innerHTML = misure(ob); $q('.msg').textContent = ''; $q('.bx-due').classList.remove('ok'); comandi(); aggiorna();
  }
  c.addEventListener('input', e => { const r = e.target.closest('[data-k]'); if (!r || fatto) return; mio[r.dataset.k] = +r.value; r.nextElementSibling.textContent = r.value + 'px'; mosse++; aggiorna(); });
  c.addEventListener('click', e => { if (e.target.closest('[data-a=n]')) return nuovo(); const b = e.target.closest('[data-bs]'); if (b && !fatto) { mio.bs = b.dataset.bs; mosse++; comandi(); aggiorna(); } });
  up(); nuovo();
}

/* ---------- il colore giusto ----------
   coloreLab(el, etichetta): un colore da ottenere con i tre cursori R, G, B; si vedono dal vivo il codice esadecimale
   e rgb(). Livello 1: sei valori per canale (00, 33, 66, 99, CC, FF); livello 2: sedici (00, 11, ... FF). */
const hex2 = n => n.toString(16).toUpperCase().padStart(2, '0');
function coloreLab(el, label = 'Il colore giusto') {
  const st = stat(label);
  let ob, mio, passo, primo, fatto, mosse;
  el.innerHTML = `<div class="card cllab">${turn()}<div class="row"><select class="cl-liv"><option value="51">Livello 1: 00, 33, 66, 99, CC, FF</option><option value="17">Livello 2: 00, 11, 22 ... FF</option></select><button class="btn sec" data-a="n">Altro colore</button></div>
   <p class="q cl-q"></p><div class="cl-due"><div><b>Il modello</b><div class="cl-sw cl-ob"></div></div><div><b>Il vostro colore</b><div class="cl-sw cl-mio"></div><code class="cl-hex"></code></div></div>
   <div class="cl-cmd"></div><p class="cl-dist"></p><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.cllab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Colori ottenuti: ${st.ok} su ${st.tot}`;
  const hex = v => '#' + v.map(hex2).join('');
  function aggiorna() {
    $q('.cl-mio').style.background = hex(mio); $q('.cl-hex').textContent = `${hex(mio)}  =  rgb(${mio.join(', ')})`;
    c.querySelectorAll('.cl-r').forEach((r, i) => { r.querySelector('span').textContent = `${mio[i]} = ${hex2(mio[i])}`; });
    const d = mio.reduce((s, x, i) => s + Math.abs(x - ob[i]), 0) / passo;
    $q('.cl-dist').textContent = fatto ? '' : d === 0 ? '' : d <= 2 ? 'Ci siete quasi!' : d <= 6 ? 'Vi state avvicinando.' : '';
    if (d === 0 && !fatto && mosse) { fatto = true; if (primo) { st.tot++; st.ok++; primo = false; up(); }
      const m = $q('.msg'); m.innerHTML = `Esatto: <code>${hex(ob)}</code>. Ogni coppia di cifre esadecimali è un canale, da 00 (spento) a FF (255, al massimo): rosso, verde, blu.`; m.style.color = 'var(--ok)';
      c.querySelectorAll('.cl-r input').forEach(x => x.disabled = true); }
  }
  function nuovo() {
    passo = +$q('.cl-liv').value; const v = () => passo * rnd(0, 255 / passo);
    do { ob = [v(), v(), v()]; } while (new Set(ob).size === 1 && Math.random() < 0.7);
    mio = [0, 0, 0]; primo = true; fatto = false; mosse = 0;
    const mostra = Math.random() < 0.5;
    $q('.cl-q').innerHTML = mostra ? `Ottenete il colore <code>${hex(ob)}</code> con i tre cursori.` : 'Ottenete con i tre cursori lo stesso colore del modello: guardatelo bene e ragionate su quanto rosso, verde e blu contiene.';
    $q('.cl-ob').style.background = hex(ob); $q('.cl-ob').textContent = mostra ? hex(ob) : '';
    $q('.cl-cmd').innerHTML = ['R (rosso)', 'G (verde)', 'B (blu)'].map((n, i) => `<label class="cl-r"><b>${n}</b><input type="range" min="0" max="255" step="${passo}" value="0" data-i="${i}"><span></span></label>`).join('');
    $q('.msg').textContent = ''; aggiorna();
  }
  c.addEventListener('input', e => { const r = e.target.closest('[data-i]'); if (!r || fatto) return; mio[+r.dataset.i] = +r.value; mosse++; aggiorna(); });
  $q('.cl-liv').onchange = nuovo; $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- le media query ----------
   mediaLab(el, etichetta): un foglio di stile con una regola base e due media query; si prevede l'aspetto della pagina
   a una certa larghezza dello schermo, poi con il cursore si cambia la larghezza e si vede quali regole valgono. */
const MQ_COL = [['tomato', '#ff6347'], ['gold', '#ffd700'], ['lightgreen', '#90ee90'], ['skyblue', '#87ceeb'], ['plum', '#dda0dd'], ['orange', '#ffa500']];
function mqGenera() {
  const mobile = Math.random() < 0.6, b1 = pick([480, 576, 600]), b2 = pick([768, 900, 1024]), col = shuffle(MQ_COL).slice(0, 3);
  const regole = mobile
    ? [{ cond: null, bg: col[0], dir: 'column' }, { cond: ['min', b1], bg: col[1], dir: 'column' }, { cond: ['min', b2], bg: col[2], dir: 'row' }]
    : [{ cond: null, bg: col[0], dir: 'row' }, { cond: ['max', b2], bg: col[1], dir: 'row' }, { cond: ['max', b1], bg: col[2], dir: 'column' }];
  if (Math.random() < 0.4) regole[1].dir = regole[1].dir === 'row' ? 'column' : 'row';
  return { regole, mobile };
}
function mqValuta(R, w) { let s = {}; R.forEach(r => { if (!r.cond || (r.cond[0] === 'min' ? w >= r.cond[1] : w <= r.cond[1])) s = { bg: r.bg, dir: r.dir, r }; }); return s; }
function mediaLab(el, label = 'Le media query') {
  const st = stat(label);
  let G, w0, primo, fatto;
  el.innerHTML = `<div class="card mqlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro foglio di stile</button></div>
   <div class="mq-due"><div class="mq-css"></div><div><p class="q mq-q"></p><div class="mq-opz"></div></div></div>
   <div class="mq-vivo" hidden><label class="bx-r"><b>Larghezza dello schermo</b><input type="range" min="320" max="1280" step="10" class="mq-w"><span class="mq-wv"></span></label><div class="mq-schermo"><div class="mq-pag"><i>A</i><i>B</i><i>C</i></div></div></div>
   <p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.mqlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste al primo colpo: ${st.ok} su ${st.tot}`;
  const desc = s => `sfondo ${s.bg[0]}, box ${s.dir === 'row' ? 'in riga' : 'in colonna'}`;
  function codice(attiva) {
    const r = G.regole, blocco = (x, ind) => [`${ind}.pagina {`, `${ind}  background: ${x.bg[0]};`, `${ind}  flex-direction: ${x.dir};`, `${ind}}`];
    const l = [...blocco(r[0], '').map(t => [t, r[0]])];
    r.slice(1).forEach(x => { l.push(['', null], [`@media (${x.cond[0]}-width: ${x.cond[1]}px) {`, x], ...blocco(x, '  ').map(t => [t, x]), ['}', x]); });
    $q('.mq-css').innerHTML = `<ol class="cod">${l.map(([t, x]) => `<li class="${attiva && x && attiva.has(x) ? 'on' : ''}"><code>${escH(t) || ' '}</code></li>`).join('')}</ol>`;
  }
  function schermo(w) {
    const s = mqValuta(G.regole, w), att = new Set(G.regole.filter(r => !r.cond || (r.cond[0] === 'min' ? w >= r.cond[1] : w <= r.cond[1])));
    $q('.mq-wv').textContent = w + 'px'; codice(att);
    const p = $q('.mq-pag'); p.style.background = s.bg[1]; p.style.flexDirection = s.dir; $q('.mq-schermo').style.width = Math.round(w / 1280 * 100) + '%';
  }
  function nuovo() {
    G = mqGenera(); primo = true; fatto = false;
    const punti = [...new Set(G.regole.filter(r => r.cond).flatMap(r => [r.cond[1], r.cond[1] + (r.cond[0] === 'min' ? -1 : 1)]).concat([360, 1200]))];
    w0 = Math.random() < 0.4 ? pick(punti) : pick([360, 414, 500, 640, 700, 800, 1000, 1200]);
    codice(); $q('.mq-q').innerHTML = `Su uno schermo largo <b>${w0}px</b>, come appare la pagina?`;
    const giusta = desc(mqValuta(G.regole, w0)), opz = new Set([giusta]);
    G.regole.forEach(r => opz.add(desc(r))); MQ_COL.forEach(cc => { if (opz.size < 4) opz.add(desc({ bg: cc, dir: pick(['row', 'column']) })); });
    $q('.mq-opz').innerHTML = shuffle([...opz].slice(0, 4)).map(o => `<button class="ex-o" data-o="${o}"><pre>${o}</pre></button>`).join('');
    $q('.mq-vivo').hidden = true; $q('.msg').textContent = ''; G.giusta = giusta;
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=n]')) return nuovo();
    const o = e.target.closest('.ex-o'); if (!o || fatto) return;
    fatto = true; const ok = o.dataset.o === G.giusta; if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    c.querySelectorAll('.ex-o').forEach(b => { b.disabled = true; if (b.dataset.o === G.giusta) b.classList.add('giusto'); else if (b === o) b.classList.add('sbagliato'); });
    const m = $q('.msg'); m.textContent = (ok ? 'Esatto! ' : 'Non proprio. ') + `A ${w0}px valgono le regole evidenziate nel codice; se più regole valgono, vince l'ultima scritta. ${G.mobile ? 'Qui si parte dal telefono (mobile first) e min-width aggiunge regole per gli schermi più larghi.' : 'Qui si parte dal computer e max-width cambia le regole per gli schermi più stretti.'} Trascinate il cursore per vedere la pagina cambiare.`;
    m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
    $q('.mq-vivo').hidden = false; const r = $q('.mq-w'); r.value = w0; schermo(w0);
  });
  c.addEventListener('input', e => { if (e.target.matches('.mq-w')) schermo(+e.target.value); });
  up(); nuovo();
}

/* ---------- dove finisce la scatola? (CSS Grid) ----------
   gridCelle(el, etichetta): una griglia con i numeri delle linee e una regola grid-column / grid-row per la scatola.
   Si fa clic sulle celle che la scatola occuperà, poi «Controlla»: la scatola viene messa davvero nella griglia
   dal browser, con la stessa regola, e si vede se coincide. */
function gridSpec(n) {
  const s = rnd(1, n), e = rnd(s + 1, n + 1), L = [`${s} / ${e}`, `${s} / span ${e - s}`];
  if (e - s === 1) L.push(`${s}`);
  if (s === 1 && e === n + 1) L.push('1 / -1', '1 / -1');
  if (e === n + 1 && s > 1) L.push(`${s} / -1`);
  return { s, e, t: pick(L) };
}
function gridCelle(el, label = 'Dove finisce la scatola?') {
  const st = stat(label); let G, scelte, primo, fatto;
  el.innerHTML = `<div class="card gclab">${turn()}<div class="row"><button class="btn sec" data-g="n">Altra griglia</button></div>
   <pre class="gc-css"></pre><p class="q">Fate clic sulle celle che la scatola occuperà, poi premete «Controlla».</p>
   <div class="gc-area"><div class="gc-num"></div><div class="gc-righe"></div><div class="gc-grid"></div></div>
   <div class="row"><button class="btn" data-g="c">Controlla</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.gclab'), q = x => c.querySelector(x), up = () => { q('.stat').textContent = `Risposte giuste al primo colpo: ${st.ok} su ${st.tot}`; };
  function nuovo() {
    const cols = pick([3, 4, 4, 5]), rows = 3, col = gridSpec(cols), row = rnd(0, 2) ? gridSpec(rows) : { s: rnd(1, rows), e: 0, t: null };
    if (!row.t) row.e = row.s + 1;
    const tmpl = pick([`repeat(${cols}, 1fr)`, Array(cols).fill('1fr').join(' ')]);
    G = { cols, rows, col, row, tmpl }; scelte = new Set(); primo = true; fatto = false;
    q('.gc-css').innerHTML = `.griglia {\n  display: grid;\n  grid-template-columns: ${tmpl};\n  grid-template-rows: repeat(${rows}, 60px);\n}\n.scatola {\n  grid-column: ${col.t};${row.t ? `\n  grid-row: ${row.t};` : `\n  grid-row: ${row.s};`}\n}`;
    q('.gc-area').style.setProperty('--gc', cols); q('.gc-area').style.setProperty('--gr', rows);
    q('.gc-num').innerHTML = Array.from({ length: cols + 1 }, (_, i) => `<span style="left:${i / cols * 100}%">${i + 1}</span>`).join('');
    q('.gc-righe').innerHTML = Array.from({ length: rows + 1 }, (_, i) => `<span style="top:${i / rows * 100}%">${i + 1}</span>`).join('');
    q('.gc-grid').innerHTML = Array.from({ length: cols * rows }, (_, i) => `<button class="gc-cella" data-i="${i}" style="grid-row:${Math.floor(i / cols) + 1};grid-column:${i % cols + 1}" aria-label="riga ${Math.floor(i / cols) + 1}, colonna ${i % cols + 1}"></button>`).join('');
    q('.msg').textContent = ''; c.classList.remove('fatto');
  }
  function controlla() {
    if (fatto) return;
    const { cols, col, row } = G, giuste = new Set();
    for (let r = row.s; r < row.e; r++) for (let k = col.s; k < col.e; k++) giuste.add((r - 1) * cols + (k - 1));
    const ok = giuste.size === scelte.size && [...giuste].every(i => scelte.has(i)), m = q('.msg');
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    // la scatola vera, messa dal browser con la stessa regola
    q('.gc-grid').querySelectorAll('.scatola').forEach(x => x.remove());
    const b = document.createElement('div'); b.className = 'scatola'; b.textContent = 'scatola';
    b.style.gridColumn = col.t; b.style.gridRow = row.t || String(row.s); q('.gc-grid').appendChild(b);
    c.querySelectorAll('.gc-cella').forEach(x => { const i = +x.dataset.i; x.classList.toggle('giusta', giuste.has(i)); x.classList.toggle('sbagliata', scelte.has(i) && !giuste.has(i)); });
    if (ok) { fatto = true; c.classList.add('fatto'); m.textContent = `Esatto! ${spiega()}`; m.style.color = 'var(--ok)'; }
    else { m.textContent = `Non ancora: la scatola vera è quella colorata. ${spiega()} Correggete le celle e ricontrollate, o passate a un'altra griglia.`; m.style.color = 'var(--ko)'; }
  }
  function spiega() {
    const { cols, col } = G, t = col.t;
    if (t.includes('-1')) return `-1 è l'ultima linea (la ${cols + 1}): la scatola arriva fino in fondo.`;
    if (t.includes('span')) return `span ${col.e - col.s} vuol dire «occupa ${col.e - col.s} ${col.e - col.s === 1 ? 'colonna' : 'colonne'}» a partire dalla linea ${col.s}.`;
    if (!t.includes('/')) return `Con un solo numero la scatola parte dalla linea ${col.s} e occupa una colonna.`;
    return `${col.s} / ${col.e}: dalla linea ${col.s} alla linea ${col.e}, cioè ${col.e - col.s} ${col.e - col.s === 1 ? 'colonna' : 'colonne'}. Si contano le linee, non le celle.`;
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-g=n]')) return nuovo();
    if (e.target.closest('[data-g=c]')) return controlla();
    const x = e.target.closest('.gc-cella'); if (!x || fatto) return;
    const i = +x.dataset.i; scelte.has(i) ? scelte.delete(i) : scelte.add(i); x.classList.toggle('on', scelte.has(i));
    q('.gc-grid').querySelectorAll('.scatola').forEach(y => y.remove()); c.querySelectorAll('.gc-cella').forEach(y => y.classList.remove('giusta', 'sbagliata'));
  });
  up(); nuovo();
}

/* ---------- la curva del tempo (Transizioni e animazioni) ----------
   curveGioco(el, etichetta): tre piste con una pallina ciascuna, animate con funzioni di temporizzazione diverse.
   Per ogni pista si sceglie la funzione giusta tra le pillole, poi «Controlla». */
const CURVE = [
  ['linear', 'va sempre alla stessa velocità'], ['ease-in', 'parte piano e accelera'], ['ease-out', 'parte veloce e frena all\'arrivo'],
  ['ease-in-out', 'va piano all\'inizio e alla fine'], ['steps(4)', 'va a scatti: quattro salti, senza movimento in mezzo']
];
function curveGioco(el, label = 'La curva del tempo') {
  const st = stat(label); let G, primo, fatto;
  el.innerHTML = `<div class="card cvlab">${turn()}<div class="row"><button class="btn sec" data-v="r">Rivedi da capo</button><button class="btn sec" data-v="n">Altre piste</button></div>
   <p class="q">Guardate come si muove ogni pallina e scegliete la sua <code>animation-timing-function</code>.</p><div class="cv-piste"></div>
   <div class="row"><button class="btn" data-v="c">Controlla</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.cvlab'), q = x => c.querySelector(x), up = () => { q('.stat').textContent = `Risposte giuste al primo colpo: ${st.ok} su ${st.tot}`; };
  function piste() {
    q('.cv-piste').innerHTML = G.map((k, i) => `<div class="cv-riga" data-i="${i}"><b class="cv-let">${'ABC'[i]}</b><div class="cv-pista"><i style="animation-timing-function:${CURVE[k][0]}"></i></div>
     <div class="pillole" role="group" aria-label="Pista ${'ABC'[i]}">${CURVE.map((x, j) => `<button type="button" class="pil" data-j="${j}">${x[0]}</button>`).join('')}</div></div>`).join('');
    c.querySelectorAll('.cv-riga').forEach(r => r.querySelectorAll('.pil').forEach(b => b.onclick = () => {
      if (fatto) return; r.querySelectorAll('.pil').forEach(x => x.classList.toggle('on', x === b)); r.dataset.s = b.dataset.j; }));
  }
  function nuovo() { G = shuffle([0, 1, 2, 3, 4]).slice(0, 3); primo = true; fatto = false; piste(); q('.msg').textContent = ''; }
  function controlla() {
    if (fatto) return;
    const righe = [...c.querySelectorAll('.cv-riga')];
    if (righe.some(r => r.dataset.s === undefined)) { const m = q('.msg'); m.textContent = 'Scegliete una funzione per ogni pista.'; m.style.color = 'var(--ko)'; return; }
    const esiti = righe.map((r, i) => +r.dataset.s === G[i]), ok = esiti.every(x => x);
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    righe.forEach((r, i) => { r.classList.toggle('giusta', esiti[i]); r.classList.toggle('sbagliata', !esiti[i]); });
    const m = q('.msg');
    m.innerHTML = ok ? 'Esatto!' + G.map((k, i) => `<br><b>${'ABC'[i]}</b>: <code>${CURVE[k][0]}</code> ${CURVE[k][1]}`).join('')
      : 'Non ancora: correggete le piste rosse.' + righe.map((r, i) => esiti[i] ? '' : `<br><b>${'ABC'[i]}</b>: avete scelto <code>${CURVE[+r.dataset.s][0]}</code>, che ${CURVE[+r.dataset.s][1]}. Guardate di nuovo la pallina.`).join('');
    m.style.color = ok ? 'var(--ok)' : 'var(--ko)'; if (ok) fatto = true;
  }
  q('[data-v=r]').onclick = piste; q('[data-v=n]').onclick = nuovo; q('[data-v=c]').onclick = controlla;
  nuovo(); up();
}
