/* Storia e licenze (Informatica 1): giochi ad hoc sulle licenze. Solo definizioni: va caricato dopo assets/giochi.js.
   - licLab(el, etichetta): la carta dei diritti. Per un programma con la sua licenza si decide, diritto per diritto,
     che cosa si può fare; poi si controlla. Le categorie sono quelle dello smistamento della pagina.
   Gli stili sono in assets/giochi.css (sezione "licenze"). */
const LC_DIR = [['🆓', 'Usarlo senza mai pagare', 'almeno la versione di base'], ['⭐', 'Avere tutte le funzioni gratis', 'senza acquisti né abbonamenti'], ['🔍', 'Leggere e modificare il codice', 'il sorgente è pubblico'], ['🔒', 'Chiudere la propria versione', 'distribuirla modificata come proprietaria']];
const LC_TIPI = {
  gpl: { n: 'Libero con copyleft (GNU GPL)', d: [1, 1, 1, 0], y: 'Con la GPL si può usare, studiare, modificare e ridistribuire, ma le versioni derivate devono restare libere con la stessa licenza: chiuderle non si può (copyleft).' },
  lib: { n: 'Libero senza copyleft (MIT, BSD, Apache)', d: [1, 1, 1, 1], y: 'Una licenza permissiva concede tutto, anche di rendere proprietaria la propria versione modificata.' },
  eula: { n: 'Proprietario con EULA', d: [0, 0, 0, 0], y: 'Si compra il diritto di usarlo secondo il contratto (EULA): il codice non è pubblico e non si può modificare né ridistribuire.' },
  free: { n: 'Freeware', d: [1, 1, 0, 0], y: 'Il freeware è gratuito per sempre e completo, ma resta proprietario: il codice non si vede e non si modifica.' },
  share: { n: 'Shareware', d: [0, 0, 0, 0], y: 'Lo shareware si prova gratis per un periodo; per continuare a usarlo si paga. Il codice resta chiuso.' },
  fm: { n: 'Freemium', d: [1, 0, 0, 0], y: 'Il freemium è gratuito nella versione di base; le funzioni extra (o niente pubblicità) si pagano. Codice chiuso.' }
};
const LC_CASI = [['🐧', 'Il kernel Linux', 'gpl'], ['🦊', 'Un browser con licenza GPL', 'gpl'], ['📚', 'Una libreria con licenza MIT', 'lib'], ['🧩', 'Un modulo con licenza BSD', 'lib'], ['🪟', 'Windows', 'eula'], ['📝', 'Microsoft Office', 'eula'],
  ['🎨', 'Un programma di disegno gratuito, senza codice pubblico', 'free'], ['🗜️', 'Un programma di compressione: 40 giorni di prova', 'share'], ['🎮', 'Un gioco gratis con acquisti per sbloccare i livelli', 'fm'], ['🎵', 'Un\'app di musica: gratis con pubblicità, senza pubblicità a pagamento', 'fm']];
function licLab(el, label = 'La carta dei diritti') {
  const st = stat(label);
  let caso, last = -1, scelte, chiuso;
  el.innerHTML = `<div class="card lclab">${turn()}<div class="lc-carta"><div class="lc-testa"><i class="lc-ico"></i><div><b class="lc-nome"></b><small class="lc-tipo"></small><span class="lc-timbro" hidden></span></div></div>
   <div class="lc-dir">${LC_DIR.map(([ic, t, s], k) => `<button class="lc-d" data-d="${k}"><i>${ic}</i><span><b>${t}</b><small>${s}</small></span><em>?</em></button>`).join('')}</div></div>
   <p class="lc-aiuto">Fate clic su ogni diritto: ✓ si può, ✗ non si può.</p><div class="row"><button class="btn lc-ok">Controlla</button><button class="btn sec lc-alt">Altro programma</button></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.lclab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Carte giuste: ${st.ok} su ${st.tot}`;
  function disegna(giuste) {
    c.querySelectorAll('.lc-d').forEach((b, k) => { const v = scelte[k]; b.className = 'lc-d' + (v === 1 ? ' si' : v === 0 ? ' no' : '') + (giuste ? (giuste[k] === v ? ' giusta' : ' sbagliata') : ''); b.querySelector('em').textContent = v === 1 ? '✓' : v === 0 ? '✗' : '?'; });
  }
  function nuovo() {
    let i; do { i = rnd(0, LC_CASI.length - 1); } while (i === last); last = i; caso = LC_CASI[i]; scelte = [null, null, null, null]; chiuso = false;
    $q('.lc-ico').textContent = caso[0]; $q('.lc-nome').textContent = caso[1]; $q('.lc-tipo').textContent = LC_TIPI[caso[2]].n; $q('.lc-timbro').hidden = true; $q('.msg').textContent = ''; disegna();
  }
  c.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d && !chiuso) { const k = +d.dataset.d; scelte[k] = scelte[k] === 1 ? 0 : 1; disegna(); }
    if (e.target.closest('.lc-alt')) nuovo();
    if (e.target.closest('.lc-ok') && !chiuso) {
      const m = $q('.msg'); if (scelte.includes(null)) { m.textContent = 'Decidete prima tutti e quattro i diritti.'; m.style.color = 'var(--mute)'; return; }
      const T = LC_TIPI[caso[2]], ok = T.d.every((v, k) => v === scelte[k]); chiuso = true; st.tot++; if (ok) st.ok++; up(); disegna(T.d);
      const t = $q('.lc-timbro'); t.hidden = false; t.textContent = T.d[2] ? 'LIBERO' : 'PROPRIETARIO'; t.className = 'lc-timbro' + (T.d[2] ? ' lib' : '');
      m.textContent = (ok ? 'Giusto! ' : 'Non proprio: guardate i diritti segnati in rosso. ') + T.y; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
    }
  });
  up(); nuovo();
}
