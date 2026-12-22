/* ArrayList ed eccezioni (Informatica 4). Solo definizioni: va caricato dopo assets/giochi.js e assets/codice.js.
   - listaLab(el, etichetta): l'ArrayList dal vivo. Si scrivono istruzioni Java su lista (add, add con indice, get, set,
     remove con indice o con valore, size, contains, indexOf, clear, println) e si vedono le caselle con gli indici;
     missioni con la lista da ottenere, eccezioni vere (IndexOutOfBoundsException) e la trappola di remove su Integer.
   - eccezioniLab(el, etichetta): un blocco try/catch/finally con un valore in ingresso; si prevede l'output, poi si
     seguono una per una le righe eseguite.
   - ppRegistro: programma per traccia; completaRegistro, huntListe: esercizi per completa e hunt
   Gli stili sono in assets/giochi.css (sezione "programmazione a oggetti"). */

/* ---------- l'ArrayList dal vivo ---------- */
const LL_MISSIONI = [
  { t: 'Partite dalla lista vuota e ottenete <b>["Mario", "Luigi", "Silvio"]</b>.', tipo: 'String', pre: [], ok: L => L.join() === 'Mario,Luigi,Silvio', nota: 'add aggiunge in fondo: gli indici partono da 0.' },
  { t: 'Inserite <b>"Anna"</b> all\'inizio, senza togliere nessuno: la lista deve diventare ["Anna", "Mario", "Luigi"].', tipo: 'String', pre: ['lista.add("Mario");', 'lista.add("Luigi");'], ok: L => L.join() === 'Anna,Mario,Luigi', nota: 'add(0, valore) inserisce nella posizione 0 e sposta avanti tutti gli altri.' },
  { t: 'Sostituite <b>"Luigi"</b> con <b>"Sara"</b> senza cambiare la lunghezza della lista.', tipo: 'String', pre: ['lista.add("Mario");', 'lista.add("Luigi");', 'lista.add("Silvio");'], ok: L => L.join() === 'Mario,Sara,Silvio', nota: 'set(indice, valore) sostituisce; add invece inserisce e allunga la lista.' },
  { t: 'Togliete <b>"Mario"</b>, che è in mezzo: devono restare ["Anna", "Luigi"].', tipo: 'String', pre: ['lista.add("Anna");', 'lista.add("Mario");', 'lista.add("Luigi");'], ok: L => L.join() === 'Anna,Luigi', nota: 'Si può togliere per indice, remove(1), o per valore, remove("Mario"): gli elementi dopo scalano indietro.' },
  { t: 'Lista di numeri: togliete il <b>numero 10</b>. Deve restare [5, 7].', tipo: 'Integer', pre: ['lista.add(5);', 'lista.add(10);', 'lista.add(7);'], ok: L => L.join() === '5,7', nota: 'Con un ArrayList<Integer> remove(1) toglie la posizione 1: in questo caso è proprio il 10, ma per togliere il valore si scrive remove(Integer.valueOf(10)).' },
  { t: 'Lista di numeri: togliete il <b>numero 1</b>. Deve restare [3, 2]. Attenzione: remove(1) toglie la posizione 1!', tipo: 'Integer', pre: ['lista.add(1);', 'lista.add(3);', 'lista.add(2);'], ok: L => L.join() === '3,2', nota: 'remove(Integer.valueOf(1)) toglie il valore 1; remove(1) avrebbe tolto la posizione 1, cioè il 3.' },
  { t: 'Stampate quanti elementi ci sono e poi l\'ultimo elemento, senza scriverne l\'indice a mano.', tipo: 'String', pre: ['lista.add("Anna");', 'lista.add("Mario");', 'lista.add("Luigi");', 'lista.add("Sara");'], ok: (L, S) => S.out.includes('4') && S.out.includes('Sara') && S.righe.some(r => /get\(\s*lista\.size\(\)\s*-\s*1\s*\)/.test(r)), nota: 'L\'ultimo elemento è in posizione size() - 1: get(lista.size()) darebbe IndexOutOfBoundsException.' },
  { t: 'Svuotate la lista con un solo comando e poi stampate <code>lista.size()</code>.', tipo: 'String', pre: ['lista.add("Anna");', 'lista.add("Mario");'], ok: (L, S) => !L.length && S.out.includes('0'), nota: 'clear() toglie tutto; la lista esiste ancora ed è vuota, quindi size() vale 0.' }
];
function listaLab(el, label = 'L\'ArrayList dal vivo') {
  const st = stat(label);
  let mi = 0, S, fatte = new Set();
  el.innerHTML = `<div class="card lllab">${turn()}<div class="row"><select class="ll-mis"></select><button class="btn sec" data-a="r">Ricomincia</button></div>
   <p class="q ll-q"></p><div class="ll-decl"></div><div class="ll-lista"></div>
   <div class="hl-in"><input type="text" class="ll-cmd" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="lista.add(&quot;Anna&quot;);" aria-label="Istruzione Java"><button class="btn" data-a="e">Esegui</button></div>
   <div class="hl-es">Metodi: <code>add(x)</code> · <code>add(i, x)</code> · <code>get(i)</code> · <code>set(i, x)</code> · <code>remove(i)</code> · <code>remove(x)</code> · <code>size()</code> · <code>contains(x)</code> · <code>indexOf(x)</code> · <code>clear()</code>, anche dentro <code>System.out.println(…)</code></div>
   <ol class="cod hl-righe"></ol><div class="trc-out"><small>Output</small><pre class="ll-out"></pre></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.lllab'), $q = s => c.querySelector(s), inp = $q('.ll-cmd'), up = () => $q('.stat').textContent = `Missioni completate: ${fatte.size} su ${LL_MISSIONI.length}`;
  $q('.ll-mis').innerHTML = LL_MISSIONI.map((m, i) => `<option value="${i}">Missione ${i + 1}</option>`).join('') + '<option value="-1">Laboratorio libero</option>';
  const fmtV = v => typeof v === 'string' ? `"${v}"` : String(v);
  function esegui(riga) {
    const s = riga.trim(); if (!s) return null;
    if (!s.endsWith(';')) return 'error: \';\' expected. Ogni istruzione Java finisce con il punto e virgola.';
    const b = s.slice(0, -1).trim(), L = S.L, tipo = S.tipo;
    const val = e => { e = e.trim(); let m;
      if (tipo === 'String') { if (/^"[^"]*"$/.test(e)) return e.slice(1, -1); throw `error: incompatible types. La lista è di String: il valore va tra virgolette, per esempio "Anna".`; }
      if ((m = /^(?:Integer\.valueOf\((-?\d+)\)|\(Integer\)\s*(-?\d+))$/.exec(e))) return { box: +(m[1] ?? m[2]) };
      if (/^-?\d+$/.test(e)) return +e; throw 'error: incompatible types. La lista è di Integer: servono numeri interi.'; };
    const idx = e => { if (!/^-?\d+$/.test(e.trim()) && !/^lista\.size\(\)\s*(-\s*\d+)?$/.test(e.trim())) throw 'error: incompatible types. L\'indice deve essere un numero intero.';
      const m = /^lista\.size\(\)\s*(?:-\s*(\d+))?$/.exec(e.trim()); return m ? L.length - (+m[1] || 0) : +e; };
    const fuori = (i, n) => `Exception in thread "main" java.lang.IndexOutOfBoundsException: Index ${i} out of bounds for length ${n}. Gli indici validi vanno da 0 a ${n - 1 < 0 ? '(nessuno: la lista è vuota)' : n - 1}. Il programma si fermerebbe qui.`;
    const argomenti = a => { const out = []; let cur = '', q = false, p = 0; for (const ch of a) { if (ch === '"') q = !q; if (!q && ch === '(') p++; if (!q && ch === ')') p--; if (ch === ',' && !q && !p) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
    function chiama(t) {
      const m = /^lista\.(\w+)\((.*)\)$/.exec(t.trim()); if (!m) { if (/^lista\.(length|size)$/.test(t.trim())) throw 'error: cannot find symbol. Per un ArrayList si usa il metodo size(), con le parentesi; length è degli array.'; if (/^lista\s*\[/.test(t.trim())) throw 'error: array required, but ArrayList found. Con un ArrayList non si usano le quadre: lista.get(i).'; throw `error: non riesco a leggere «${t}».`; }
      const a = argomenti(m[2]), f = m[1];
      if (f === 'add') { if (a.length === 1) { const v = val(a[0]); L.push(typeof v === 'object' ? v.box : v); return { v: true }; }
        if (a.length === 2) { const i = idx(a[0]); if (i < 0 || i > L.length) throw fuori(i, L.length); const v = val(a[1]); L.splice(i, 0, typeof v === 'object' ? v.box : v); return { nulla: true }; } }
      if (f === 'get' && a.length === 1) { const i = idx(a[0]); if (i < 0 || i >= L.length) throw fuori(i, L.length); return { v: L[i] }; }
      if (f === 'set' && a.length === 2) { const i = idx(a[0]); if (i < 0 || i >= L.length) throw fuori(i, L.length); const v = val(a[1]), vec = L[i]; L[i] = typeof v === 'object' ? v.box : v; return { v: vec }; }
      if (f === 'remove' && a.length === 1) {
        const e = a[0].trim();
        if (tipo === 'Integer' || /^-?\d+$/.test(e) || /^lista\.size/.test(e)) { if (/^(-?\d+|lista\.size\(\).*)$/.test(e)) { const i = idx(e); if (i < 0 || i >= L.length) throw fuori(i, L.length); return { v: L.splice(i, 1)[0], indice: true }; } }
        const v = val(e), x = typeof v === 'object' ? v.box : v, i = L.indexOf(x); if (i >= 0) L.splice(i, 1); return { v: i >= 0 }; }
      if (f === 'size' && !a.length) return { v: L.length };
      if (f === 'contains' && a.length === 1) { const v = val(a[0]); return { v: L.includes(typeof v === 'object' ? v.box : v) }; }
      if (f === 'indexOf' && a.length === 1) { const v = val(a[0]); return { v: L.indexOf(typeof v === 'object' ? v.box : v) }; }
      if (f === 'clear' && !a.length) { L.length = 0; return { nulla: true }; }
      if (f === 'isEmpty' && !a.length) return { v: !L.length };
      throw `error: il metodo ${f} con ${a.length} argoment${a.length === 1 ? 'o' : 'i'} non c'è. Guardate l'elenco dei metodi qui sopra.`;
    }
    try {
      let m;
      if ((m = /^System\.out\.println\s*\((.*)\)$/.exec(b))) { const e = m[1].trim();
        if (e === 'lista') { S.out.push('[' + L.join(', ') + ']'); return ''; }
        const mm = /^lista\.(\w+)\((.*)\)$/.exec(e); if (mm && (mm[1] === 'clear' || (mm[1] === 'add' && argomenti(mm[2]).length === 2))) throw "error: 'void' type not allowed here. Questo metodo non restituisce niente da stampare.";
        const r = chiama(e); if (r.nulla) throw 'error: \'void\' type not allowed here. Questo metodo non restituisce niente da stampare.'; S.out.push(String(r.v)); return ''; }
      chiama(b); return '';
    } catch (e) { if (typeof e === 'string') return e; throw e; }
  }
  function disegna(prima) {
    const L = S.L;
    $q('.ll-decl').innerHTML = codiceHTML([`ArrayList<${S.tipo}> lista = new ArrayList<>();`], 'java');
    $q('.ll-lista').innerHTML = `<div class="ll-celle">${L.length ? L.map((v, i) => `<div class="ll-c${prima && prima[i] !== v ? ' nuovo' : ''}"><span class="ll-i">${i}</span><code>${escH(fmtV(v))}</code></div>`).join('') : '<i class="ll-vuota">lista vuota</i>'}</div><div class="ll-size">size() = ${L.length}</div>`;
    $q('.hl-righe').innerHTML = S.log.map(([r, err, pre]) => `<li class="${err ? 'hl-err' : pre ? 'hl-pre' : ''}"><code>${evidenzia(r, 'java')}</code>${err ? `<span class="hl-e">${escH(err)}</span>` : ''}</li>`).join('');
    $q('.ll-out').textContent = S.out.join('\n');
  }
  function carica() {
    mi = +$q('.ll-mis').value; const M = LL_MISSIONI[mi];
    S = { L: [], tipo: M ? M.tipo : 'String', out: [], log: [], righe: [] };
    if (M) M.pre.forEach(r => { esegui(r); S.log.push([r, '', true]); });
    $q('.ll-q').innerHTML = M ? M.t + (fatte.has(mi) ? ' <span class="hl-fatta">già completata</span>' : '') : 'Laboratorio libero: provate i metodi di ArrayList.';
    $q('.msg').textContent = ''; inp.value = ''; disegna();
  }
  function invia() {
    const r = inp.value; if (!r.trim()) return;
    const prima = S.L.slice(), err = esegui(r), m = $q('.msg');
    S.log.push([r.trim(), err, false]); if (!err) S.righe.push(r.trim()); disegna(prima); inp.value = err ? r : '';
    if (err) { m.textContent = err.startsWith('Exception') ? 'Eccezione durante l\'esecuzione: la riga è in rosso e la lista non cambia.' : 'Errore di compilazione: la riga non viene eseguita.'; m.style.color = 'var(--ko)'; return; }
    const M = LL_MISSIONI[mi];
    if (M && M.ok(S.L, S)) { fatte.add(mi); st.tot = LL_MISSIONI.length; st.ok = fatte.size; up();
      m.innerHTML = `Missione compiuta! ${escH(M.nota)}${mi + 1 < LL_MISSIONI.length ? ' <button class="btn sec" data-a="p">Missione successiva</button>' : ''}`; m.style.color = 'var(--ok)'; }
    else m.textContent = '';
  }
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); invia(); } });
  c.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'e') invia(); if (b.dataset.a === 'r') carica(); if (b.dataset.a === 'p') { $q('.ll-mis').value = String(mi + 1); carica(); inp.focus(); } });
  $q('.ll-mis').onchange = carica;
  fatte = new Set(Array.from({ length: Math.min(st.ok || 0, LL_MISSIONI.length) }, (_, i) => i)); up(); carica();
}

/* ---------- il percorso dell'eccezione ---------- */
function eccezioneScenario() {
  const tipo = pick(['div', 'div', 'lista']);
  const fin = Math.random() < 0.6, dueCatch = Math.random() < 0.6;
  let code, input, passi = [], out = [], crash = '', lancia = -1;
  if (tipo === 'div') {
    input = pick(['"12"', '"25"', '"0"', '"abc"', '"4"']); const s = input.slice(1, -1);
    code = ['String s = ' + input + ';', 'try {', '    int n = Integer.parseInt(s);', '    int r = 100 / n;', '    System.out.println("Risultato: " + r);', '} catch (ArithmeticException e) {', '    System.out.println("Divisione per zero");', '}'];
    if (dueCatch) code.splice(7, 0, '} catch (NumberFormatException e) {', '    System.out.println("Non è un numero");');
    if (fin) code.splice(code.length - 1, 0, '} finally {', '    System.out.println("Fine del calcolo");');
    code.push('System.out.println("Ciao");');
    const L = t => code.findIndex(r => r.includes(t));
    passi.push(0, 2);
    if (isNaN(+s)) { if (dueCatch) { passi.push(L('NumberFormatException'), L('Non è un numero')); out.push('Non è un numero'); } else crash = `Exception in thread "main" java.lang.NumberFormatException: For input string: "${s}"`; }
    else { passi.push(3); if (+s === 0) { passi.push(L('ArithmeticException'), L('Divisione per zero')); out.push('Divisione per zero'); } else { passi.push(4); out.push('Risultato: ' + Math.trunc(100 / +s)); } }
    if (fin) { passi.push(L('finally'), L('Fine del calcolo')); out.push('Fine del calcolo'); }
    if (crash) out.push(crash); else { passi.push(code.length - 1); out.push('Ciao'); }
  } else {
    const n = rnd(2, 3), i = pick([0, 1, n - 1, n, n + 1]);
    input = String(i);
    code = ['ArrayList<String> nomi = new ArrayList<>();', ...['Anna', 'Luca', 'Sara'].slice(0, n).map(x => `nomi.add("${x}");`), `int i = ${i};`, 'try {', '    System.out.println(nomi.get(i));', '    System.out.println("Trovato");', '} catch (IndexOutOfBoundsException e) {', '    System.out.println("Indice non valido");'];
    if (fin) code.push('} finally {', '    System.out.println("Controllo finito");');
    code.push('}', 'System.out.println("Ciao");');
    const L = t => code.findIndex(r => r.includes(t)), k = n + 1;
    passi.push(0, ...Array.from({ length: n }, (_, j) => j + 1), k, k + 2);
    if (i < n) { passi.push(k + 3); out.push(['Anna', 'Luca', 'Sara'][i], 'Trovato'); } else { lancia = k + 2; passi.push(L('catch'), L('Indice non valido')); out.push('Indice non valido'); }
    if (fin) { passi.push(L('finally'), L('Controllo finito')); out.push('Controllo finito'); }
    passi.push(code.length - 1); out.push('Ciao');
  }
  return { code, passi, out, crash, lancia };
}
function eccezioniLab(el, label = 'Il percorso dell\'eccezione') {
  const st = stat(label);
  let E, k, primo, fatto;
  el.innerHTML = `<div class="card exlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altro programma</button></div>
   <div class="ex-cod"></div><p class="q">Che cosa stampa il programma?</p><div class="ex-opz"></div>
   <div class="row ex-pas" hidden><button class="btn sec" data-a="i">◀</button><button class="btn" data-a="a">Riga eseguita dopo ▶</button><span class="ex-pos"></span></div><pre class="ex-out" hidden></pre><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.exlab'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Output previsti al primo colpo: ${st.ok} su ${st.tot}`;
  function opzioni() {
    const giusta = E.out.join('\n'), alt = new Set([giusta]);
    const varianti = [E.out.filter(x => !/^Fine|^Controllo/.test(x)), [...E.out.filter(x => !/^Exception/.test(x)), ...(E.crash ? ['Ciao'] : [])], E.out.filter(x => x !== 'Ciao'), [...E.out.slice(0, 1), ...(E.out.includes('Ciao') ? [] : ['Ciao'])]];
    if (E.crash) varianti.push(E.out.filter(x => !/^Exception/.test(x)).concat(['Non è un numero', 'Ciao']));
    if (E.out.includes('Divisione per zero')) varianti.push(['Divisione per zero', 'Risultato: 0', 'Ciao']);
    if (E.out.includes('Trovato')) varianti.push(E.out.filter(x => x !== 'Trovato'));
    if (E.out.includes('Indice non valido')) varianti.push(['Indice non valido', 'Trovato', 'Ciao'], ['null', 'Trovato', 'Ciao']);
    const cm = E.code.some(r => r.includes('Indice non valido')) ? 'Indice non valido' : 'Divisione per zero';
    varianti.push(E.out.slice(0, 1).concat([cm], E.out.slice(1)), [...E.out].reverse(), ['Ciao'], E.out.concat(['Ciao']));
    varianti.forEach(v => { if (alt.size < 4 && v.length) alt.add(v.join('\n')); });
    return shuffle([...alt]);
  }
  function nuovo() {
    E = eccezioneScenario(); k = -1; primo = true; fatto = false;
    $q('.ex-cod').innerHTML = codiceHTML(E.code, 'java');
    $q('.ex-opz').innerHTML = opzioni().map(o => `<button class="ex-o" data-o="${escH(o)}"><pre>${escH(o)}</pre></button>`).join('');
    $q('.ex-pas').hidden = true; $q('.ex-out').hidden = true; $q('.msg').textContent = '';
  }
  function passo() {
    c.querySelectorAll('.ex-cod .cod li').forEach((li, i) => { li.classList.toggle('on', i === E.passi[k]); li.classList.toggle('fatto', E.passi.slice(0, k).includes(i)); });
    $q('.ex-pos').textContent = `Passo ${k + 1} di ${E.passi.length}`; $q('[data-a=i]').disabled = k <= 0; $q('[data-a=a]').disabled = k >= E.passi.length - 1;
    const scritte = E.passi.slice(0, k + 1).filter(i => /println/.test(E.code[i]) && i !== E.lancia).length;
    $q('.ex-out').textContent = E.out.filter(x => !/^Exception/.test(x)).slice(0, scritte).join('\n') + (k === E.passi.length - 1 && E.crash ? '\n' + E.crash : '');
  }
  c.addEventListener('click', e => {
    const o = e.target.closest('.ex-o');
    if (o && !fatto) { fatto = true; const ok = o.dataset.o === E.out.join('\n'); if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
      c.querySelectorAll('.ex-o').forEach(b => { b.disabled = true; if (b.dataset.o === E.out.join('\n')) b.classList.add('giusto'); else if (b === o) b.classList.add('sbagliato'); });
      const m = $q('.msg'); m.textContent = (ok ? 'Esatto! ' : 'Non proprio. ') + (E.crash ? 'Nessun catch prende questa eccezione: il finally viene eseguito lo stesso, poi il programma si ferma e «Ciao» non viene scritto.' : 'Quando un\'istruzione lancia un\'eccezione, le righe dopo nel try vengono saltate e si passa al catch del tipo giusto; il finally si esegue sempre.') + ' Seguite le righe eseguite con il pulsante.';
      m.style.color = ok ? 'var(--ok)' : 'var(--ko)'; $q('.ex-pas').hidden = false; $q('.ex-out').hidden = false; k = 0; passo(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'n') nuovo(); if (b.dataset.a === 'a' && k < E.passi.length - 1) { k++; passo(); } if (b.dataset.a === 'i' && k > 0) { k--; passo(); }
  });
  up(); nuovo();
}

/* ---------- il registro passo passo ---------- */
function ppRegistro() {
  const S = shuffle([['Mario', 8.1], ['Luigi', 7.2], ['Silvio', 5.4], ['Domenico', 3.8]]).slice(0, 3), cerca = Math.random() < 0.5 ? S[rnd(0, 2)][0] : 'Anna';
  return { t: 'Il Registro tiene gli studenti in un ArrayList: aggiungi, media della classe e ricerca per nome.', lang: 'java',
    code: ['Registro r = new Registro();', ...S.map(([n, m]) => `r.aggiungi(new Studente("${n}", ${m}));`), 'double m = r.mediaClasse();', `Studente t = r.trovaPerNome("${cerca}");`, 'System.out.println(t == null ? "NON trovato" : t.getNome());'],
    run(St, H) {
      const lista = H.nuovo('ArrayList', { size: 0 }), reg = H.nuovo('Registro', { studenti: lista }), v = { r: reg }, el = [];
      St(0, v, '', 'Il costruttore del Registro crea l\'ArrayList vuoto: this.studenti = new ArrayList<>().');
      S.forEach(([n, m], i) => { const o = H.nuovo('Studente', { nome: n, media: m }); el.push(o); H.campo(lista, String(i), o); H.campo(lista, 'size', i + 1); St(i + 1, v, '', `aggiungi chiama studenti.add(s): il riferimento finisce in posizione ${i}.`); });
      const media = S.reduce((a, x) => a + x[1], 0) / S.length; v.m = +media.toFixed(4); St(S.length + 1, { ...v }, '', `mediaClasse somma le medie con il for-each e divide per size(): ${S.length}.`);
      const j = S.findIndex(x => x[0] === cerca); v.t = j >= 0 ? el[j] : null; St(S.length + 2, { ...v }, '', j >= 0 ? `trovaPerNome scorre la lista e confronta i nomi con equals: trovato in posizione ${j}.` : 'Nessun nome è uguale: trovaPerNome restituisce null.');
      St(S.length + 3, { ...v }, (j >= 0 ? cerca : 'NON trovato') + '\n', 'Prima di usare il risultato si controlla che non sia null.');
    } };
}
function completaRegistro() {
  const v = pick([
    { code: ['public double mediaClasse() {', '    double somma = 0;', '    for (Studente s ⟦0⟧ studenti) {', '        somma += s.⟦1⟧();', '    }', '    return somma / studenti.⟦2⟧();', '}'],
      buchi: [{ exp: ':', dis: ['in', ';', '='] }, { exp: 'getMedia', dis: ['media', 'getNome', 'size'] }, { exp: 'size', dis: ['length', 'count', 'get'] }],
      why: 'Il for-each si scrive con i due punti; la media è private, quindi getMedia(); un ArrayList ha size(), non length.' },
    { code: ['public Studente trovaPerNome(String nome) {', '    for (Studente s : studenti) {', '        if (s.getNome().⟦0⟧(nome)) {', '            return s;', '        }', '    }', '    return ⟦1⟧;', '}'],
      buchi: [{ exp: 'equals', dis: ['==', 'compare', 'is'] }, { exp: 'null', dis: ['0', 's', 'false'] }],
      why: 'Le stringhe si confrontano con equals, non con ==; se non si trova nessuno si restituisce null.' },
    { code: ['private ArrayList<⟦0⟧> studenti;', '', 'public Registro() {', '    this.studenti = ⟦1⟧ ArrayList<>();', '}', '', 'public void aggiungi(Studente s) {', '    if (s != null) {', '        studenti.⟦2⟧(s);', '    }', '}'],
      buchi: [{ exp: 'Studente', dis: ['int', 'studente', 'Object[]'] }, { exp: 'new', dis: ['this', 'create', 'null'] }, { exp: 'add', dis: ['push', 'insert', 'set'] }],
      why: 'Tra le parentesi angolari va il tipo degli elementi; la lista va creata con new, e si aggiunge con add.' }
  ]);
  return { t: 'Completate il codice della classe Registro.', lang: 'java', code: v.code, buchi: v.buchi.map(b => ({ ...b, opts: shuffle([b.exp, ...b.dis]) })), why: v.why };
}
const HUNT_LISTE = [
  { lines: ['ArrayList<int> numeri = new ArrayList<>();', 'numeri.add(5);'], bad: 0, why: 'Tra le parentesi angolari ci vuole una classe: ArrayList<Integer>.' },
  { lines: ['ArrayList<String> nomi = new ArrayList<>();', 'nomi.add("Anna");', 'System.out.println(nomi.length);'], bad: 2, why: 'Un ArrayList ha il metodo size(), non il campo length degli array.' },
  { lines: ['ArrayList<String> nomi = new ArrayList<>();', 'nomi.add("Anna");', 'System.out.println(nomi[0]);'], bad: 2, why: 'Con un ArrayList non si usano le quadre: nomi.get(0).' },
  { lines: ['for (Studente s : studenti) {', '    if (s.getNome() == nome) {', '        return s;', '    }', '}'], bad: 1, why: 'Le stringhe si confrontano con equals: == confronta i riferimenti.' },
  { lines: ['try {', '    int r = 100 / n;', '} catch (Exception e) {', '    System.out.println("Errore");', '} catch (ArithmeticException e) {', '    System.out.println("Divisione per zero");', '}'], bad: 4, why: 'Exception prende già tutte le eccezioni: un catch più specifico dopo non verrebbe mai raggiunto e non compila. I catch vanno dal più specifico al più generale.' },
  { lines: ['ArrayList<String> nomi = new ArrayList<>();', 'nomi.add("Anna");', 'nomi.add("Luca");', 'System.out.println(nomi.get(nomi.size()));'], bad: 3, why: 'L\'ultimo elemento è in posizione size() - 1: get(size()) lancia IndexOutOfBoundsException.' },
  { t: 'Non compila: manca un pezzo. Subito dopo quale riga va aggiunto?', lines: ['try {', '    int n = Integer.parseInt(s);', '    System.out.println(n);', '}', 'System.out.println("Fine");'], bad: 3, why: 'Dopo la graffa che chiude il try manca il catch: un try deve avere almeno un catch o un finally.' }
];
const huntListe = () => { const h = pick(HUNT_LISTE); return { t: h.t || 'Fate clic sulla riga sbagliata.', lines: h.lines, bad: h.bad, why: h.why }; };
