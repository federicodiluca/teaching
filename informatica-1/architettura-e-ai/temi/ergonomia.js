/* L'informatica intorno a te (Informatica 1): la postazione ergonomica. Solo definizioni: va caricato dopo assets/giochi.js.
   - ergoLab(el, etichetta): una persona alla scrivania vista di lato, in SVG. Con i cursori si regolano sedia, distanza,
     altezza e inclinazione del monitor e la posizione della lampada, finché tutte le regole sono verdi.
     Valori delle linee guida: monitor a 50-70 cm, bordo superiore all'altezza degli occhi o poco sotto, inclinazione
     100°-110°, coscia e gamba ad angolo retto con i piedi a terra, luce di lato.
   Gli stili sono in assets/giochi.css (sezione "ergonomia"). */
function ergoLab(el, label = 'La postazione giusta') {
  const st = stat(label);
  let S, finito;
  const CUR = [['sedia', 'Altezza della sedia', 35, 65, 'cm'], ['dist', 'Distanza del monitor dagli occhi', 25, 110, 'cm'], ['alto', 'Altezza del monitor (supporto)', 0, 40, 'cm'], ['incl', 'Inclinazione del monitor', 80, 130, '°']];
  el.innerHTML = `<div class="card erlab">${turn()}<div class="er-due"><svg class="er-svg" viewBox="0 0 350 320" role="img" aria-label="Persona seduta alla scrivania vista di lato"></svg>
   <div class="er-com">${CUR.map(([k, t, a, b, u]) => `<label class="er-cur"><span>${t}: <b data-v="${k}"></b> ${u}</span><input type="range" min="${a}" max="${b}" data-k="${k}"></label>`).join('')}
   <div class="er-lamp">Lampada: <button class="btn sec" data-l="fronte">di fronte</button><button class="btn sec" data-l="lato">di lato</button><button class="btn sec" data-l="dietro">alle spalle</button></div>
   <ul class="er-reg"></ul></div></div><p class="msg"></p><div class="row"><button class="btn sec er-alt">Un'altra postazione da sistemare</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.erlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Postazioni sistemate: ${st.ok} su ${st.tot}`;
  const K = 1.75, PAV = 305, X0 = 40; // 1 cm = 1,75 px; pavimento; schienale
  const y = h => PAV - h * K, GAMBA = 48, STINCO = 45, BUSTO = 75, SCRIV = 72;
  function regole() {
    const occhi = S.sedia + BUSTO, bordo = SCRIV + S.alto + 30, dif = bordo - occhi;
    return [['dist', S.dist >= 50 && S.dist <= 70, `Monitor a 50-70 cm dagli occhi (ora ${S.dist} cm)`],
      ['alto', dif <= 0 && dif >= -8, `Bordo superiore del monitor all'altezza degli occhi o poco sotto (${dif > 0 ? `ora ${dif} cm sopra: collo piegato all'indietro` : dif < -8 ? `ora ${-dif} cm sotto: collo piegato in avanti` : 'ok'})`],
      ['incl', S.incl >= 100 && S.incl <= 110, `Monitor inclinato di 100°-110° (ora ${S.incl}°)`],
      ['sedia', Math.abs(S.sedia - GAMBA) <= 3, S.sedia > GAMBA + 3 ? 'Piedi a terra: la sedia è troppo alta, i piedi restano sospesi' : S.sedia < GAMBA - 3 ? 'Coscia e gamba ad angolo retto: la sedia è troppo bassa, le ginocchia salgono' : 'Coscia e gamba ad angolo retto, piedi a terra'],
      ['lamp', S.lamp === 'lato', S.lamp === 'fronte' ? 'Luce di lato: di fronte abbaglia' : S.lamp === 'dietro' ? 'Luce di lato: alle spalle fa riflessi sullo schermo' : 'Luce di lato, senza riflessi']];
  }
  function disegna() {
    CUR.forEach(([k]) => { $q(`[data-k="${k}"]`).value = S[k]; $q(`[data-v="${k}"]`).textContent = S[k]; });
    c.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === S.lamp));
    const R = regole(), ok = Object.fromEntries(R.map(r => [r[0], r[1]]));
    const seduta = y(S.sedia), anca = [X0 + 18, y(S.sedia - 3)], ginocchio = [anca[0] + 46 * K, y(S.sedia - 3)];
    let piede; const h = S.sedia - 3; // altezza del ginocchio da terra in cm (la coscia ha uno spessore)
    if (h >= STINCO) piede = [ginocchio[0], ginocchio[1] + STINCO * K]; else piede = [ginocchio[0] + Math.sqrt(STINCO * STINCO - h * h) * K, PAV];
    const spalla = [anca[0] + 6, anca[1] - (BUSTO - 12) * K], occhio = [spalla[0] + 14, y(S.sedia + BUSTO)], testa = [occhio[0] - 6, occhio[1] - 4];
    const xs = occhio[0] + S.dist * K, base = y(SCRIV), cima = y(SCRIV + S.alto + 30), alt = 30 * K;
    const a = (S.incl - 90) * Math.PI / 180, bx = xs, by = y(SCRIV + S.alto), tx = bx + Math.sin(a) * alt, ty = by - Math.cos(a) * alt;
    const vista = ok.alto ? 'ok' : 'ko', col = v => v ? 'var(--tg-ok)' : 'var(--tg-ko)';
    const lx = { fronte: xs + 70, lato: (occhio[0] + xs) / 2, dietro: X0 - 10 }[S.lamp];
    let s = `<rect x="0" y="${PAV}" width="350" height="15" class="er-pav"/>`;
    s += `<rect x="${xs - 70}" y="${base}" width="150" height="6" class="er-mob"/><rect x="${xs + 74}" y="${base}" width="6" height="${PAV - base}" class="er-mob"/>`;
    s += `<rect x="${bx - 10}" y="${by}" width="20" height="${base - by}" class="er-mob"/><line x1="${bx}" y1="${by}" x2="${tx}" y2="${ty}" class="er-mon" style="stroke:${col(ok.incl)}"/>`;
    s += `<line x1="${X0}" y1="${seduta}" x2="${X0 + 110}" y2="${seduta}" class="er-sed"/><line x1="${X0}" y1="${seduta}" x2="${X0 - 4}" y2="${seduta - 90}" class="er-sed"/><line x1="${X0 + 55}" y1="${seduta}" x2="${X0 + 55}" y2="${PAV}" class="er-sed"/>`;
    s += `<line x1="${occhio[0]}" y1="${occhio[1]}" x2="${(bx + tx) / 2}" y2="${(by + ty) / 2}" class="er-vista ${vista}"/>`;
    s += `<path d="M${anca} L${spalla}" class="er-corpo"/><path d="M${anca} L${ginocchio} L${piede}" class="er-corpo" style="stroke:${col(ok.sedia)}"/><line x1="${piede[0]}" y1="${piede[1]}" x2="${piede[0] + 22}" y2="${piede[1]}" class="er-corpo" style="stroke:${col(ok.sedia)}"/>`;
    s += `<path d="M${spalla} L${spalla[0] + 28} ${spalla[1] + 50} L${Math.min(xs - 20, spalla[0] + 95)} ${base - 4}" class="er-corpo br"/><circle cx="${testa[0]}" cy="${testa[1]}" r="13" class="er-testa"/><circle cx="${occhio[0] + 6}" cy="${occhio[1]}" r="2.5" class="er-occhio"/>`;
    s += `<g class="er-lampada" transform="translate(${lx} ${y(135)})"><circle r="11" style="fill:${S.lamp === 'lato' ? '#fde047' : '#fb923c'}"/><text y="4">💡</text></g>`;
    if (S.lamp === 'dietro') s += `<line x1="${lx}" y1="${y(135)}" x2="${(bx + tx) / 2}" y2="${(by + ty) / 2}" class="er-riflesso"/>`;
    if (S.lamp === 'fronte') s += `<line x1="${lx}" y1="${y(135)}" x2="${occhio[0] + 6}" y2="${occhio[1]}" class="er-riflesso"/>`;
    s += `<text x="${(occhio[0] + xs) / 2 + 10}" y="${base + 20}" class="er-mis" style="fill:${col(ok.dist)}">${S.dist} cm</text>`;
    $q('.er-svg').innerHTML = s;
    $q('.er-reg').innerHTML = R.map(([k, v, t]) => `<li class="${v ? 'ok' : ''}">${v ? '✓' : '✗'} ${t}</li>`).join('');
    const m = $q('.msg');
    if (R.every(r => r[1])) { if (!finito) { finito = true; st.tot++; st.ok++; up(); } m.textContent = 'Postazione perfetta! Ricordate anche le pause: ogni tanto alzatevi e guardate lontano.'; m.style.color = 'var(--ok)'; }
    else { m.textContent = `Regole rispettate: ${R.filter(r => r[1]).length} su ${R.length}.`; m.style.color = 'var(--mute)'; }
  }
  function nuovo() {
    finito = false;
    do S = { sedia: pick([36, 40, 58, 62, 65]), dist: pick([28, 35, 85, 100]), alto: rnd(0, 40), incl: pick([82, 88, 120, 128]), lamp: pick(['fronte', 'dietro']) }; while (regole().filter(r => r[1]).length > 1);
    disegna();
  }
  c.addEventListener('input', e => { const k = e.target.dataset.k; if (k) { S[k] = +e.target.value; disegna(); } });
  c.addEventListener('click', e => { const l = e.target.closest('[data-l]'); if (l) { S.lamp = l.dataset.l; disegna(); } if (e.target.closest('.er-alt')) nuovo(); });
  up(); nuovo();
}
