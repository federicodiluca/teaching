/* Java: le basi. Generatori condivisi dalle pagine dell'unità (e riusabili altrove).
   Solo definizioni: va caricato dopo assets/giochi.js e assets/codice.js.
   - pp...: programmi per l'esecuzione passo passo (traccia), {t, lang, code, run}
   - ...Gen: esercizi con campi per mount() e mission(), {q, fields, sol, sl}
   - hunt...: caccia all'errore, {t, lines, bad, why}
   - compilaLab, tipiLab, cicloLab: giochi dal vivo (il viaggio da .java alla JVM, le scatole dei tipi, il ciclo su misura).
     Gli stili sono in assets/giochi.css (sezioni "java"). */

const J = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PJ = righe => `<pre>${J(righe.join('\n'))}</pre>`;

/* ---------- passo passo ---------- */
function ppJavaCiao() {
  const nome = pick(['Ada', 'Bruno', 'Carla', 'Dario']), anni = rnd(14, 18);
  return {
    t: 'Il primo programma: <code>print</code> non va a capo, <code>println</code> sì; con <code>+</code> si concatenano testo e numeri.', lang: 'java',
    code: ['public class Ciao {', '    public static void main(String[] args) {', `        String nome = "${nome}";`, `        int anni = ${anni};`,
      '        System.out.print("Ciao, ");', '        System.out.println(nome + "!");', '        System.out.println("Hai " + anni + " anni");', '        System.out.println("Tra un anno: " + (anni + 1));', '    }', '}'],
    run(S) {
      S(1, {}, '', 'L\'esecuzione parte sempre dal metodo main.');
      S(2, { nome }, '', 'String è una classe: si scrive con la maiuscola.');
      S(3, { nome, anni });
      S(4, { nome, anni }, 'Ciao, ', 'print non va a capo: la prossima scritta continua sulla stessa riga.');
      S(5, { nome, anni }, nome + '!\n', 'println scrive e poi va a capo.');
      S(6, { nome, anni }, `Hai ${anni} anni\n`, 'Testo + numero: il numero diventa testo.');
      S(7, { nome, anni }, `Tra un anno: ${anni + 1}\n`, 'Le parentesi fanno calcolare prima la somma: senza, uscirebbe ' + anni + '1.');
    }
  };
}
function ppJavaScanner() {
  const nome = pick(['Ada', 'Bruno', 'Carla', 'Dario']), voto = rnd(3, 10);
  return {
    t: `Leggere dalla tastiera con <code>Scanner</code>. L'utente scrive <b>${nome}</b> e poi <b>${voto}</b>.`, lang: 'java',
    code: ['Scanner in = new Scanner(System.in);', 'System.out.print("Nome: ");', 'String nome = in.nextLine();', 'System.out.print("Voto: ");', 'int voto = in.nextInt();',
      'boolean promosso = voto >= 6;', 'System.out.println(nome + " promosso: " + promosso);'],
    run(S) {
      S(0, {}, '', 'Lo Scanner legge da System.in, cioè dalla tastiera (serve import java.util.Scanner).');
      S(1, {}, 'Nome: ');
      S(2, { nome }, nome + '\n', 'nextLine legge tutta la riga come String.');
      S(3, { nome }, 'Voto: ');
      S(4, { nome, voto }, voto + '\n', 'nextInt legge un numero intero.');
      S(5, { nome, voto, promosso: voto >= 6 }, '', `${voto} >= 6 è ${voto >= 6}: boolean vale true o false.`);
      S(6, { nome, voto, promosso: voto >= 6 }, `${nome} promosso: ${voto >= 6}\n`);
    }
  };
}
function ppJavaIf() {
  const t = rnd(-5, 35);
  return {
    t: `Selezione con <code>if</code>, <code>else if</code>, <code>else</code>: la temperatura è ${t} gradi.`, lang: 'java',
    code: [`int t = ${t};`, 'if (t < 10) {', '    System.out.println("Freddo");', '} else if (t < 25) {', '    System.out.println("Mite");', '} else {', '    System.out.println("Caldo");', '}', 'System.out.println("Fine");'],
    run(S) {
      S(0, { t });
      if (t < 10) { S(1, { t }, '', `${t} &lt; 10 è vero.`); S(2, { t }, 'Freddo\n', 'Gli altri rami si saltano.'); }
      else {
        S(1, { t }, '', `${t} &lt; 10 è falso.`);
        if (t < 25) { S(3, { t }, '', `${t} &lt; 25 è vero.`); S(4, { t }, 'Mite\n'); }
        else { S(3, { t }, '', `${t} &lt; 25 è falso: resta l'else.`); S(6, { t }, 'Caldo\n'); }
      }
      S(8, { t }, 'Fine\n', 'Dopo la selezione si continua in ogni caso.');
    }
  };
}
function ppJavaSwitch() {
  const g = rnd(1, 7), conBreak = Math.random() < .5;
  const nomi = ['', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
  const code = [`int g = ${g};`, 'switch (g) {'];
  code.push('    case 6:', '        System.out.println("Sabato");', ...(conBreak ? ['        break;'] : []),
    '    case 7:', '        System.out.println("Weekend!");', '        break;', '    default:', '        System.out.println("Si va a scuola");', '}');
  return {
    t: `<code>switch</code> ${conBreak ? 'con' : 'senza'} <code>break</code> dopo il caso 6: oggi è ${nomi[g]} (g = ${g}).`, lang: 'java', code,
    run(S) {
      const L = s => code.findIndex(r => r.trim() === s);
      S(0, { g }); S(1, { g }, '', 'Si cerca il case uguale a g.');
      if (g === 6) {
        S(L('case 6:'), { g }, '', 'Trovato il case 6.'); S(L('System.out.println("Sabato");'), { g }, 'Sabato\n');
        if (conBreak) { S(L('break;'), { g }, '', 'break: si esce dallo switch.'); return; }
        S(L('System.out.println("Weekend!");'), { g }, 'Weekend!\n', 'Senza break si prosegue nel case successivo (fall-through).');
        S(code.lastIndexOf('        break;'), { g }, '', 'Qui c\'è il break: si esce.'); return;
      }
      if (g === 7) { S(L('case 7:'), { g }, '', 'Trovato il case 7.'); S(L('System.out.println("Weekend!");'), { g }, 'Weekend!\n'); S(code.lastIndexOf('        break;'), { g }, '', 'break: si esce.'); return; }
      S(L('default:'), { g }, '', 'Nessun case uguale a ' + g + ': si va al default.'); S(L('System.out.println("Si va a scuola");'), { g }, 'Si va a scuola\n');
    }
  };
}
function ppJavaWhile() {
  const obiettivo = pick([50, 100, 200]), dep = pick([15, 20, 25, 30]);
  return {
    t: `Un salvadanaio: ogni settimana si mettono ${dep} euro finché non si arriva a ${obiettivo}. Ciclo <code>while</code>.`, lang: 'java',
    code: ['int soldi = 0;', 'int settimane = 0;', `while (soldi < ${obiettivo}) {`, `    soldi += ${dep};`, '    settimane++;', '}', 'System.out.println(settimane + " settimane, " + soldi + " euro");'],
    run(S) {
      let soldi = 0, settimane = 0; S(0, { soldi }); S(1, { soldi, settimane });
      while (soldi < obiettivo) { S(2, { soldi, settimane }, '', `${soldi} &lt; ${obiettivo} è vero: si entra.`); soldi += dep; S(3, { soldi, settimane }, '', `+= aggiunge ${dep}.`); settimane++; S(4, { soldi, settimane }, '', '++ aumenta di 1.'); }
      S(2, { soldi, settimane }, '', `${soldi} &lt; ${obiettivo} è falso: si esce.`);
      S(6, { soldi, settimane }, `${settimane} settimane, ${soldi} euro\n`);
    }
  };
}
function ppJavaFor() {
  const n = rnd(3, 5), base = rnd(2, 9);
  return {
    t: `La tabellina del ${base} fino a ${n} con un ciclo <code>for</code>.`, lang: 'java',
    code: [`for (int i = 1; i <= ${n}; i++) {`, `    int r = ${base} * i;`, `    System.out.println("${base} x " + i + " = " + r);`, '}', 'System.out.println("Fatto");'],
    run(S) {
      for (let i = 1; i <= n; i++) {
        S(0, { i }, '', i === 1 ? `Inizializzazione: i = 1; 1 &lt;= ${n} è vero.` : `i++: i = ${i}; ${i} &lt;= ${n} è vero.`);
        S(1, { i, r: base * i }, '', 'r è dichiarata dentro il ciclo: esiste solo durante il giro.');
        S(2, { i, r: base * i }, `${base} x ${i} = ${base * i}\n`);
      }
      S(0, { i: n + 1 }, '', `i++: i = ${n + 1}; ${n + 1} &lt;= ${n} è falso: si esce.`);
      S(4, {}, 'Fatto\n', 'Fuori dal for non esistono più né i né r.');
    }
  };
}
function ppJavaDoWhile() {
  const ok = rnd(1, 5), ins = [...shuffle([0, rnd(6, 9), -1]).slice(0, rnd(1, 2)), ok];
  return {
    t: `Un menu con <code>do ... while</code>: si ripete finché la scelta non è tra 1 e 5. L'utente scrive <b>${ins.join(', ')}</b>.`, lang: 'java',
    code: ['int scelta;', 'do {', '    System.out.print("Scelta (1-5): ");', '    scelta = in.nextInt();', '} while (scelta < 1 || scelta > 5);', 'System.out.println("Hai scelto " + scelta);'],
    run(S) {
      let s = null; S(0, { scelta: s }, '', 'Dichiarata ma non inizializzata: il compilatore non permette di leggerla prima di un valore.');
      for (const x of ins) {
        S(1, { scelta: s }, '', 'Il blocco del do si esegue almeno una volta.'); S(2, { scelta: s }, 'Scelta (1-5): ');
        s = x; S(3, { scelta: s }, x + '\n');
        S(4, { scelta: s }, '', s < 1 || s > 5 ? `${s} non va bene: la condizione è vera, si ripete.` : `${s} va bene: la condizione è falsa, si esce.`);
      }
      S(5, { scelta: s }, `Hai scelto ${s}\n`);
    }
  };
}

/* ---------- esercizi ---------- */
/* "1" + 2 + 3 o 1 + 2 + "3": il + si valuta da sinistra a destra */
function concatGen() {
  const a = rnd(1, 9), b = rnd(1, 9), c = rnd(1, 9);
  const [expr, out, perche] = pick([
    [`"${a}" + ${b} + ${c}`, `${a}${b}${c}`, `"${a}" + ${b} è già testo ("${a}${b}"), poi si aggiunge ${c}.`],
    [`${a} + ${b} + "${c}"`, `${a + b}${c}`, `Da sinistra: ${a} + ${b} = ${a + b} (numeri), poi + "${c}" concatena.`],
    [`"${a}" + (${b} + ${c})`, `${a}${b + c}`, `Le parentesi fanno sommare prima ${b} + ${c} = ${b + c}.`],
    [`${a} + ${b} + "" + ${c}`, `${a + b}${c}`, `${a} + ${b} = ${a + b}, poi + "" lo trasforma in testo e si attacca ${c}.`],
    [`"Somma: " + ${a} + ${b}`, `Somma: ${a}${b}`, 'Dopo il testo ogni + concatena: servirebbero le parentesi.']
  ]);
  return { q: `Che cosa scrive <code>System.out.println(${J(expr)});</code>?`, fields: [{ label: 'Output', kind: 'str', exp: out }], sl: 'Spiegazione', sol: `<p>${J(perche)}</p>` };
}
/* divisione tra interi, resto e cast */
function divJavaGen() {
  const a = rnd(7, 40), b = rnd(2, 9);
  const [expr, val, perche] = pick([
    [`${a} / ${b}`, Math.trunc(a / b), 'Tra due int la divisione è intera: la parte decimale si scarta.'],
    [`${a} % ${b}`, a % b, `% dà il resto: ${a} = ${b} × ${Math.trunc(a / b)} + ${a % b}.`],
    [`${a} / ${b}.0`, +(a / b).toFixed(3), `${b}.0 è un double: la divisione è decimale.`],
    [`(double) ${a} / ${b}`, +(a / b).toFixed(3), 'Il cast si applica ad a prima della divisione: diventa decimale.'],
    [`(int) ${a}.9`, a, 'Il cast a int tronca, non arrotonda.'],
    [`(double) (${a} / ${b})`, Math.trunc(a / b), 'Prima la divisione intera, poi la conversione: troppo tardi, vale ' + Math.trunc(a / b) + '.0.']
  ]);
  return { q: `Quanto vale <code>${J(expr)}</code> in Java? (se è decimale bastano tre cifre dopo la virgola)`, fields: [{ label: 'Valore', kind: 'num', exp: val, tol: 0.001 }], sl: 'Spiegazione', sol: `<p>${fmt(val)}. ${J(perche)}</p>` };
}
/* print o println: che cosa compare sullo schermo */
function printGen() {
  const a = pick(['A', 'B', 'C']), b = pick(['1', '2', '3']), c = pick(['x', 'y', 'z']);
  const forme = pick([
    [[`System.out.print("${a}");`, `System.out.print("${b}");`, `System.out.println("${c}");`], `${a}${b}${c}`],
    [[`System.out.println("${a}");`, `System.out.print("${b}");`, `System.out.print("${c}");`], `${a} / ${b}${c}`],
    [[`System.out.print("${a}");`, `System.out.println();`, `System.out.print("${b}" + "${c}");`], `${a} / ${b}${c}`],
    [[`System.out.println("${a}" + "${b}");`, `System.out.println("${c}");`], `${a}${b} / ${c}`]
  ]);
  return { q: `Che cosa compare sullo schermo? Scrivete le righe separate da <b>/</b>.${PJ(forme[0])}`, fields: [{ label: 'Righe', kind: 'str', exp: forme[1] }], sl: 'Spiegazione',
    sol: `<p>${J(forme[1])}: print scrive senza andare a capo, println va a capo dopo aver scritto (anche senza argomenti).</p>` };
}

/* ---------- caccia all'errore ---------- */
function huntJavaBase() {
  return pick([
    { t: 'Il file si chiama Ciao.java. Quale riga impedisce la compilazione?', lines: ['public class ciao {', '    public static void main(String[] args) {', '        System.out.println("Ciao!");', '    }', '}'], bad: 0, why: 'La classe pubblica deve chiamarsi come il file, maiuscole comprese: Ciao.' },
    { t: 'Quale riga è sbagliata?', lines: ['public class Saluto {', '    public static void main(String[] args) {', '        system.out.println("Ciao!");', '    }', '}'], bad: 2, why: 'Java distingue maiuscole e minuscole: System con la S maiuscola.' },
    { t: 'Quale riga è sbagliata?', lines: ['public class Prova {', '    public static void main(String[] args) {', '        int x = 5', '        System.out.println(x);', '    }', '}'], bad: 2, why: 'Manca il punto e virgola alla fine dell\'istruzione.' },
    { t: 'Il programma compila ma non parte. Quale riga è sbagliata?', lines: ['public class Avvio {', '    public static void Main(String[] args) {', '        System.out.println("Via");', '    }', '}'], bad: 1, why: 'Java distingue maiuscole e minuscole: la JVM cerca main, tutto minuscolo, e Main per lei è un altro metodo.' },
    { t: 'Quale riga è sbagliata?', lines: ['public class Dati {', '    public static void main(String[] args) {', '        string nome = "Ada";', '        System.out.println(nome);', '    }', '}'], bad: 2, why: 'In Java è String, con la maiuscola: è una classe, non un tipo primitivo.' },
    { t: 'Quale riga non compila?', lines: ['int a = 10;', 'double b = 2.5;', 'int c = a * b;', 'System.out.println(c);'], bad: 2, why: 'a * b è un double: non entra in un int senza cast, per esempio (int) (a * b).' },
    { t: 'Quale riga è sbagliata?', lines: ['Scanner in = new Scanner(System.in);', 'int n = in.nextInt();', 'boolean pari = n % 2 == 0;', 'bool dispari = !pari;'], bad: 3, why: 'In Java il tipo si chiama boolean, non bool come in C++.' }
  ]);
}
function huntJavaCicli() {
  return pick([
    { t: 'Deve stampare i numeri da 1 a 5. Quale riga è sbagliata?', lines: ['for (int i = 1; i < 5; i++) {', '    System.out.println(i);', '}'], bad: 0, why: 'Con i < 5 si arriva a 4: serve i <= 5.' },
    { t: 'Questo ciclo non finisce mai. Quale riga è sbagliata?', lines: ['int i = 0;', 'while (i < 10) {', '    System.out.println(i);', '    i--;', '}'], bad: 3, why: 'i diminuisce invece di aumentare: resta sempre minore di 10.' },
    { t: 'Deve dire se x è uguale a 3. Quale riga è sbagliata?', lines: ['int x = 4;', 'if (x = 3) {', '    System.out.println("Tre");', '}'], bad: 1, why: 'Il confronto si scrive ==; con = Java non compila, perché una condizione deve essere boolean.' },
    { t: 'Deve confrontare due stringhe. Quale riga è sbagliata?', lines: ['String a = in.nextLine();', 'String b = "si";', 'if (a == b) {', '    System.out.println("Hai detto si");', '}'], bad: 2, why: 'Le stringhe si confrontano con a.equals(b): == confronta i riferimenti, non il testo.' },
    { t: 'Con g = 1 stampa anche "Martedì". Quale riga manca di qualcosa?', lines: ['switch (g) {', '    case 1: System.out.println("Lunedì");', '    case 2: System.out.println("Martedì"); break;', '}'], bad: 1, why: 'Manca il break dopo il case 1: senza, l\'esecuzione prosegue nel case 2.' },
    { t: 'Deve sommare i numeri da 1 a 10. Quale riga è sbagliata?', lines: ['for (int i = 1; i <= 10; i++) {', '    int somma = 0;', '    somma += i;', '}'], bad: 1, why: 'L\'accumulatore va dichiarato prima del ciclo: dentro riparte da 0 e sparisce alla fine del giro.' }
  ]);
}

/* quanto vale x dopo alcuni operatori composti (+=, -=, *=, /=, %=, ++, --) */
function opGen() {
  let x = rnd(5, 20); const righe = [`int x = ${x};`], passi = [`x = ${x}`];
  for (let i = 0; i < rnd(2, 3); i++) {
    const k = rnd(2, 5), op = pick(['+=', '-=', '*=', '/=', '%=', '++', '--']);
    if (op === '++') { x++; righe.push('x++;'); } else if (op === '--') { x--; righe.push('x--;'); }
    else { righe.push(`x ${op} ${k};`); x = op === '+=' ? x + k : op === '-=' ? x - k : op === '*=' ? x * k : op === '/=' ? Math.trunc(x / k) : x % k; }
    passi.push(`${righe[righe.length - 1]} → x = ${x}`);
  }
  return { q: `Quanto vale <code>x</code> alla fine?${PJ(righe)}`, fields: [{ label: 'x', kind: 'num', exp: x, tol: 0 }], sl: 'Procedimento', sol: P(passi.join('\n') + '\n(x è int: /= fa la divisione intera)') };
}
/* condizioni con && || ! */
function condJavaGen() {
  const a = rnd(0, 12), b = rnd(0, 12), s = pick(['si', 'no']);
  const [e, v] = pick([
    [`a > 5 && b > 5`, a > 5 && b > 5], [`a > 5 || b > 5`, a > 5 || b > 5], [`!(a == b)`, a !== b],
    [`a % 2 == 0 && b % 2 == 0`, a % 2 === 0 && b % 2 === 0], [`a >= b || a == 0`, a >= b || a === 0],
    [`risposta.equals("si")`, s === 'si'], [`!risposta.equals("si") && a < 10`, s !== 'si' && a < 10]
  ]);
  return { q: `Con <code>int a = ${a}; int b = ${b}; String risposta = "${s}";</code> quanto vale <code>${J(e)}</code>?`, fields: [{ label: 'Valore', kind: 'choice', opts: ['', 'true', 'false'], exp: String(v) }],
    sl: 'Spiegazione', sol: `<p>${v}. && è vero solo se lo sono entrambe le parti, || se almeno una lo è, ! inverte; le stringhe si confrontano con equals.</p>` };
}
/* quante volte si esegue il corpo di un for */
function forCountGen() {
  const a = rnd(0, 5), p = pick([1, 1, 2, 3]), k = rnd(3, 8), b = a + p * k - rnd(0, 1) * p, minore = Math.random() < .5;
  let n = 0, ult = null; for (let i = a; minore ? i < b : i <= b; i += p) { n++; ult = i; }
  return { q: `Quante volte si esegue il corpo del ciclo, e quanto vale <code>i</code> l'ultima volta?${PJ([`for (int i = ${a}; i ${minore ? '<' : '<='} ${b}; i${p === 1 ? '++' : ' += ' + p}) {`, '    // corpo', '}'])}`,
    fields: [{ label: 'Volte', kind: 'num', exp: n, tol: 0 }, { label: 'Ultimo valore di i', kind: 'num', exp: ult, tol: 0 }],
    sl: 'Procedimento', sol: P(`i vale: ${Array.from({ length: n }, (_, j) => a + j * p).join(', ')}\nvolte = ${n}`) };
}
function huntJavaTipi() {
  return pick([
    { t: 'Quale riga non compila?', lines: ['int eta = 16;', 'int altezza = 1.75;', 'String nome = "Ada";'], bad: 1, why: '1.75 è un double: non entra in un int. Serve double altezza = 1.75;' },
    { t: 'Quale riga non compila?', lines: ['char iniziale = "A";', 'boolean ok = true;', 'double media = 7.5;'], bad: 0, why: 'Un char si scrive tra apici singoli: \'A\'. Tra virgolette è una String.' },
    { t: 'Quale riga non compila?', lines: ['long abitanti = 8000000000;', 'int classi = 25;', 'double pi = 3.14;'], bad: 0, why: 'Il numero è troppo grande per un int: per un long serve la L finale, 8000000000L.' },
    { t: 'Quale riga non compila?', lines: ['double prezzo = 2.5;', 'float peso = 2.5;', 'int quanti = 3;'], bad: 1, why: '2.5 è un double: per un float serve 2.5f.' },
    { t: 'Quale riga non compila?', lines: ['String saluto = \'ciao\';', 'int n = 4;', 'boolean pari = n % 2 == 0;'], bad: 0, why: 'Le stringhe vanno tra virgolette doppie: "ciao".' },
    { t: 'Quale riga non compila?', lines: ['int a = 7;', 'int b = 2;', 'int media = (a + b) / 2.0;'], bad: 2, why: 'Dividendo per 2.0 il risultato è double: non entra in un int senza cast.' }
  ]);
}

/* ---------- dal .java alla JVM ----------
   compilaLab(el, etichetta): un programma fa il viaggio file .java, javac, file .class, JVM, output.
   Prima si prevede dove si ferma (o che cosa stampa), poi si guarda il viaggio. Il .class gira uguale
   su Windows, Linux e macOS. */
const CJ_CASI = [
  { f: 'Ciao.java', code: ['public class Ciao {', '    public static void main(String[] args) {', '        System.out.println("Ciao!");', '    }', '}'], out: 'Ciao!', alt: 'println("Ciao!")', y: 'Il nome del file coincide con la classe pubblica e il main è scritto giusto: javac crea Ciao.class e la JVM lo esegue.' },
  { f: 'Saluto.java', code: ['public class Ciao {', '    public static void main(String[] args) {', '        System.out.println("Ciao!");', '    }', '}'], err: 'javac', msg: 'Saluto.java:1: error: class Ciao is public, should be declared in a file named Ciao.java', alt: 'Ciao!', y: 'Una classe public deve stare in un file con lo stesso nome: javac si rifiuta di compilare.' },
  { f: 'Conto.java', code: ['public class Conto {', '    public static void main(String[] args) {', '        int n = 3', '        System.out.println(n * 2);', '    }', '}'], err: 'javac', msg: 'Conto.java:3: error: \';\' expected', alt: '6', y: 'Manca il punto e virgola: è un errore di sintassi e lo trova il compilatore, prima che il programma parta.' },
  { f: 'Prova.java', code: ['public class Prova {', '    public static void main(String args) {', '        System.out.println("Parto");', '    }', '}'], err: 'jvm', msg: 'Errore: il metodo main non è stato trovato nella classe Prova. Definire il metodo main come:\n   public static void main(String[] args)', alt: 'Parto', y: 'Per javac è un metodo qualsiasi e compila. È la JVM che, al momento di partire, cerca main(String[] args) e non lo trova.' },
  { f: 'Divisione.java', code: ['public class Divisione {', '    public static void main(String[] args) {', '        int zero = 0;', '        System.out.println(10 / zero);', '    }', '}'], err: 'jvm', msg: 'Exception in thread "main" java.lang.ArithmeticException: / by zero\n\tat Divisione.main(Divisione.java:4)', alt: '0', y: 'La sintassi è corretta, quindi compila. La divisione per zero tra interi succede solo mentre il programma gira: è un\'eccezione della JVM.' },
  { f: 'Stampa.java', code: ['public class Stampa {', '    public static void main(String[] args) {', '        system.out.println("Ciao");', '    }', '}'], err: 'javac', msg: 'Stampa.java:3: error: package system does not exist', alt: 'Ciao', y: 'Java distingue maiuscole e minuscole: System con la S maiuscola. javac non trova system e si ferma.' },
  { f: 'Testo.java', code: ['public class Testo {', '    public static void main(String[] args) {', '        String s = "Java";', '        System.out.println(s.length());', '    }', '}'], out: '4', alt: '3', y: 'length() conta i caratteri: J, a, v, a. Sono 4.' },
  { f: 'Tipi.java', code: ['public class Tipi {', '    public static void main(String[] args) {', '        int n = "5";', '        System.out.println(n + 1);', '    }', '}'], err: 'javac', msg: 'Tipi.java:3: error: incompatible types: String cannot be converted to int', alt: '6', y: 'Java controlla i tipi quando compila: un testo tra virgolette non si mette in una variabile int.' },
  { f: 'Righe.java', code: ['public class Righe {', '    public static void main(String[] args) {', '        System.out.print("A");', '        System.out.println("B");', '        System.out.print("C");', '    }', '}'], out: 'AB\nC', alt: 'A\nB\nC', y: 'print non va a capo, println sì: A e B sulla stessa riga, C sotto.' },
  { f: 'Somma.java', code: ['public class Somma {', '    public static void main(String[] args) {', '        System.out.println("Totale: " + 2 + 3);', '    }', '}'], out: 'Totale: 23', alt: 'Totale: 5', y: 'Si valuta da sinistra: "Totale: " + 2 è già testo, poi si attacca il 3.' },
  { f: 'Numero.java', code: ['public class Numero {', '    public static void main(String[] args) {', '        int n = Integer.parseInt("ciao");', '        System.out.println(n);', '    }', '}'], err: 'jvm', msg: 'Exception in thread "main" java.lang.NumberFormatException: For input string: "ciao"\n\tat Numero.main(Numero.java:3)', alt: '0', y: 'parseInt riceve una String, quindi per javac va bene. Solo eseguendo si scopre che "ciao" non è un numero.' },
  { f: 'Media.java', code: ['public class Media {', '    public static void main(String[] args) {', '        System.out.println(7 / 2);', '    }', '}'], out: '3', alt: '3.5', y: 'Tra due int la divisione è intera: 7 / 2 fa 3.' }
];
function compilaLab(el, label = 'Dal .java alla JVM') {
  const st = stat(label);
  let caso, last = -1, timer = null;
  el.innerHTML = `<div class="card cjlab">${turn()}
   <div class="cj-via"><div class="cj-st" data-k="0"><i>📄</i><b class="cj-f"></b><small>il sorgente</small></div><span class="cj-fr">→</span>
   <div class="cj-st" data-k="1"><i>⚙️</i><b>javac</b><small>il compilatore</small></div><span class="cj-fr">→</span>
   <div class="cj-st" data-k="2"><i>📦</i><b class="cj-c"></b><small>il bytecode</small></div><span class="cj-fr">→</span>
   <div class="cj-st" data-k="3"><i>☕</i><b>JVM</b><small class="cj-os"><span>Windows</span><span>Linux</span><span>macOS</span></small></div><span class="cj-fr">→</span>
   <div class="cj-st" data-k="4"><i>🖥️</i><b>Output</b><small>la console</small></div></div>
   <pre class="cj-code"></pre><p class="cj-dom">Dove si ferma il programma, o che cosa stampa?</p><div class="cj-opz"></div>
   <pre class="cj-term" hidden></pre><p class="msg"></p><div class="row"><button class="btn sec cj-alt">Altro programma</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.cjlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Previsioni giuste: ${st.ok} su ${st.tot}`;
  const nome = o => o === 'javac' ? '⚙️ Si ferma javac (errore di compilazione)' : o === 'jvm' ? '☕ Si ferma la JVM (errore durante l\'esecuzione)' : '🖥️ Stampa: ' + o.replace(/\n/g, ' ⏎ ');
  function nuovo() {
    clearTimeout(timer); let i; do { i = rnd(0, CJ_CASI.length - 1); } while (i === last); last = i; caso = CJ_CASI[i];
    $q('.cj-f').textContent = caso.f; $q('.cj-c').textContent = caso.f.replace('.java', '.class');
    $q('.cj-code').textContent = caso.code.join('\n');
    c.querySelectorAll('.cj-st').forEach(s => s.className = 'cj-st');
    const giusta = caso.err || caso.out, opz = shuffle(['javac', 'jvm', caso.err ? caso.alt : caso.out, ...(caso.err ? [] : [caso.alt])].filter((x, k, a) => a.indexOf(x) === k));
    $q('.cj-opz').innerHTML = opz.map(o => `<button class="btn sec" data-o="${escH(o)}">${escH(nome(o))}</button>`).join('');
    caso.giusta = giusta; $q('.cj-term').hidden = true; $q('.msg').textContent = '';
  }
  function viaggio(scelta) {
    const ok = scelta === caso.giusta; st.tot++; if (ok) st.ok++; up();
    c.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; b.classList.toggle('ok', b.dataset.o === caso.giusta); b.classList.toggle('ko', b.dataset.o === scelta && !ok); });
    const stop = caso.err === 'javac' ? 1 : caso.err === 'jvm' ? 3 : 4, st$ = [...c.querySelectorAll('.cj-st')];
    let k = 0;
    const passo = () => {
      st$[k].classList.add(k === stop && caso.err ? 'ko' : 'ok', 'cur'); if (k > 0) st$[k - 1].classList.remove('cur');
      if (k === 3 && !caso.err) st$[3].classList.add('os');
      if (k < stop) { k++; timer = setTimeout(passo, 450); return; }
      const t = $q('.cj-term'); t.hidden = false; t.className = 'cj-term' + (caso.err ? ' ko' : '');
      t.textContent = caso.err ? caso.msg : caso.out;
      const m = $q('.msg'); m.textContent = (ok ? 'Giusto! ' : 'No. ') + caso.y + (caso.err === 'javac' ? ' Il file .class non viene nemmeno creato.' : ''); m.style.color = ok ? 'var(--ok)' : 'var(--ko)';
    };
    passo();
  }
  c.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b && !b.disabled) viaggio(b.dataset.o); if (e.target.closest('.cj-alt')) nuovo(); });
  up(); nuovo();
}

/* ---------- le scatole dei tipi ----------
   tipiLab(el, etichetta): cinque variabili disegnate come scatole larghe quanto i loro bit. Si eseguono
   istruzioni con un clic: javac rifiuta quelle che perdono informazione, il byte trabocca, il cast tronca. */
const TJ_IST = [
  ['b = 100;', V => { V.b = 100; }], ['b = 127;', V => { V.b = 127; }], ['b++;', V => { V.b = TJ_B(V.b + 1); }], ['b = 200;', null, 'incompatible types: possible lossy conversion from int to byte'],
  ['i = b;', V => { V.i = V.b; }], ['b = i;', null, 'incompatible types: possible lossy conversion from int to byte'], ['b = (byte) i;', V => { V.b = TJ_B(V.i); }],
  ['i = 300;', V => { V.i = 300; }], ['i = i * 1000000;', V => { V.i = Math.imul(V.i, 1000000); }], ['d = 7 / 2;', V => { V.d = 3; }], ['d = 7 / 2.0;', V => { V.d = 3.5; }],
  ['i = d;', null, 'incompatible types: possible lossy conversion from double to int'], ['i = (int) d;', V => { V.i = Math.trunc(V.d); }], ['d = i;', V => { V.d = V.i; }],
  ['c++;', V => { V.c = (V.c + 1) & 0xffff; }], ['i = c;', V => { V.i = V.c; }], ['f = i > 5;', V => { V.f = V.i > 5; }], ['f = 1;', null, 'incompatible types: int cannot be converted to boolean'], ['i = 17 % 5;', V => { V.i = 2; }]
];
const TJ_B = v => ((v + 128) % 256 + 256) % 256 - 128;
const TJ_OB = [['over', 'Fate traboccare il byte: oltre 127 si ricomincia da -128'], ['cast', 'Fatevi rifiutare un\'istruzione da javac, poi usate il cast che la fa compilare'], ['mezzo', 'Mettete 3.5 nella variabile double'], ['tronca', 'Copiate un double con la virgola in un int: che fine fanno i decimali?'], ['char', 'Scoprite il codice numerico di un carattere']];
function tipiLab(el, label = 'Le scatole dei tipi') {
  const st = stat(label);
  let V, fatti, rifiuto, finito = false;
  el.innerHTML = `<div class="card tjlab">${turn()}<ul class="sk-ob tj-ob"></ul><div class="tj-box"></div>
   <p class="tj-tit">Istruzioni (fate clic per eseguirle)</p><div class="tj-ist">${TJ_IST.map((x, k) => `<button class="btn sec" data-i="${k}"><code>${escH(x[0])}</code></button>`).join('')}</div>
   <pre class="tj-log"></pre><p class="msg"></p><div class="row"><button class="btn sec tj-rip">Ricomincia</button></div><div class="stat"></div></div>`;
  const c = el.querySelector('.tjlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Percorsi completati: ${st.ok} su ${st.tot}`;
  const fd = x => Number.isInteger(x) ? x.toFixed(1) : String(x);
  const bit8 = v => (v & 255).toString(2).padStart(8, '0');
  function disegna(cambiata) {
    const S = [['byte', 'b', 8, String(V.b), `<span class="tj-bit">${[...bit8(V.b)].map((x, k) => `<i class="${k ? '' : 'seg'}">${x}</i>`).join('')}</span>`],
      ['char', 'c', 16, `'${String.fromCharCode(V.c)}'`, `<span class="tj-sub">codice ${V.c}</span>`], ['int', 'i', 32, String(V.i), ''],
      ['double', 'd', 64, fd(V.d), ''], ['boolean', 'f', 1, String(V.f), '']];
    $q('.tj-box').innerHTML = S.map(([t, n, bit, val, extra]) => `<div class="tj-v${n === cambiata ? ' cambia' : ''}" style="--w:${bit === 1 ? 12 : Math.max(18, bit / 64 * 100)}%"><span class="tj-t">${t} <b>${n}</b> <small>${bit === 1 ? 'vero/falso' : bit + ' bit'}</small></span><span class="tj-val">${escH(val)}</span>${extra}</div>`).join('');
    $q('.tj-ob').innerHTML = TJ_OB.map(([k, t]) => `<li class="${fatti[k] ? 'ok' : ''}">${fatti[k] ? '✓' : '○'} ${t}</li>`).join('');
  }
  function esegui(k) {
    const [s, f, err] = TJ_IST[k], m = $q('.msg'), log = $q('.tj-log');
    if (!f) { log.textContent = `> ${s}\nerror: ${err}` + '\n' + log.textContent; m.textContent = 'javac rifiuta l\'istruzione: il valore potrebbe non starci, o il tipo non c\'entra. Il programma non parte proprio.'; m.style.color = 'var(--ko)'; rifiuto = true; disegna(); return; }
    const prima = { ...V }; f(V); const n = Object.keys(V).find(x => V[x] !== prima[x]);
    let nota = '';
    if (s === 'b++;' && prima.b === 127) { fatti.over = true; nota = 'Il byte ha solo 8 bit: dopo 127 (01111111) viene 10000000, che vale -128. Il primo bit è il segno.'; }
    else if (s === 'b = (byte) i;' && (prima.i > 127 || prima.i < -128)) nota = `Con il cast si tengono solo gli 8 bit più bassi: ${prima.i} diventa ${V.b}. Il cast compila, ma i dati possono cambiare.`;
    else if (s === 'i = i * 1000000;' && Math.abs(prima.i * 1000000) > 2147483647) nota = 'Il risultato supera 2.147.483.647, il massimo di un int: trabocca anche l\'int.';
    else if (s === 'd = 7 / 2;') nota = '7 / 2 è una divisione tra int e fa 3; solo dopo diventa 3.0. Ne basta uno con la virgola per avere 3.5.';
    else if (s === 'd = 7 / 2.0;') { fatti.mezzo = true; nota = 'Con 2.0 la divisione è tra double: 3.5.'; }
    else if (s === 'i = (int) d;' && !Number.isInteger(prima.d)) { fatti.tronca = true; nota = `Il cast a int tronca, non arrotonda: ${fd(prima.d)} diventa ${V.i}.`; }
    else if (s === 'i = c;') { fatti.char = true; nota = `Un char è un numero a 16 bit: '${String.fromCharCode(V.c)}' vale ${V.c}.`; }
    if (/\(byte\)|\(int\)/.test(s) && rifiuto) fatti.cast = true;
    log.textContent = `> ${s}${n ? `   ${n} vale ${n === 'd' ? fd(V[n]) : n === 'c' ? `'${String.fromCharCode(V.c)}'` : V[n]}` : '   (nessun cambiamento)'}\n` + log.textContent;
    m.textContent = nota || 'Eseguita.'; m.style.color = nota ? 'var(--ink)' : 'var(--mute)';
    disegna(n);
    if (TJ_OB.every(([x]) => fatti[x]) && !finito) { finito = true; st.tot++; st.ok++; up(); m.textContent += ' Percorso completato!'; m.style.color = 'var(--ok)'; }
  }
  function ricomincia() { V = { b: 0, c: 65, i: 0, d: 0, f: false }; fatti = {}; rifiuto = false; finito = false; $q('.tj-log').textContent = 'byte b = 0; char c = \'A\'; int i = 0; double d = 0.0; boolean f = false;'; $q('.msg').textContent = ''; disegna(); }
  c.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) esegui(+b.dataset.i); if (e.target.closest('.tj-rip')) ricomincia(); });
  up(); ricomincia();
}

/* ---------- il ciclo su misura ----------
   cicloLab(el, etichetta): una sequenza da ottenere. Si scelgono inizio, condizione e aggiornamento del for;
   «Esegui» fa saltare i sulla retta dei numeri e scrive l'output. Oltre 30 giri il ciclo viene fermato. */
function cicloLab(el, label = 'Il ciclo su misura') {
  const st = stat(label);
  let bersaglio = [], gen = 0, risolto = false;
  const INC = ['i++', 'i--', 'i += 2', 'i += 3', 'i -= 2', 'i -= 3'], OP = ['<', '<=', '>', '>=', '!='];
  el.innerHTML = `<div class="card ljlab">${turn()}<p class="lj-tar">Fate stampare: <b></b></p>
   <div class="lj-for"><code>for (int i =</code> <input type="number" class="lj-a" value="0" min="-5" max="25"><code>; i</code> <select class="lj-op">${OP.map(o => `<option>${escH(o)}</option>`).join('')}</select> <input type="number" class="lj-b" value="5" min="-5" max="25"><code>;</code> <select class="lj-inc">${INC.map(o => `<option>${o}</option>`).join('')}</select><code>)</code><br><code class="lj-corpo">System.out.print(i + " ");</code></div>
   <div class="row"><button class="btn lj-go">Esegui</button><button class="btn sec lj-alt">Altra sequenza</button></div>
   <svg class="lj-retta" viewBox="0 0 640 80" role="img" aria-label="La retta dei numeri da -2 a 22"></svg>
   <pre class="lj-out"></pre><p class="msg"></p><div class="stat"></div></div>`;
  const c = el.querySelector('.ljlab'), $q = x => c.querySelector(x), up = () => $q('.stat').textContent = `Sequenze ottenute: ${st.ok} su ${st.tot}`;
  const X = v => 20 + (Math.max(-2, Math.min(22, v)) + 2) * 25;
  function retta(punti, fermato) {
    let s = `<line x1="10" y1="50" x2="630" y2="50" class="lj-asse"/>`;
    for (let v = -2; v <= 22; v++) s += `<line x1="${X(v)}" y1="45" x2="${X(v)}" y2="55" class="lj-tac"/>${v % 2 === 0 ? `<text x="${X(v)}" y="72">${v}</text>` : ''}`;
    bersaglio.forEach(v => s += `<circle cx="${X(v)}" cy="50" r="9" class="lj-ber"/>`);
    punti.forEach((v, k) => { if (k) s += `<path d="M${X(punti[k - 1])} 42 Q${(X(punti[k - 1]) + X(v)) / 2} ${8} ${X(v)} 42" class="lj-salto"/>`; s += `<circle cx="${X(v)}" cy="50" r="6" class="lj-pt${bersaglio.includes(v) ? '' : ' fuori'}"/>`; });
    if (fermato) s += `<text x="320" y="20" class="lj-inf">ciclo infinito: fermato dopo 30 giri</text>`;
    $q('.lj-retta').innerHTML = s;
  }
  function nuovo() {
    gen++; risolto = false; const giu = Math.random() < .4, passo = pick([1, 1, 2, 2, 3]), n = rnd(3, 6), a = giu ? rnd(passo * (n - 1), 20) : rnd(0, 20 - passo * (n - 1));
    bersaglio = Array.from({ length: n }, (_, k) => a + (giu ? -1 : 1) * passo * k);
    $q('.lj-tar b').textContent = bersaglio.join(' '); $q('.lj-out').textContent = ''; $q('.msg').textContent = ''; retta([]);
  }
  function esegui() {
    const a = +$q('.lj-a').value, op = $q('.lj-op').value, b = +$q('.lj-b').value, inc = $q('.lj-inc').value;
    const d = { 'i++': 1, 'i--': -1, 'i += 2': 2, 'i += 3': 3, 'i -= 2': -2, 'i -= 3': -3 }[inc];
    const cond = i => op === '<' ? i < b : op === '<=' ? i <= b : op === '>' ? i > b : op === '>=' ? i >= b : i !== b;
    const val = []; let i = a; while (cond(i) && val.length < 31) { val.push(i); i += d; }
    const inf = val.length > 30; if (inf) val.length = 30;
    const g = ++gen, m = $q('.msg'), out = $q('.lj-out'); out.textContent = ''; m.textContent = '';
    let k = 0;
    const passo = () => {
      if (g !== gen) return;
      if (k < val.length && k < 30) { retta(val.slice(0, k + 1)); out.textContent += val[k] + ' '; k++; setTimeout(passo, val.length > 12 ? 60 : 280); return; }
      retta(val, inf);
      const ok = !inf && val.length === bersaglio.length && val.every((v, j) => v === bersaglio[j]);
      if (!risolto) { st.tot++; if (ok) { st.ok++; risolto = true; } up(); }
      if (ok) { m.textContent = `Giusto! ${val.length} giri; all'uscita i vale ${i} e la condizione ${a} ... ${op} ${b} è falsa.`; m.style.color = 'var(--ok)'; }
      else if (inf) { m.textContent = 'La condizione resta sempre vera: controllate la direzione dell\'aggiornamento rispetto al confronto.'; m.style.color = 'var(--ko)'; }
      else if (!val.length) { m.textContent = `Zero giri: la condizione ${a} ${op} ${b} è falsa già all'inizio.`; m.style.color = 'var(--ko)'; }
      else if (val.length === bersaglio.length) { m.textContent = `Il numero di giri è giusto (${val.length}), ma i valori no: controllate da dove parte i e di quanto cambia. I cerchi grandi sono i numeri da ottenere.`; m.style.color = 'var(--ko)'; }
      else { m.textContent = `Stampa ${val.length} numeri invece di ${bersaglio.length}. I cerchi grandi sono i numeri da ottenere; i punti rossi sono quelli che non c'entrano.`; m.style.color = 'var(--ko)'; }
    };
    passo();
  }
  c.addEventListener('click', e => { if (e.target.closest('.lj-go')) esegui(); if (e.target.closest('.lj-alt')) nuovo(); });
  up(); nuovo();
}
