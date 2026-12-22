/* FXML e controller (Informatica 4). Solo definizioni: va caricato dopo assets/giochi.js e assets/codice.js.
   - appLab(el, etichetta): l'app dal vivo, la stessa del progetto java-learning-5-fx (studenti CRUD): TableView,
     form con TextField, Spinner, DatePicker, ComboBox e CheckBox, pulsanti Aggiungi e Rimuovi, Alert, finestra di
     dettaglio con il doppio clic. A ogni evento si evidenziano le righe del controller che vengono eseguite;
     missioni da compiere usando l'app.
   - huntFxml: caccia all'errore tra FXML, controller e CSS; completaFxml: esercizi per completa
   Gli stili sono in assets/giochi.css (sezione "JavaFX"). */

const FX_CONTROLLER = [
  '@FXML', 'protected void onAddButtonClick() {',                                  // 0 1
  '    String nome = nomeField.getText();', '    Integer eta = etaField.getValue();', // 2 3
  '    String classe = classeField.getValue();', '    Boolean dsa = dsaField.isSelected();', '    LocalDate esame = esameField.getValue();', // 4 5 6
  '    String warning = "";', '    if (nome.isBlank()) {', '        warning += "Nome non valido!\\n";', '    }', // 7 8 9 10
  '    if (esame == null || esame.isBefore(LocalDate.now())) {', '        warning += "Data esame non valida! Seleziona una data nel futuro.\\n";', '    }', // 11 12 13
  '    if (!warning.isEmpty()) {', '        Alert alert = new Alert(Alert.AlertType.WARNING);', '        alert.setContentText(warning);', '        alert.showAndWait();', '        return;', '    }', // 14 15 16 17 18 19
  '    Studente studente = new Studente(nome, eta, classe, dsa, esame);', '    dati.add(studente);', '    info("Studente aggiunto.");', '}', '', // 20 21 22 23 24
  '@FXML', 'protected void onRemoveButtonClick() {',                                 // 25 26
  '    Studente selezionato = tableView.getSelectionModel().getSelectedItem();', '    if (selezionato != null) {', // 27 28
  '        Alert conferma = new Alert(Alert.AlertType.CONFIRMATION);', '        conferma.setContentText("Vuoi davvero rimuovere " + selezionato.getNome() + " ?");', // 29 30
  '        Optional<ButtonType> risultato = conferma.showAndWait();', '        if (risultato.isPresent() && risultato.get() == ButtonType.OK) {', // 31 32
  '            dati.remove(selezionato);', '            info("Studente eliminato.");', '        }', '        return;', '    }', // 33 34 35 36 37
  '    avviso("Nessun studente selezionato.");', '}', '',                          // 38 39 40
  '// in initialize(): doppio clic su una riga', 'row.setOnMouseClicked(event -> {', '    if (event.getClickCount() == 2 && !row.isEmpty()) {', '        apriDettaglio(row.getItem());', '    }', '});' // 41 42 43 44 45 46
];
const AL_MISSIONI = [
  { t: 'Aggiungete uno studente valido: con un nome e una data d\'esame da oggi in poi.', ok: S => S.ev.includes('aggiunto') },
  { t: 'Fate comparire l\'avviso <b>«Nome non valido!»</b>.', ok: S => S.ev.includes('avviso-nome') },
  { t: 'Fate comparire l\'avviso sulla <b>data dell\'esame</b>.', ok: S => S.ev.includes('avviso-data') },
  { t: 'Rimuovete <b>Max</b> dalla tabella: selezionate la riga, poi «Rimuovi Selezionato» e confermate.', ok: S => !S.dati.some(s => s.nome === 'Max') },
  { t: 'Premete «Rimuovi Selezionato» senza aver selezionato nessuna riga.', ok: S => S.ev.includes('nessuno') },
  { t: 'Iniziate a rimuovere qualcuno, ma alla domanda di conferma premete <b>Annulla</b>.', ok: S => S.ev.includes('annullato') },
  { t: 'Aprite la finestra di dettaglio di <b>Mia</b> con un doppio clic sulla sua riga.', ok: S => S.ev.includes('dettaglio-Mia') }
];
function appLab(el, label = "L'app dal vivo") {
  const st = stat(label);
  const oggi = new Date(), iso = d => d.toISOString().slice(0, 10), OGGI = iso(new Date(oggi.getTime() - oggi.getTimezoneOffset() * 60000));
  let S, mi = 0, fatte = new Set();
  el.innerHTML = `<div class="card aplab">${turn()}<div class="row"><select class="ap-mis"></select><button class="btn sec" data-a="r">Ricomincia</button></div><p class="q ap-q"></p>
   <div class="ap-due"><div class="ap-win"></div><div><b>StudentsController</b><div class="ap-cod">${codiceHTML(FX_CONTROLLER, 'java')}</div><p class="ap-ev"></p></div></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.aplab'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Missioni completate: ${fatte.size} su ${AL_MISSIONI.length}`;
  $q('.ap-mis').innerHTML = AL_MISSIONI.map((m, i) => `<option value="${i}">Missione ${i + 1}</option>`).join('') + '<option value="-1">Uso libero</option>';
  function nuovoStato() {
    S = { dati: [['Juan', 18, '1A', false], ['Mia', 21, '2B', true], ['Elodie', 34, '2B', false], ['Max', 12, '3C', true]].map(([nome, eta, classe, dsa]) => ({ nome, eta, classe, dsa, esame: OGGI })),
      sel: -1, form: { nome: '', eta: 18, esame: '', classe: '1A', dsa: false }, alert: null, det: null, ev: [] };
  }
  const html = t => escH(t).replace(/\n/g, '<br>');
  function finestra() {
    const f = S.form;
    let h = `<div class="fxw ap-fx"><div class="fxw-bar"><span>Studenti (CRUD)</span><i>–</i><i>□</i><i>✕</i></div><div class="ap-body">
      <div class="ap-menu"><span>Vai</span></div>
      <div class="ap-tab"><table><thead><tr><th>Nome</th><th>Età</th><th>DSA</th><th>Classe</th><th>Esame</th></tr></thead><tbody>${S.dati.map((s, i) => `<tr class="${S.sel === i ? 'sel' : ''}" data-r="${i}"><td>${escH(s.nome)}</td><td>${s.eta}</td><td><span class="ap-ck${s.dsa ? ' on' : ''}"></span></td><td>${s.classe}</td><td>${s.esame}</td></tr>`).join('')}<tr class="vuota"><td colspan="5"></td></tr></tbody></table></div>
      <div class="ap-form"><label>Nome:</label><input class="ap-nome" value="${escH(f.nome)}" autocomplete="off">
       <label>Età:</label><span class="fxw-sp"><span>${f.eta}</span><i><button data-sp="1">▲</button><button data-sp="-1">▼</button></i></span>
       <label>Esame</label><input type="date" class="ap-data" value="${f.esame}">
       <label>Classe</label><select class="ap-cl">${['1A', '2B', '3C'].map(x => `<option${x === f.classe ? ' selected' : ''}>${x}</option>`).join('')}</select>
       <span></span><label class="ap-dsa"><input type="checkbox" ${f.dsa ? 'checked' : ''}> Studente con DSA</label></div>
      <div class="ap-btn"><button class="fxw-b ap-add" data-a="add">Aggiungi</button><button class="fxw-b ap-rem" data-a="rem">Rimuovi Selezionato</button></div></div>`;
    if (S.alert) h += `<div class="ap-alert"><div class="ap-alert-box"><div class="fxw-bar"><span>${escH(S.alert.tit)}</span></div><div class="ap-alert-t"><span class="ap-ico ${S.alert.tipo}">${S.alert.tipo === 'warn' ? '!' : S.alert.tipo === 'conf' ? '?' : 'i'}</span><span>${html(S.alert.testo)}</span></div><div class="ap-alert-b">${S.alert.tipo === 'conf' ? '<button class="fxw-b" data-a="ok">OK</button><button class="fxw-b" data-a="annulla">Annulla</button>' : '<button class="fxw-b" data-a="chiudi">OK</button>'}</div></div></div>`;
    h += '</div>';
    if (S.det) { const s = S.det; h += `<div class="fxw ap-det"><div class="fxw-bar"><span>Dettaglio studente</span><i>✕</i></div><div class="ap-det-b"><b>Nome: ${escH(s.nome)}</b><span>Eta: ${s.eta}</span><span>DSA: ${s.dsa ? 'Sì' : 'No'}</span><span>Classe: ${s.classe}</span><span>Esame: ${s.esame}</span><button class="fxw-b" data-a="chiudidet">Chiudi</button></div></div>`; }
    $q('.ap-win').innerHTML = h;
  }
  function righe(l, testo) { c.querySelectorAll('.ap-cod .cod li').forEach((li, i) => li.classList.toggle('on', l.includes(i))); $q('.ap-ev').innerHTML = testo;
    const box = $q('.ap-cod .cod'), on = box.querySelectorAll('li.on'); if (on.length) { const t = on[on.length - 1]; box.scrollTop = Math.max(0, t.offsetTop - box.clientHeight + 30); } }
  function evento(e) { S.ev.push(e); const M = AL_MISSIONI[mi];
    if (M && M.ok(S) && !fatte.has(mi)) { fatte.add(mi); st.tot = AL_MISSIONI.length; st.ok = fatte.size; up();
      const m = $q('.msg'); m.innerHTML = `Missione compiuta!${mi + 1 < AL_MISSIONI.length ? ' <button class="btn sec" data-a="p">Missione successiva</button>' : ''}`; m.style.color = 'var(--ok)'; } }
  const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  function aggiungi() {
    const f = S.form; let w = ''; const l = [0, 1, ...R(2, 8)];
    if (!f.nome.trim()) { w += 'Nome non valido!\n'; l.push(9); } l.push(10, 11);
    if (!f.esame || f.esame < OGGI) { w += 'Data esame non valida! Seleziona una data nel futuro.\n'; l.push(12); } l.push(13, 14);
    if (w) { l.push(...R(15, 18)); S.alert = { tipo: 'warn', tit: 'Campi non validi', testo: w.trim() }; righe(l, 'Clic su <b>Aggiungi</b>: il FXML ha <code>onAction="#onAddButtonClick"</code>, quindi parte questo metodo. La validazione trova un problema: Alert e <code>return</code>.');
      if (w.includes('Nome')) evento('avviso-nome'); if (w.includes('Data')) evento('avviso-data'); }
    else { l.push(19, ...R(20, 23)); S.dati.push({ nome: f.nome.trim(), eta: f.eta, classe: f.classe, dsa: f.dsa, esame: f.esame }); S.alert = { tipo: 'info', tit: 'Studente aggiunto', testo: 'Studente aggiunto.' };
      righe(l, 'Clic su <b>Aggiungi</b>: i dati sono validi, si crea lo Studente e <code>dati.add</code> lo aggiunge. La tabella si aggiorna da sola perché <code>dati</code> è una ObservableList.'); evento('aggiunto'); }
    finestra();
  }
  function rimuovi() {
    if (S.sel < 0) { S.alert = { tipo: 'warn', tit: 'Attenzione', testo: 'Nessun studente selezionato.' }; righe([25, 26, 27, 28, 38, 39], 'Clic su <b>Rimuovi Selezionato</b>: getSelectedItem() restituisce <code>null</code>, quindi si salta l\'if e si mostra l\'avviso.'); evento('nessuno'); }
    else { S.alert = { tipo: 'conf', tit: 'Conferma', testo: `Vuoi davvero rimuovere ${S.dati[S.sel].nome} ?` }; righe([25, 26, 27, 28, 29, 30, 31], 'Clic su <b>Rimuovi Selezionato</b>: c\'è una riga selezionata, quindi si chiede conferma. showAndWait() aspetta la risposta.'); }
    finestra();
  }
  function carica() {
    mi = +$q('.ap-mis').value; nuovoStato(); const M = AL_MISSIONI[mi];
    $q('.ap-q').innerHTML = M ? M.t + (fatte.has(mi) ? ' <span class="hl-fatta">già completata</span>' : '') : 'Usate l\'app come volete e guardate quali righe del controller partono.';
    $q('.msg').textContent = ''; righe([], 'Fate clic sui pulsanti dell\'app: qui si vede quale metodo del controller parte.'); finestra();
  }
  c.addEventListener('click', e => {
    const b = e.target.closest('[data-a], [data-sp], tr[data-r]'); if (!b) return;
    if (b.dataset.a === 'r') return carica();
    if (b.dataset.a === 'p') { $q('.ap-mis').value = String(mi + 1); return carica(); }
    if (S.alert) { if (b.dataset.a === 'chiudi') { S.alert = null; finestra(); }
      if (b.dataset.a === 'ok') { const s = S.dati.splice(S.sel, 1)[0]; S.sel = -1; S.alert = { tipo: 'info', tit: 'Studente eliminato', testo: 'Studente eliminato.' }; righe([...R(25, 34)], `OK: <code>dati.remove(selezionato)</code> toglie ${escH(s.nome)} dalla lista, e la tabella lo toglie da sola.`); evento('rimosso'); finestra(); }
      if (b.dataset.a === 'annulla') { S.alert = null; righe([...R(25, 32), 35, 36], 'Annulla: risultato.get() non è OK, quindi non si toglie niente e si esce con return.'); evento('annullato'); finestra(); }
      return; }
    if (b.dataset.a === 'chiudidet') { S.det = null; finestra(); return; }
    if (b.dataset.sp) { S.form.eta = Math.min(120, Math.max(1, S.form.eta + +b.dataset.sp)); finestra(); return; }
    if (b.dataset.r !== undefined) { const i = +b.dataset.r;
      const ora = Date.now(), doppio = S.ultimo && S.ultimo[0] === i && ora - S.ultimo[1] < 400; S.ultimo = [i, ora];
      if (doppio) { S.det = S.dati[i]; righe(R(42, 46), `Doppio clic sulla riga: getClickCount() vale 2, quindi parte apriDettaglio, che carica details-view.fxml e passa lo studente al DetailsController con setStudente.`); evento('dettaglio-' + S.dati[i].nome); }
      else S.sel = i;
      finestra(); return; }
    if (b.dataset.a === 'add') aggiungi(); if (b.dataset.a === 'rem') rimuovi();
  });
  c.addEventListener('input', e => { if (e.target.matches('.ap-nome')) S.form.nome = e.target.value; });
  c.addEventListener('change', e => { if (e.target.matches('.ap-data')) S.form.esame = e.target.value; if (e.target.matches('.ap-cl')) S.form.classe = e.target.value; if (e.target.matches('.ap-dsa input')) S.form.dsa = e.target.checked; });
  $q('.ap-mis').onchange = carica;
  fatte = new Set(Array.from({ length: Math.min(st.ok || 0, AL_MISSIONI.length) }, (_, i) => i)); up(); carica();
}

/* ---------- caccia all'errore e completa ---------- */
const HUNT_FXML = [
  { lines: ['<!-- students-view.fxml -->', '<TextField fx:id="nomeField"/>', '// StudentsController.java', '@FXML', 'private TextField nome;', 'String testo = nomeField.getText();'], bad: 4, why: 'Il nome del campo deve essere uguale al fx:id, nomeField, che è anche quello usato nel codice: private TextField nomeField;' },
  { lines: ['<!-- students-view.fxml -->', '<Button text="Aggiungi" onAction="onAddButtonClick"/>', '// StudentsController.java', '@FXML', 'protected void onAddButtonClick() { ... }'], bad: 1, why: 'Nel FXML il metodo si indica con il cancelletto: onAction="#onAddButtonClick".' },
  { lines: ['<!-- students-view.fxml -->', '<Button text="Aggiungi" onAction="#onAggiungi"/>', '// StudentsController.java (questo file è giusto)', '@FXML', 'protected void onAddButtonClick() { ... }'], bad: 1, why: 'Il controller non ha un metodo onAggiungi: il caricamento del FXML fallisce con una LoadException.' },
  { lines: ['<!-- students-view.fxml -->', '<Label fx:id="label"/>', '// HelloController.java', 'private Label label;', '// manca qualcosa sopra il campo'], bad: 3, why: 'Un campo private viene collegato al fx:id solo se ha l\'annotazione @FXML: senza resta null.' },
  { lines: ['/* styles.css */', '.button {', '    background-color: #2b6cb0;', '    -fx-text-fill: white;', '}'], bad: 2, why: 'Nel CSS di JavaFX le proprietà cominciano con -fx-: -fx-background-color.' },
  { lines: ['<VBox xmlns:fx="http://javafx.com/fxml/1"', '      fx:controller="HelloController">', '    <TextField fx:id="textField"/>', '    <PasswordField fx:id="textField"/>', '</VBox>'], bad: 3, why: 'Due nodi con lo stesso fx:id: ogni fx:id deve essere unico, come il nome di una variabile.' }
];
const huntFxml = () => { const h = pick(HUNT_FXML); return { t: 'Fate clic sulla riga sbagliata.', lines: h.lines, bad: h.bad, why: h.why }; };
function completaFxml() {
  const v = pick([
    { code: ['<VBox spacing="10.0" xmlns:fx="http://javafx.com/fxml/1"', '      fx:⟦0⟧="com.example.HelloController">', '    <TextField fx:⟦1⟧="textField" promptText="Inserisci il tuo nome"/>', '    <Button text="Saluta" onAction="⟦2⟧onSalutaClick"/>', '    <Label fx:id="label"/>', '</VBox>'],
      buchi: [{ exp: 'controller', dis: ['class', 'id', 'main'] }, { exp: 'id', dis: ['name', 'controller', 'var'] }, { exp: '#', dis: ['@', '$', '.'] }],
      why: 'fx:controller nella radice indica la classe controller; fx:id dà il nome al nodo; onAction="#metodo" collega il clic al metodo.' },
    { code: ['public class HelloController {', '    ⟦0⟧', '    private TextField textField;', '    @FXML', '    private Label label;', '', '    @FXML', '    protected void onSalutaClick() {', '        label.setText("Ciao, " + textField.⟦1⟧());', '    }', '}'],
      buchi: [{ exp: '@FXML', dis: ['@Override', 'public', 'static'] }, { exp: 'getText', dis: ['getValue', 'text', 'setText'] }],
      why: '@FXML collega il campo al nodo con lo stesso fx:id; il testo di un TextField si legge con getText().' },
    { code: ['private ObservableList<Studente> dati = FXCollections.⟦0⟧();', '', '@FXML', 'public void ⟦1⟧() {', '    colonnaNome.setCellValueFactory(new PropertyValueFactory<>("⟦2⟧"));', '    dati.add(new Studente("Juan", 18, "1A", false, LocalDate.now()));', '    tableView.⟦3⟧(dati);', '}'],
      buchi: [{ exp: 'observableArrayList', dis: ['newArrayList', 'list', 'ArrayList'] }, { exp: 'initialize', dis: ['start', 'main', 'init'] }, { exp: 'nome', dis: ['Nome', 'getNome', 'colonnaNome'] }, { exp: 'setItems', dis: ['add', 'setData', 'setList'] }],
      why: 'Una ObservableList avvisa la tabella a ogni modifica; initialize() parte da sola dopo il caricamento del FXML; PropertyValueFactory("nome") usa il getter getNome(); setItems collega la lista alla tabella.' }
  ]);
  return { t: 'Completate il codice.', lang: 'java', code: v.code, buchi: v.buchi.map(b => ({ ...b, opts: shuffle([b.exp, ...b.dis]) })), why: v.why };
}
