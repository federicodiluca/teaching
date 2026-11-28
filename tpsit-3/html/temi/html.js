/* HTML (TPSIT 3): giochi ad hoc. Solo definizioni: va caricato dopo assets/giochi.js.
   - browserLab(el, etichetta): una pagina HTML e il browser che la mostra. Data una riga del codice si fa clic su dove
     si vede (scheda, icona, pagina, oppure da nessuna parte); data una parte del browser si fa clic sulla riga che la crea.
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
