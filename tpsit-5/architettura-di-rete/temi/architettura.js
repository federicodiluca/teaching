/* Architettura di rete (TPSIT 5): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - guastiLab(el, etichetta): il sistema regge? Un sistema centralizzato e uno distribuito con i dati replicati:
     si spengono e riaccendono i nodi con un clic e si vede quali servizi restano disponibili. Missioni.
   Gli stili sono in assets/giochi.css (sezione "architettura di rete"). */

const GU_SISTEMI = [
  { nome: 'Centralizzato', desc: 'Un solo grande server tiene tutti i servizi: è semplice da gestire, ma è un unico punto di guasto.',
    nodi: [{ id: 'S', nome: 'Server', x: 300, y: 120, servizi: ['Posta', 'Registro', 'Sito', 'File'] }] },
  { nome: 'Distribuito', desc: 'Quattro nodi più piccoli; ogni servizio è replicato su due nodi diversi, che si tengono aggiornati tra loro.',
    nodi: [{ id: 'A', nome: 'Nodo A', x: 150, y: 70, servizi: ['Posta', 'Registro'] }, { id: 'B', nome: 'Nodo B', x: 450, y: 70, servizi: ['Registro', 'Sito'] },
      { id: 'C', nome: 'Nodo C', x: 450, y: 190, servizi: ['Sito', 'File'] }, { id: 'D', nome: 'Nodo D', x: 150, y: 190, servizi: ['File', 'Posta'] }] }
];
const GU_SERVIZI = ['Posta', 'Registro', 'Sito', 'File'];
const GU_MISSIONI = [
  { si: 0, t: 'Nel sistema centralizzato, fate un guasto: quanti servizi restano?', ok: (sp, att) => sp.size === 1 && att === 0, nota: 'Un guasto al server centrale ferma tutto: è il suo punto debole.' },
  { si: 1, t: 'Nel sistema distribuito, <b>spegnete 2 nodi</b> lasciando attivi tutti e 4 i servizi.', ok: (sp, att) => sp.size === 2 && att === 4, nota: 'Funziona se i due nodi spenti non tengono le stesse repliche: ogni servizio ha ancora una copia accesa. È la tolleranza ai guasti.' },
  { si: 1, t: 'Nel sistema distribuito, trovate i <b>2 nodi</b> che, spenti, fanno perdere un servizio.', ok: (sp, att) => sp.size === 2 && att < 4, nota: 'Se cadono proprio i due nodi con le repliche dello stesso servizio, quel servizio si ferma: la replica riduce il rischio, non lo azzera.' },
  { si: 1, t: 'Spegnete <b>3 nodi</b> con ancora almeno <b>2 servizi</b> attivi.', ok: (sp, att) => sp.size === 3 && att >= 2, nota: 'Anche con un solo nodo acceso, i suoi servizi continuano: il sistema degrada poco a poco invece di fermarsi del tutto.' }
];
function guastiLab(el, label = 'Il sistema regge?') {
  const st = stat(label);
  let si = 0, spenti, fatte = new Set();
  el.innerHTML = `<div class="card gulab">${turn()}<div class="row"><select class="gu-sc">${GU_SISTEMI.map((s, i) => `<option value="${i}">${s.nome}</option>`).join('')}</select><button class="btn sec" data-a="r">Riaccendi tutto</button></div>
   <p class="q gu-desc"></p><div class="cc-mis gu-mis"></div><div class="gu-svg"></div><div class="gu-serv"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.gulab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Missioni completate: ${fatte.size} su ${GU_MISSIONI.length}`;
  const attivi = () => { const S = GU_SISTEMI[si]; return GU_SERVIZI.filter(sv => S.nodi.some(n => !spenti.has(n.id) && n.servizi.includes(sv))); };
  function disegna() {
    const S = GU_SISTEMI[si], att = attivi();
    let s = `<g class="gu-utenti">${[0, 1, 2, 3, 4].map(i => `<text x="${60 + i * 120}" y="282">💻</text>`).join('')}</g>`;
    S.nodi.forEach(n => { [0, 1, 2, 3, 4].forEach(i => s += `<line x1="${60 + i * 120}" y1="262" x2="${n.x}" y2="${n.y + 30}" class="gu-l${spenti.has(n.id) ? ' off' : ''}"/>`); });
    if (S.nodi.length > 1) S.nodi.forEach((n, i) => { const m = S.nodi[(i + 1) % S.nodi.length]; s += `<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" class="gu-rep${spenti.has(n.id) || spenti.has(m.id) ? ' off' : ''}"/>`; });
    S.nodi.forEach(n => { const off = spenti.has(n.id);
      s += `<g class="gu-n${off ? ' off' : ''}" data-n="${n.id}" transform="translate(${n.x},${n.y})"><rect x="-80" y="-32" width="160" height="64" rx="12"/><text y="-10" class="t">${off ? '💥 ' : '🖥️ '}${n.nome}</text><text y="14" class="s">${n.servizi.join(' · ')}</text></g>`; });
    $q('.gu-svg').innerHTML = `<svg viewBox="0 0 600 300" class="gu">${s}</svg>`;
    $q('.gu-serv').innerHTML = GU_SERVIZI.map(sv => `<span class="gu-sv${att.includes(sv) ? '' : ' giu'}">${att.includes(sv) ? '✅' : '⛔'} ${sv}</span>`).join('');
    $q('.gu-mis').innerHTML = '<b>Missioni</b><ol>' + GU_MISSIONI.map((m, i) => `<li class="${fatte.has(i) ? 'fatta' : ''}">${m.si !== si ? `<i>(${GU_SISTEMI[m.si].nome})</i> ` : ''}${m.t}${fatte.has(i) ? ' ✓' : ''}</li>`).join('') + '</ol>';
  }
  function carica() { si = +$q('.gu-sc').value; spenti = new Set(); $q('.gu-desc').textContent = GU_SISTEMI[si].desc + ' Fate clic su un nodo per spegnerlo o riaccenderlo.'; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-a=r]')) { spenti = new Set(); $q('.msg').textContent = ''; disegna(); return; }
    const g = e.target.closest('[data-n]'); if (!g) return; const id = g.dataset.n; spenti.has(id) ? spenti.delete(id) : spenti.add(id);
    const att = attivi().length, m = $q('.msg'); let nuova = null;
    GU_MISSIONI.forEach((mi, i) => { if (!fatte.has(i) && mi.si === si && mi.ok(spenti, att)) { fatte.add(i); nuova = mi; } });
    if (nuova) { st.tot = GU_MISSIONI.length; st.ok = fatte.size; up(); m.textContent = 'Missione compiuta! ' + nuova.nota; m.style.color = 'var(--ok)'; }
    else { m.textContent = `Servizi attivi: ${att} su 4.`; m.style.color = att === 4 ? 'var(--ok)' : att ? 'var(--ink)' : 'var(--ko)'; }
    disegna();
  });
  $q('.gu-sc').onchange = carica; up(); carica();
}
