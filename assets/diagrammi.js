/* diagrammi: diagrammi ER e UML da costruire, per le attività tg-act. Va caricato dopo assets/giochi.js.
   diagLab(el, { tipo: 'er' | 'uml', sfide }, etichetta)
   Si parte da un testo (la situazione) e da un vassoio di pezzi: si fa clic su un pezzo per metterlo sul foglio,
   lo si trascina dove si vuole, si collegano due pezzi facendo clic sul primo e poi sul secondo (oppure lasciando
   un attributo sopra la sua entità, un campo o un metodo sopra la sua classe). «Controlla» confronta con la soluzione
   e dice che cosa va e che cosa manca.
   - ER: entità (rettangoli), associazioni (rombi), attributi (pallini, pieni se sono chiave primaria). Sulle linee tra
     entità e associazione la cardinalità si cambia facendo clic sull'etichetta: (1,1), (0,1), (1,N), (0,N).
     Il controllo guarda la cardinalità massima (1 o N); con minimi: true anche la minima.
   - UML: classi (anche astratte), campi e metodi che si lasciano dentro la classe; tra due classi la relazione si
     cambia facendo clic sull'etichetta: associazione, ereditarietà (dalla figlia al padre), composizione (dal tutto alla parte).
   Ogni sfida: { nome, t (situazione in HTML), pezzi: [{ id, k, n, astratta? }], sol: { archi: [[a, b, etichetta?]], chiavi: [id] },
   falsi: [id] (pezzi che non vanno usati), pos: { id: [x, y] } (dove stanno nella soluzione) }
   k vale 'ent', 'rel', 'att' per l'ER e 'cls', 'campo', 'metodo' per l'UML. Gli stili sono in giochi.css (sezione "diagrammi"). */

const DG_W = 820, DG_H = 470;
const DG_CARD = ['(1,1)', '(0,1)', '(1,N)', '(0,N)'];
const DG_REL = { a: 'associazione', e: 'ereditarietà', c: 'composizione' };
const DG_NOMI = { ent: 'entità', rel: 'associazione', att: 'attributo', cls: 'classe', campo: 'campo', metodo: 'metodo' };
// coppie che si possono collegare; 'dentro' vuol dire che il primo pezzo finisce dentro il secondo (o accanto)
const DG_COPPIE = { er: [['att', 'ent', 'dentro'], ['att', 'rel', 'dentro'], ['ent', 'rel', 'linea']], uml: [['campo', 'cls', 'dentro'], ['metodo', 'cls', 'dentro'], ['cls', 'cls', 'linea']] };

function diagLab(el, cfg, label = 'Costruite il diagramma') {
  const st = stat(label), sfide = cfg.sfide, uml = cfg.tipo === 'uml', coppie = DG_COPPIE[uml ? 'uml' : 'er'];
  let n = 0, S, pos, archi, chiavi, sel, drag, fatti = {};
  el.innerHTML = `<div class="card dglab ${uml ? 'dg-uml' : 'dg-er'}">${turn()}<div class="row">${sfide.length > 1 ? `<select class="mt">${sfide.map((s, i) => `<option value="${i}">${i + 1}. ${escH(s.nome)}</option>`).join('')}</select>` : ''}<span class="dg-stato"></span></div>
   <div class="dg-testo"></div>
   <div class="dg-vassoio" aria-label="Pezzi da mettere sul foglio"></div>
   <div class="dg-foglio"><svg viewBox="0 0 ${DG_W} ${DG_H}" role="img" aria-label="Il diagramma"></svg></div>
   <p class="dg-aiuto"></p>
   <div class="row"><button class="btn sec" data-d="via" disabled>Togli dal foglio</button>${uml ? '' : '<button class="btn sec" data-d="key" disabled>Chiave primaria</button>'}<button class="btn" data-d="chk">Controlla</button><button class="btn sec" data-d="r">Ricomincia</button><button class="btn sec" data-d="sol">Mostra la soluzione</button><button class="btn" data-d="n">Sfida successiva ▶</button></div>
   <ul class="lab-chk dg-chk"></ul><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.dglab'), q = x => c.querySelector(x), svg = q('svg');
  const up = () => { q('.stat').textContent = `Diagrammi completati: ${Object.values(fatti).filter(x => x === 'ok').length} su ${sfide.length}`; };
  const pz = id => S.pezzi.find(p => p.id === id);
  const coppia = (a, b) => { const A = pz(a).k, B = pz(b).k; for (const [x, y, m] of coppie) { if (A === x && B === y) return { a, b, m }; if (A === y && B === x) return { a: b, b: a, m }; } return null; };
  const dentroDi = id => { const e = archi.find(x => x.a === id && coppia(x.a, x.b)?.m === 'dentro'); return e ? e.b : null; };
  const nascosto = id => uml && ['campo', 'metodo'].includes(pz(id).k) && dentroDi(id);

  /* misure dei pezzi */
  const largo = t => Math.max(String(t).length * 7.6 + 24, 70);
  function scatola(id) {
    const p = pz(id), [x, y] = pos[id];
    if (p.k === 'ent') { const w = Math.max(largo(p.n), 110); return { x: x - w / 2, y: y - 22, w, h: 44 }; }
    if (p.k === 'rel') { const w = Math.max(largo(p.n) + 30, 120); return { x: x - w / 2, y: y - 30, w, h: 60 }; }
    if (p.k === 'att') { const w = largo(p.n) + 6; return { x: x - 8, y: y - 10, w, h: 20 }; }
    if (p.k === 'cls') { const m = membri(id), w = Math.max(150, largo(p.n + (p.astratta ? '  ' : '')), ...m.map(z => largo(pz(z).n))), h = 30 + (p.astratta ? 14 : 0) + Math.max(1, m.filter(z => pz(z).k === 'campo').length) * 18 + Math.max(1, m.filter(z => pz(z).k === 'metodo').length) * 18 + 12; return { x: x - w / 2, y: y - 15, w, h }; }
    const w = largo(p.n); return { x: x - w / 2, y: y - 13, w, h: 26 };
  }
  const membri = id => archi.filter(e => e.b === id && coppia(e.a, e.b)?.m === 'dentro').map(e => e.a).sort((a, b) => S.pezzi.findIndex(p => p.id === a) - S.pezzi.findIndex(p => p.id === b));
  const centro = id => { const b = scatola(id); return [b.x + b.w / 2, b.y + b.h / 2]; };
  function bordo(id, verso) {
    // il punto del bordo del pezzo nella direzione di verso
    const b = scatola(id), [cx, cy] = [b.x + b.w / 2, b.y + b.h / 2], dx = verso[0] - cx, dy = verso[1] - cy;
    if (!dx && !dy) return [cx, cy];
    if (pz(id).k === 'att') return pos[id];
    if (pz(id).k === 'rel') { const t = 1 / (Math.abs(dx) / (b.w / 2) + Math.abs(dy) / (b.h / 2)); return [cx + dx * t, cy + dy * t]; }
    const t = Math.min(Math.abs((b.w / 2) / (dx || 1e-9)), Math.abs((b.h / 2) / (dy || 1e-9))); return [cx + dx * t, cy + dy * t];
  }

  /* disegno */
  function disegna() {
    const posati = Object.keys(pos);
    let linee = '', pezzi = '';
    archi.forEach((e, i) => {
      const cp = coppia(e.a, e.b); if (!cp || nascosto(e.a)) return;
      const ca = centro(e.a), cb = centro(e.b), A = bordo(e.a, cb), B = bordo(e.b, ca), on = sel && sel.e === i ? ' on' : '';
      if (cp.m === 'dentro') { linee += `<g class="dg-arco${on}" data-e="${i}"><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/><line class="dg-presa" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/></g>`; return; }
      if (!uml) {
        // tra entità (a) e associazione (b): la cardinalità sta vicino all'entità
        const lx = A[0] + (B[0] - A[0]) * .28, ly = A[1] + (B[1] - A[1]) * .28 - 8, t = e.lab || '?';
        linee += `<g class="dg-arco${on}" data-e="${i}"><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/><line class="dg-presa" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>
          <g class="dg-lab${e.lab ? '' : ' vuota'}" data-l="${i}"><rect x="${lx - 24}" y="${ly - 11}" width="48" height="20" rx="10"/><text x="${lx}" y="${ly + 4}">${t}</text></g></g>`;
      } else {
        const tipo = e.lab || 'a', mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - 10;
        let fr = '';
        const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), pt = (r, d) => [B[0] - Math.cos(ang + d) * r, B[1] - Math.sin(ang + d) * r], pa = (r, d) => [A[0] + Math.cos(ang + d) * r, A[1] + Math.sin(ang + d) * r];
        if (tipo === 'e') { const p1 = pt(16, .45), p2 = pt(16, -.45); fr = `<polygon class="dg-trian" points="${B.join(',')} ${p1.join(',')} ${p2.join(',')}"/>`; }
        if (tipo === 'c') { const p1 = pa(11, .5), p2 = pa(22, 0), p3 = pa(11, -.5); fr = `<polygon class="dg-romb" points="${A.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}"/>`; }
        linee += `<g class="dg-arco${on}" data-e="${i}"><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/><line class="dg-presa" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>${fr}
          <g class="dg-lab" data-l="${i}"><rect x="${mx - 48}" y="${my - 11}" width="96" height="20" rx="10"/><text x="${mx}" y="${my + 4}">${DG_REL[tipo]}</text></g></g>`;
      }
    });
    for (const id of posati) {
      if (nascosto(id)) continue;
      const p = pz(id), b = scatola(id), [x, y] = pos[id], on = sel && sel.n === id ? ' on' : '', t = escH(p.n);
      let f = '';
      if (p.k === 'ent') f = `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="4"/><text x="${x}" y="${y + 5}">${t}</text>`;
      else if (p.k === 'rel') f = `<polygon points="${x},${b.y} ${b.x + b.w},${y} ${x},${b.y + b.h} ${b.x},${y}"/><text x="${x}" y="${y + 5}">${t}</text>`;
      else if (p.k === 'att') f = `<rect class="dg-tocco" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/><circle cx="${x}" cy="${y}" r="6" class="${chiavi.has(id) ? 'chiave' : ''}"/><text x="${x + 12}" y="${y + 4}" class="${chiavi.has(id) ? 'chiave' : ''}">${t}</text>`;
      else if (p.k === 'cls') {
        const m = membri(id), campi = m.filter(z => pz(z).k === 'campo'), met = m.filter(z => pz(z).k === 'metodo');
        let yy = b.y + 20; f = `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3"/>`;
        if (p.astratta) { f += `<text x="${x}" y="${yy - 4}" class="dg-ster">«abstract»</text>`; yy += 14; }
        f += `<text x="${x}" y="${yy}" class="dg-cn${p.astratta ? ' ast' : ''}">${t}</text>`; yy += 10;
        f += `<line class="dg-sep" x1="${b.x}" y1="${yy}" x2="${b.x + b.w}" y2="${yy}"/>`;
        const riga = z => { const s = sel && sel.n === z ? ' on' : ''; yy += 18; return `<text x="${b.x + 8}" y="${yy - 4}" class="dg-mem${s}" data-m="${z}">${escH(pz(z).n)}</text>`; };
        f += campi.map(riga).join(''); if (!campi.length) yy += 18;
        yy += 6; f += `<line class="dg-sep" x1="${b.x}" y1="${yy - 2}" x2="${b.x + b.w}" y2="${yy - 2}"/>`;
        f += met.map(riga).join('');
      } else f = `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="13"/><text x="${x}" y="${y + 5}">${t}</text>`;
      pezzi += `<g class="dg-p dg-${p.k}${on}" data-n="${id}">${f}</g>`;
    }
    svg.innerHTML = `<rect class="dg-fondo" width="${DG_W}" height="${DG_H}"/>${linee}${pezzi}`;
    // il vassoio: i pezzi non ancora sul foglio
    const fuori = S.pezzi.filter(p => !pos[p.id]);
    q('.dg-vassoio').innerHTML = fuori.length ? fuori.map(p => `<button class="dg-v dg-${p.k}" data-v="${p.id}"><small>${DG_NOMI[p.k]}</small>${escH(p.n)}</button>`).join('') : '<em>Tutti i pezzi sono sul foglio.</em>';
    q('[data-d=via]').disabled = !sel;
    if (q('[data-d=key]')) q('[data-d=key]').disabled = !(sel && sel.n && pz(sel.n).k === 'att');
    q('.dg-aiuto').textContent = sel && sel.n ? `Selezionato: ${pz(sel.n).n}. Fate clic su un altro pezzo per collegarli${!uml && pz(sel.n).k === 'att' ? ', oppure segnatelo come chiave primaria' : ''}.`
      : sel ? 'Linea selezionata: potete toglierla.' : uml ? 'Mettete le classi sul foglio, lasciate campi e metodi dentro la loro classe, poi collegate le classi (clic sulla prima e poi sulla seconda). Clic sull\'etichetta di una linea per cambiare il tipo di relazione.'
        : 'Mettete entità e associazioni sul foglio, lasciate ogni attributo sopra la sua entità, poi collegate entità e associazioni (clic sulla prima e poi sulla seconda). Clic sull\'etichetta per cambiare la cardinalità.';
  }

  /* azioni */
  function libero(id) {
    // il primo posto della griglia in cui il pezzo non tocca gli altri
    const altri = Object.keys(pos).filter(z => z !== id && !nascosto(z)).map(scatola), m = 44;
    for (let r = 0; r < 12; r++) for (let k = 0; k < 9; k++) {
      pos[id] = [85 + k * 85, 40 + r * 36]; const b = scatola(id);
      if (b.x < 4 || b.x + b.w > DG_W - 4 || b.y + b.h > DG_H - 4) continue;
      if (altri.every(o => b.x + b.w + m < o.x || o.x + o.w + m < b.x || b.y + b.h + m < o.y || o.y + o.h + m < b.y)) return pos[id];
    }
    return [DG_W / 2, DG_H / 2];
  }
  function collega(a, b) {
    const cp = coppia(a, b); if (!cp) return false;
    if (cp.m === 'dentro') { archi = archi.filter(e => !(e.a === cp.a && coppia(e.a, e.b)?.m === 'dentro')); archi.push({ a: cp.a, b: cp.b }); if (!uml) vicino(cp.a, cp.b); }
    else if (!archi.some(e => (e.a === cp.a && e.b === cp.b) || (e.a === cp.b && e.b === cp.a))) archi.push({ a: cp.a, b: cp.b, lab: uml ? 'a' : null });
    return true;
  }
  function vicino(att, ent) {
    // l'attributo si mette in un posto libero intorno all'entità
    const [ex, ey] = pos[ent], gia = archi.filter(e => e.b === ent && e.a !== att).length, ang = -Math.PI / 2 + gia * .9, r = 78;
    pos[att] = [Math.min(DG_W - 90, Math.max(20, ex + Math.cos(ang) * r * 1.3)), Math.min(DG_H - 15, Math.max(15, ey + Math.sin(ang) * r))];
  }
  function togli(id) { delete pos[id]; chiavi.delete(id); archi = archi.filter(e => e.a !== id && e.b !== id); }
  const puntoSvg = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const r = p.matrixTransform(svg.getScreenCTM().inverse()); return [r.x, r.y]; };
  const sotto = (pt, salta) => Object.keys(pos).filter(id => id !== salta && !nascosto(id)).find(id => { const b = scatola(id); return pt[0] >= b.x && pt[0] <= b.x + b.w && pt[1] >= b.y && pt[1] <= b.y + b.h; });

  function clicPezzo(id) {
    if (sel && sel.n && sel.n !== id && collega(sel.n, id)) { sel = null; disegna(); return; }
    sel = sel && sel.n === id ? null : { n: id }; disegna();
  }
  svg.addEventListener('pointerdown', e => {
    const lab = e.target.closest('[data-l]');
    if (lab) { const a = archi[+lab.dataset.l]; a.lab = uml ? { a: 'e', e: 'c', c: 'a' }[a.lab || 'a'] : DG_CARD[(DG_CARD.indexOf(a.lab) + 1) % DG_CARD.length]; disegna(); return; }
    const m = e.target.closest('[data-m]'); if (m) { sel = sel && sel.n === m.dataset.m ? null : { n: m.dataset.m }; disegna(); return; }
    const g = e.target.closest('[data-n]');
    if (!g) { const a = e.target.closest('[data-e]'); sel = a ? { e: +a.dataset.e } : null; disegna(); return; }
    const id = g.dataset.n, p0 = puntoSvg(e);
    drag = { id, dx: pos[id][0] - p0[0], dy: pos[id][1] - p0[1], mosso: false };
    svg.setPointerCapture(e.pointerId); e.preventDefault();
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return; const p = puntoSvg(e), x = p[0] + drag.dx, y = p[1] + drag.dy;
    if (!drag.mosso && Math.hypot(x - pos[drag.id][0], y - pos[drag.id][1]) < 4) return;
    drag.mosso = true; pos[drag.id] = [Math.max(10, Math.min(DG_W - 10, x)), Math.max(10, Math.min(DG_H - 10, y))]; disegna();
  });
  svg.addEventListener('pointerup', e => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.mosso) return clicPezzo(d.id);
    const su = sotto(puntoSvg(e), d.id);
    if (su) { const cp = coppia(d.id, su); if (cp && cp.m === 'dentro' && cp.a === d.id) collega(d.id, su); }
    disegna();
  });
  c.addEventListener('click', e => {
    const v = e.target.closest('[data-v]');
    if (v) { const id = v.dataset.v; pos[id] = libero(id); if (sel && sel.n) { const cp = coppia(id, sel.n); if (cp && cp.m === 'dentro') collega(id, sel.n); } disegna(); return; }
    const b = e.target.closest('[data-d]'); if (!b) return;
    const a = b.dataset.d;
    if (a === 'via' && sel) { if (sel.n) { if (nascosto(sel.n)) archi = archi.filter(x => x.a !== sel.n); else togli(sel.n); } else archi.splice(sel.e, 1); sel = null; disegna(); }
    if (a === 'key' && sel && sel.n) { chiavi.has(sel.n) ? chiavi.delete(sel.n) : chiavi.add(sel.n); disegna(); }
    if (a === 'chk') controlla();
    if (a === 'r') carica(n);
    if (a === 'n') carica(Math.min(n + 1, sfide.length - 1));
    if (a === 'sol') soluzione();
  });

  /* controllo */
  function controlla() {
    const falsi = new Set(S.falsi || []), buoni = S.pezzi.filter(p => !falsi.has(p.id)), sol = S.sol.archi;
    const solDentro = sol.filter(([a, b]) => coppia(a, b)?.m === 'dentro'), solLinee = sol.filter(([a, b]) => coppia(a, b)?.m === 'linea');
    const C = [];
    const princ = buoni.filter(p => ['ent', 'rel', 'cls'].includes(p.k)), mancanti = princ.filter(p => !pos[p.id]);
    C.push([`${uml ? 'Tutte le classi' : 'Tutte le entità e le associazioni'} sono sul foglio`, !mancanti.length, mancanti.length ? `mancano: ${mancanti.map(p => p.n).join(', ')}` : '']);
    const usatiFalsi = [...falsi].filter(id => pos[id]);
    if (falsi.size) C.push(['Nessun pezzo di troppo', !usatiFalsi.length, usatiFalsi.map(id => `${pz(id).n} non è ${DG_NOMI[pz(id).k] === 'entità' ? 'un\'entità' : 'un ' + DG_NOMI[pz(id).k]} di questo schema`).join('; ')]);
    // gli attributi si confrontano per nome: due «id» in due entità diverse sono intercambiabili
    const nomi = L => L.map(id => pz(id).n.toLowerCase()).sort().join('|');
    const padroni = [...new Set(solDentro.map(([, b]) => b))];
    const sbagliati = padroni.filter(o => nomi(solDentro.filter(([, b]) => b === o).map(([a]) => a)) !== nomi(archi.filter(e => e.b === o && coppia(e.a, e.b)?.m === 'dentro').map(e => e.a)));
    const sciolti = Object.keys(pos).filter(id => ['att', 'campo', 'metodo'].includes(pz(id).k) && !falsi.has(id) && !dentroDi(id));
    C.push([uml ? 'Ogni campo e ogni metodo è nella sua classe' : 'Ogni attributo è attaccato al posto giusto', !sbagliati.length && !sciolti.length,
      [sbagliati.length ? `da sistemare: ${sbagliati.map(o => pz(o).n).join(', ')}` : '', sciolti.length ? `non attaccati: ${sciolti.map(id => pz(id).n).join(', ')}` : ''].filter(Boolean).join('; ')]);
    const trova = (a, b) => archi.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a));
    const linMancanti = solLinee.filter(([a, b]) => !trova(a, b));
    const linTroppo = archi.filter(e => coppia(e.a, e.b)?.m === 'linea' && !solLinee.some(([a, b]) => (a === e.a && b === e.b) || (a === e.b && b === e.a)));
    C.push([uml ? 'Le classi giuste sono collegate' : 'Ogni associazione collega le entità giuste', !linMancanti.length && !linTroppo.length,
      [linMancanti.length ? `manca il collegamento ${linMancanti.map(([a, b]) => pz(a).n + ' - ' + pz(b).n).join(', ')}` : '', linTroppo.length ? `di troppo: ${linTroppo.map(e => pz(e.a).n + ' - ' + pz(e.b).n).join(', ')}` : ''].filter(Boolean).join('; ')]);
    if (uml) {
      const tipoSb = solLinee.filter(([a, b, t]) => { const e = trova(a, b); if (!e) return false; if ((e.lab || 'a') !== (t || 'a')) return true; return t !== 'a' && e.a !== a; });
      C.push(['Il tipo e il verso delle relazioni', !tipoSb.length && !linMancanti.length, tipoSb.map(([a, b, t]) => `${pz(a).n} - ${pz(b).n}: ${DG_REL[t || 'a']}${t === 'e' ? ' (la freccia va da ' + pz(a).n + ' a ' + pz(b).n + ')' : t === 'c' ? ' (il rombo sta dalla parte di ' + pz(a).n + ')' : ''}`).join('; ')]);
    } else {
      const max = l => l ? l.slice(-2, -1) : '';
      const cardSb = solLinee.filter(([a, b, t]) => { const e = trova(a, b); if (!e || !t) return false; return S.minimi ? e.lab !== t : max(e.lab) !== max(t); });
      C.push([S.minimi ? 'Le cardinalità' : 'Le cardinalità massime (1 o N)', !cardSb.length && !linMancanti.length, cardSb.length ? `da rivedere: ${cardSb.map(([a, b]) => pz(a).n + ' - ' + pz(b).n).join(', ')}` : '']);
      const solDi = id => (solDentro.find(([a]) => a === id) || [])[1];
      const kk = (L, di) => new Set(L.filter(id => di(id)).map(id => pz(di(id)).n + '.' + pz(id).n.toLowerCase()));
      const kSol = kk(S.sol.chiavi || [], solDi), kMie = kk([...chiavi], dentroDi), kSb = [...new Set([...kSol, ...kMie])].filter(k => kSol.has(k) !== kMie.has(k));
      C.push(['Ogni entità ha la sua chiave primaria', !kSb.length, kSb.map(k => `${k} ${kSol.has(k) ? 'è' : 'non è'} chiave`).join('; ')]);
    }
    q('.dg-chk').innerHTML = C.map(([t, ok, d]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✔' : '○'} ${escH(t)}${!ok && d ? `<small> ${escH(d)}</small>` : ''}</li>`).join('');
    const tutto = C.every(x => x[1]), m = q('.msg');
    if (tutto) { if (!fatti[n]) { fatti[n] = 'ok'; st.tot++; st.ok++; up(); } m.textContent = `Diagramma completo!${S.y ? ' ' + S.y : ''}`; m.style.color = 'var(--ok)'; q('.dg-stato').innerHTML = '<b style="color:var(--ok)">Completato!</b>'; }
    else { { const k = C.filter(x => x[1]).length; m.textContent = `${k} ${k === 1 ? 'controllo' : 'controlli'} su ${C.length} a posto: sistemate quelli con il cerchio vuoto.`; } m.style.color = 'var(--ko)'; }
  }
  function soluzione() {
    if (!fatti[n]) { fatti[n] = 'sol'; st.tot++; up(); }
    const falsi = new Set(S.falsi || []); pos = {}; archi = []; chiavi = new Set(S.sol.chiavi || []); sel = null;
    for (const p of S.pezzi) if (!falsi.has(p.id) && S.pos[p.id]) pos[p.id] = S.pos[p.id].slice();
    for (const [a, b, t] of S.sol.archi) { const cp = coppia(a, b); if (!cp) continue; if (cp.m === 'dentro') { archi.push({ a: cp.a, b: cp.b }); if (!pos[cp.a]) pos[cp.a] = pos[cp.b].slice(); } else archi.push({ a, b, lab: t || (uml ? 'a' : null) }); }
    disegna(); q('.dg-chk').innerHTML = ''; q('.msg').textContent = 'Ecco una soluzione: confrontatela con la vostra.'; q('.msg').style.color = 'var(--mute)';
    q('.dg-stato').innerHTML = '<span style="color:var(--mute)">Soluzione mostrata</span>';
  }
  function carica(i) {
    n = i; S = sfide[n]; pos = {}; archi = []; chiavi = new Set(); sel = null; drag = null;
    if (q('.mt')) { q('.mt').value = n; q('.mt').dispatchEvent(new Event('sync')); }
    q('.dg-testo').innerHTML = S.t; q('.dg-chk').innerHTML = ''; q('.msg').textContent = '';
    q('.dg-stato').innerHTML = fatti[n] === 'ok' ? '<b style="color:var(--ok)">✓ già fatto</b>' : '';
    q('[data-d=n]').style.display = n < sfide.length - 1 ? '' : 'none';
    disegna();
  }
  if (q('.mt')) { q('.mt').onchange = () => carica(+q('.mt').value); if (typeof pillole === 'function') pillole(el); }
  up(); carica(0);
}
