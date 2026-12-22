/* Metodi, array e stringhe in Java. Generatori condivisi dalle pagine dell'unità.
   Solo definizioni: va caricato dopo assets/giochi.js e assets/codice.js.
   - pp...: programmi per l'esecuzione passo passo (traccia), {t, lang, code, run}; gli array stanno nello heap (H)
   - ...Gen: esercizi con campi per mount() e mission(), {q, fields, sol, sl}
   - hunt...: caccia all'errore, {t, lines, bad, why}
   - valoreLab, idxLab, strLab: giochi dal vivo (copia o riferimento, dentro l'array, il nastro dei caratteri).
     Gli stili sono in assets/giochi.css (sezioni "java"). */

const J = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PJ = righe => `<pre>${J(righe.join('\n'))}</pre>`;
/* i campi di un array nello heap: 0, 1, 2... e length */
const campiArray = a => Object.assign({}, ...a.map((x, i) => ({ [i]: x })), { length: a.length });

/* ---------- metodi ---------- */
function ppMetodo() {
  const a = rnd(2, 9), b = rnd(2, 9);
  return {
    t: 'Un metodo che restituisce un valore: i parametri nascono alla chiamata e spariscono con il <code>return</code>.', lang: 'java',
    code: ['static int area(int base, int altezza) {', '    int a = base * altezza;', '    return a;', '}', '', 'public static void main(String[] args) {', `    int b = ${a};`, `    int h = ${b};`, '    int r = area(b, h);', '    System.out.println("Area: " + r);', '}'],
    run(S) {
      S(5, {}, '', 'Si parte dal main.'); S(6, { b: a }); S(7, { b: a, h: b });
      S(8, { b: a, h: b }, '', 'Chiamata: i valori di b e h vengono copiati nei parametri base e altezza.');
      S(0, { b: a, h: b, base: a, altezza: b }, '', 'Ora si esegue il metodo, con i suoi parametri.');
      S(1, { b: a, h: b, base: a, altezza: b, a: a * b }, '', 'a è una variabile locale del metodo.');
      S(2, { b: a, h: b, base: a, altezza: b, a: a * b }, '', `return restituisce ${a * b} a chi ha chiamato.`);
      S(8, { b: a, h: b, r: a * b }, '', 'Finito il metodo, base, altezza e a non esistono più; il valore va in r.');
      S(9, { b: a, h: b, r: a * b }, `Area: ${a * b}\n`);
    }
  };
}
function ppPerValore() {
  const n = rnd(2, 9);
  return {
    t: 'Passaggio per valore: il metodo lavora su una copia, la variabile del main non cambia.', lang: 'java',
    code: ['static void raddoppia(int x) {', '    x = x * 2;', '    System.out.println("Nel metodo: " + x);', '}', '', 'public static void main(String[] args) {', `    int n = ${n};`, '    raddoppia(n);', '    System.out.println("Nel main: " + n);', '}'],
    run(S) {
      S(6, { n }); S(7, { n }, '', 'Si chiama il metodo passando n.');
      S(0, { n, x: n }, '', 'x riceve una copia del valore di n.');
      S(1, { n, x: n * 2 }, '', 'Cambia x, non n.');
      S(2, { n, x: n * 2 }, `Nel metodo: ${n * 2}\n`);
      S(7, { n }, '', 'Il metodo è finito: x non esiste più.');
      S(8, { n }, `Nel main: ${n}\n`, 'n vale ancora ' + n + '.');
    }
  };
}
function ppRicorsione() {
  const N = rnd(3, 4);
  const code = ['static int fatt(int n) {', '    if (n <= 1) return 1;', '    return n * fatt(n - 1);', '}', '', 'public static void main(String[] args) {', `    System.out.println(fatt(${N}));`, '}'];
  return {
    t: `Un metodo ricorsivo: fatt(${N}) chiama fatt(${N - 1}), e così via fino al caso base.`, lang: 'java', code,
    run(S) {
      const pila = [];
      const v = () => Object.assign({}, ...pila.map((x, i) => ({ ['n (chiamata ' + (i + 1) + ')']: x })));
      S(6, {}, '', `Il main chiama fatt(${N}).`);
      for (let n = N; n >= 1; n--) {
        pila.push(n); S(0, v(), '', `Nuova chiamata: n = ${n}. Le chiamate precedenti aspettano.`);
        if (n <= 1) { S(1, v(), '', 'Caso base: restituisce 1 senza chiamare altro.'); break; }
        S(1, v(), '', `${n} &lt;= 1 è falso.`); S(2, v(), '', `Per calcolare ${n} * fatt(${n - 1}) serve prima fatt(${n - 1}).`);
      }
      let r = 1; pila.pop();
      while (pila.length) { const n = pila[pila.length - 1]; r *= n; S(2, v(), '', `fatt(${n - 1}) è tornato: ${n} * ${r / n} = ${r}.`); pila.pop(); }
      S(6, {}, `${r}\n`, `Tutte le chiamate sono finite: fatt(${N}) = ${r}.`);
    }
  };
}

/* ---------- array (nello heap) ---------- */
function ppArrayMax() {
  const v = Array.from({ length: rnd(4, 5) }, () => rnd(1, 30));
  return {
    t: 'Il massimo di un array: si parte dal primo elemento e si confronta con gli altri.', lang: 'java',
    code: [`int[] v = {${v.join(', ')}};`, 'int max = v[0];', 'for (int i = 1; i < v.length; i++) {', '    if (v[i] > max) {', '        max = v[i];', '    }', '}', 'System.out.println("Massimo: " + max);'],
    run(S, H) {
      const a = H.nuovo('int[]', campiArray(v)); S(0, { v: a }, '', 'Un array in Java è un oggetto: v contiene il riferimento.');
      let max = v[0]; S(1, { v: a, max }, '', 'Il primo elemento fa da massimo provvisorio.');
      for (let i = 1; i < v.length; i++) {
        S(2, { v: a, max, i }, '', `${i} &lt; ${v.length} è vero.`);
        S(3, { v: a, max, i }, '', `v[${i}] = ${v[i]}: è maggiore di ${max}? ${v[i] > max ? 'sì' : 'no'}.`);
        if (v[i] > max) { max = v[i]; S(4, { v: a, max, i }, '', 'Nuovo massimo.'); }
      }
      S(2, { v: a, max, i: v.length }, '', `${v.length} &lt; ${v.length} è falso: si esce.`);
      S(7, { v: a, max }, `Massimo: ${max}\n`);
    }
  };
}
function ppArrayMedia() {
  const v = Array.from({ length: 4 }, () => rnd(4, 10));
  return {
    t: 'La media dei voti con un for-each: si sommano tutti gli elementi e si divide per <code>length</code>.', lang: 'java',
    code: [`int[] voti = {${v.join(', ')}};`, 'int somma = 0;', 'for (int x : voti) {', '    somma += x;', '}', 'double media = (double) somma / voti.length;', 'System.out.println("Media: " + media);'],
    run(S, H) {
      const a = H.nuovo('int[]', campiArray(v)); S(0, { voti: a });
      let s = 0; S(1, { voti: a, somma: s });
      for (const x of v) { S(2, { voti: a, somma: s, x }, '', `x prende il valore dell'elemento successivo: ${x}.`); s += x; S(3, { voti: a, somma: s, x }); }
      const m = s / v.length;
      S(5, { voti: a, somma: s, media: m }, '', 'Il cast a double evita la divisione intera.');
      S(6, { voti: a, somma: s, media: m }, `Media: ${Number.isInteger(m) ? m + '.0' : String(m)}\n`);
    }
  };
}
function ppArrayCopia() {
  const v = Array.from({ length: 3 }, () => rnd(1, 9)), z = rnd(10, 99);
  return {
    t: '<code>b = a</code> non copia l\'array: copia il riferimento. Per una copia vera serve un array nuovo.', lang: 'java',
    code: [`int[] a = {${v.join(', ')}};`, 'int[] b = a;', `b[0] = ${z};`, 'System.out.println(a[0]);', 'int[] c = new int[a.length];', 'for (int i = 0; i < a.length; i++) c[i] = a[i];', 'c[1] = 0;', 'System.out.println(a[1]);'],
    run(S, H) {
      const A = H.nuovo('int[]', campiArray(v)); S(0, { a: A });
      S(1, { a: A, b: A }, '', 'b punta allo stesso array di a.');
      H.campo(A, '0', z); S(2, { a: A, b: A }, '', 'Si cambia l\'unico array che esiste...');
      S(3, { a: A, b: A }, z + '\n', '...quindi anche a[0] è cambiato.');
      const C = H.nuovo('int[]', campiArray([0, 0, 0])); S(4, { a: A, b: A, c: C }, '', 'new crea un array nuovo, pieno di zeri.');
      [z, v[1], v[2]].forEach((x, i) => H.campo(C, String(i), x)); S(5, { a: A, b: A, c: C }, '', 'Si copiano gli elementi uno per uno.');
      H.campo(C, '1', 0); S(6, { a: A, b: A, c: C }, '', 'Si cambia solo la copia.');
      S(7, { a: A, b: A, c: C }, v[1] + '\n', 'L\'originale non cambia.');
    }
  };
}

/* ---------- esercizi ---------- */
const PAROLE_J = ['informatica', 'programma', 'variabile', 'computer', 'tastiera', 'algoritmo', 'compilatore'];
function stringGen() {
  const s = pick(PAROLE_J), n = s.length, i = rnd(0, n - 3), j = rnd(i + 1, Math.min(n, i + 5)), c = s[rnd(0, n - 1)];
  const [expr, val, perche, opts] = pick([
    [`s.length()`, String(n), 'length() conta i caratteri.'],
    [`s.charAt(${i})`, s[i], `Gli indici partono da 0: il carattere in posizione ${i} è '${s[i]}'.`],
    [`s.substring(${i}, ${j})`, s.slice(i, j), `Da ${i} compreso a ${j} escluso.`],
    [`s.indexOf('${c}')`, String(s.indexOf(c)), `Posizione della prima '${c}', contando da 0.`],
    [`s.toUpperCase()`, s.toUpperCase(), 'Restituisce una stringa nuova in maiuscolo; s resta com\'è.', [s.toUpperCase(), s[0].toUpperCase() + s.slice(1), s]],
    [`s.charAt(s.length() - 1)`, s[n - 1], 'L\'ultimo carattere è in posizione length() - 1.'],
    [`s.substring(${i})`, s.slice(i), `Da ${i} fino alla fine.`]
  ]);
  return { q: `Con <code>String s = "${s}";</code> quanto vale <code>${J(expr)}</code>?`, fields: [opts ? { label: 'Risultato', kind: 'choice', opts: ['', ...shuffle(opts)], exp: val } : { label: 'Risultato', kind: 'str', exp: val }], sl: 'Spiegazione', sol: `<p>${J(val)}. ${J(perche)}</p>` };
}
function arrayGen() {
  const v = Array.from({ length: rnd(4, 6) }, () => rnd(0, 20)), i = rnd(0, v.length - 1);
  const [expr, val, perche] = pick([
    ['v.length', v.length, 'length è un attributo, senza parentesi.'],
    [`v[${i}]`, v[i], 'Il primo elemento è v[0].'],
    ['v[v.length - 1]', v[v.length - 1], 'L\'ultimo elemento è in posizione length - 1.'],
    [`v[0] + v[${i}]`, v[0] + v[i], 'Si sommano i due elementi.'],
    ['v[1] * 2', v[1] * 2, 'v[1] è il secondo elemento.']
  ]);
  return { q: `Con <code>int[] v = {${v.join(', ')}};</code> quanto vale <code>${expr}</code>?`, fields: [{ label: 'Valore', kind: 'num', exp: val, tol: 0 }], sl: 'Spiegazione', sol: `<p>${val}. ${J(perche)}</p>` };
}
function huntArray() {
  return pick([
    { t: 'Deve stampare tutti gli elementi. Quale riga è sbagliata?', lines: ['int[] v = {4, 8, 15};', 'for (int i = 0; i <= v.length; i++) {', '    System.out.println(v[i]);', '}'], bad: 1, why: 'Con <= si arriva a v[3], che non esiste: ArrayIndexOutOfBoundsException. Serve i < v.length.' },
    { t: 'Quale riga non compila?', lines: ['int[] v = new int[5];', 'int n = v.length();', 'v[0] = 1;'], bad: 1, why: 'Per gli array length è un attributo, senza parentesi: v.length. Per le String invece è length().' },
    { t: 'Quale riga è sbagliata?', lines: ['String[] nomi = new String[3];', 'nomi[1] = "Ada";', 'nomi[3] = "Bruno";'], bad: 2, why: 'Un array di 3 elementi ha indici 0, 1, 2: nomi[3] non esiste.' },
    { t: 'Deve sommare gli elementi. Quale riga è sbagliata?', lines: ['int[] v = {3, 5, 7};', 'int s = 0;', 'for (int x : v) {', '    s += v[x];', '}'], bad: 3, why: 'Nel for-each x è già il valore di un elemento, non un indice: s += x;' },
    { t: 'Quale riga non compila?', lines: ['int[] v = new int[3];', 'v = {1, 2, 3};', 'System.out.println(v[0]);'], bad: 1, why: 'La forma con le graffe si usa solo nella dichiarazione: int[] v = {1, 2, 3}; altrimenti v = new int[]{1, 2, 3};' }
  ]);
}

/* che cosa scrive una chiamata a un metodo */
function metodoGen() {
  const a = rnd(2, 9), b = rnd(2, 9);
  const [code, chiamata, out, perche] = pick([
    [['static int somma(int x, int y) {', '    return x + y;', '}'], `System.out.println(somma(${a}, ${b}) * 2);`, String((a + b) * 2), `somma restituisce ${a + b}, poi si moltiplica per 2.`],
    [['static int max(int x, int y) {', '    if (x > y) return x;', '    return y;', '}'], `System.out.println(max(${a}, ${b}));`, String(Math.max(a, b)), 'Il primo return eseguito fa uscire dal metodo.'],
    [['static boolean pari(int n) {', '    return n % 2 == 0;', '}'], `System.out.println(pari(${a}));`, String(a % 2 === 0), 'Il metodo restituisce un boolean.'],
    [['static void saluta(String nome) {', '    System.out.println("Ciao " + nome);', '}'], `saluta("Ada"); saluta("Bruno");`, 'Ciao Ada / Ciao Bruno', 'Un metodo void non restituisce niente: qui stampa due righe (separate da /).'],
    [['static int area(int l) { return l * l; }', 'static int area(int b, int h) { return b * h; }'], `System.out.println(area(${a}) + area(${a}, ${b}));`, String(a * a + a * b), 'Overloading: con un argomento si usa il primo metodo, con due il secondo.']
  ]);
  return { q: `Che cosa scrive? (se le righe sono più di una, separatele con /)${PJ([...code, '', chiamata])}`, fields: [{ label: 'Output', kind: 'str', exp: out }], sl: 'Spiegazione', sol: `<p>${J(out)}. ${J(perche)}</p>` };
}
/* contare le vocali con charAt, passo passo */
function ppVocali() {
  const s = pick(['java', 'ciao', 'scuola', 'codice', 'metodo']);
  return {
    t: `Contare le vocali di "${s}" con un ciclo e <code>charAt</code>.`, lang: 'java',
    code: [`String s = "${s}";`, 'int vocali = 0;', 'for (int i = 0; i < s.length(); i++) {', '    char c = s.charAt(i);', '    if ("aeiou".indexOf(c) >= 0) {', '        vocali++;', '    }', '}', 'System.out.println(vocali);'],
    run(S) {
      let v = 0; S(0, { s }); S(1, { s, vocali: v });
      for (let i = 0; i < s.length; i++) {
        S(2, { s, vocali: v, i }, '', `${i} &lt; ${s.length} è vero.`);
        const c = s[i]; S(3, { s, vocali: v, i, c }, '', `Il carattere in posizione ${i} è '${c}'.`);
        const voc = 'aeiou'.includes(c); S(4, { s, vocali: v, i, c }, '', voc ? `'${c}' è una vocale.` : `'${c}' non è una vocale: indexOf restituisce -1.`);
        if (voc) { v++; S(5, { s, vocali: v, i, c }); }
      }
      S(2, { s, vocali: v, i: s.length }, '', `${s.length} &lt; ${s.length} è falso: si esce.`);
      S(8, { s, vocali: v }, v + '\n');
    }
  };
}
function huntMetodi() {
  return pick([
    { t: 'Il metodo deve restituire il doppio, senza stampare niente. Quale riga va sostituita?', lines: ['static int doppio(int x) {', '    int d = x * 2;', '    System.out.println(d);', '}'], bad: 2, why: 'Un metodo int deve restituire un valore: return d; (stamparlo non basta).' },
    { t: 'Quale riga non compila?', lines: ['static void stampa(int n) {', '    System.out.println(n);', '    return n;', '}'], bad: 2, why: 'Un metodo void non restituisce niente: return n; non è ammesso.' },
    { t: 'Quale riga non compila?', lines: ['static int quadrato(int n) {', '    return n * n;', '}', 'int q = quadrato("3");'], bad: 3, why: 'Il parametro è int: "3" è una String.' },
    { t: 'Deve sommare a e b, ma manca un\'istruzione. Prima di quale riga va aggiunta?', lines: ['static int somma(int a, int b) {', '    int s = a + b;', '}', 'System.out.println(somma(2, 3));'], bad: 2, why: 'Manca return s; prima della graffa: il metodo non restituisce niente.' },
    { t: 'La ricorsione non finisce mai: manca un\'istruzione. Prima di quale riga va aggiunta?', lines: ['static int fatt(int n) {', '    return n * fatt(n - 1);', '}'], bad: 1, why: 'Manca il caso base: if (n <= 1) return 1; prima della chiamata ricorsiva.' }
  ]);
}
function huntStringhe() {
  return pick([
    { t: 'Deve dire se la parola è "si". Quale riga è sbagliata?', lines: ['String r = in.nextLine();', 'if (r == "si") {', '    System.out.println("OK");', '}'], bad: 1, why: 'Le stringhe si confrontano con r.equals("si").' },
    { t: 'Deve mettere in maiuscolo il nome. Quale riga è sbagliata?', lines: ['String nome = "ada";', 'nome.toUpperCase();', 'System.out.println(nome);'], bad: 1, why: 'Le String non si modificano: toUpperCase restituisce una stringa nuova, da assegnare: nome = nome.toUpperCase();' },
    { t: 'Deve stampare l\'ultima lettera. Quale riga è sbagliata?', lines: ['String s = "java";', 'char u = s.charAt(s.length());', 'System.out.println(u);'], bad: 1, why: 'L\'ultimo carattere è in posizione length() - 1: s.charAt(4) non esiste.' },
    { t: 'Quale riga non compila?', lines: ['String s = "ciao";', 'int n = s.length;', 'System.out.println(n);'], bad: 1, why: 'Per le String length() è un metodo, con le parentesi.' },
    { t: 'Deve prendere "for" da "informatica". Quale riga è sbagliata?', lines: ['String s = "informatica";', 'String p = s.substring(2, 4);', 'System.out.println(p);'], bad: 1, why: 'Il secondo indice è escluso: per "for" serve substring(2, 5).' }
  ]);
}

/* ---------- copia o riferimento? ----------
   valoreLab(el, etichetta): un metodo chiamato dal main. Si prevede che cosa stampa, poi si guarda in tre momenti
   (la chiamata, la fine del metodo, il ritorno nel main) che cosa contengono i due record di attivazione e lo heap.
   I tipi primitivi si copiano; per un array si copia il riferimento, quindi il metodo lavora sullo stesso oggetto. */
const VJ_CASI = [
  { met: ['static void raddoppia(int x) {', '    x = x * 2;', '}'], main: ['int n = 5;', 'raddoppia(n);', 'System.out.println(n);'], out: '5', alt: ['10'], nome: 'raddoppia',
    t: [{ m: [['n', 5]], f: [['x', 5]] }, { m: [['n', 5]], f: [['x', 10]] }, { m: [['n', 5]] }], y: 'x è una copia di n: il metodo raddoppia la copia, n resta 5.' },
  { met: ['static int raddoppia(int x) {', '    return x * 2;', '}'], main: ['int n = 5;', 'n = raddoppia(n);', 'System.out.println(n);'], out: '10', alt: ['5'], nome: 'raddoppia',
    t: [{ m: [['n', 5]], f: [['x', 5]] }, { m: [['n', 5]], f: [['x', 5], ['return', 10]] }, { m: [['n', 10]] }], y: 'Il valore restituito torna nel main e viene assegnato a n: ora vale 10.' },
  { met: ['static void scambia(int a, int b) {', '    int t = a;', '    a = b;', '    b = t;', '}'], main: ['int x = 1, y = 2;', 'scambia(x, y);', 'System.out.println(x + " " + y);'], out: '1 2', alt: ['2 1'], nome: 'scambia',
    t: [{ m: [['x', 1], ['y', 2]], f: [['a', 1], ['b', 2]] }, { m: [['x', 1], ['y', 2]], f: [['a', 2], ['b', 1], ['t', 1]] }, { m: [['x', 1], ['y', 2]] }], y: 'Lo scambio avviene tra le copie a e b: x e y non cambiano. Con i tipi primitivi un metodo non può scambiare le variabili del chiamante.' },
  { met: ['static void azzera(int[] v) {', '    v[0] = 0;', '}'], main: ['int[] a = {7, 8, 9};', 'azzera(a);', 'System.out.println(a[0]);'], out: '0', alt: ['7'], nome: 'azzera',
    t: [{ m: [['a', '#1']], f: [['v', '#1']], h: { '#1': [7, 8, 9] } }, { m: [['a', '#1']], f: [['v', '#1']], h: { '#1': [0, 8, 9] } }, { m: [['a', '#1']], h: { '#1': [0, 8, 9] } }], y: 'v riceve una copia del riferimento: a e v puntano allo stesso array nello heap. La modifica fatta tramite v si vede anche da a.' },
  { met: ['static void sostituisci(int[] v) {', '    v = new int[]{1, 1, 1};', '}'], main: ['int[] a = {7, 8, 9};', 'sostituisci(a);', 'System.out.println(a[0]);'], out: '7', alt: ['1'], nome: 'sostituisci',
    t: [{ m: [['a', '#1']], f: [['v', '#1']], h: { '#1': [7, 8, 9] } }, { m: [['a', '#1']], f: [['v', '#2']], h: { '#1': [7, 8, 9], '#2': [1, 1, 1] } }, { m: [['a', '#1']], h: { '#1': [7, 8, 9], '#2': [1, 1, 1] } }], y: 'new crea un altro array e v ora punta a quello; a punta ancora al vecchio. Il nuovo array, senza più riferimenti, verrà eliminato dal garbage collector.' },
  { met: ['static void incrementa(int[] v) {', '    for (int i = 0; i < v.length; i++)', '        v[i]++;', '}'], main: ['int[] a = {1, 2, 3};', 'incrementa(a);', 'System.out.println(a[2]);'], out: '4', alt: ['3'], nome: 'incrementa',
    t: [{ m: [['a', '#1']], f: [['v', '#1']], h: { '#1': [1, 2, 3] } }, { m: [['a', '#1']], f: [['v', '#1'], ['i', 3]], h: { '#1': [2, 3, 4] } }, { m: [['a', '#1']], h: { '#1': [2, 3, 4] } }], y: 'Il ciclo modifica le celle dell\'unico array, quello a cui puntano sia v sia a: a[2] ora vale 4.' },
  { met: ['static void urla(String s) {', '    s = s.toUpperCase();', '}'], main: ['String t = "ciao";', 'urla(t);', 'System.out.println(t);'], out: 'ciao', alt: ['CIAO'], nome: 'urla',
    t: [{ m: [['t', '#1']], f: [['s', '#1']], h: { '#1': '"ciao"' } }, { m: [['t', '#1']], f: [['s', '#2']], h: { '#1': '"ciao"', '#2': '"CIAO"' } }, { m: [['t', '#1']], h: { '#1': '"ciao"', '#2': '"CIAO"' } }], y: 'Una String non si modifica: toUpperCase crea una String nuova e s punta a quella. t punta ancora a "ciao".' },
  { met: ['static int somma(int a, int b) {', '    a = a + b;', '    return a;', '}'], main: ['int n = 3;', 'int r = somma(n, n);', 'System.out.println(n + " " + r);'], out: '3 6', alt: ['6 6', '3 3'], nome: 'somma',
    t: [{ m: [['n', 3]], f: [['a', 3], ['b', 3]] }, { m: [['n', 3]], f: [['a', 6], ['b', 3], ['return', 6]] }, { m: [['n', 3], ['r', 6]] }], y: 'a cambia, ma è una copia: n resta 3. Il valore restituito, 6, finisce in r.' }
];
function valoreLab(el, label = 'Copia o riferimento?') {
  const st = stat(label);
  let caso, last = -1, fase = -1;
  el.innerHTML = `<div class="card vjlab">${turn()}<div class="vj-cod"><pre class="vj-met"></pre><pre class="vj-main"></pre></div>
   <p class="vj-dom">Che cosa stampa il main?</p><div class="vj-opz"></div>
   <div class="vj-fasi" hidden><button class="btn sec" data-f="0">1. La chiamata</button><button class="btn sec" data-f="1">2. Fine del metodo</button><button class="btn sec" data-f="2">3. Di nuovo nel main</button></div>
   <div class="vj-mem" hidden><div class="vj-stack"><b>Stack</b><div class="vj-fr"></div></div><div class="vj-heap"><b>Heap</b><div class="vj-og"></div></div></div>
   <p class="msg"></p><div class="row"><button class="btn sec vj-alt">Altro esempio</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.vjlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste: ${st.ok} su ${st.tot}`;
  const cella = ([n, v]) => `<div class="vj-var${n === 'return' ? ' ret' : ''}"><span>${n}</span><b class="${String(v)[0] === '#' ? 'ref r' + String(v)[1] : ''}">${String(v)[0] === '#' ? '→ ' + v : v}</b></div>`;
  function mostra(f) {
    fase = f; const T = caso.t[f], prima = f ? caso.t[f - 1] : null;
    c.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', +b.dataset.f === f));
    $q('.vj-fr').innerHTML = (T.f ? `<div class="vj-rec met"><i>${caso.nome}()</i>${T.f.map(cella).join('')}</div>` : '') + `<div class="vj-rec"><i>main()</i>${T.m.map(cella).join('')}</div>`;
    const H = T.h || {};
    $q('.vj-og').innerHTML = Object.keys(H).length ? Object.keys(H).map(k => {
      const v = H[k], vivo = [...T.m, ...(T.f || [])].some(x => x[1] === k), cambiato = prima && prima.h && JSON.stringify(prima.h[k]) !== JSON.stringify(v);
      return `<div class="vj-obj r${k[1]}${vivo ? '' : ' morto'}${cambiato ? ' cambia' : ''}"><i>${k}</i>${Array.isArray(v) ? `<span class="vj-arr">${v.map((x, j) => `<span><small>${j}</small>${x}</span>`).join('')}</span>` : `<code>${escH(v)}</code>`}${vivo ? '' : '<small>nessun riferimento</small>'}</div>`;
    }).join('') : '<p class="vj-vuoto">Solo tipi primitivi: nello heap non c\'è niente, i valori stanno direttamente nei record.</p>';
  }
  function nuovo() {
    let i; do { i = rnd(0, VJ_CASI.length - 1); } while (i === last); last = i; caso = VJ_CASI[i];
    $q('.vj-met').textContent = caso.met.join('\n'); $q('.vj-main').textContent = '// nel main\n' + caso.main.join('\n');
    $q('.vj-opz').innerHTML = shuffle([caso.out, ...caso.alt]).map(o => `<button class="btn sec" data-o="${escH(o)}"><code>${escH(o)}</code></button>`).join('');
    $q('.vj-fasi').hidden = $q('.vj-mem').hidden = true; $q('.msg').textContent = '';
  }
  c.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'), f = e.target.closest('[data-f]');
    if (o && !o.disabled) {
      const ok = o.dataset.o === caso.out; st.tot++; if (ok) st.ok++; up();
      c.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; b.classList.toggle('ok', b.dataset.o === caso.out); b.classList.toggle('ko', b === o && !ok); });
      $q('.vj-fasi').hidden = $q('.vj-mem').hidden = false; mostra(0);
      const m = $q('.msg'); m.textContent = (ok ? 'Giusto! ' : `No, stampa ${caso.out}. `) + caso.y + ' Guardate i tre momenti.'; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
    }
    if (f) mostra(+f.dataset.f);
    if (e.target.closest('.vj-alt')) nuovo();
  });
  up(); nuovo();
}

/* ---------- dentro l'array ----------
   idxLab(el, etichetta): un array nello heap con le celle numerate. Livello 1: fate clic sulla cella indicata
   da un'espressione (o su «Eccezione» se l'indice è fuori). Livello 2: fate clic sulle celle nell'ordine in cui
   le visita un ciclo for, poi dite se finisce bene o con l'eccezione. */
function idxLab(el, label = 'Dentro l\'array') {
  const st = stat(label);
  let v = [], sfida, lv = 1, sel = [], chiuso = false;
  el.innerHTML = `<div class="card ijlab">${turn()}<div class="row ij-lv"><button class="btn sec" data-l="1">Livello 1: un indice</button><button class="btn sec" data-l="2">Livello 2: un ciclo</button></div>
   <pre class="ij-dic"></pre><p class="ij-dom"></p><div class="ij-mem"><span class="ij-ref">v →</span><div class="ij-arr"></div></div>
   <div class="row ij-fine"></div><p class="msg"></p><div class="row"><button class="btn sec ij-alt">Altro esercizio</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.ijlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Esercizi giusti: ${st.ok} su ${st.tot}`;
  function disegna(ok) {
    $q('.ij-arr').innerHTML = v.map((x, i) => { const k = sel.indexOf(i); return `<button class="ij-c${k >= 0 ? ' sel' : ''}${ok && ok.includes(i) ? ' giusta' : ''}" data-c="${i}"><b>${x}</b><small>${i}</small>${k >= 0 && lv === 2 ? `<em>${k + 1}</em>` : ''}</button>`; }).join('') + `<span class="ij-len">length = ${v.length}</span>`;
  }
  function nuovo() {
    const n = rnd(5, 8); v = Array.from({ length: n }, () => rnd(1, 99)); sel = []; chiuso = false;
    $q('.ij-dic').textContent = `int[] v = {${v.join(', ')}};`;
    c.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', +b.dataset.l === lv));
    if (lv === 1) {
      const k = rnd(1, 3), i = rnd(0, n - 2), cas = [
        () => { const j = rnd(0, n - 1); return [`v[${j}]`, '', j]; }, () => [`v[v.length - 1]`, '', n - 1], () => [`v[v.length - ${k}]`, '', n - k],
        () => [`v[i + 1]`, `int i = ${i};`, i + 1], () => [`v[v.length]`, '', -1], () => [`v[v.length / 2]`, '', Math.floor(n / 2)],
        () => [`v[i * 2]`, `int i = ${rnd(1, 4)};`, null], () => [`v[-1]`, '', -1]];
      let [e, pre, ris] = pick(cas)(); if (ris === null) { const ii = +pre.match(/\d+/)[0]; ris = ii * 2 < n ? ii * 2 : -1; }
      sfida = { ris }; $q('.ij-dom').innerHTML = `${pre ? `<code>${pre}</code> ` : ''}Quale cella legge <code>${e}</code>?`;
      $q('.ij-fine').innerHTML = '<button class="btn sec" data-x="exc">💥 ArrayIndexOutOfBoundsException</button>';
    } else {
      const cic = pick([['int i = 0; i < v.length; i++', 0, i => i < n, 1], ['int i = 0; i < v.length; i += 2', 0, i => i < n, 2], ['int i = v.length - 1; i >= 0; i--', n - 1, i => i >= 0, -1],
        ['int i = 1; i < v.length - 1; i++', 1, i => i < n - 1, 1], ['int i = 0; i <= v.length; i++', 0, i => i <= n, 1], ['int i = v.length - 1; i > 0; i -= 2', n - 1, i => i > 0, -2], ['int i = 1; i <= v.length; i += 2', 1, i => i <= n, 2]]);
      const vis = []; for (let i = cic[1]; cic[2](i); i += cic[3]) vis.push(i);
      const esce = vis.some(i => i >= n || i < 0); sfida = { vis: vis.filter(i => i >= 0 && i < n), esce };
      $q('.ij-dom').innerHTML = `<code>for (${cic[0]})  System.out.print(v[i] + " ");</code><br>Fate clic sulle celle nell'ordine in cui le legge il ciclo, poi dite come finisce.`;
      $q('.ij-fine').innerHTML = '<button class="btn sec" data-x="ok">✓ Il ciclo finisce normalmente</button><button class="btn sec" data-x="exc">💥 Finisce con ArrayIndexOutOfBoundsException</button><button class="btn sec" data-x="del">Cancella i clic</button>';
    }
    $q('.msg').textContent = ''; disegna();
  }
  function esito(ok, giuste, testo) {
    chiuso = true; st.tot++; if (ok) st.ok++; up(); disegna(giuste);
    const m = $q('.msg'); m.textContent = (ok ? 'Giusto! ' : 'No. ') + testo; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  }
  c.addEventListener('click', e => {
    const l = e.target.closest('[data-l]'); if (l) { lv = +l.dataset.l; nuovo(); return; }
    if (e.target.closest('.ij-alt')) { nuovo(); return; }
    if (chiuso) return;
    const cl = e.target.closest('[data-c]'), x = e.target.closest('[data-x]');
    if (lv === 1 && (cl || x)) {
      const r = cl ? +cl.dataset.c : -1; sel = cl ? [r] : [];
      esito(r === sfida.ris, sfida.ris >= 0 ? [sfida.ris] : [], sfida.ris < 0 ? `Gli indici vanno da 0 a ${v.length - 1} (cioè v.length - 1): quell'indice non esiste e la JVM lancia l'eccezione.` : `È la cella di indice ${sfida.ris}, che contiene ${v[sfida.ris]}. Il primo indice è 0, l'ultimo v.length - 1 = ${v.length - 1}.`);
    } else if (lv === 2 && cl) { sel.push(+cl.dataset.c); disegna(); }
    else if (lv === 2 && x) {
      if (x.dataset.x === 'del') { sel = []; disegna(); return; }
      const ok = JSON.stringify(sel) === JSON.stringify(sfida.vis) && (x.dataset.x === 'exc') === sfida.esce;
      esito(ok, sfida.vis, `Il ciclo legge ${sfida.vis.map(i => `v[${i}]`).join(', ')}${sfida.esce ? `, poi prova v[${v.length}] e la JVM lancia l'eccezione: con <= si arriva a v.length, che non è un indice valido.` : ' e poi la condizione diventa falsa.'}`);
    }
  });
  up(); nuovo();
}

/* ---------- il nastro dei caratteri ----------
   strLab(el, etichetta): una String disegnata come caratteri numerati. Si risponde selezionando sul nastro:
   un carattere (charAt, indexOf), un tratto con un clic sul primo e uno sull'ultimo (substring),
   oppure con i pulsanti -1 ed eccezione. */
const SJ_PAROLE = ['programma', 'variabile', 'computer', 'tastiera', 'finestra', 'compilatore', 'scuola', 'banana', 'stringa', 'ananas', 'parametro'];
function strLab(el, label = 'Il nastro dei caratteri') {
  const st = stat(label);
  let s, sfida, a = -1, b = -1, chiuso = false;
  el.innerHTML = `<div class="card sjlab">${turn()}<pre class="sj-dic"></pre><p class="sj-dom"></p><div class="sj-nas"></div>
   <div class="row"><button class="btn sj-ok">Controlla</button><button class="btn sec" data-x="-1">-1 (non c'è)</button><button class="btn sec" data-x="exc">💥 StringIndexOutOfBoundsException</button></div>
   <p class="msg"></p><div class="row"><button class="btn sec sj-alt">Altro esercizio</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.sjlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Esercizi giusti: ${st.ok} su ${st.tot}`;
  const lo = () => Math.min(a, b), hi = () => Math.max(a, b);
  function disegna(giuste) {
    $q('.sj-nas').innerHTML = [...s].map((ch, i) => `<button class="sj-c${a >= 0 && i >= lo() && i <= hi() ? ' sel' : ''}${giuste && i >= giuste[0] && i < giuste[1] ? ' giusta' : ''}" data-c="${i}"><b>${ch}</b><small>${i}</small></button>`).join('') + `<span class="sj-len">length() = ${s.length}</span>`;
  }
  function nuovo() {
    s = pick(SJ_PAROLE); const n = s.length; a = b = -1; chiuso = false;
    const lettere = [...new Set(s)], assente = pick([...'zqxwkjy'].filter(x => !s.includes(x))), doppia = lettere.find(x => s.indexOf(x) !== s.lastIndexOf(x));
    const cas = [
      () => { const i = rnd(0, n - 1); return [`s.charAt(${i})`, [i, i + 1], 'char']; },
      () => [`s.charAt(s.length() - 1)`, [n - 1, n], 'char'],
      () => [`s.charAt(s.length())`, 'exc', 'char'],
      () => { const i = rnd(0, n - 3), j = rnd(i + 2, Math.min(n, i + 5)); return [`s.substring(${i}, ${j})`, [i, j], 'sub']; },
      () => { const i = rnd(2, n - 2); return [`s.substring(${i})`, [i, n], 'sub']; },
      () => [`s.substring(0, 3)`, [0, 3], 'sub'],
      () => { const x = pick(lettere); return [`s.indexOf('${x}')`, [s.indexOf(x), s.indexOf(x) + 1], 'idx']; },
      () => [`s.indexOf('${assente}')`, '-1', 'idx'],
      () => doppia ? [`s.lastIndexOf('${doppia}')`, [s.lastIndexOf(doppia), s.lastIndexOf(doppia) + 1], 'idx'] : [`s.indexOf('${s[0]}')`, [0, 1], 'idx'],
      () => { const i = rnd(1, n - 2); return [`s.substring(${i}, ${n + 2})`, 'exc', 'sub']; }];
    const [e, r, k] = pick(cas)(); sfida = { e, r, k };
    $q('.sj-dic').textContent = `String s = "${s}";`;
    $q('.sj-dom').innerHTML = `Che cosa restituisce <code>${e}</code>? ${k === 'sub' ? 'Fate clic sul primo e sull\'ultimo carattere del pezzo restituito.' : k === 'idx' ? 'Fate clic sul carattere trovato: la risposta è il suo indice.' : 'Fate clic sul carattere.'}`;
    $q('.msg').textContent = ''; disegna();
  }
  function controlla(x) {
    if (chiuso) return;
    const r = sfida.r; let ok;
    if (x) ok = x === r; else { if (a < 0) { $q('.msg').textContent = 'Prima selezionate sul nastro.'; $q('.msg').style.color = 'var(--mute)'; return; } ok = Array.isArray(r) && lo() === r[0] && hi() + 1 === r[1]; }
    chiuso = true; st.tot++; if (ok) st.ok++; up(); disegna(Array.isArray(r) ? r : null);
    const val = Array.isArray(r) ? (sfida.k === 'sub' ? `"${s.slice(r[0], r[1])}"` : sfida.k === 'idx' ? r[0] : `'${s[r[0]]}'`) : r;
    const spieg = r === 'exc' ? `L'ultimo indice valido è length() - 1 = ${s.length - 1}${sfida.k === 'sub' ? '; con substring la fine può arrivare a length(), non oltre' : ''}: la JVM lancia l'eccezione.`
      : r === '-1' ? 'Il carattere non compare nella stringa: indexOf restituisce -1.'
      : sfida.k === 'sub' ? `${sfida.e} restituisce ${val}: dall'indice ${r[0]} compreso fino a ${r[1]} escluso (${r[1] - r[0]} caratteri). s non cambia.`
      : sfida.k === 'idx' ? `Restituisce ${val}: ${sfida.e.startsWith('s.last') ? 'l\'ultima' : 'la prima'} posizione in cui compare il carattere.` : `Restituisce ${val}, il carattere di indice ${r[0]}. Si conta da 0.`;
    const m = $q('.msg'); m.textContent = (ok ? 'Giusto! ' : 'No. ') + spieg; m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
  }
  c.addEventListener('click', e => {
    const cl = e.target.closest('[data-c]'), x = e.target.closest('[data-x]');
    if (e.target.closest('.sj-alt')) { nuovo(); return; }
    if (cl && !chiuso) { const i = +cl.dataset.c; if (sfida.k !== 'sub') a = b = i; else if (a < 0 || a !== b) a = b = i; else b = i; disegna(); if (sfida.k !== 'sub') controlla(); }
    if (x) controlla(x.dataset.x);
    if (e.target.closest('.sj-ok')) controlla();
  });
  up(); nuovo();
}
