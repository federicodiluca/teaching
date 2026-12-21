/* cpp2: giochi dell'unità "C++: funzioni, array e stringhe" (Informatica 2).
   Va caricato dopo assets/giochi.js e assets/codice.js. Contiene:
   - esercizi generati (per mount e mission): {q, fields, sl, sol};
   - cacce all'errore (per hunt): {t, lines, bad, why};
   - programmi passo passo (per traccia): {t, lang, code, run(S)}. Nelle funzioni le variabili di ogni chiamata
     si scrivono con il nome della funzione tra parentesi, per esempio "x (quadrato)". */
const CPP2 = s => `<pre>${escH(s)}</pre>`;

/* ---------- funzioni ---------- */
function fnRitorno() {
  const a = rnd(2, 5), b = rnd(1, 9), n = rnd(2, 9), op = pick(['+', '-']), r = op === '+' ? a * n + b : a * n - b;
  return {
    q: 'Che cosa stampa?' + CPP2(`int f(int x) {\n    return x * ${a} ${op} ${b};\n}\nint main() {\n    cout << f(${n});\n}`),
    fields: [{ label: 'Output', kind: 'num', exp: r, tol: 0 }],
    sl: 'Passo per passo', sol: P(`la chiamata f(${n}) copia ${n} nel parametro x\nreturn ${n} * ${a} ${op} ${b} = ${r}\ncout stampa il valore restituito: ${r}`)
  };
}
function fnValoreRif() {
  const n = rnd(2, 9), k = rnd(2, 5), rif = Math.random() < .5;
  return {
    q: 'Che cosa stampa?' + CPP2(`void aumenta(int ${rif ? '&' : ''}x) {\n    x = x + ${k};\n}\nint main() {\n    int n = ${n};\n    aumenta(n);\n    cout << n;\n}`),
    fields: [{ label: 'Output', kind: 'num', exp: rif ? n + k : n, tol: 0 }],
    sl: 'Spiegazione', sol: P(rif ? `x è un riferimento (int &x): è un altro nome di n\nx = x + ${k} cambia proprio n\nn vale ${n + k}` : `x è una copia di n (passaggio per valore)\nla funzione cambia la copia, non n\nn vale ancora ${n}`)
  };
}
function fnVisibilita() {
  const a = rnd(1, 5), b = rnd(6, 9);
  return {
    q: 'Che cosa stampa?' + CPP2(`int x = ${a};\nvoid prova() {\n    int x = ${b};\n    cout << x << " ";\n}\nint main() {\n    prova();\n    cout << x;\n}`),
    fields: [{ label: 'Output', kind: 'str', exp: `${b} ${a}` }],
    sl: 'Spiegazione', sol: P(`dentro prova() la x locale (${b}) nasconde quella globale\nfuori da prova() si vede solo la x globale (${a})\noutput: ${b} ${a}`)
  };
}
function huntFunzioni() {
  return pick([
    { t: 'La funzione deve restituire il quadrato, ma manca un\'istruzione. Prima di quale riga va aggiunta?', lines: ['int quadrato(int x) {', '    int q = x * x;', '}', 'cout << quadrato(4);'], bad: 2, why: 'Manca return q; prima della graffa: una funzione int deve restituire un valore.' },
    { t: 'Deve scambiare due variabili. Quale riga è sbagliata?', lines: ['void scambia(int a, int b) {', '    int t = a;', '    a = b;', '    b = t;', '}'], bad: 0, why: 'Per valore la funzione scambia solo le copie: servono i riferimenti, void scambia(int &a, int &b).' },
    { t: 'La chiamata non compila. Quale riga è sbagliata?', lines: ['double media(int a, int b) {', '    return (a + b) / 2.0;', '}', 'double m = media(7);'], bad: 3, why: 'La funzione vuole due argomenti: la chiamata ne passa uno solo.' },
    { t: 'La funzione deve stampare un saluto. Quale riga è sbagliata?', lines: ['void saluta(string nome) {', '    cout << "Ciao " << nome;', '    return nome;', '}'], bad: 2, why: 'Una funzione void non restituisce niente: return nome; non compila.' },
    { t: 'Il programma non compila. Su quale riga si ferma il compilatore?', lines: ['int main() {', '    cout << doppio(5);', '}', 'int doppio(int x) { return 2 * x; }'], bad: 1, why: 'La funzione è definita dopo main: va scritta prima, oppure si mette il prototipo int doppio(int x); in alto.' }
  ]);
}
function ppChiamata() {
  const n = rnd(2, 6);
  return {
    t: 'Una funzione che restituisce un valore: si guarda la copia del parametro e il ritorno.', lang: 'cpp',
    code: ['int quadrato(int x) {', '    int q = x * x;', '    return q;', '}', 'int main() {', `    int n = ${n};`, '    int r = quadrato(n);', '    cout << r;', '}'],
    run(S) {
      S(5, { n }, '', 'main parte da qui: si crea n.');
      S(0, { n, 'x (quadrato)': n }, '', `Chiamata: il valore di n (${n}) viene copiato nel parametro x.`);
      S(1, { n, 'x (quadrato)': n, 'q (quadrato)': n * n }, '', `q = ${n} * ${n} = ${n * n}.`);
      S(2, { n, 'x (quadrato)': n, 'q (quadrato)': n * n }, '', `return: il valore ${n * n} torna a chi ha chiamato; x e q spariscono.`);
      S(6, { n, r: n * n }, '', `r riceve il valore restituito.`);
      S(7, { n, r: n * n }, String(n * n), 'Si stampa r.');
    }
  };
}
function ppRiferimento() {
  const a = rnd(1, 4), b = rnd(5, 9);
  return {
    t: 'Scambiare due variabili: con i riferimenti la funzione lavora sulle variabili di main.', lang: 'cpp',
    code: ['void scambia(int &x, int &y) {', '    int t = x;', '    x = y;', '    y = t;', '}', 'int main() {', `    int a = ${a}, b = ${b};`, '    scambia(a, b);', '    cout << a << " " << b;', '}'],
    run(S) {
      S(6, { a, b }, '', 'Si creano a e b.');
      S(0, { a, b }, '', 'Chiamata: x e y non sono copie, sono altri nomi di a e b (riferimenti).');
      S(1, { a, b, 't (scambia)': a }, '', `t tiene da parte il valore di x, cioè di a: ${a}.`);
      S(2, { a: b, b, 't (scambia)': a }, '', `x = y: cambia proprio a, che ora vale ${b}.`);
      S(3, { a: b, b: a, 't (scambia)': a }, '', `y = t: cambia proprio b, che ora vale ${a}.`);
      S(8, { a: b, b: a }, `${b} ${a}`, 'Tornati in main, a e b sono scambiate.');
    }
  };
}

/* ---------- array ---------- */
function arrValori() {
  const v = Array.from({ length: rnd(5, 7) }, () => rnd(1, 20)), i = rnd(0, v.length - 1), j = rnd(0, v.length - 2);
  return {
    q: `Dato <code>int a[] = {${v.join(', ')}};</code> quanto valgono?`,
    fields: [{ label: `a[${i}]`, kind: 'num', exp: v[i], tol: 0 }, { label: `a[${j}] + a[${j + 1}]`, kind: 'num', exp: v[j] + v[j + 1], tol: 0 }, { label: 'indice dell\'ultimo elemento', kind: 'num', exp: v.length - 1, tol: 0 }],
    sl: 'Spiegazione', sol: P(`gli indici partono da 0: a[0] = ${v[0]}\na[${i}] = ${v[i]}\na[${j}] + a[${j + 1}] = ${v[j]} + ${v[j + 1]} = ${v[j] + v[j + 1]}\n${v.length} elementi: l'ultimo indice è ${v.length - 1}`)
  };
}
function arrCiclo() {
  const v = Array.from({ length: rnd(5, 7) }, () => rnd(1, 12)), s = pick([4, 5, 6, 7]);
  const tipo = pick(['somma', 'conta', 'max']), r = tipo === 'somma' ? v.reduce((a, b) => a + b, 0) : tipo === 'conta' ? v.filter(x => x > s).length : Math.max(...v);
  const corpo = tipo === 'somma' ? 'r = r + a[i];' : tipo === 'conta' ? `if (a[i] > ${s}) r++;` : 'if (a[i] > r) r = a[i];';
  return {
    q: 'Che cosa stampa?' + CPP2(`int a[${v.length}] = {${v.join(', ')}};\nint r = ${tipo === 'max' ? 'a[0]' : '0'};\nfor (int i = ${tipo === 'max' ? 1 : 0}; i < ${v.length}; i++)\n    ${corpo}\ncout << r;`),
    fields: [{ label: 'Output', kind: 'num', exp: r, tol: 0 }],
    sl: 'Spiegazione', sol: P(tipo === 'somma' ? `è un accumulatore: ${v.join(' + ')} = ${r}` : tipo === 'conta' ? `è un contatore: gli elementi maggiori di ${s} sono ${v.filter(x => x > s).join(', ') || 'nessuno'}\nr = ${r}` : `è il massimo: si parte da a[0] = ${v[0]} e si tiene il più grande\nr = ${r}`)
  };
}
function huntArray() {
  return pick([
    { t: 'Deve stampare tutti e 5 gli elementi. Quale riga è sbagliata?', lines: ['int a[5] = {3, 8, 1, 9, 4};', 'for (int i = 1; i <= 5; i++)', '    cout << a[i] << " ";'], bad: 1, why: 'Gli indici vanno da 0 a 4: con i da 1 a 5 si salta a[0] e si legge a[5], che è fuori dall\'array.' },
    { t: 'Deve trovare il massimo, anche se i numeri sono negativi. Quale riga è sbagliata?', lines: ['int max = 0;', 'for (int i = 0; i < n; i++)', '    if (a[i] > max) max = a[i];'], bad: 0, why: 'Partendo da 0, con tutti numeri negativi il massimo resterebbe 0: si parte da a[0].' },
    { t: 'Il programma non compila. Quale riga è sbagliata?', lines: ['int n;', 'cin >> n;', 'int a[5] = {1, 2, 3, 4, 5, 6};', 'cout << a[0];'], bad: 2, why: 'L\'array ha 5 posti ma i valori iniziali sono 6.' },
    { t: 'Deve copiare a in b. Quale riga è sbagliata?', lines: ['int a[3] = {1, 2, 3};', 'int b[3];', 'b = a;'], bad: 2, why: 'Gli array non si copiano con =: si copia un elemento alla volta con un ciclo.' },
    { t: 'Deve sommare gli elementi. Quale riga è sbagliata?', lines: ['int somma;', 'for (int i = 0; i < 4; i++)', '    somma += a[i];', 'cout << somma;'], bad: 0, why: 'somma non è inizializzata: deve partire da 0.' }
  ]);
}
function ppMassimo() {
  const v = Array.from({ length: 5 }, () => rnd(1, 20));
  return {
    t: 'Il massimo di un array: si parte dal primo elemento e si confronta con gli altri.', lang: 'cpp',
    code: [`int a[5] = {${v.join(', ')}};`, 'int max = a[0];', 'for (int i = 1; i < 5; i++) {', '    if (a[i] > max)', '        max = a[i];', '}', 'cout << max;'],
    run(S) {
      S(0, { a: v }, '', 'Si crea l\'array: gli indici vanno da 0 a 4.');
      let m = v[0]; S(1, { a: v, max: m }, '', `Il massimo provvisorio è il primo elemento, a[0] = ${m}.`);
      for (let i = 1; i < 5; i++) {
        S(2, { a: v, max: m, i }, '', `i = ${i}: ${i} &lt; 5, si entra.`);
        S(3, { a: v, max: m, i }, '', `a[${i}] = ${v[i]}: è maggiore di ${m}? ${v[i] > m ? 'sì' : 'no'}.`);
        if (v[i] > m) { m = v[i]; S(4, { a: v, max: m, i }, '', `Nuovo massimo: ${m}.`); }
      }
      S(2, { a: v, max: m, i: 5 }, '', '5 &lt; 5 è falso: il ciclo finisce.');
      S(6, { a: v, max: m }, String(m), 'Si stampa il massimo.');
    }
  };
}
function ppRicerca() {
  const v = shuffle([3, 7, 12, 5, 9, 14, 2]).slice(0, 6), c = Math.random() < .7 ? pick(v) : 10;
  return {
    t: 'La ricerca sequenziale: si guarda un elemento alla volta finché non si trova il valore.', lang: 'cpp',
    code: [`int a[6] = {${v.join(', ')}};`, `int cerca = ${c}, pos = -1;`, 'for (int i = 0; i < 6 && pos == -1; i++)', '    if (a[i] == cerca)', '        pos = i;', 'cout << pos;'],
    run(S) {
      S(0, { a: v }, '', 'Si crea l\'array.'); let pos = -1;
      S(1, { a: v, cerca: c, pos }, '', 'pos = -1 vuol dire «non ancora trovato».');
      let i = 0;
      for (; i < 6 && pos === -1; i++) {
        S(2, { a: v, cerca: c, pos, i }, '', `i = ${i}: si continua, non è ancora stato trovato.`);
        S(3, { a: v, cerca: c, pos, i }, '', `a[${i}] = ${v[i]} è uguale a ${c}? ${v[i] === c ? 'sì' : 'no'}.`);
        if (v[i] === c) { pos = i; S(4, { a: v, cerca: c, pos, i }, '', `Trovato in posizione ${i}.`); }
      }
      S(2, { a: v, cerca: c, pos, i }, '', pos === -1 ? 'Array finito: il valore non c\'è.' : 'pos non è più -1: il ciclo si ferma subito.');
      S(5, { a: v, cerca: c, pos }, String(pos), pos === -1 ? 'Si stampa -1: non trovato.' : 'Si stampa la posizione.');
    }
  };
}
function ppBubble() {
  const v = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  return {
    t: 'Il bubble sort: si confrontano i vicini e si scambiano se sono in ordine sbagliato; a ogni giro il più grande va in fondo.', lang: 'cpp',
    code: [`int a[4] = {${v.join(', ')}};`, 'for (int g = 0; g < 3; g++)', '    for (int i = 0; i < 3 - g; i++)', '        if (a[i] > a[i + 1])', '            swap(a[i], a[i + 1]);'],
    run(S) {
      const a = v.slice(); S(0, { a }, '', 'L\'array da ordinare.');
      for (let g = 0; g < 3; g++) {
        S(1, { a, g }, '', `Giro ${g + 1}.`);
        for (let i = 0; i < 3 - g; i++) {
          S(3, { a, g, i }, '', `a[${i}] = ${a[i]} è maggiore di a[${i + 1}] = ${a[i + 1]}? ${a[i] > a[i + 1] ? 'sì' : 'no'}.`);
          if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; S(4, { a, g, i }, '', 'Si scambiano.'); }
        }
      }
      S(1, { a }, '', 'Fine: l\'array è ordinato.');
    }
  };
}

/* ---------- stringhe ---------- */
function strFunzioni() {
  const s = pick(['informatica', 'programma', 'computer', 'tastiera', 'variabile', 'stampante']), i = rnd(0, s.length - 1), k = rnd(1, s.length - 4), l = rnd(2, 4), c = pick([...new Set(s)]);
  return {
    q: `Data <code>string s = "${s}";</code> quanto valgono?`,
    fields: [{ label: 's.length()', kind: 'num', exp: s.length, tol: 0 }, { label: `s[${i}]`, kind: 'str', exp: s[i] }, { label: `s.substr(${k}, ${l})`, kind: 'str', exp: s.substr(k, l) }, { label: `s.find('${c}')`, kind: 'num', exp: s.indexOf(c), tol: 0 }],
    sl: 'Spiegazione', sol: P(`${[...s].map((x, j) => j + ':' + x).join('  ')}\nlength = ${s.length}\ns[${i}] = ${s[i]}\nsubstr(${k}, ${l}) parte dall'indice ${k} e prende ${l} caratteri: ${s.substr(k, l)}\nfind restituisce la prima posizione: ${s.indexOf(c)}`)
  };
}
function strConta() {
  const s = pick(['banana', 'mississippi', 'ananas', 'abracadabra', 'pappagallo', 'caramella']), c = pick([...new Set(s)]);
  return {
    q: 'Che cosa stampa?' + CPP2(`string s = "${s}";\nint n = 0;\nfor (int i = 0; i < s.length(); i++)\n    if (s[i] == '${c}') n++;\ncout << n;`),
    fields: [{ label: 'Output', kind: 'num', exp: [...s].filter(x => x === c).length, tol: 0 }],
    sl: 'Spiegazione', sol: P(`si conta quante volte compare '${c}' in "${s}"\nrisultato: ${[...s].filter(x => x === c).length}`)
  };
}
function huntStringhe() {
  return pick([
    { t: 'Deve stampare le lettere una per riga. Quale riga è sbagliata?', lines: ['string s = "ciao";', 'for (int i = 0; i <= s.length(); i++)', '    cout << s[i] << endl;'], bad: 1, why: 'Con <= si legge anche s[4], che non esiste: l\'ultima lettera ha indice length() - 1.' },
    { t: 'Deve controllare se la risposta è "si". Quale riga è sbagliata?', lines: ['string r;', 'cin >> r;', "if (r == 'si')", '    cout << "Bene";'], bad: 2, why: 'Le stringhe vanno tra virgolette doppie: \'si\' è un carattere (sbagliato), "si" una stringa.' },
    { t: 'Deve leggere nome e cognome con lo spazio. Quale riga è sbagliata?', lines: ['string nome;', 'cout << "Nome e cognome: ";', 'cin >> nome;', 'cout << nome;'], bad: 2, why: 'cin >> si ferma al primo spazio: per leggere tutta la riga serve getline(cin, nome).' },
    { t: 'Deve prendere le prime tre lettere. Quale riga è sbagliata?', lines: ['string s = "computer";', 'string p = s.substr(1, 3);', 'cout << p;'], bad: 1, why: 'Il primo carattere ha indice 0: substr(1, 3) dà "omp", serve substr(0, 3).' }
  ]);
}
function ppVocali() {
  const s = pick(['scuola', 'amico', 'libro', 'pianeta', 'gelato']);
  return {
    t: 'Contare le vocali: si guarda un carattere alla volta.', lang: 'cpp',
    code: [`string s = "${s}";`, 'int v = 0;', 'for (int i = 0; i < s.length(); i++) {', '    char c = s[i];', "    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u')", '        v++;', '}', 'cout << v;'],
    run(S) {
      S(0, { s }, '', `La stringa ha ${s.length} caratteri, da s[0] a s[${s.length - 1}].`); let v = 0; S(1, { s, v }, '', 'Il contatore parte da 0.');
      for (let i = 0; i < s.length; i++) {
        S(2, { s, v, i }, '', `i = ${i}.`); const c = s[i]; S(3, { s, v, i, c }, '', `c = s[${i}] = '${c}'.`);
        const voc = 'aeiou'.includes(c); S(4, { s, v, i, c }, '', `'${c}' ${voc ? 'è' : 'non è'} una vocale.`);
        if (voc) { v++; S(5, { s, v, i, c }, '', `v = ${v}.`); }
      }
      S(7, { s, v }, String(v), 'Si stampa il numero di vocali.');
    }
  };
}
function ppInverti() {
  const s = pick(['roma', 'casa', 'ciao', 'radar', 'sole']);
  return {
    t: 'Rovesciare una stringa: si parte dall\'ultimo carattere e si aggiunge in fondo alla nuova.', lang: 'cpp',
    code: [`string s = "${s}";`, 'string r = "";', 'for (int i = s.length() - 1; i >= 0; i--)', '    r = r + s[i];', 'cout << r;', 'if (r == s) cout << " palindroma";'],
    run(S) {
      S(0, { s }, '', 'La stringa di partenza.'); let r = ''; S(1, { s, r }, '', 'r parte vuota.');
      for (let i = s.length - 1; i >= 0; i--) { S(2, { s, r, i }, '', `i = ${i}.`); r += s[i]; S(3, { s, r, i }, '', `Si aggiunge s[${i}] = '${s[i]}'.`); }
      S(4, { s, r }, r, 'Si stampa la stringa rovesciata.');
      S(5, { s, r }, r === s ? ' palindroma' : '', r === s ? 'È uguale all\'originale: è palindroma.' : 'È diversa dall\'originale.');
    }
  };
}

/* ---------- struct ---------- */
const STUD = [['Anna', 7.5], ['Luca', 6], ['Sara', 8.5], ['Marco', 5.5], ['Giulia', 9], ['Paolo', 6.5]];
function structCampi() {
  const [n, m] = pick(STUD), cl = rnd(1, 5);
  return {
    q: 'Che cosa stampa?' + CPP2(`struct Studente {\n    string nome;\n    int classe;\n    double media;\n};\nStudente s = {"${n}", ${cl}, ${m}};\ns.media = s.media + 1;\ncout << s.nome << " " << s.classe << " " << s.media;`),
    fields: [{ label: 'Output', kind: 'str', exp: `${n} ${cl} ${m + 1}` }],
    sl: 'Spiegazione', sol: P(`i valori tra graffe vanno nei campi in ordine: nome = ${n}, classe = ${cl}, media = ${m}\ns.media diventa ${m + 1}\noutput: ${n} ${cl} ${m + 1}`)
  };
}
function structArray() {
  const v = shuffle(STUD).slice(0, 4), s = v.reduce((a, [, m]) => a + m, 0), b = v.filter(([, m]) => m >= 6).length;
  return {
    q: `Nell'array <code>Studente c[4]</code> ci sono: ${v.map(([n, m]) => `<b>${n}</b> (${m})`).join(', ')}. Con un ciclo su <code>c[i].media</code> quanto valgono?`,
    fields: [{ label: 'somma delle medie', kind: 'num', exp: s, tol: 0 }, { label: 'quanti hanno media >= 6', kind: 'num', exp: b, tol: 0 }, { label: 'c[2].nome', kind: 'str', exp: v[2][0] }],
    sl: 'Spiegazione', sol: P(`somma = ${v.map(x => x[1]).join(' + ')} = ${s}\nmedia >= 6: ${v.filter(([, m]) => m >= 6).map(x => x[0]).join(', ')} (${b})\nc[2] è il terzo: ${v[2][0]}`)
  };
}
function huntStruct() {
  return pick([
    { t: 'La struct non compila. Quale riga è sbagliata?', lines: ['struct Punto {', '    int x;', '    int y;', '}', 'Punto p = {3, 4};'], bad: 3, why: 'Dopo la graffa che chiude una struct ci vuole il punto e virgola: };' },
    { t: 'Deve stampare il nome. Quale riga è sbagliata?', lines: ['Studente s = {"Anna", 4, 7.5};', 'cout << nome;'], bad: 1, why: 'nome è un campo di s: si scrive s.nome.' },
    { t: 'Deve aumentare la media dello studente. Quale riga è sbagliata?', lines: ['void premia(Studente s) {', '    s.media = s.media + 1;', '}', 'premia(c[0]);'], bad: 0, why: 'Per valore la funzione cambia una copia: per cambiare c[0] serve Studente &s.' },
    { t: 'Deve stampare le medie di tutti e 3. Quale riga è sbagliata?', lines: ['Studente c[3];', 'for (int i = 0; i < 3; i++)', '    cout << c.media[i];'], bad: 2, why: 'Prima si sceglie lo studente, poi il campo: c[i].media.' }
  ]);
}
function ppStruct() {
  const v = shuffle(STUD).slice(0, 3);
  return {
    t: 'Un array di struct: si cerca lo studente con la media più alta.', lang: 'cpp',
    code: ['struct Studente { string nome; double media; };', `Studente c[3] = {${v.map(([n, m]) => `{"${n}", ${m}}`).join(', ')}};`, 'int best = 0;', 'for (int i = 1; i < 3; i++)', '    if (c[i].media > c[best].media)', '        best = i;', 'cout << c[best].nome;'],
    run(S) {
      const c = {}; v.forEach(([n, m], i) => { c[`c[${i}].nome`] = n; c[`c[${i}].media`] = m; });
      S(0, {}, '', 'Si definisce il tipo Studente: non crea ancora nessuna variabile.');
      S(1, c, '', 'Si crea l\'array: ogni elemento ha i suoi due campi.');
      let best = 0; S(2, { ...c, best }, '', 'Il migliore provvisorio è il primo, indice 0.');
      for (let i = 1; i < 3; i++) {
        S(3, { ...c, best, i }, '', `i = ${i}.`);
        S(4, { ...c, best, i }, '', `${v[i][1]} è maggiore di ${v[best][1]}? ${v[i][1] > v[best][1] ? 'sì' : 'no'}.`);
        if (v[i][1] > v[best][1]) { best = i; S(5, { ...c, best, i }, '', `best = ${i}.`); }
      }
      S(6, { ...c, best }, v[best][0], `Si stampa il nome di c[${best}].`);
    }
  };
}
