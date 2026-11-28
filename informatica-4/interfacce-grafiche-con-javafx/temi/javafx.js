/* Interfacce grafiche con JavaFX (Informatica 4). Solo definizioni: va caricato dopo assets/giochi.js e assets/codice.js.
   Gli esempi sono quelli dei progetti java-learning-2-fx (form di saluto) e java-learning-5-fx (studenti CRUD).
   - layoutLab(el, etichetta): la finestra come il modello. Si scelgono contenitore (VBox o HBox), alignment, spacing,
     padding e ordine dei nodi; la finestra e il codice FXML cambiano dal vivo.
   - etichettaGen(): generatore per mount, che cosa mostra la Label dopo il clic sul pulsante
   - completaFx: esercizi per completa
   Gli stili sono in assets/giochi.css (sezione "JavaFX"). */

/* i nodi: [tipo, testo, attributo FXML] */
const FX_SCHERMATE = [
  { tit: 'Form di saluto!', nodi: [['TextField', 'Inserisci il tuo nome', 'promptText'], ['Spinner', '18', 'initialValue'], ['Button', 'Saluta', 'text'], ['Label', 'Ciao, Anna! Hai 18 anni.', 'text']] },
  { tit: 'Accesso', nodi: [['Label', 'Utente', 'text'], ['TextField', 'nome utente', 'promptText'], ['Label', 'Password', 'text'], ['PasswordField', '••••••', 'promptText'], ['Button', 'Entra', 'text']] },
  { tit: 'Studenti', nodi: [['Button', 'Aggiungi', 'text'], ['Button', 'Rimuovi selezionato', 'text'], ['Button', 'Chiudi', 'text']] },
  { tit: 'Iscrizione', nodi: [['Label', 'Scegli la classe', 'text'], ['ComboBox', '1A', 'value'], ['CheckBox', 'Studente con DSA', 'text'], ['Button', 'Conferma', 'text']] }
];
const FX_POS = ['TOP_LEFT', 'TOP_CENTER', 'TOP_RIGHT', 'CENTER_LEFT', 'CENTER', 'CENTER_RIGHT', 'BOTTOM_LEFT', 'BOTTOM_CENTER', 'BOTTOM_RIGHT'];
function fxNodo([t, x]) {
  const e = escH(x);
  if (t === 'Button') return `<span class="fxw-b">${e}</span>`;
  if (t === 'Label') return `<span class="fxw-l">${e}</span>`;
  if (t === 'TextField' || t === 'PasswordField') return `<span class="fxw-t">${e}</span>`;
  if (t === 'Spinner') return `<span class="fxw-sp"><span>${e}</span><i>▲<br>▼</i></span>`;
  if (t === 'ComboBox') return `<span class="fxw-cb">${e} <i>▾</i></span>`;
  if (t === 'CheckBox') return `<span class="fxw-ck"><i></i>${e}</span>`;
  return e;
}
function fxFinestra(S, schermata) {
  const [v, h] = S.al === 'CENTER' ? ['CENTER', 'CENTER'] : S.al.split('_'), m = { TOP: 'flex-start', LEFT: 'flex-start', CENTER: 'center', BOTTOM: 'flex-end', RIGHT: 'flex-end' };
  const vb = S.root === 'VBox', st = `flex-direction:${vb ? 'column' : 'row'};justify-content:${m[vb ? v : h]};align-items:${m[vb ? h : v]};gap:${S.sp}px;padding:${S.pad}px`;
  return `<div class="fxw"><div class="fxw-bar"><span>${escH(schermata.tit)}</span><i>–</i><i>□</i><i>✕</i></div><div class="fxw-body ${vb ? 'v' : 'h'}" style="${st}">${S.ord.map(i => `<span class="fxw-n fxw-${schermata.nodi[i][0]}">${fxNodo(schermata.nodi[i])}</span>`).join('')}</div></div>`;
}
function fxFxml(S, schermata) {
  const r = [`<${S.root} alignment="${S.al}" spacing="${S.sp.toFixed(1)}">`];
  if (S.pad) r.push('    <padding>', `        <Insets top="${S.pad.toFixed(1)}" right="${S.pad.toFixed(1)}" bottom="${S.pad.toFixed(1)}" left="${S.pad.toFixed(1)}"/>`, '    </padding>');
  S.ord.forEach(i => { const [t, x, a] = schermata.nodi[i]; r.push(`    <${t} ${a}="${t === 'PasswordField' ? 'password' : x}"/>`); });
  r.push(`</${S.root}>`); return r;
}
function layoutLab(el, label = 'La finestra come il modello') {
  const st = stat(label);
  let sc, ob, mio, usate, clic, diff, primo, fatto;
  el.innerHTML = `<div class="card fxlab">${turn()}<div class="row"><select class="jf-liv"><option value="1">Livello 1: contenitore e alignment</option><option value="2">Livello 2: anche spacing e padding</option><option value="3">Livello 3: anche l'ordine dei nodi</option></select><button class="btn sec" data-a="n">Altra finestra</button></div>
   <p class="q">Cambiate le proprietà del contenitore finché la vostra finestra non è uguale al modello.</p><div class="jf-cmd"></div>
   <div class="jf-due"><div><b>Il modello</b><div class="jf-ob"></div></div><div><b>La vostra finestra</b><div class="jf-mio"></div></div></div>
   <details class="jf-code" open><summary>Il codice FXML</summary><div class="jf-xml"></div></details><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.fxlab'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Finestre ricopiate senza clic a vuoto: ${st.ok} su ${st.tot}`;
  const B = (k, v, t = v) => `<button class="btn sec jf-b${String(mio[k]) === String(v) ? ' on' : ''}" data-k="${k}" data-v="${v}">${t}</button>`;
  function comandi() {
    let h = `<div class="jf-g"><span>Contenitore</span>${B('root', 'VBox', 'VBox (in colonna)')}${B('root', 'HBox', 'HBox (in riga)')}</div>
      <div class="jf-g"><span>alignment</span><div class="jf-pos">${FX_POS.map(p => `<button class="jf-p${mio.al === p ? ' on' : ''}" data-k="al" data-v="${p}" title="${p}">${p.replace('_', ' ')}</button>`).join('')}</div></div>`;
    if (usate.includes('sp')) h += `<div class="jf-g"><span>spacing</span>${[0, 10, 20].map(v => B('sp', v)).join('')}<span>padding</span>${[0, 20].map(v => B('pad', v)).join('')}</div>`;
    if (usate.includes('ord')) h += `<div class="jf-g jf-ord"><span>Ordine dei nodi</span>${mio.ord.map((i, k) => `<span class="jf-on">${sc.nodi[i][0]} <small>${escH(sc.nodi[i][1].slice(0, 14))}</small>${k ? `<button class="jf-su" data-su="${k}" title="Sposta su">▲</button>` : ''}</span>`).join('')}</div>`;
    $q('.jf-cmd').innerHTML = h;
  }
  const uguali = () => usate.every(k => k === 'ord' ? mio.ord.join() === ob.ord.join() : k === 'sp' ? mio.sp === ob.sp && mio.pad === ob.pad : mio[k] === ob[k]);
  function aggiorna() {
    comandi(); $q('.jf-mio').innerHTML = fxFinestra(mio, sc); $q('.jf-xml').innerHTML = codiceHTML(fxFxml(mio, sc), 'xml');
    if (uguali() && !fatto) { fatto = true; const pulito = clic <= diff; if (primo) { st.tot++; if (pulito) st.ok++; primo = false; up(); }
      const m = $q('.msg'); m.textContent = `Uguale al modello${pulito ? ', senza clic a vuoto' : ` (con ${clic} clic, ne bastavano ${diff})`}! Nel codice FXML si vede come scriverla.`; m.style.color = 'var(--ok)'; $q('.jf-due').classList.add('ok'); }
  }
  function nuovo() {
    const liv = +$q('.jf-liv').value; usate = liv === 1 ? ['root', 'al'] : liv === 2 ? ['root', 'al', 'sp'] : ['root', 'al', 'sp', 'ord'];
    sc = pick(FX_SCHERMATE); const base = sc.nodi.map((_, i) => i);
    mio = { root: 'VBox', al: 'TOP_LEFT', sp: 0, pad: 0, ord: base.slice() };
    do { ob = { root: pick(['VBox', 'HBox']), al: pick(FX_POS), sp: liv > 1 ? pick([0, 10, 20]) : 0, pad: liv > 1 ? pick([0, 20]) : 0, ord: liv > 2 ? shuffle(base) : base.slice() }; } while (uguali());
    diff = (ob.root !== mio.root) + (ob.al !== mio.al) + (ob.sp !== mio.sp) + (ob.pad !== mio.pad);
    if (liv > 2) { const o = mio.ord.slice(); let n = 0; for (let k = 0; k < ob.ord.length; k++) { let j = o.indexOf(ob.ord[k]); while (j > k) { [o[j - 1], o[j]] = [o[j], o[j - 1]]; j--; n++; } } diff += n; }
    clic = 0; primo = true; fatto = false; $q('.jf-ob').innerHTML = fxFinestra(ob, sc); $q('.msg').textContent = ''; $q('.jf-due').classList.remove('ok'); aggiorna();
  }
  c.addEventListener('click', e => {
    if (fatto) return;
    const s = e.target.closest('[data-su]'); if (s) { const k = +s.dataset.su; [mio.ord[k - 1], mio.ord[k]] = [mio.ord[k], mio.ord[k - 1]]; clic++; aggiorna(); return; }
    const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, v = k === 'sp' || k === 'pad' ? +b.dataset.v : b.dataset.v;
    if (mio[k] !== v) { mio[k] = v; clic++; aggiorna(); }
  });
  $q('.jf-liv').onchange = nuovo; $q('[data-a=n]').onclick = nuovo; up(); nuovo();
}

/* ---------- che cosa mostra la Label? ---------- */
function etichettaGen() {
  const nome = pick(['Anna', 'Luca', '', 'Sara', 'Max']), eta = pick([12, 17, 18, 21, 34]);
  const v = pick([
    { code: ['String nome = textField.getText();', 'Integer eta = etaField.getValue();', 'label.setText("Ciao, " + nome + "! Hai " + eta + " anni.");'], f: () => `Ciao, ${nome}! Hai ${eta} anni.`, alt: [`Ciao, nome! Hai eta anni.`, `Ciao, ${nome}!`, `${nome} ${eta}`] },
    { code: ['String nome = textField.getText();', 'if (nome.isBlank()) {', '    label.setText("Nome non valido!");', '} else {', '    label.setText("Benvenuto, " + nome.toUpperCase());', '}'], f: () => nome.trim() ? 'Benvenuto, ' + nome.toUpperCase() : 'Nome non valido!', alt: ['Benvenuto, ' + (nome || 'null'), 'Nome non valido!', 'Benvenuto, ' + nome.toLowerCase(), 'Benvenuto, '] },
    { code: ['Integer eta = etaField.getValue();', 'String tipo = eta >= 18 ? "maggiorenne" : "minorenne";', 'label.setText(textField.getText() + " è " + tipo);'], f: () => `${nome} è ${eta >= 18 ? 'maggiorenne' : 'minorenne'}`, alt: [`${nome} è ${eta >= 18 ? 'minorenne' : 'maggiorenne'}`, `${nome} è tipo`, `${nome} è ${eta}`] }
  ]);
  const giusta = v.f(), opts = [giusta]; v.alt.forEach(a => { if (opts.length < 4 && !opts.includes(a)) opts.push(a); });
  const win = `<div class="fxw fxw-mini"><div class="fxw-bar"><span>Form di saluto!</span><i>✕</i></div><div class="fxw-body v" style="flex-direction:column;align-items:center;gap:8px;padding:12px"><span class="fxw-n fxw-TextField"><span class="fxw-t${nome ? ' pieno' : ''}">${escH(nome || 'Inserisci il tuo nome')}</span></span><span class="fxw-n">${fxNodo(['Spinner', String(eta)])}</span><span class="fxw-n">${fxNodo(['Button', 'Saluta'])}</span><span class="fxw-n fxw-l fxw-vuota">?</span></div></div>`;
  return { q: `<p>Nella finestra l'utente ha scritto ${nome ? `<b>${escH(nome)}</b>` : '<b>niente</b>'} nel TextField e ha scelto <b>${eta}</b> nello Spinner, poi preme «Saluta». Il metodo collegato al pulsante è:</p>${codiceHTML(v.code, 'java')}${win}<p>Che cosa mostra la Label?</p>`, sl: 'Spiegazione',
    fields: [{ label: 'La Label mostra', kind: 'choice', opts: ['', ...shuffle(opts)], exp: giusta }],
    sol: `<p>Mostra <b>${escH(giusta)}</b>. getText() restituisce il testo scritto nel TextField${nome ? '' : ' (qui una stringa vuota)'}, getValue() il valore dello Spinner; setText cambia il testo della Label.</p>` };
}

/* ---------- completa ---------- */
function completaFx() {
  const v = pick([
    { code: ['public class HelloApplication extends ⟦0⟧ {', '    @Override', '    public void ⟦1⟧(Stage stage) {', '        Button button = new Button("Saluta");', '        Label label = new Label();', '        button.⟦2⟧(e -> label.setText("Ciao!"));', '        VBox root = new VBox(10, button, label);', '        Scene scene = new ⟦3⟧(root, 300, 200);', '        stage.setScene(scene);', '        stage.⟦4⟧();', '    }', '}'],
      buchi: [{ exp: 'Application', dis: ['Stage', 'Scene', 'JFrame'] }, { exp: 'start', dis: ['main', 'run', 'init'] }, { exp: 'setOnAction', dis: ['onClick', 'addAction', 'setText'] }, { exp: 'Scene', dis: ['Stage', 'VBox', 'Window'] }, { exp: 'show', dis: ['open', 'start', 'display'] }],
      why: 'Un\'app JavaFX estende Application e scrive start(Stage); il clic si gestisce con setOnAction e una lambda; la radice va in una Scene, la Scene nello Stage, e show() apre la finestra.' },
    { code: ['TextField textField = new TextField();', 'textField.⟦0⟧("Inserisci il tuo nome");', 'Spinner<Integer> spinner = new Spinner<>(0, 120, 18);', 'Button button = new Button("Saluta");', 'Label label = new Label();', 'button.setOnAction(e -> {', '    String nome = textField.⟦1⟧();', '    Integer eta = spinner.⟦2⟧();', '    label.⟦3⟧("Ciao, " + nome + "! Hai " + eta + " anni.");', '});', 'VBox root = new VBox(10, textField, spinner, button, label);', 'root.setAlignment(Pos.⟦4⟧);'],
      buchi: [{ exp: 'setPromptText', dis: ['setText', 'setValue', 'setLabel'] }, { exp: 'getText', dis: ['getValue', 'text', 'read'] }, { exp: 'getValue', dis: ['getText', 'value', 'getNumber'] }, { exp: 'setText', dis: ['getText', 'print', 'setValue'] }, { exp: 'CENTER', dis: ['MIDDLE', 'center', 'ALL'] }],
      why: 'setPromptText è il testo grigio di suggerimento; dal TextField si legge con getText(), dallo Spinner con getValue(); la Label si cambia con setText; le posizioni sono costanti di Pos, come Pos.CENTER.' }
  ]);
  return { t: 'Completate il codice JavaFX.', lang: 'java', code: v.code, buchi: v.buchi.map(b => ({ ...b, opts: shuffle([b.exp, ...b.dis]) })), why: v.why };
}
