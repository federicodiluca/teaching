/* Generatori per l'unità «C++: matrici, ricorsione e file» di Informatica 2.
   Va caricato dopo assets/giochi.js e assets/codice.js: mount() vuole {q, fields, sl, sol}, hunt() {t, lines, bad, why},
   traccia() {t, lang, code, run(S)}. */

const CPP3 = s => `<pre>${escH(s)}</pre>`;
const matrice = (r, c, a = 1, b = 9) => Array.from({ length: r }, () => Array.from({ length: c }, () => rnd(a, b)));
const matTesto = m => '{' + m.map(r => '{' + r.join(', ') + '}').join(',\n          ') + '}';

/* ---------- matrici ---------- */
function matCella() {
  const R = rnd(2, 4), C = rnd(3, 4), m = matrice(R, C), i = rnd(0, R - 1), j = rnd(0, C - 1), i2 = rnd(0, R - 1), j2 = rnd(0, C - 1);
  return {
    q: 'Quanto valgono?' + CPP3(`int m[${R}][${C}] = ${matTesto(m)};`),
    fields: [{ label: `m[${i}][${j}]`, kind: 'num', exp: m[i][j], tol: 0 }, { label: `m[${i2}][${j2}]`, kind: 'num', exp: m[i2][j2], tol: 0 }, { label: 'Quanti elementi in tutto', kind: 'num', exp: R * C, tol: 0 }],
    sl: 'Spiegazione', sol: P(`il primo indice è la riga, il secondo la colonna, entrambi da 0\nm[${i}][${j}]: riga ${i}, colonna ${j} = ${m[i][j]}\nm[${i2}][${j2}] = ${m[i2][j2]}\nelementi: ${R} righe x ${C} colonne = ${R * C}`)
  };
}
function matSomma() {
  const tipo = pick(['riga', 'colonna', 'diagonale']), N = tipo === 'diagonale' ? 3 : rnd(3, 4), C = tipo === 'diagonale' ? 3 : rnd(3, 4), m = matrice(N, C);
  const k = tipo === 'riga' ? rnd(0, N - 1) : rnd(0, C - 1);
  let corpo, val, spieg;
  if (tipo === 'riga') { corpo = `for (int j = 0; j < ${C}; j++)\n    s = s + m[${k}][j];`; val = m[k].reduce((a, b) => a + b, 0); spieg = `si scorre la riga ${k}: ${m[k].join(' + ')} = ${val}`; }
  else if (tipo === 'colonna') { corpo = `for (int i = 0; i < ${N}; i++)\n    s = s + m[i][${k}];`; val = m.reduce((a, r) => a + r[k], 0); spieg = `si scorre la colonna ${k}: ${m.map(r => r[k]).join(' + ')} = ${val}`; }
  else { corpo = 'for (int i = 0; i < 3; i++)\n    s = s + m[i][i];'; val = m[0][0] + m[1][1] + m[2][2]; spieg = `la diagonale ha riga = colonna: ${m[0][0]} + ${m[1][1]} + ${m[2][2]} = ${val}`; }
  return {
    q: 'Che cosa stampa?' + CPP3(`int m[${N}][${C}] = ${matTesto(m)};\nint s = 0;\n${corpo}\ncout << s;`),
    fields: [{ label: 'Output', kind: 'num', exp: val, tol: 0 }],
    sl: 'Spiegazione', sol: P(spieg)
  };
}
function huntMatrici() {
  return pick([
    { t: 'Deve stampare tutta la matrice 3 x 4. Quale riga è sbagliata?', lines: ['int m[3][4];', 'for (int i = 0; i < 3; i++)', '    for (int j = 0; j <= 4; j++)', '        cout << m[i][j];'], bad: 2, why: 'Le colonne vanno da 0 a 3: con j <= 4 si esce dalla matrice.' },
    { t: 'Deve sommare la colonna 2. Quale riga è sbagliata?', lines: ['int s = 0;', 'for (int i = 0; i < 3; i++)', '    s = s + m[2][i];', 'cout << s;'], bad: 2, why: 'Così si somma la riga 2. Per la colonna 2 l\'indice fisso è il secondo: m[i][2].' },
    { t: 'Il programma non compila. Quale riga è sbagliata?', lines: ['int m[2][3] = {{1, 2, 3}, {4, 5, 6}};', 'cout << m[1, 2];'], bad: 1, why: 'Gli indici si scrivono in due coppie di quadre: m[1][2].' },
    { t: 'Deve stampare la matrice una riga sotto l\'altra, ma manca cout << endl;. Prima di quale riga va aggiunto?', lines: ['for (int i = 0; i < 3; i++) {', '    for (int j = 0; j < 3; j++)', '        cout << m[i][j] << " ";', '}'], bad: 3, why: 'Dopo ogni riga serve cout << endl; dentro il for esterno, altrimenti esce tutto su una riga.' },
    { t: 'Deve sommare la diagonale principale. Quale riga è sbagliata?', lines: ['int s = 0;', 'for (int i = 0; i < 3; i++)', '    s = s + m[i][3 - i];'], bad: 2, why: 'Sulla diagonale principale riga e colonna sono uguali: m[i][i]. Inoltre 3 - i con i = 0 è fuori dalla matrice.' }
  ]);
}
function ppRighe() {
  const m = matrice(3, 3);
  return {
    t: 'La somma di ogni riga: il for esterno sceglie la riga, quello interno scorre le colonne.', lang: 'cpp',
    code: [`int m[3][3] = ${matTesto(m).replace(/\n\s+/g, ' ')};`, 'for (int i = 0; i < 3; i++) {', '    int s = 0;', '    for (int j = 0; j < 3; j++)', '        s = s + m[i][j];', '    cout << s << " ";', '}'],
    run(S) {
      const M = { 'm[0]': m[0], 'm[1]': m[1], 'm[2]': m[2] }; let out = '';
      S(0, M, '', 'Si crea la matrice: 3 righe, ognuna con 3 colonne.');
      for (let i = 0; i < 3; i++) {
        S(1, { ...M, i }, out, `Riga ${i}.`); let s = 0; S(2, { ...M, i, s }, out, 'La somma riparte da 0 per ogni riga.');
        for (let j = 0; j < 3; j++) { S(3, { ...M, i, s, j }, out, `Colonna ${j}.`); s += m[i][j]; S(4, { ...M, i, j, s }, out, `s + m[${i}][${j}] = ${s}.`); }
        out += s + ' '; S(5, { ...M, i, s }, out, `Si stampa la somma della riga ${i}.`);
      }
      S(1, { ...M, i: 3 }, out, '3 &lt; 3 è falso: fine.');
    }
  };
}
function ppDiagonale() {
  const m = matrice(3, 3);
  return {
    t: 'Le due diagonali di una matrice quadrata: m[i][i] e m[i][2 - i].', lang: 'cpp',
    code: [`int m[3][3] = ${matTesto(m).replace(/\n\s+/g, ' ')};`, 'int p = 0, q = 0;', 'for (int i = 0; i < 3; i++) {', '    p = p + m[i][i];', '    q = q + m[i][2 - i];', '}', 'cout << p << " " << q;'],
    run(S) {
      const M = { 'm[0]': m[0], 'm[1]': m[1], 'm[2]': m[2] }; let p = 0, q = 0;
      S(0, M, '', 'Matrice quadrata 3 x 3.'); S(1, { ...M, p, q }, '', 'p per la diagonale principale, q per l\'altra.');
      for (let i = 0; i < 3; i++) {
        S(2, { ...M, p, q, i }, '', `i = ${i}.`);
        p += m[i][i]; S(3, { ...M, p, q, i }, '', `m[${i}][${i}] = ${m[i][i]}: p = ${p}.`);
        q += m[i][2 - i]; S(4, { ...M, p, q, i }, '', `m[${i}][${2 - i}] = ${m[i][2 - i]}: q = ${q}.`);
      }
      S(2, { ...M, p, q, i: 3 }, '', 'Fine del ciclo.'); S(6, { ...M, p, q }, `${p} ${q}`, 'Si stampano le due somme.');
    }
  };
}

/* ---------- ricorsione ---------- */
function ricFatt() {
  const n = rnd(3, 6); let f = 1; for (let k = 2; k <= n; k++) f *= k;
  return {
    q: 'Quanto restituisce e quante chiamate fa in tutto?' + CPP3(`int fatt(int n) {\n    if (n <= 1) return 1;\n    return n * fatt(n - 1);\n}\n...\ncout << fatt(${n});`),
    fields: [{ label: `fatt(${n})`, kind: 'num', exp: f, tol: 0 }, { label: 'Chiamate di fatt', kind: 'num', exp: n, tol: 0 }],
    sl: 'Spiegazione', sol: P(`fatt(${n}) = ${Array.from({ length: n }, (_, k) => n - k).join(' x ')} = ${f}\nchiamate: fatt(${n}), ${n > 2 ? `..., ` : ''}fatt(1): ${n} in tutto\nfatt(1) è il caso base: lì la ricorsione si ferma`)
  };
}
function ricTraccia() {
  const t = pick(['pot', 'somma', 'cifre']);
  if (t === 'pot') { const b = rnd(2, 3), e = rnd(2, 5);
    return { q: 'Quanto restituisce?' + CPP3(`int pot(int b, int e) {\n    if (e == 0) return 1;\n    return b * pot(b, e - 1);\n}\n...\ncout << pot(${b}, ${e});`), fields: [{ label: 'Output', kind: 'num', exp: b ** e, tol: 0 }], sl: 'Spiegazione', sol: P(`pot(${b}, ${e}) = ${Array(e).fill(b).join(' x ')} x 1 = ${b ** e}`) }; }
  if (t === 'somma') { const n = rnd(3, 7), s = n * (n + 1) / 2;
    return { q: 'Quanto restituisce?' + CPP3(`int somma(int n) {\n    if (n == 0) return 0;\n    return n + somma(n - 1);\n}\n...\ncout << somma(${n});`), fields: [{ label: 'Output', kind: 'num', exp: s, tol: 0 }], sl: 'Spiegazione', sol: P(`somma(${n}) = ${Array.from({ length: n }, (_, k) => n - k).join(' + ')} + 0 = ${s}`) }; }
  const n = rnd(100, 9999), c = String(n).split('').reduce((a, d) => a + +d, 0);
  return { q: 'Quanto restituisce?' + CPP3(`int cifre(int n) {\n    if (n < 10) return n;\n    return n % 10 + cifre(n / 10);\n}\n...\ncout << cifre(${n});`), fields: [{ label: 'Output', kind: 'num', exp: c, tol: 0 }], sl: 'Spiegazione', sol: P(`n % 10 è l'ultima cifra, n / 10 toglie l'ultima cifra\n${String(n).split('').reverse().join(' + ')} = ${c}`) };
}
function ricFib() {
  const n = rnd(3, 7); const fib = k => k < 2 ? k : fib(k - 1) + fib(k - 2); const ch = k => k < 2 ? 1 : 1 + ch(k - 1) + ch(k - 2);
  return {
    q: 'Quanto vale e quante chiamate fa?' + CPP3(`int fib(int n) {\n    if (n < 2) return n;\n    return fib(n - 1) + fib(n - 2);\n}\n...\ncout << fib(${n});`),
    fields: [{ label: `fib(${n})`, kind: 'num', exp: fib(n), tol: 0 }, { label: 'Chiamate di fib', kind: 'num', exp: ch(n), tol: 0 }],
    sl: 'Spiegazione', sol: P(`la successione: 0 1 1 2 3 5 8 13 ... fib(${n}) = ${fib(n)}\nogni chiamata ne fa due: in tutto ${ch(n)} chiamate\nmolti valori vengono ricalcolati più volte: per questo è lenta`)
  };
}
function huntRicorsione() {
  return pick([
    { t: 'Il programma si blocca: la pila delle chiamate si riempie. Manca un\'istruzione: prima di quale riga va aggiunta?', lines: ['int fatt(int n) {', '    return n * fatt(n - 1);', '}'], bad: 1, why: 'Manca il caso base: senza if (n <= 1) return 1; la funzione chiama se stessa all\'infinito.' },
    { t: 'Anche questo non si ferma mai. Quale riga è sbagliata?', lines: ['int somma(int n) {', '    if (n == 0) return 0;', '    return n + somma(n);', '}'], bad: 2, why: 'La chiamata deve avvicinarsi al caso base: somma(n - 1), non somma(n).' },
    { t: 'pot(2, 3) deve dare 8 ma dà 0. Quale riga è sbagliata?', lines: ['int pot(int b, int e) {', '    if (e == 0) return 0;', '    return b * pot(b, e - 1);', '}'], bad: 1, why: 'Qualsiasi numero elevato alla 0 fa 1: il caso base deve restituire 1, altrimenti si moltiplica tutto per 0.' },
    { t: 'cifre(345) deve dare 12. Quale riga è sbagliata?', lines: ['int cifre(int n) {', '    if (n < 10) return n;', '    return n / 10 + cifre(n % 10);', '}'], bad: 2, why: 'Sono scambiati: l\'ultima cifra è n % 10, il resto del numero è n / 10.' },
    { t: 'fatt(5) deve dare 120. Quale riga è sbagliata?', lines: ['int fatt(int n) {', '    if (n <= 1) return 1;', '    return n + fatt(n - 1);', '}'], bad: 2, why: 'Il fattoriale è un prodotto: n * fatt(n - 1).' }
  ]);
}
function ppFatt() {
  const n = rnd(3, 4);
  return {
    t: 'Il fattoriale ricorsivo: ogni chiamata aspetta il risultato di quella sotto. Guardate la pila delle chiamate crescere e poi svuotarsi.', lang: 'cpp',
    code: ['int fatt(int n) {', '    if (n <= 1) return 1;', '    return n * fatt(n - 1);', '}', 'int main() {', `    cout << fatt(${n});`, '}'],
    run(S) {
      const pila = [];
      const vis = () => ({ 'pila delle chiamate': pila.map(k => `fatt(${k})`) });
      S(5, vis(), '', `main chiama fatt(${n}).`);
      for (let k = n; k >= 1; k--) {
        pila.push(k); S(0, { ...vis(), n: k }, '', `Entra fatt(${k}): una nuova copia di n, che vale ${k}.`);
        S(1, { ...vis(), n: k }, '', k <= 1 ? 'n &lt;= 1: è il caso base, si restituisce 1.' : `${k} &lt;= 1 è falso: non è il caso base.`);
        if (k > 1) S(2, { ...vis(), n: k }, '', `Serve fatt(${k - 1}): questa chiamata resta in attesa.`);
      }
      let r = 1;
      for (let k = 2; k <= n; k++) { pila.pop(); r *= k; S(2, { ...vis(), n: k, risultato: r }, '', `fatt(${k - 1}) è finita: fatt(${k}) calcola ${k} x ${r / k} = ${r}.`); }
      pila.pop(); S(5, vis(), String(r), `fatt(${n}) restituisce ${r} a main, che lo stampa.`);
    }
  };
}
function ppCifre() {
  const n = rnd(100, 999);
  return {
    t: 'La somma delle cifre: ogni chiamata stacca l\'ultima cifra e passa il resto alla chiamata successiva.', lang: 'cpp',
    code: ['int cifre(int n) {', '    if (n < 10) return n;', '    return n % 10 + cifre(n / 10);', '}', 'int main() {', `    cout << cifre(${n});`, '}'],
    run(S) {
      const pila = [], vis = () => ({ 'pila delle chiamate': pila.map(k => `cifre(${k})`) });
      S(5, vis(), '', `main chiama cifre(${n}).`);
      let k = n; const parti = [];
      while (true) {
        pila.push(k); S(0, { ...vis(), n: k }, '', `Entra cifre(${k}).`);
        if (k < 10) { S(1, { ...vis(), n: k }, '', `${k} &lt; 10: caso base, si restituisce ${k}.`); break; }
        S(1, { ...vis(), n: k }, '', `${k} &lt; 10 è falso.`);
        S(2, { ...vis(), n: k }, '', `${k} % 10 = ${k % 10}; serve cifre(${Math.floor(k / 10)}).`); parti.push(k % 10); k = Math.floor(k / 10);
      }
      let r = k;
      while (parti.length) { pila.pop(); const c = parti.pop(); r += c; S(2, { ...vis(), risultato: r }, '', `Si torna su: ${c} + ${r - c} = ${r}.`); }
      pila.pop(); S(5, vis(), String(r), `Il risultato è ${r}.`);
    }
  };
}

/* ---------- file di testo ---------- */
function fileLettura() {
  const v = Array.from({ length: rnd(4, 7) }, () => rnd(3, 10)), tipo = pick(['somma', 'conta', 'media']), s = pick([5, 6, 7]);
  const sum = v.reduce((a, b) => a + b, 0), cnt = v.filter(x => x >= s).length;
  const corpo = tipo === 'conta' ? `    if (x >= ${s}) n++;` : '    s = s + x;\n    n++;';
  const fine = tipo === 'somma' ? 'cout << s;' : tipo === 'conta' ? 'cout << n;' : 'cout << (double) s / n;';
  const exp = tipo === 'somma' ? sum : tipo === 'conta' ? cnt : sum / v.length;
  return {
    q: `Il file <code>voti.txt</code> contiene:<pre>${v.join('\n')}</pre>Che cosa stampa?` + CPP3(`ifstream f("voti.txt");\nint x, s = 0, n = 0;\nwhile (f >> x) {\n${corpo}\n}\nf.close();\n${fine}`),
    fields: [{ label: 'Output', kind: 'num', exp: +exp.toFixed(2), tol: 0.01 }],
    sl: 'Spiegazione', sol: P(`while (f >> x) legge un numero per giro e si ferma alla fine del file\n` + (tipo === 'somma' ? `somma: ${v.join(' + ')} = ${sum}` : tipo === 'conta' ? `voti >= ${s}: ${v.filter(x => x >= s).join(', ') || 'nessuno'} → ${cnt}` : `somma ${sum}, letti ${v.length}: media ${fmt(+exp.toFixed(2))}`))
  };
}
function fileRighe() {
  const R = pick([['ciao mondo', 'oggi piove', 'fine'], ['Anna 7', 'Luca 6', 'Sara 8', 'Marco 5'], ['una riga sola con cinque parole'], ['primo', 'secondo terzo', 'quarto quinto sesto']]);
  const parole = R.join(' ').split(' ').length;
  return {
    q: `Il file <code>testo.txt</code> contiene:<pre>${R.join('\n')}</pre>Quante volte gira il primo ciclo e quante il secondo?` + CPP3(`string riga, parola;\nint a = 0, b = 0;\nifstream f("testo.txt");\nwhile (getline(f, riga)) a++;\nf.close();\nifstream g("testo.txt");\nwhile (g >> parola) b++;`),
    fields: [{ label: 'a (getline)', kind: 'num', exp: R.length, tol: 0 }, { label: 'b (>>)', kind: 'num', exp: parole, tol: 0 }],
    sl: 'Spiegazione', sol: P(`getline legge una riga intera: ${R.length} righe\n>> si ferma agli spazi e legge una parola alla volta: ${parole} parole`)
  };
}
function huntFile() {
  return pick([
    { t: 'Deve aggiungere una riga in fondo al registro senza cancellare le altre. Quale riga è sbagliata?', lines: ['ofstream f("registro.txt");', 'f << "Nuovo voto: 8" << endl;', 'f.close();'], bad: 0, why: 'Così il file viene riscritto da capo. Per aggiungere in fondo: ofstream f("registro.txt", ios::app);' },
    { t: 'Deve leggere i numeri dal file. Quale riga è sbagliata?', lines: ['ofstream f("numeri.txt");', 'int x;', 'while (f >> x)', '    cout << x << endl;'], bad: 0, why: 'ofstream serve per scrivere: per leggere si usa ifstream.' },
    { t: 'Se il file non esiste il programma stampa numeri a caso. Quale riga manca?', lines: ['ifstream f("dati.txt");', '// qui manca un controllo', 'int x;', 'f >> x;', 'cout << x;'], bad: 1, why: 'Serve if (!f) { cout << "File non trovato"; return 1; } prima di leggere.' },
    { t: 'Il programma non compila: manca un #include. Subito dopo quale riga va aggiunto?', lines: ['#include <iostream>', 'using namespace std;', 'int main() {', '    ifstream f("dati.txt");', '}'], bad: 0, why: 'Per ifstream e ofstream serve anche #include <fstream>.' },
    { t: 'Deve leggere nome e cognome sulla stessa riga. Quale riga è sbagliata?', lines: ['ifstream f("persona.txt");', 'string nome;', 'f >> nome;', 'cout << nome;'], bad: 2, why: '>> si ferma al primo spazio e prende solo il nome: per tutta la riga serve getline(f, nome).' }
  ]);
}
function ppFile() {
  const v = Array.from({ length: 4 }, () => rnd(4, 10));
  return {
    t: 'Leggere un file numero per numero: il cursore di lettura avanza a ogni f >> x, e alla fine del file il while si ferma.', lang: 'cpp',
    code: ['ifstream f("voti.txt");', 'int x, s = 0, n = 0;', 'while (f >> x) {', '    s = s + x;', '    n++;', '}', 'f.close();', 'cout << s << " su " << n;'],
    run(S) {
      const file = v.map(String), vis = (k, o) => ({ 'voti.txt': file.map((t, i) => i < k ? '·' : t), ...o });
      S(0, vis(0, {}), '', 'Si apre il file in lettura: il cursore è all\'inizio.');
      let s = 0, n = 0; S(1, vis(0, { s, n }), '', 'Somma e contatore a 0.');
      for (let i = 0; i < v.length; i++) {
        S(2, vis(i + 1, { x: v[i], s, n }), '', `f >> x legge ${v[i]}: la lettura riesce, si entra. (· = già letto)`);
        s += v[i]; S(3, vis(i + 1, { x: v[i], s, n }), '', `s = ${s}.`); n++; S(4, vis(i + 1, { x: v[i], s, n }), '', `n = ${n}.`);
      }
      S(2, vis(v.length, { s, n }), '', 'Il file è finito: f >> x fallisce e il while si ferma.');
      S(6, vis(v.length, { s, n }), '', 'Si chiude il file.'); S(7, vis(v.length, { s, n }), `${s} su ${n}`, 'Si stampa il risultato.');
    }
  };
}
