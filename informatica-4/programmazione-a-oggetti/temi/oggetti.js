/* Programmazione a oggetti in Java (Informatica 4). Solo definizioni: va caricato dopo assets/giochi.js e assets/codice.js.
   Gli esempi sono quelli dei progetti java-learning: Studente (nome, media), Persona, Docente, Registro.
   - heapLab(el, etichetta): lo heap dal vivo. Si scrivono istruzioni Java vere sulla classe Studente (new, assegnazioni,
     null, setter, getter, System.out.println) e stack e heap si aggiornano riga per riga, con le frecce dei riferimenti.
     Missioni con uno stato da raggiungere; gli errori sono quelli di Java (private, NullPointerException, simboli
     sconosciuti, costruttore sbagliato) con la spiegazione.
   - ppOggetto, ppRiferimenti, ppStatic: programmi per traccia (passo passo con lo heap)
   - completaClasse, riordinaClasse: esercizi per completa e riordina
   - huntClasse: caccia all'errore; compilaGen: compila o no? per mount e mission
   Gli stili sono in assets/giochi.css (sezioni "codice" e "programmazione a oggetti"). */

const STUDENTE_JAVA = ['public class Studente {', '    private String nome;', '    private double media;', '',
  '    public Studente(String nome, double media) {', '        this.nome = nome;', '        this.media = media;', '    }', '',
  '    public String getNome() { return nome; }', '    public double getMedia() { return media; }',
  '    public void setNome(String nome) { this.nome = nome; }', '    public void setMedia(double media) { this.media = media; }', '}'];

/* ---------- lo heap dal vivo ---------- */
const HL_MISSIONI = [
  { t: 'Create due studenti: <b>Anna</b> con media 7.5 nella variabile <code>a</code> e <b>Luca</b> con media 6 nella variabile <code>b</code>.', pre: [],
    ok: S => S.ogg(S.v.a, 'Anna', 7.5) && S.ogg(S.v.b, 'Luca', 6), nota: 'Ogni new crea un oggetto nuovo nello heap; la variabile nello stack contiene solo il riferimento.' },
  { t: 'Fate in modo che <code>a</code> e <code>b</code> puntino <b>allo stesso oggetto</b>, quello di Anna.', pre: ['Studente a = new Studente("Anna", 7.5);', 'Studente b = new Studente("Luca", 6);'],
    ok: S => S.v.a && S.v.a === S.v.b && S.h[S.v.a].nome === 'Anna', nota: 'Con b = a si copia il riferimento, non l\'oggetto: ora ci sono due frecce verso Anna e Luca non ha più riferimenti.' },
  { t: 'Senza usare la variabile <code>a</code> per cambiare la media, portate la media di Anna a <b>9</b>: dichiarate un\'altra variabile che punti ad Anna.', pre: ['Studente a = new Studente("Anna", 7.5);'],
    ok: S => S.v.a && S.h[S.v.a].media === 9 && Object.keys(S.v).some(n => n !== 'a' && S.v[n] === S.v.a) && !S.righe.some(r => /^\s*a\.set/.test(r)), nota: 'Due riferimenti allo stesso oggetto: una modifica fatta con uno si vede anche dall\'altro.' },
  { t: 'Cambiate la media di Anna a <b>10</b>. Attenzione: il campo <code>media</code> è <code>private</code>.', pre: ['Studente a = new Studente("Anna", 7.5);'],
    ok: S => S.v.a && S.h[S.v.a].media === 10, nota: 'Da fuori della classe i campi private non si toccano: si passa dal metodo pubblico setMedia. È l\'incapsulamento.' },
  { t: 'Rendete <b>irraggiungibile</b> l\'oggetto di Luca, così che lo elimini il garbage collector. Anna deve restare.', pre: ['Studente a = new Studente("Anna", 7.5);', 'Studente b = new Studente("Luca", 6);'],
    ok: S => S.vivi().size === 1 && [...S.vivi()].every(id => S.h[id].nome === 'Anna'), nota: 'Un oggetto senza più riferimenti non si può più usare: il garbage collector libera la sua memoria.' },
  { t: 'Scambiate i due studenti: <code>a</code> deve puntare a Luca e <code>b</code> ad Anna, senza creare oggetti nuovi.', pre: ['Studente a = new Studente("Anna", 7.5);', 'Studente b = new Studente("Luca", 6);'],
    ok: S => S.v.a && S.v.b && S.h[S.v.a].nome === 'Luca' && S.h[S.v.b].nome === 'Anna' && S.n === 2, nota: 'Serve una terza variabile di appoggio: Studente t = a; a = b; b = t;' },
  { t: 'Stampate con <code>System.out.println</code> il nome e poi la media di Anna.', pre: ['Studente a = new Studente("Anna", 7.5);'],
    ok: S => S.out.includes('Anna') && S.out.includes('7.5'), nota: 'I getter restituiscono il valore dei campi private: a.getNome() e a.getMedia().' },
  { t: 'Fate in modo che ci siano <b>tre variabili</b> che puntano <b>a un solo oggetto</b>, Sara con media 8, e nessun altro oggetto raggiungibile.', pre: ['Studente a = new Studente("Anna", 7.5);'],
    ok: S => { const r = Object.values(S.v).filter(Boolean); return r.length >= 3 && new Set(r).size === 1 && S.ogg(r[0], 'Sara', 8) && S.vivi().size === 1; }, nota: 'Tre frecce, un solo oggetto: se ne modificate i campi con una variabile, lo vedono tutte e tre.' }
];
function heapLab(el, label = 'Lo heap dal vivo') {
  const st = stat(label);
  let mi = 0, S, fatte = new Set(), stampaH = {};
  el.innerHTML = `<div class="card hlab">${turn()}<div class="row"><select class="hl-mis"></select><button class="btn sec" data-a="r">Ricomincia</button></div>
   <p class="q hl-q"></p><details class="hl-cl"><summary>La classe Studente</summary>${codiceHTML(STUDENTE_JAVA, 'java')}</details>
   <div class="trc-box mem"><div><ol class="cod hl-righe"></ol><div class="hl-in"><input type="text" class="hl-cmd" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Studente a = new Studente(&quot;Anna&quot;, 7.5);" aria-label="Istruzione Java"><button class="btn" data-a="e">Esegui</button></div>
    <div class="hl-es">Per esempio: <code>Studente c = a;</code> · <code>b = null;</code> · <code>a.setMedia(8);</code> · <code>System.out.println(a.getNome());</code></div><div class="trc-out"><small>Output</small><pre class="hl-out"></pre></div></div>
    <div class="trc-memoria"><table class="trc-var"><thead><tr><th>Stack: variabili</th><th>Valore</th></tr></thead><tbody></tbody></table><div class="trc-heap"><div class="trc-tit">Heap: oggetti</div><div class="trc-ogg"></div></div><svg class="trc-frecce" aria-hidden="true"><defs><marker id="pt-heaplab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs><g></g></svg></div></div>
   <p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.hlab'), $q = s => c.querySelector(s), inp = $q('.hl-cmd'), up = () => $q('.stat').textContent = `Missioni completate: ${fatte.size} su ${HL_MISSIONI.length}`;
  $q('.hl-mis').innerHTML = HL_MISSIONI.map((m, i) => `<option value="${i}">Missione ${i + 1}</option>`).join('') + '<option value="-1">Laboratorio libero</option>';
  function stato() {
    const s = { v: {}, h: {}, n: 0, id: 0, out: [], righe: [], log: [] };
    s.ogg = (r, nome, media) => !!r && s.h[r] && s.h[r].nome === nome && s.h[r].media === media;
    s.vivi = () => new Set(Object.values(s.v).filter(x => x));
    return s;
  }
  const HASH = id => 'Studente@' + (0x1b6d3586 + id * 0x2f1e7).toString(16);
  /* esegue una riga: restituisce '' se va bene, altrimenti il messaggio di errore */
  function esegui(riga) {
    const s = riga.trim(); if (!s) return null;
    if (!s.endsWith(';')) return 'error: \';\' expected. Ogni istruzione Java finisce con il punto e virgola.';
    const b = s.slice(0, -1).trim();
    const virgole = a => { const out = []; let cur = '', q = false; for (const ch of a) { if (ch === '"') q = !q; if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim() || out.length) out.push(cur.trim()); return out; };
    const leggi = n => { if (!(n in S.v)) throw `error: cannot find symbol: variable ${n}. La variabile ${n} non è stata dichiarata: prima serve Studente ${n} = …;`; if (S.v[n] === undefined) throw `error: variable ${n} might not have been initialized. ${n} è dichiarata ma non ha ancora un valore.`; return S.v[n]; };
    const oggetto = n => { const r = leggi(n); if (r === null) throw `Exception in thread "main" java.lang.NullPointerException: ${n} vale null, non punta a nessun oggetto, quindi non si può chiamare un suo metodo. Il programma si fermerebbe qui.`; return S.h[r]; };
    const valore = e => {
      e = e.trim();
      if (e === 'null') return null;
      let m = /^new\s+(\w+)\s*\((.*)\)$/.exec(e);
      if (m) { if (m[1] !== 'Studente') throw `error: cannot find symbol: class ${m[1]}. Qui c'è solo la classe Studente.`;
        const a = virgole(m[2]);
        if (a.length !== 2 || !/^"[^"]*"$/.test(a[0]) || !/^-?\d+(\.\d+)?$/.test(a[1])) throw `error: constructor Studente in class Studente cannot be applied to given types. Il costruttore è Studente(String nome, double media): un nome tra virgolette e una media${a.length === 3 ? ' (attenzione: i decimali in Java si scrivono con il punto, la virgola separa gli argomenti)' : ''}.`;
        const id = ++S.id; S.h[id] = { nome: a[0].slice(1, -1), media: +a[1] }; S.n++; return id; }
      if (/^[A-Za-z_]\w*$/.test(e)) return leggi(e);
      if (/^"/.test(e) || /^-?\d/.test(e)) throw 'error: incompatible types. In una variabile Studente va un riferimento a un oggetto Studente (new Studente(…), un\'altra variabile Studente o null).';
      throw `error: non riesco a leggere «${e}».`;
    };
    const stampabile = e => {
      e = e.trim(); let m;
      if ((m = /^([A-Za-z_]\w*)\s*(==|!=)\s*([A-Za-z_]\w*|null)$/.exec(e))) { const x = leggi(m[1]), y = m[3] === 'null' ? null : leggi(m[3]); return String(m[2] === '==' ? x === y : x !== y); }
      return virgole(e).length > 1 ? (() => { throw 'error: println vuole un solo argomento: per unire i pezzi usate +.'; })() : e.split(/\+(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(t => {
        t = t.trim();
        if (/^"[^"]*"$/.test(t)) return t.slice(1, -1);
        if (/^-?\d+(\.\d+)?$/.test(t)) return t;
        if ((m = /^([A-Za-z_]\w*)\.(getNome|getMedia)\(\)$/.exec(t))) { const o = oggetto(m[1]); return m[2] === 'getNome' ? o.nome : String(Number.isInteger(o.media) ? o.media.toFixed(1) : o.media); }
        if ((m = /^([A-Za-z_]\w*)\.(nome|media)$/.exec(t))) throw `error: ${m[2]} has private access in Studente. Il campo ${m[2]} è private: da fuori della classe si legge con get${m[2][0].toUpperCase() + m[2].slice(1)}().`;
        if (/^[A-Za-z_]\w*$/.test(t)) { const r = leggi(t); return r === null ? 'null' : HASH(r); }
        throw `error: non riesco a leggere «${t}».`;
      }).join('');
    };
    try {
      let m;
      if ((m = /^System\.out\.println\s*\((.*)\)$/.exec(b))) { const t = stampabile(m[1]); S.out.push(t); return ''; }
      if (/^System\.out\.print/.test(b) || /^system\./i.test(b) && !/^System\./.test(b)) throw 'error: si scrive System.out.println(…), con la S maiuscola.';
      if ((m = /^(\w+)\s+([A-Za-z_]\w*)\s*(?:=\s*(.+))?$/.exec(b)) && !/^(new|return)$/.test(m[1])) {
        if (m[1] !== 'Studente') throw m[1] === 'studente' ? 'error: cannot find symbol: class studente. In Java le maiuscole contano: la classe si chiama Studente.' : `error: qui si usano solo variabili di tipo Studente.`;
        if (m[2] in S.v) throw `error: variable ${m[2]} is already defined. ${m[2]} esiste già: per cambiarla scrivete solo ${m[2]} = …;`;
        const v = m[3] === undefined ? undefined : valore(m[3]); S.v[m[2]] = v; return '';
      }
      if ((m = /^([A-Za-z_]\w*)\.(nome|media)\s*=/.exec(b))) { leggi(m[1]); throw `error: ${m[2]} has private access in Studente. Il campo ${m[2]} è private: da fuori della classe si cambia con set${m[2][0].toUpperCase() + m[2].slice(1)}(…).`; }
      if ((m = /^([A-Za-z_]\w*)\s*=\s*(.+)$/.exec(b))) { if (!(m[1] in S.v)) throw `error: cannot find symbol: variable ${m[1]}. Prima va dichiarata: Studente ${m[1]} = …;`; S.v[m[1]] = valore(m[2]); return ''; }
      if ((m = /^([A-Za-z_]\w*)\.(\w+)\s*\((.*)\)$/.exec(b))) {
        const metodo = m[2], a = virgole(m[3]);
        if (!['setNome', 'setMedia', 'getNome', 'getMedia'].includes(metodo)) { leggi(m[1]); throw `error: cannot find symbol: method ${metodo}. La classe Studente ha getNome, getMedia, setNome e setMedia.`; }
        const o = oggetto(m[1]);
        if (metodo === 'setMedia') { if (a.length !== 1 || !/^-?\d+(\.\d+)?$/.test(a[0])) throw 'error: incompatible types. setMedia vuole un numero (double), per esempio a.setMedia(8.5);'; o.media = +a[0]; }
        else if (metodo === 'setNome') { if (a.length !== 1 || !/^"[^"]*"$/.test(a[0])) throw 'error: incompatible types. setNome vuole un testo tra virgolette, per esempio a.setNome("Sara");'; o.nome = a[0].slice(1, -1); }
        else if (a.length) throw `error: ${metodo} non vuole argomenti: ${m[1]}.${metodo}()`;
        return '';
      }
      if ((m = /^([A-Za-z_]\w*)\.(\w+)$/.exec(b))) { leggi(m[1]); throw 'error: not a statement. Per chiamare un metodo servono le parentesi tonde.'; }
      throw 'error: non riesco a leggere l\'istruzione. Si possono usare dichiarazioni, new Studente(…), assegnazioni, null, i metodi di Studente e System.out.println.';
    } catch (e) { if (typeof e === 'string') return e; throw e; }
  }
  function disegna(nuove) {
    const M = HL_MISSIONI[mi];
    $q('.hl-righe').innerHTML = S.log.map(([r, err, pre]) => `<li class="${err ? 'hl-err' : pre ? 'hl-pre' : ''}"><code>${evidenzia(r, 'java')}</code>${err ? `<span class="hl-e">${escH(err)}</span>` : ''}</li>`).join('') || '<li class="hl-vuoto"><code>// scrivete qui sotto la prima istruzione</code></li>';
    $q('.hl-out').textContent = S.out.join('\n');
    const vivi = S.vivi(), nomi = Object.keys(S.v);
    $q('.trc-var tbody').innerHTML = nomi.length ? nomi.map(n => `<tr class="${nuove && nuove.has(n) ? 'nuovo' : ''}"><td><code>${escH(n)}</code></td><td>${S.v[n] ? `<span class="rif" data-r="${S.v[n]}"></span>` : `<code>${S.v[n] === null ? 'null' : '?'}</code>`}</td></tr>`).join('') : '<tr><td colspan="2" class="vuoto">ancora nessuna</td></tr>';
    $q('.trc-ogg').innerHTML = Object.keys(S.h).map(id => `<div class="ogg${vivi.has(+id) ? '' : ' orfano'}${stampaH[id] ? '' : ' nuovo'}" data-o="${id}"><b>Studente</b>${vivi.has(+id) ? '' : '<small>nessun riferimento: lo eliminerà il garbage collector</small>'}<table><tr><td><code>nome</code></td><td><code>"${escH(S.h[id].nome)}"</code></td></tr><tr><td><code>media</code></td><td><code>${S.h[id].media}</code></td></tr></table></div>`).join('') || '<p class="vuoto">ancora nessun oggetto</p>';
    stampaH = { ...S.h };
    requestAnimationFrame(frecce);
  }
  function frecce() {
    const box = $q('.trc-memoria'), svg = $q('.trc-frecce'), g = svg.querySelector('g'); g.innerHTML = '';
    const B = box.getBoundingClientRect(); svg.setAttribute('width', B.width); svg.setAttribute('height', B.height);
    box.querySelectorAll('.rif').forEach(r => { const o = box.querySelector(`.ogg[data-o="${r.dataset.r}"]`); if (!o) return; const a = r.getBoundingClientRect(), b = o.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - B.left, y1 = a.top + a.height / 2 - B.top; let x2, y2, c1, c2;
      if (b.left >= a.right - 2) { x2 = b.left - B.left; y2 = Math.min(Math.max(y1, b.top - B.top + 12), b.bottom - B.top - 12); c1 = [x1 + 40, y1]; c2 = [x2 - 40, y2]; }
      else if (b.top >= a.bottom) { x2 = b.left - B.left + 24; y2 = b.top - B.top; c1 = [x1, y1 + 30]; c2 = [x2, y2 - 30]; }
      else { x2 = b.right - B.left; y2 = b.top - B.top + 14; c1 = [x1 + 40, y1]; c2 = [x2 + 40, y2]; }
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M${x1} ${y1}C${c1} ${c2} ${x2} ${y2}`); p.setAttribute('marker-end', 'url(#pt-heaplab)'); g.appendChild(p); });
  }
  function carica() {
    const v = +$q('.hl-mis').value; mi = v; S = stato(); stampaH = {};
    const M = HL_MISSIONI[mi];
    if (M) { M.pre.forEach(r => { esegui(r); S.log.push([r, '', true]); }); stampaH = { ...S.h }; }
    $q('.hl-q').innerHTML = M ? M.t + (fatte.has(mi) ? ' <span class="hl-fatta">già completata</span>' : '') : 'Laboratorio libero: provate quello che volete sulla classe Studente.';
    $q('.msg').textContent = ''; disegna(); inp.value = '';
  }
  function invia() {
    const r = inp.value; if (!r.trim()) return;
    const prima = JSON.stringify(S.v), err = esegui(r), m = $q('.msg');
    S.log.push([r.trim(), err, false]); if (!err) S.righe.push(r.trim());
    const nuove = new Set(Object.keys(S.v).filter(n => JSON.stringify(S.v[n]) !== JSON.stringify(JSON.parse(prima)[n])));
    disegna(nuove); inp.value = err ? r : '';
    if (err) { m.textContent = err.startsWith('Exception') ? 'Errore durante l\'esecuzione: la riga è in rosso.' : 'Errore di compilazione: il compilatore rifiuta la riga, che non viene eseguita.'; m.style.color = 'var(--ko)'; return; }
    const M = HL_MISSIONI[mi];
    if (M && M.ok(S)) { const nuova = !fatte.has(mi); fatte.add(mi); if (nuova) { st.tot = HL_MISSIONI.length; st.ok = fatte.size; } up();
      m.innerHTML = `Missione compiuta! ${escH(M.nota)}${mi + 1 < HL_MISSIONI.length ? ' <button class="btn sec" data-a="p">Missione successiva</button>' : ''}`; m.style.color = 'var(--ok)'; }
    else { m.textContent = ''; }
  }
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); invia(); } });
  c.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'e') invia(); if (b.dataset.a === 'r') carica();
    if (b.dataset.a === 'p') { $q('.hl-mis').value = String(mi + 1); carica(); inp.focus(); } });
  $q('.hl-mis').onchange = carica; window.addEventListener('resize', () => requestAnimationFrame(frecce));
  fatte = new Set(Array.from({ length: Math.min(st.ok || 0, HL_MISSIONI.length) }, (_, i) => i)); up(); carica();
}

/* ---------- passo passo con lo heap ---------- */
function ppOggetto() {
  const n = pick(['Mario', 'Luigi', 'Silvio']), m = pick([8.1, 7.2, 6.5]), m2 = pick([9, 5.5]);
  return { t: 'Il costruttore e i metodi: <code>new</code> crea l\'oggetto nello heap e <code>this</code> indica l\'oggetto su cui si lavora.', lang: 'java',
    code: [`Studente s = new Studente("${n}", ${m});`, 'System.out.println(s.getNome());', `s.setMedia(${m2});`, 'System.out.println(s.getMedia());'],
    run(S, H) {
      const o = H.nuovo('Studente', { nome: n, media: m });
      S(0, { s: o }, '', `new crea un oggetto Studente nello heap; il costruttore copia i parametri nei campi con this.nome = nome e this.media = media. In s c'è il riferimento.`);
      S(1, { s: o }, n + '\n', 'getNome() restituisce il campo nome dell\'oggetto puntato da s.');
      H.campo(o, 'media', m2); S(2, { s: o }, '', `setMedia cambia il campo media: this.media = ${m2}.`);
      S(3, { s: o }, (Number.isInteger(m2) ? m2.toFixed(1) : m2) + '\n', 'Un double intero viene stampato con il .0.');
    } };
}
function ppRiferimenti() {
  const m = pick([7.5, 6, 8]), m2 = pick([9, 10, 4]);
  return { t: 'Copiare un riferimento non copia l\'oggetto: <code>b = a</code> fa puntare b allo stesso oggetto di a.', lang: 'java',
    code: [`Studente a = new Studente("Anna", ${m});`, 'Studente b = new Studente("Luca", 6);', 'b = a;', `b.setMedia(${m2});`, 'System.out.println(a.getMedia());', 'System.out.println(a == b);'],
    run(S, H) {
      const x = H.nuovo('Studente', { nome: 'Anna', media: m }); S(0, { a: x });
      const y = H.nuovo('Studente', { nome: 'Luca', media: 6 }); S(1, { a: x, b: y }, '', 'Due new, due oggetti diversi.');
      S(2, { a: x, b: x }, '', 'Ora a e b contengono lo stesso riferimento. Luca non ha più riferimenti: lo eliminerà il garbage collector.');
      H.campo(x, 'media', m2); S(3, { a: x, b: x }, '', 'b punta ad Anna, quindi si cambia la media di Anna.');
      S(4, { a: x, b: x }, (Number.isInteger(m2) ? m2.toFixed(1) : m2) + '\n', 'Anche a vede la media nuova: l\'oggetto è uno solo.');
      S(5, { a: x, b: x }, 'true\n', 'Con gli oggetti == confronta i riferimenti: qui sono uguali.');
    } };
}
function ppStatic() {
  const k = rnd(2, 3), nomi = ['Anna', 'Luca', 'Sara'].slice(0, k);
  return { t: 'Un campo <code>static</code> appartiene alla classe, non ai singoli oggetti: qui conta quanti studenti sono stati creati.', lang: 'java',
    code: ['// nella classe: private static int contatore = 0;', '// e nel costruttore: contatore++;', ...nomi.map((n, i) => `Studente s${i + 1} = new Studente("${n}", ${6 + i});`), 'System.out.println(Studente.getContatore());'],
    run(S, H) {
      const v = { 'Studente.contatore': 0 }; S(0, { ...v }, '', 'Il campo static esiste una volta sola, prima ancora di creare oggetti.');
      nomi.forEach((n, i) => { v['s' + (i + 1)] = H.nuovo('Studente', { nome: n, media: 6 + i }); v['Studente.contatore'] = i + 1; S(i + 2, { ...v }, '', `Il costruttore fa contatore++: il contatore è condiviso, vale ${i + 1}.`); });
      S(nomi.length + 2, { ...v }, k + '\n', 'Il metodo static si chiama con il nome della classe.');
    } };
}

/* ---------- completa e riordina ---------- */
function completaClasse() {
  const v = pick([
    { code: ['public ⟦0⟧ Studente {', '    ⟦1⟧ String nome;', '    private double media;', '', '    public ⟦2⟧(String nome, double media) {', '        ⟦3⟧.nome = nome;', '        this.media = media;', '    }', '', '    public double getMedia() {', '        ⟦4⟧ media;', '    }', '}'],
      buchi: [{ exp: 'class', dis: ['Class', 'object', 'new'] }, { exp: 'private', dis: ['public', 'static', 'void'] }, { exp: 'Studente', dis: ['void Studente', 'studente', 'new'] }, { exp: 'this', dis: ['super', 'Studente', 'nome'] }, { exp: 'return', dis: ['print', 'this', 'void'] }],
      why: 'Il costruttore ha lo stesso nome della classe e nessun tipo di ritorno; this.nome è il campo, nome da solo è il parametro.' },
    { code: ['public class Studente {', '    private String nome;', '    private double media;', '', '    public ⟦0⟧ setMedia(double media) {', '        this.media = ⟦1⟧;', '    }', '', '    public ⟦2⟧ getNome() {', '        return nome;', '    }', '}', '', '// nel main', 'Studente s = ⟦3⟧ Studente("Mario", 8.1);', 's.⟦4⟧(9);'],
      buchi: [{ exp: 'void', dis: ['double', 'String', 'static'] }, { exp: 'media', dis: ['this', 'nome', '0'] }, { exp: 'String', dis: ['void', 'double', 'Studente'] }, { exp: 'new', dis: ['this', 'class', 'create'] }, { exp: 'setMedia', dis: ['media', 'getMedia', 'Studente'] }],
      why: 'Un setter non restituisce niente (void), un getter restituisce il tipo del campo; gli oggetti si creano con new.' }
  ]);
  return { t: 'Completate il codice della classe Studente.', lang: 'java', code: v.code, buchi: v.buchi.map(b => ({ ...b, opts: shuffle([b.exp, ...b.dis]) })), why: v.why };
}
function riordinaClasse() {
  return pick([
    { t: 'Rimettete in ordine la classe Studente: prima il campo, poi il costruttore, poi il getter.', lang: 'java', code: ['public class Studente {', '    private String nome;', '    public Studente(String nome) {', '        this.nome = nome;', '    }', '    public String getNome() {', '        return nome;', '    }', '}'], extra: ['    public void Studente(String nome) {'], liberi: [], why: 'Prima i campi, poi il costruttore (senza void), poi i metodi; le graffe si chiudono in ordine.' },
    { t: 'Rimettete in ordine il main: create Anna, fate puntare b allo stesso oggetto e cambiate la media.', lang: 'java', code: ['public static void main(String[] args) {', '    Studente a = new Studente("Anna", 7.5);', '    Studente b = a;', '    b.setMedia(9);', '    System.out.println(a.getMedia());', '}'], extra: ['    b.media = 9;'], why: 'Prima si crea l\'oggetto, poi si copia il riferimento; la media si cambia con il setter perché il campo è private.' }
  ]);
}

/* ---------- caccia all'errore e compila o no ---------- */
const HUNT_CLASSE = [
  { lines: ['public class Studente {', '    private String nome;', '    public void Studente(String nome) {', '        this.nome = nome;', '    }', '}'], bad: 2, why: 'Il costruttore non ha tipo di ritorno, nemmeno void: con void diventa un metodo qualunque.' },
  { lines: ['Studente s = new Studente("Mario", 8.1);', 's.media = 9;', 'System.out.println(s.getMedia());'], bad: 1, why: 'media è private: da fuori della classe si usa s.setMedia(9).' },
  { lines: ['public class Studente {', '    private double media;', '    public void setMedia(double media) {', '        media = media;', '    }', '}'], bad: 3, why: 'Senza this si assegna il parametro a sé stesso: serve this.media = media.' },
  { lines: ['Studente s;', 's.setNome("Anna");', 'System.out.println(s.getNome());'], bad: 1, why: 's è dichiarata ma non punta a nessun oggetto: prima serve s = new Studente(...).' },
  { lines: ['public class Studente {', '    private String nome;', '    public String getNome() {', '        System.out.println(nome);', '    }', '}'], bad: 3, why: 'Un metodo che restituisce String deve avere return nome; stampare non basta.' },
  { lines: ['Studente a = new Studente("Anna", 7);', 'Studente b = new Studente("Anna", 7);', 'if (a == b) {', '    System.out.println("Uguali");', '}'], bad: 2, why: 'Con gli oggetti == confronta i riferimenti: a e b sono due oggetti diversi, quindi a == b è false.' },
  { lines: ['public class Studente {', '    private String nome;', '    public static String getNome() {', '        return nome;', '    }', '}'], bad: 2, why: 'Un metodo static non appartiene a un oggetto e non può usare il campo nome, che è di ogni oggetto.' }
];
const huntClasse = () => { const h = pick(HUNT_CLASSE); return { t: 'Fate clic sulla riga sbagliata.', lines: h.lines, bad: h.bad, why: h.why }; };
const COMPILA = [
  ['s.getNome();', true, 'getNome è public: si può chiamare da fuori.'], ['s.nome = "Anna";', false, 'nome è private.'], ['Studente t = new Studente("Anna", 7.5);', true, 'Il costruttore vuole un String e un double.'],
  ['Studente t = new Studente();', false, 'Esiste solo il costruttore con due parametri: senza parametri non compila.'], ['Studente t = new Studente(7.5, "Anna");', false, 'L\'ordine dei parametri conta: prima il nome, poi la media.'],
  ['s.setMedia(9);', true, 'setMedia vuole un double e 9 va bene.'], ['double m = s.getMedia();', true, 'getMedia restituisce un double.'], ['String n = s.getMedia();', false, 'getMedia restituisce un double, non un String.'],
  ['studente t = new studente("Anna", 7.5);', false, 'Le maiuscole contano: la classe è Studente.'], ['Studente t = null;', true, 'Una variabile oggetto può valere null.'], ['s.setNome("Sara");', true, 'setNome vuole un String.'], ['int x = s.media;', false, 'media è private, e comunque è un double.']
];
function compilaGen() {
  const [r, ok, why] = pick(COMPILA);
  return { q: `<p>Con la classe Studente (campi private nome e media, costruttore <code>Studente(String nome, double media)</code>, getter e setter pubblici) e una variabile <code>s</code> di tipo Studente, questa riga del main compila?</p>${codiceHTML([r], 'java')}`, sl: 'Spiegazione',
    fields: [{ label: 'Risposta', kind: 'choice', opts: ['', 'Compila', 'Errore di compilazione'], exp: ok ? 'Compila' : 'Errore di compilazione' }], sol: `<p>${ok ? 'Compila' : 'Errore di compilazione'}. ${why}</p>` };
}
