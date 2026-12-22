/* Ereditarietà, polimorfismo e interfacce (Informatica 4). Solo definizioni: va caricato dopo assets/giochi.js e assets/codice.js.
   Le classi sono quelle dei progetti java-learning: Persona (astratta, nome, presentati(), ruolo() astratto),
   Studente extends Persona (media, ridefinisce presentati e ruolo), Docente extends Persona (materia, ridefinisce ruolo).
   - qualeMetodo(el, etichetta): una dichiarazione e una chiamata; sul diagramma UML si sceglie la versione del metodo
     che parte, oppure «errore di compilazione». Poi si vedono tipo statico (lo controlla il compilatore) e tipo
     dinamico (da lì parte la ricerca del metodo durante l'esecuzione).
   - outputPolimorfismo(): generatore per mount, che cosa stampa un for-each su un ArrayList<Persona>
   - completaDocente, huntEredita: esercizi per completa e hunt
   Gli stili sono in assets/giochi.css (sezione "programmazione a oggetti"). */

const UML = {
  Persona: { padre: null, astratta: true, campi: ['- nome: String'], metodi: { Persona: '+ Persona(nome: String)', getNome: '+ getNome(): String', presentati: '+ presentati(): String', ruolo: '+ ruolo(): String {abstract}' } },
  Studente: { padre: 'Persona', campi: ['- media: double'], metodi: { Studente: '+ Studente(nome: String, media: double)', getMedia: '+ getMedia(): double', presentati: '+ presentati(): String', ruolo: '+ ruolo(): String' } },
  Docente: { padre: 'Persona', campi: ['- materia: String'], metodi: { Docente: '+ Docente(nome: String, materia: String)', getMateria: '+ getMateria(): String', ruolo: '+ ruolo(): String' } }
};
const umlSu = c => { const l = []; for (let x = c; x; x = UML[x].padre) l.push(x); return l; };
const umlHa = (c, m) => umlSu(c).some(x => m in UML[x].metodi && !(UML[x].astratta && m === 'ruolo' && x === c && false));
const umlChi = (c, m) => umlSu(c).find(x => m in UML[x].metodi && !(m === 'ruolo' && x === 'Persona'));
const ART = { Persona: 'una Persona', Studente: 'uno Studente', Docente: 'un Docente' };
const UML_NOMI = { Studente: [['Mario', 8.1], ['Luigi', 7.2], ['Silvio', 5.4]], Docente: [['Rossi', 'Informatica'], ['Bianchi', 'Matematica']], Persona: [['Anna', null]] };
function umlEsegui(c, m, a) {
  const nome = a[0], f2 = x => x.toFixed(2).replace('.', ',');
  if (m === 'getNome') return nome;
  if (m === 'getMedia') return String(a[1]);
  if (m === 'getMateria') return a[1];
  if (m === 'ruolo') return c;
  if (m === 'presentati') return c === 'Studente' ? `Sono ${nome}, sono uno studente con media: ${f2(a[1])}` : `Sono ${nome}`;
}
function qualeMetodo(el, label = 'Quale metodo parte?') {
  const st = stat(label);
  let C, primo, fatto;
  el.innerHTML = `<div class="card qmlab">${turn()}<div class="row"><button class="btn sec" data-a="n">Altra chiamata</button></div>
   <div class="qm-cod"></div><p class="q">Quale versione del metodo viene eseguita? Fate clic sul metodo nel diagramma, oppure:</p>
   <div class="row"><button class="btn sec" data-a="err">Errore di compilazione</button></div><div class="qm-uml"></div><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.qmlab'), $q = s => c.querySelector(s), up = () => $q('.stat').textContent = `Risposte giuste al primo colpo: ${st.ok} su ${st.tot}`;
  function genera() {
    const T = pick(['Persona', 'Persona', 'Studente', 'Docente']), r = Math.random();
    const N = r < 0.08 ? 'Persona' : T === 'Persona' ? pick(['Studente', 'Docente']) : r < 0.22 ? (T === 'Studente' ? 'Docente' : 'Studente') : T;
    const m = pick(['presentati', 'presentati', 'ruolo', 'ruolo', 'getNome', 'getMedia', 'getMateria']), a = pick(UML_NOMI[N]);
    const v = T === 'Studente' ? 's' : T === 'Docente' ? 'd' : 'p', arg = N === 'Persona' ? `"${a[0]}"` : `"${a[0]}", ${typeof a[1] === 'number' ? a[1] : `"${a[1]}"`}`;
    let err = '';
    if (N === 'Persona') err = 'Persona è astratta: non si possono creare oggetti Persona con new. Si creano Studente o Docente.';
    else if (!umlSu(N).includes(T)) err = `${ART[N][0].toUpperCase() + ART[N].slice(1)} non è ${ART[T]}: le due classi sono sorelle, nessuna estende l'altra, quindi l'assegnazione non compila.`;
    else if (!umlHa(T, m)) err = `Il compilatore guarda il tipo della variabile, ${T}: in ${T} non c'è il metodo ${m}(), anche se l'oggetto vero è ${ART[N]}. Servirebbe una variabile di tipo ${N}.`;
    return { T, N, m, a, v, err, code: [`${T} ${v} = new ${N}(${arg});`, `System.out.println(${v}.${m}());`], chi: err ? null : umlChi(N, m) };
  }
  function uml(mostra) {
    const box = k => { const u = UML[k], cl = [mostra && k === C.T ? 'stat' : '', mostra && k === C.N && !C.err ? 'din' : '', mostra && C.chi && umlSu(C.N).slice(0, umlSu(C.N).indexOf(C.chi) + 1).includes(k) ? 'via' : ''].join(' ');
      return `<div class="qm-box ${cl}"><div class="qm-nome">${u.astratta ? '<i>«abstract»</i><br><i>' + k + '</i>' : k}${mostra && k === C.T ? '<span class="qm-tag">tipo statico</span>' : ''}${mostra && k === C.N && !C.err ? '<span class="qm-tag din">tipo dinamico</span>' : ''}</div>
       <div class="qm-campi">${u.campi.map(escH).join('<br>')}</div><div class="qm-met">${Object.entries(u.metodi).map(([m, t]) => `<button class="qm-m${mostra && C.chi === k && m === C.m ? ' giusto' : ''}${mostra && C.scelta === k + '.' + m && !(C.chi === k && m === C.m) ? ' sbagliato' : ''}" data-m="${k}.${m}" ${fatto || m === k ? 'disabled' : ''}>${escH(t)}</button>`).join('')}</div></div>`; };
    $q('.qm-uml').innerHTML = `<div class="qm-alto">${box('Persona')}</div><svg class="qm-frecce" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M100 40 L100 22 L300 22 L300 40 M200 22 L200 6"/><path class="qm-pt" d="M192 8 L200 0 L208 8 Z"/></svg><div class="qm-basso">${box('Studente')}${box('Docente')}</div>`;
  }
  function nuovo() { C = genera(); primo = true; fatto = false; $q('.qm-cod').innerHTML = codiceHTML(C.code, 'java'); $q('.msg').textContent = ''; c.querySelector('[data-a=err]').disabled = false; uml(false); }
  function rispondi(s) {
    if (fatto) return; C.scelta = s; const ok = C.err ? s === 'err' : s === C.chi + '.' + C.m;
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); } fatto = true; c.querySelector('[data-a=err]').disabled = true; uml(true);
    const m = $q('.msg');
    if (C.err) m.innerHTML = (ok ? 'Esatto: non compila. ' : 'No: non compila. ') + escH(C.err);
    else { const via = umlSu(C.N), i = via.indexOf(C.chi);
      m.innerHTML = (ok ? 'Esatto! ' : `No: parte ${C.chi}.${C.m}(). `) + `Il compilatore controlla che ${C.m}() esista nel tipo statico ${C.T}; durante l'esecuzione Java parte dal tipo dinamico, ${C.N}, e ${i === 0 ? `trova lì il metodo${C.T !== C.N && C.m in UML[C.T].metodi ? ': è la versione ridefinita con @Override, ed è il polimorfismo' : ''}` : `non trovandolo sale a ${via.slice(1, i + 1).join(', poi a ')}, dove il metodo è ereditato`}. Stampa: <code>${escH(umlEsegui(C.N, C.m, C.a))}</code>`; }
    m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  }
  c.addEventListener('click', e => { const b = e.target.closest('.qm-m, [data-a]'); if (!b) return;
    if (b.dataset.a === 'n') return nuovo(); if (b.dataset.a === 'err') return rispondi('err'); if (b.dataset.m) rispondi(b.dataset.m); });
  up(); nuovo();
}

/* ---------- che cosa stampa il for-each? ---------- */
function outputPolimorfismo() {
  const st = shuffle(UML_NOMI.Studente), dc = shuffle(UML_NOMI.Docente);
  const objs = shuffle([['Studente', ...st[0]], ['Docente', ...dc[0]], Math.random() < 0.5 ? ['Studente', ...st[1]] : ['Docente', ...dc[1]]]).slice(0, rnd(2, 3));
  const m = pick(['ruolo', 'presentati', 'getNome']);
  const code = ['ArrayList<Persona> persone = new ArrayList<>();', ...objs.map(([c, n, x]) => `persone.add(new ${c}("${n}", ${typeof x === 'number' ? x : `"${x}"`}));`), 'for (Persona p : persone) {', `    System.out.println(p.${m}());`, '}'];
  const out = objs.map(([c, n, x]) => umlEsegui(c, m, [n, x]));
  const sbagliate = [objs.map(() => m === 'ruolo' ? 'Persona' : m === 'presentati' ? 'Sono ' + objs[0][1] : objs[0][1]), objs.map(([c, n, x]) => m === 'presentati' ? 'Sono ' + n : c === 'Studente' ? 'Studente' : n), objs.map(([c, n, x]) => umlEsegui(c, m === 'ruolo' ? 'getNome' : 'ruolo', [n, x]))];
  const opts = [...new Set([out.join(' / '), ...sbagliate.map(s => s.join(' / '))])];
  while (opts.length < 3) opts.push('Errore di compilazione');
  return { q: `<p>Che cosa stampa questo programma? (Le righe sono separate da /.)</p>${codiceHTML(code, 'java')}`, sl: 'Spiegazione',
    fields: [{ label: 'Output', kind: 'choice', opts: ['', ...shuffle(opts.slice(0, 4))], exp: out.join(' / ') }],
    sol: `<p>${out.map(escH).join('<br>')}</p><p>La variabile p è di tipo Persona, ma a ogni giro punta a un oggetto diverso: parte la versione di ${m}() della classe vera dell'oggetto. È il polimorfismo.</p>` };
}

/* ---------- completa e caccia all'errore ---------- */
function completaDocente() {
  const v = pick([
    { code: ['public class Docente ⟦0⟧ Persona {', '    private String materia;', '', '    public Docente(String nome, String materia) {', '        ⟦1⟧(nome);', '        this.materia = materia;', '    }', '', '    ⟦2⟧', '    public String ruolo() {', '        return "Docente";', '    }', '}'],
      buchi: [{ exp: 'extends', dis: ['implements', 'super', 'inherits'] }, { exp: 'super', dis: ['this', 'Persona', 'new'] }, { exp: '@Override', dis: ['@Abstract', 'static', 'super'] }],
      why: 'extends dice da chi si eredita; super(nome) chiama il costruttore di Persona, come prima istruzione; @Override segnala che il metodo ridefinisce quello del padre.' },
    { code: ['public ⟦0⟧ class Persona {', '    private String nome;', '    public Persona(String nome) { this.nome = nome; }', '    public abstract String ⟦1⟧();', '}', '', 'public class Studente extends Persona {', '    private double media;', '    @Override', '    public String presentati() {', '        return ⟦2⟧.presentati() + ", sono uno studente";', '    }', '}'],
      buchi: [{ exp: 'abstract', dis: ['static', 'final', 'private'] }, { exp: 'ruolo', dis: ['Persona', 'getNome', 'new'] }, { exp: 'super', dis: ['this', 'Persona', 'Studente'] }],
      why: 'Una classe con un metodo astratto deve essere abstract; super.presentati() chiama la versione della classe padre.' },
    { code: ['public interface IDescrivibile {', '    String descrizione();', '}', '', 'public class Studente ⟦0⟧ IDescrivibile {', '    private String nome;', '    private double media;', '    @Override', '    public ⟦1⟧ descrizione() {', '        return nome + " ha una media di " + media;', '    }', '}'],
      buchi: [{ exp: 'implements', dis: ['extends', 'uses', 'super'] }, { exp: 'String', dis: ['void', 'double', 'abstract'] }],
      why: 'Una classe implementa un\'interfaccia con implements e deve scrivere tutti i suoi metodi, con la stessa firma.' }
  ]);
  return { t: 'Completate il codice.', lang: 'java', code: v.code, buchi: v.buchi.map(b => ({ ...b, opts: shuffle([b.exp, ...b.dis]) })), why: v.why };
}
const HUNT_EREDITA = [
  { lines: ['Persona p = new Persona("Anna");', 'System.out.println(p.getNome());'], bad: 0, why: 'Persona è astratta: non si può fare new Persona.' },
  { lines: ['public Docente(String nome, String materia) {', '    this.materia = materia;', '    super(nome);', '}'], bad: 2, why: 'super(nome) deve essere la prima istruzione del costruttore (solo da Java 25 la regola è meno rigida).' },
  { lines: ['public class Studente extends Persona {', '    public String presentati() {', '        return "Sono " + nome;', '    }', '}'], bad: 2, why: 'nome è private in Persona: anche la sottoclasse deve usare getNome().' },
  { lines: ['Persona p = new Studente("Mario", 8.1);', 'System.out.println(p.getMedia());'], bad: 1, why: 'Il tipo della variabile è Persona, che non ha getMedia(): il compilatore guarda il tipo statico.' },
  { lines: ['Studente s = new Docente("Rossi", "Informatica");', 'System.out.println(s.ruolo());'], bad: 0, why: 'Un Docente non è uno Studente: sono classi sorelle.' },
  { lines: ['public class Studente extends Persona, Lavoratore {', '    private double media;', '}'], bad: 0, why: 'In Java una classe estende una sola classe; per «essere» più cose si usano le interfacce.' },
  { lines: ['public class Docente extends Persona {', '    public Docente(String nome) { super(nome); }', '}'], bad: 0, why: 'Docente non scrive ruolo(), che in Persona è astratto: o lo implementa o deve essere abstract anche lei.' }
];
const huntEredita = () => { const h = pick(HUNT_EREDITA); return { t: 'Fate clic sulla riga che non compila.', lines: h.lines, bad: h.bad, why: h.why }; };

/* ---------- il diagramma UML da costruire (con assets/diagrammi.js) ----------
   UML_SFIDE: tre situazioni da disegnare in UML, si usano con diagLab(el, { tipo: 'uml', sfide: UML_SFIDE }). */
const UML_SFIDE = [
  { nome: 'Persona, Studente, Docente',
    t: '<p>Persona è una classe <b>astratta</b> con il nome, getNome(), presentati() e il metodo astratto ruolo().</p><p>Studente <b>è una</b> Persona con la media: ha getMedia() e ridefinisce presentati() e ruolo(). Docente <b>è una</b> Persona con la materia: ha getMateria() e ridefinisce ruolo().</p>',
    pezzi: [{ id: 'per', k: 'cls', n: 'Persona', astratta: true }, { id: 'stu', k: 'cls', n: 'Studente' }, { id: 'doc', k: 'cls', n: 'Docente' },
      { id: 'p1', k: 'campo', n: '- nome: String' }, { id: 'p2', k: 'metodo', n: '+ getNome(): String' }, { id: 'p3', k: 'metodo', n: '+ presentati(): String' }, { id: 'p4', k: 'metodo', n: '+ ruolo(): String' },
      { id: 's1', k: 'campo', n: '- media: double' }, { id: 's2', k: 'metodo', n: '+ getMedia(): double' }, { id: 's3', k: 'metodo', n: '+ presentati(): String' }, { id: 's4', k: 'metodo', n: '+ ruolo(): String' },
      { id: 'd1', k: 'campo', n: '- materia: String' }, { id: 'd2', k: 'metodo', n: '+ getMateria(): String' }, { id: 'd3', k: 'metodo', n: '+ ruolo(): String' },
      { id: 'xn', k: 'campo', n: '- nome: String' }],
    falsi: ['xn'],
    sol: { archi: [['p1', 'per'], ['p2', 'per'], ['p3', 'per'], ['p4', 'per'], ['s1', 'stu'], ['s2', 'stu'], ['s3', 'stu'], ['s4', 'stu'], ['d1', 'doc'], ['d2', 'doc'], ['d3', 'doc'], ['stu', 'per', 'e'], ['doc', 'per', 'e']] },
    pos: { per: [410, 30], stu: [210, 280], doc: [620, 280] },
    y: 'Il nome sta solo in Persona: Studente e Docente lo ereditano, non lo ripetono. La freccia con il triangolo va dalla figlia al padre.' },
  { nome: 'Automobile e motore',
    t: '<p>Un Veicolo ha la targa e getTarga(). Un\'Automobile <b>è un</b> Veicolo con il numero di posti e il metodo accendi().</p><p>Ogni automobile <b>ha il suo</b> Motore (i cavalli e il metodo avvia()): il motore è una parte dell\'automobile e non esiste senza di lei.</p>',
    pezzi: [{ id: 've', k: 'cls', n: 'Veicolo' }, { id: 'au', k: 'cls', n: 'Automobile' }, { id: 'mo', k: 'cls', n: 'Motore' },
      { id: 'v1', k: 'campo', n: '- targa: String' }, { id: 'v2', k: 'metodo', n: '+ getTarga(): String' },
      { id: 'a1', k: 'campo', n: '- posti: int' }, { id: 'a2', k: 'campo', n: '- motore: Motore' }, { id: 'a3', k: 'metodo', n: '+ accendi(): void' },
      { id: 'm1', k: 'campo', n: '- cavalli: int' }, { id: 'm2', k: 'metodo', n: '+ avvia(): void' }],
    sol: { archi: [['v1', 've'], ['v2', 've'], ['a1', 'au'], ['a2', 'au'], ['a3', 'au'], ['m1', 'mo'], ['m2', 'mo'], ['au', 've', 'e'], ['au', 'mo', 'c']] },
    pos: { ve: [220, 30], au: [220, 270], mo: [610, 270] },
    y: 'Ereditarietà: l\'automobile è un veicolo. Composizione: il rombo pieno sta dalla parte del tutto (Automobile), che contiene la parte (Motore).' },
  { nome: 'Il registro',
    t: '<p>Un Registro ha il nome della classe e un ArrayList di studenti; con aggiungi(s) si inserisce uno studente, con media() si calcola la media della classe.</p><p>Uno Studente ha nome e media, con getMedia(). Gli studenti esistono anche senza registro: tra le due classi c\'è una semplice <b>associazione</b>.</p>',
    pezzi: [{ id: 're', k: 'cls', n: 'Registro' }, { id: 'st', k: 'cls', n: 'Studente' },
      { id: 'r1', k: 'campo', n: '- classe: String' }, { id: 'r2', k: 'campo', n: '- studenti: ArrayList<Studente>' }, { id: 'r3', k: 'metodo', n: '+ aggiungi(s: Studente): void' }, { id: 'r4', k: 'metodo', n: '+ media(): double' },
      { id: 's1', k: 'campo', n: '- nome: String' }, { id: 's2', k: 'campo', n: '- media: double' }, { id: 's3', k: 'metodo', n: '+ getMedia(): double' },
      { id: 'xm', k: 'metodo', n: '+ main(args: String[]): void' }],
    falsi: ['xm'],
    sol: { archi: [['r1', 're'], ['r2', 're'], ['r3', 're'], ['r4', 're'], ['s1', 'st'], ['s2', 'st'], ['s3', 'st'], ['re', 'st', 'a']] },
    pos: { re: [230, 120], st: [610, 120] },
    y: 'Il main non appartiene a nessuna delle due classi del modello: sta in una classe a parte che avvia il programma.' }
];
