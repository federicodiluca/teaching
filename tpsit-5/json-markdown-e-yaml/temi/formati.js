/* JSON, Markdown e YAML (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - percorsoLab(el, etichetta): un documento JSON disegnato come albero; dato un percorso (dati.studenti[1].voti[0])
     si fa clic sul nodo giusto, e si vede la strada dalla radice.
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
