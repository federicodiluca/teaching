/* Basi di dati (Informatica 5). Solo definizioni: va caricato dopo assets/giochi.js, assets/sql.js e assets/diagrammi.js.
   - SQL_NEGOZIO: il database d'esempio di un negozio online (clienti, prodotti, ordini, righe), con nomi inventati.
   - ER5_SFIDE: situazioni da trasformare in schema ER, per diagLab(el, { tipo: 'er', sfide: ER5_SFIDE }).
   - traduciLab(el, etichetta): dallo schema ER alle tabelle. Si vede un'associazione con le cardinalità e si sceglie
     come diventa nel modello logico (chiave esterna da una parte, dall'altra o tabella in più), poi si vedono le tabelle.
   - prevediSql(): generatore per mount e mission, una query sul negozio e la domanda «quante righe?» o «che valore?»,
     con la risposta calcolata dal motore SQL.
   - SQ5_INTERROGAZIONI, SQ5_JOIN, SQ5_MODIFICHE: le sfide per sqlLab sulle tre pagine di SQL.
   Gli stili sono in assets/giochi.css (sezione "basi di dati"). */

const SQL_NEGOZIO = {
  clienti: { pk: 'id', cols: ['id', 'nome', 'cognome', 'citta'], righe: [
    [1, 'Anna', 'Conti', 'Milano'], [2, 'Bruno', 'Galli', 'Torino'], [3, 'Carla', 'Fontana', 'Milano'],
    [4, 'Dario', 'Moretti', 'Roma'], [5, 'Elisa', 'Barbieri', 'Napoli'], [6, 'Fabio', 'Lombardi', 'Roma']] },
  prodotti: { pk: 'id', cols: ['id', 'nome', 'categoria', 'prezzo', 'scorta'], righe: [
    [1, 'Mouse wireless', 'Periferiche', 19.9, 40], [2, 'Tastiera meccanica', 'Periferiche', 79, 12], [3, 'Monitor 24 pollici', 'Monitor', 149, 8],
    [4, 'Chiavetta USB 64 GB', 'Archiviazione', 12.5, 100], [5, 'Disco SSD 1 TB', 'Archiviazione', 89.9, 15], [6, 'Cuffie con microfono', 'Audio', 34.9, 0],
    [7, 'Webcam HD', 'Periferiche', 45, 5], [8, 'Monitor 27 pollici', 'Monitor', 229, 3]] },
  ordini: { pk: 'id', fk: { cliente_id: ['clienti', 'id'] }, cols: ['id', 'cliente_id', 'data'], righe: [
    [1, 1, '2026-09-03'], [2, 2, '2026-09-10'], [3, 1, '2026-10-01'], [4, 3, '2026-10-15'], [5, 4, '2026-11-02'], [6, 5, '2026-11-20'], [7, 3, '2026-11-28']] },
  righe: { pk: 'id', fk: { ordine_id: ['ordini', 'id'], prodotto_id: ['prodotti', 'id'] }, cols: ['id', 'ordine_id', 'prodotto_id', 'quantita'], righe: [
    [1, 1, 1, 2], [2, 1, 4, 3], [3, 2, 3, 1], [4, 2, 2, 1], [5, 3, 5, 1], [6, 4, 7, 1], [7, 4, 1, 1], [8, 5, 8, 2], [9, 6, 4, 5], [10, 6, 1, 1], [11, 7, 2, 1], [12, 7, 3, 1]] }
};

/* ---------- le situazioni da trasformare in schema ER ---------- */
const ER5_SFIDE = [
  { nome: 'Il negozio online',
    t: '<p>Un negozio online registra i <b>clienti</b> (id, nome, cognome, città), i <b>prodotti</b> (id, nome, prezzo) e gli <b>ordini</b> (id, data).</p><p>Ogni ordine è <b>effettuato</b> da un solo cliente; un cliente può fare tanti ordini, ma anche nessuno. Un ordine <b>contiene</b> uno o più prodotti, ognuno con la sua <b>quantità</b>; un prodotto può stare in tanti ordini o in nessuno.</p><p>Il totale dell\'ordine non si salva: si calcola.</p>',
    pezzi: [{ id: 'cli', k: 'ent', n: 'Cliente' }, { id: 'eff', k: 'rel', n: 'Effettua' }, { id: 'ord', k: 'ent', n: 'Ordine' }, { id: 'con', k: 'rel', n: 'Contiene' }, { id: 'pro', k: 'ent', n: 'Prodotto' },
      { id: 'c1', k: 'att', n: 'id' }, { id: 'c2', k: 'att', n: 'nome' }, { id: 'c3', k: 'att', n: 'cognome' }, { id: 'c4', k: 'att', n: 'città' },
      { id: 'o1', k: 'att', n: 'id' }, { id: 'o2', k: 'att', n: 'data' }, { id: 'ot', k: 'att', n: 'totale' },
      { id: 'p1', k: 'att', n: 'id' }, { id: 'p2', k: 'att', n: 'nome' }, { id: 'p3', k: 'att', n: 'prezzo' }, { id: 'q', k: 'att', n: 'quantità' }],
    falsi: ['ot'],
    sol: { archi: [['c1', 'cli'], ['c2', 'cli'], ['c3', 'cli'], ['c4', 'cli'], ['o1', 'ord'], ['o2', 'ord'], ['p1', 'pro'], ['p2', 'pro'], ['p3', 'pro'], ['q', 'con'],
      ['cli', 'eff', '(0,N)'], ['ord', 'eff', '(1,1)'], ['ord', 'con', '(1,N)'], ['pro', 'con', '(0,N)']], chiavi: ['c1', 'o1', 'p1'] },
    pos: { cli: [110, 250], eff: [270, 250], ord: [430, 250], con: [590, 250], pro: [740, 250], c1: [40, 150], c2: [100, 130], c3: [160, 150], c4: [80, 370],
      o1: [380, 150], o2: [460, 140], p1: [680, 150], p2: [740, 130], p3: [700, 370], q: [560, 360] },
    y: 'La quantità non è né del prodotto né dell\'ordine: appartiene all\'associazione Contiene. Nelle tabelle diventerà una colonna della tabella righe(ordine_id, prodotto_id, quantita).' },
  { nome: 'Il campionato',
    t: '<p>Una lega registra le <b>squadre</b> (nome, che le identifica, e città) e i <b>giocatori</b> (codice, nome, cognome, ruolo).</p><p>In questa stagione ogni giocatore <b>gioca in</b> una sola squadra; ogni squadra ha almeno undici giocatori.</p>',
    pezzi: [{ id: 'gio', k: 'ent', n: 'Giocatore' }, { id: 'gin', k: 'rel', n: 'Gioca in' }, { id: 'squ', k: 'ent', n: 'Squadra' }, { id: 'sta', k: 'ent', n: 'Stadio' },
      { id: 'g1', k: 'att', n: 'codice' }, { id: 'g2', k: 'att', n: 'nome' }, { id: 'g3', k: 'att', n: 'cognome' }, { id: 'g4', k: 'att', n: 'ruolo' },
      { id: 's1', k: 'att', n: 'nome' }, { id: 's2', k: 'att', n: 'città' }],
    falsi: ['sta'],
    sol: { archi: [['g1', 'gio'], ['g2', 'gio'], ['g3', 'gio'], ['g4', 'gio'], ['s1', 'squ'], ['s2', 'squ'], ['gio', 'gin', '(1,1)'], ['squ', 'gin', '(1,N)']], chiavi: ['g1', 's1'] },
    pos: { gio: [210, 270], gin: [420, 270], squ: [630, 270], g1: [100, 170], g2: [180, 150], g3: [260, 170], g4: [150, 380], s1: [580, 170], s2: [680, 170] },
    y: 'Qui la chiave della squadra è il suo nome: una chiave non deve per forza chiamarsi id. Lo stadio non è nel testo, quindi non entra nello schema.' },
  { nome: 'Il cinema',
    t: '<p>Un cinema registra i <b>film</b> (codice, titolo, durata) e le <b>sale</b> (numero, posti).</p><p>Un film è <b>proiettato</b> in una sala in una certa data e a una certa ora: la stessa sala proietta tanti film, lo stesso film può essere proiettato in tante sale (o in nessuna, se non è ancora uscito).</p>',
    pezzi: [{ id: 'fil', k: 'ent', n: 'Film' }, { id: 'pro', k: 'rel', n: 'Proiezione' }, { id: 'sal', k: 'ent', n: 'Sala' },
      { id: 'f1', k: 'att', n: 'codice' }, { id: 'f2', k: 'att', n: 'titolo' }, { id: 'f3', k: 'att', n: 'durata' },
      { id: 's1', k: 'att', n: 'numero' }, { id: 's2', k: 'att', n: 'posti' }, { id: 'p1', k: 'att', n: 'data' }, { id: 'p2', k: 'att', n: 'ora' }],
    sol: { archi: [['f1', 'fil'], ['f2', 'fil'], ['f3', 'fil'], ['s1', 'sal'], ['s2', 'sal'], ['p1', 'pro'], ['p2', 'pro'], ['fil', 'pro', '(0,N)'], ['sal', 'pro', '(0,N)']], chiavi: ['f1', 's1'] },
    pos: { fil: [210, 250], pro: [420, 250], sal: [630, 250], f1: [100, 150], f2: [180, 130], f3: [260, 150], s1: [580, 150], s2: [680, 150], p1: [380, 370], p2: [460, 370] },
    y: 'Data e ora sono della proiezione, cioè dell\'associazione. Molti a molti: nel modello logico diventa la tabella proiezioni(film, sala, data, ora).' },
  { nome: 'L\'azienda',
    t: '<p>Un\'azienda registra i <b>dipendenti</b> (matricola, nome, cognome, stipendio) e i <b>reparti</b> (codice, nome).</p><p>Ogni dipendente <b>lavora in</b> un solo reparto e ogni reparto ha almeno un dipendente. Inoltre ogni reparto è <b>diretto</b> da uno dei dipendenti; un dipendente dirige al massimo un reparto.</p>',
    pezzi: [{ id: 'dip', k: 'ent', n: 'Dipendente' }, { id: 'lav', k: 'rel', n: 'Lavora in' }, { id: 'dir', k: 'rel', n: 'Dirige' }, { id: 'rep', k: 'ent', n: 'Reparto' },
      { id: 'd1', k: 'att', n: 'matricola' }, { id: 'd2', k: 'att', n: 'nome' }, { id: 'd3', k: 'att', n: 'cognome' }, { id: 'd4', k: 'att', n: 'stipendio' },
      { id: 'r1', k: 'att', n: 'codice' }, { id: 'r2', k: 'att', n: 'nome' }],
    sol: { archi: [['d1', 'dip'], ['d2', 'dip'], ['d3', 'dip'], ['d4', 'dip'], ['r1', 'rep'], ['r2', 'rep'],
      ['dip', 'lav', '(1,1)'], ['rep', 'lav', '(1,N)'], ['dip', 'dir', '(0,1)'], ['rep', 'dir', '(1,1)']], chiavi: ['d1', 'r1'] },
    pos: { dip: [200, 250], lav: [420, 160], dir: [420, 340], rep: [640, 250], d1: [70, 160], d2: [140, 130], d3: [80, 360], d4: [160, 380], r1: [690, 150], r2: [700, 360] },
    y: 'Tra le stesse due entità ci possono essere due associazioni diverse: una dice dove lavora il dipendente, l\'altra chi dirige il reparto.' }
];

/* ---------- dallo schema ER alle tabelle ----------
   ogni caso: [entità A, cardinalità di A, associazione, cardinalità di B, entità B, tabella di A, tabella di B, colonne di A, colonne di B, colonne dell'associazione] */
const TR_CASI = [
  ['Studente', '(0,1)', 'Frequenta', '(0,N)', 'Classe', 'studenti', 'classi', 'id, nome, cognome', 'id, nome', ''],
  ['Voto', '(1,1)', 'Riceve', '(0,N)', 'Studente', 'voti', 'studenti', 'id, valore, data', 'id, nome, cognome', ''],
  ['Libro', '(1,N)', 'Scrive', '(1,N)', 'Autore', 'libri', 'autori', 'isbn, titolo, anno', 'id, nome, cognome', ''],
  ['Ordine', '(1,N)', 'Contiene', '(0,N)', 'Prodotto', 'ordini', 'prodotti', 'id, data', 'id, nome, prezzo', 'quantita'],
  ['Cittadino', '(0,1)', 'Possiede', '(1,1)', 'Carta d\'identità', 'cittadini', 'carte', 'codice_fiscale, nome, cognome', 'numero, scadenza', ''],
  ['Squadra', '(1,N)', 'Gioca in', '(1,1)', 'Giocatore', 'squadre', 'giocatori', 'nome, citta', 'codice, nome, ruolo', ''],
  ['Film', '(0,N)', 'Proiezione', '(0,N)', 'Sala', 'film', 'sale', 'codice, titolo, durata', 'numero, posti', 'data, ora'],
  ['Dipendente', '(1,1)', 'Lavora in', '(1,N)', 'Reparto', 'dipendenti', 'reparti', 'matricola, nome, stipendio', 'codice, nome', ''],
  ['Cliente', '(0,N)', 'Effettua', '(1,1)', 'Ordine', 'clienti', 'ordini', 'id, nome, citta', 'id, data', ''],
  ['Studente', '(0,N)', 'Partecipa', '(0,N)', 'Corso', 'studenti', 'corsi', 'id, nome, cognome', 'codice, titolo', 'voto_finale']
];
function traduciLab(el, label = 'Dallo schema alle tabelle') {
  const st = stat(label); let mazzo = [], C, primo, fatto;
  el.innerHTML = `<div class="card trlab">${turn()}<div class="row"><button class="btn sec" data-t="n">Altra associazione</button></div>
   <svg class="tr-er" viewBox="0 0 640 150" role="img" aria-label="L'associazione nello schema ER"></svg>
   <p class="q">Come diventa questa associazione nel modello logico?</p><div class="tr-ops"></div><p class="msg"></p><div class="tr-tab"></div><div class="stat"></div></div>`;
  const c = el.querySelector('.trlab'), q = x => c.querySelector(x), up = () => { q('.stat').textContent = `Risposte giuste al primo colpo: ${st.ok} su ${st.tot}`; };
  const max = s => s.slice(-2, -1), pk = s => s.split(', ')[0], fkNome = (ent, cols) => ent.toLowerCase().split(/[^a-zà-ù]+/)[0] + '_' + pk(cols);
  function giusta() {
    const [, ca, , cb] = C;
    if (max(ca) === 'N' && max(cb) === 'N') return ['t'];
    if (max(ca) === '1' && max(cb) === '1') return ['a', 'b'];
    return max(ca) === '1' ? ['a'] : ['b'];
  }
  function tabelle(scelta) {
    const [A, , R, , B, tA, tB, cA, cB, cR] = C, u = cols => cols.split(', ').map((x, i) => i ? x : `<u>${x}</u>`).join(', ');
    const fA = fkNome(B, cB), fB = fkNome(A, cA);
    if (scelta === 't') { const tR = R.toLowerCase().replace(/ /g, '_'); return [`${tA}(${u(cA)})`, `${tB}(${u(cB)})`, `${tR}(<u>${fB}</u> → ${tA}, <u>${fA}</u> → ${tB}${cR ? ', ' + cR : ''})`]; }
    if (scelta === 'a') return [`${tA}(${u(cA)}, <b>${fA}</b> → ${tB}${cR ? ', ' + cR : ''})`, `${tB}(${u(cB)})`];
    return [`${tA}(${u(cA)})`, `${tB}(${u(cB)}, <b>${fB}</b> → ${tA}${cR ? ', ' + cR : ''})`];
  }
  function disegna() {
    const [A, ca, R, cb, B] = C, box = (x, t) => `<rect x="${x - 75}" y="55" width="150" height="44" rx="4" class="tr-ent"/><text x="${x}" y="82">${escH(t)}</text>`;
    q('.tr-er').innerHTML = `<line x1="95" y1="77" x2="545" y2="77" class="tr-lin"/>${box(95, A)}${box(545, B)}<polygon points="320,45 395,77 320,109 245,77" class="tr-rel"/><text x="320" y="82">${escH(R)}</text>
     <text x="200" y="66" class="tr-card">${ca}</text><text x="440" y="66" class="tr-card">${cb}</text>`;
  }
  function nuovo() {
    if (!mazzo.length) mazzo = shuffle(TR_CASI.slice()); C = mazzo.pop(); primo = true; fatto = false;
    const [A, , , , B, tA, tB] = C;
    disegna();
    q('.tr-ops').innerHTML = [['a', `Una chiave esterna nella tabella <b>${tA}</b> (verso ${tB})`], ['b', `Una chiave esterna nella tabella <b>${tB}</b> (verso ${tA})`], ['t', 'Una <b>tabella in più</b> con le due chiavi esterne']]
      .map(([k, t]) => `<button class="tr-op" data-o="${k}">${t}</button>`).join('');
    q('.msg').textContent = ''; q('.tr-tab').innerHTML = '';
  }
  c.addEventListener('click', e => {
    if (e.target.closest('[data-t=n]')) return nuovo();
    const b = e.target.closest('.tr-op'); if (!b || fatto) return;
    const ok = giusta().includes(b.dataset.o), m = q('.msg'), [, ca, , cb] = C;
    if (primo) { st.tot++; if (ok) st.ok++; primo = false; up(); }
    if (!ok) { b.classList.add('no'); m.textContent = 'No: guardate le cardinalità massime. Chi ha 1 riceve la chiave esterna; se tutte e due sono N serve una tabella in più.'; m.style.color = 'var(--ko)'; return; }
    fatto = true; b.classList.add('ok'); c.querySelectorAll('.tr-op').forEach(x => { if (x !== b) x.disabled = true; });
    const perche = max(ca) === 'N' && max(cb) === 'N' ? 'Tutte e due le cardinalità massime sono N (molti a molti): serve una tabella in più, con le due chiavi esterne che insieme fanno la chiave primaria.'
      : max(ca) === '1' && max(cb) === '1' ? 'Uno a uno: la chiave esterna può andare da una parte o dall\'altra; di solito si mette dalla parte di chi partecipa sempre (cardinalità minima 1).'
        : `Uno a molti: la chiave esterna va dalla parte della cardinalità massima 1 (${max(ca) === '1' ? C[0] : C[4]}), perché ogni sua riga punta a una sola riga dell'altra tabella.`;
    m.textContent = `Esatto! ${perche}`; m.style.color = 'var(--ok)';
    q('.tr-tab').innerHTML = `<div class="tr-tit">Le tabelle</div>${tabelle(b.dataset.o).map(t => `<code>${t}</code>`).join('')}`;
  });
  up(); nuovo();
}

/* ---------- che cosa restituisce la query? ---------- */
function prevediSql() {
  const cat = pick(['Periferiche', 'Monitor', 'Archiviazione', 'Audio']), citta = pick(['Milano', 'Roma', 'Torino', 'Napoli']), soglia = pick([20, 50, 80, 100, 150]);
  const casi = [
    [`SELECT nome, prezzo\nFROM prodotti\nWHERE prezzo < ${soglia}`, 'r', ['prodotti']],
    [`SELECT nome\nFROM prodotti\nWHERE categoria = '${cat}'`, 'r', ['prodotti']],
    [`SELECT cognome\nFROM clienti\nWHERE citta = '${citta}'`, 'r', ['clienti']],
    [`SELECT COUNT(*)\nFROM prodotti\nWHERE scorta < ${pick([5, 10, 20])}`, 'v', ['prodotti']],
    [`SELECT MAX(prezzo)\nFROM prodotti\nWHERE categoria = '${cat}'`, 'v', ['prodotti']],
    [`SELECT SUM(quantita)\nFROM righe\nWHERE ordine_id = ${rnd(1, 7)}`, 'v', ['righe']],
    [`SELECT DISTINCT citta\nFROM clienti`, 'r', ['clienti']],
    [`SELECT categoria, COUNT(*)\nFROM prodotti\nGROUP BY categoria`, 'r', ['prodotti']],
    [`SELECT o.id, c.cognome\nFROM ordini o JOIN clienti c ON o.cliente_id = c.id\nWHERE c.citta = '${pick(['Milano', 'Roma'])}'`, 'r', ['ordini', 'clienti']],
    [`SELECT nome\nFROM prodotti\nWHERE prezzo BETWEEN ${pick([10, 20, 30])} AND ${pick([50, 90, 150])}`, 'r', ['prodotti']]
  ];
  const [sql, tipo, tab] = pick(casi), db = sqlCopia(SQL_NEGOZIO), r = sqlEsegui(db, sql)[0];
  const vista = tab.map(t => `<div class="sq-cap">${t}</div>${sqlTabellaHTML({ cols: db[t].cols, righe: db[t].righe })}`).join('');
  const val = r.righe.length ? r.righe[0][0] : null;
  return {
    q: `<pre class="pv-sql">${escH(sql)}</pre><details class="pv-tab"><summary>Le tabelle</summary>${vista}</details>`,
    fields: tipo === 'r' ? [{ label: 'Quante righe restituisce?', kind: 'num', exp: r.righe.length, tol: 0 }]
      : [{ label: 'Che valore restituisce?', kind: val === null ? 'str' : 'num', exp: val === null ? 'NULL' : Math.round(val * 100) / 100, tol: 0.001 }],
    sol: `<div class="sq-cap">Il risultato</div>${sqlTabellaHTML(r)}`, sl: 'Il risultato'
  };
}

/* ---------- le sfide delle query ---------- */
const SQ5_INTERROGAZIONI = [
  { nome: 'Tutti i prodotti', t: 'Mostrate <b>tutte le colonne</b> della tabella <code>prodotti</code>.', sol: 'SELECT * FROM prodotti', inizio: 'SELECT ', vista: 'prodotti' },
  { nome: 'Nome e prezzo', t: 'Di ogni prodotto mostrate solo <b>nome e prezzo</b>.', sol: 'SELECT nome, prezzo FROM prodotti', vista: 'prodotti' },
  { nome: 'Sotto i 50 euro', t: 'Nome e prezzo dei prodotti che costano <b>meno di 50 euro</b>.', sol: 'SELECT nome, prezzo FROM prodotti WHERE prezzo < 50', vista: 'prodotti' },
  { nome: 'Esauriti', t: 'Il nome dei prodotti <b>esauriti</b> (scorta uguale a zero).', sol: 'SELECT nome FROM prodotti WHERE scorta = 0', vista: 'prodotti' },
  { nome: 'Dal più caro', t: 'Nome e prezzo di tutti i prodotti, <b>dal più caro al più economico</b>.', sol: 'SELECT nome, prezzo FROM prodotti ORDER BY prezzo DESC', vista: 'prodotti', y: 'DESC vuol dire in ordine decrescente.' },
  { nome: 'I tre più economici', t: 'Nome e prezzo dei <b>tre prodotti più economici</b>.', sol: 'SELECT nome, prezzo FROM prodotti ORDER BY prezzo LIMIT 3', vista: 'prodotti', y: 'Prima si ordina, poi LIMIT tiene solo le prime righe.' },
  { nome: 'Due categorie', t: 'Nome e categoria dei prodotti delle categorie <b>Periferiche</b> o <b>Audio</b>. Provate con IN.', sol: "SELECT nome, categoria FROM prodotti WHERE categoria IN ('Periferiche', 'Audio')", vista: 'prodotti', y: 'IN (...) è un modo corto per scrivere tante condizioni unite da OR.' },
  { nome: 'Tutti i monitor', t: 'Nome e prezzo dei prodotti che hanno la parola <b>Monitor</b> nel nome.', sol: "SELECT nome, prezzo FROM prodotti WHERE nome LIKE '%Monitor%'", vista: 'prodotti', y: 'Con % prima e dopo, la parola può stare in qualunque punto del nome.' },
  { nome: 'Fra 20 e 100 euro', t: 'Nome e prezzo dei prodotti che costano <b>da 20 a 100 euro</b> (estremi compresi), dal meno caro.', sol: 'SELECT nome, prezzo FROM prodotti WHERE prezzo BETWEEN 20 AND 100 ORDER BY prezzo', vista: 'prodotti' },
  { nome: 'Clienti di Milano', t: 'Nome e cognome dei clienti di <b>Milano</b>, in ordine di cognome.', sol: "SELECT nome, cognome FROM clienti WHERE citta = 'Milano' ORDER BY cognome", vista: 'clienti' },
  { nome: 'Le città', t: 'L\'elenco delle <b>città</b> dei clienti, <b>senza ripetizioni</b>.', sol: 'SELECT DISTINCT citta FROM clienti', vista: 'clienti', y: 'DISTINCT toglie le righe uguali.' },
  { nome: 'Quanti prodotti', t: '<b>Quanti prodotti</b> ci sono a catalogo?', sol: 'SELECT COUNT(*) FROM prodotti', vista: 'prodotti' },
  { nome: 'Il prezzo medio', t: 'Il <b>prezzo medio</b> dei prodotti.', sol: 'SELECT AVG(prezzo) FROM prodotti', vista: 'prodotti' },
  { nome: 'Il più e il meno caro', t: 'In una sola query: il <b>prezzo più basso</b> e il <b>prezzo più alto</b>.', sol: 'SELECT MIN(prezzo), MAX(prezzo) FROM prodotti', vista: 'prodotti' },
  { nome: 'Il valore del magazzino', t: 'Il <b>valore della merce in magazzino</b>: la somma di prezzo per scorta su tutti i prodotti.', sol: 'SELECT SUM(prezzo * scorta) FROM prodotti', vista: 'prodotti', y: 'Dentro SUM si può mettere un\'espressione: viene calcolata riga per riga e poi sommata.' },
  { nome: 'Prodotti per categoria', t: 'Per ogni categoria: il <b>nome della categoria</b> e <b>quanti prodotti</b> ha.', sol: 'SELECT categoria, COUNT(*) FROM prodotti GROUP BY categoria', vista: 'prodotti' },
  { nome: 'Le categorie grandi', t: 'Le categorie con <b>almeno due prodotti</b>, con il loro numero di prodotti.', sol: 'SELECT categoria, COUNT(*) FROM prodotti GROUP BY categoria HAVING COUNT(*) >= 2', vista: 'prodotti', y: 'HAVING filtra i gruppi dopo il conteggio; WHERE non potrebbe, perché lavora riga per riga.' }
];
const SQ5_JOIN = [
  { nome: 'Ordini e clienti', t: 'Per ogni ordine: <b>id dell\'ordine, data e cognome del cliente</b>.', sol: 'SELECT o.id, o.data, c.cognome FROM ordini o JOIN clienti c ON o.cliente_id = c.id', vista: 'ordini', y: 'La condizione ON collega la chiave esterna cliente_id alla chiave primaria id.' },
  { nome: 'Gli ordini di Anna', t: 'Id e data degli ordini della cliente <b>Anna Conti</b>, cercandola per cognome.', sol: "SELECT o.id, o.data FROM ordini o JOIN clienti c ON o.cliente_id = c.id WHERE c.cognome = 'Conti'", vista: 'ordini' },
  { nome: 'Le righe con il prodotto', t: 'Per ogni riga d\'ordine: <b>id dell\'ordine, nome del prodotto e quantità</b>.', sol: 'SELECT r.ordine_id, p.nome, r.quantita FROM righe r JOIN prodotti p ON r.prodotto_id = p.id', vista: 'righe' },
  { nome: 'Il totale di ogni ordine', t: 'Per ogni ordine: <b>l\'id e il totale</b> (somma di quantità per prezzo).', sol: 'SELECT r.ordine_id, SUM(r.quantita * p.prezzo) AS totale FROM righe r JOIN prodotti p ON r.prodotto_id = p.id GROUP BY r.ordine_id', vista: 'righe', y: 'Prima la JOIN porta il prezzo accanto alla quantità, poi GROUP BY somma ordine per ordine.' },
  { nome: 'Quanti ordini a testa', t: 'Per ogni cliente che ha ordinato: <b>cognome e numero di ordini</b>.', sol: 'SELECT c.cognome, COUNT(*) FROM clienti c JOIN ordini o ON o.cliente_id = c.id GROUP BY c.id, c.cognome', vista: 'ordini' },
  { nome: 'Chi non ha mai ordinato', t: 'Nome e cognome dei clienti che <b>non hanno mai fatto un ordine</b>. Suggerimento: LEFT JOIN e IS NULL.', sol: 'SELECT c.nome, c.cognome FROM clienti c LEFT JOIN ordini o ON o.cliente_id = c.id WHERE o.id IS NULL', vista: 'clienti', y: 'LEFT JOIN tiene anche i clienti senza ordini, con le colonne dell\'ordine a NULL.' },
  { nome: 'I clienti che spendono di più', t: 'Per ogni cliente che ha ordinato: <b>cognome e spesa totale</b>, dalla spesa più alta. Servono tre tabelle.', sol: 'SELECT c.cognome, SUM(r.quantita * p.prezzo) AS spesa FROM clienti c JOIN ordini o ON o.cliente_id = c.id JOIN righe r ON r.ordine_id = o.id JOIN prodotti p ON r.prodotto_id = p.id GROUP BY c.id, c.cognome ORDER BY spesa DESC', vista: 'righe' },
  { nome: 'Mai venduti', t: 'Il nome dei prodotti che <b>non sono mai stati ordinati</b>. Provate con NOT IN e una sottoquery.', sol: 'SELECT nome FROM prodotti WHERE id NOT IN (SELECT prodotto_id FROM righe)', vista: 'prodotti', y: 'La sottoquery restituisce gli id dei prodotti venduti; NOT IN tiene gli altri.' },
  { nome: 'Sopra la media', t: 'Nome e prezzo dei prodotti che costano <b>più del prezzo medio</b>.', sol: 'SELECT nome, prezzo FROM prodotti WHERE prezzo > (SELECT AVG(prezzo) FROM prodotti)', vista: 'prodotti', y: 'La sottoquery tra parentesi restituisce un solo valore, la media, che si usa nel confronto.' },
  { nome: 'Chi ha comprato un monitor', t: 'Nome e cognome dei clienti che hanno comprato <b>almeno un monitor</b> (categoria Monitor), senza ripetizioni.', sol: "SELECT DISTINCT c.nome, c.cognome FROM clienti c JOIN ordini o ON o.cliente_id = c.id JOIN righe r ON r.ordine_id = o.id JOIN prodotti p ON r.prodotto_id = p.id WHERE p.categoria = 'Monitor'", vista: 'prodotti' }
];
const SQ5_MODIFICHE = [
  { nome: 'Un cliente nuovo', t: 'Inserite la cliente <b>Giulia Rinaldi</b> di <b>Bologna</b>. L\'id lo sceglie il database.', sol: "INSERT INTO clienti (nome, cognome, citta) VALUES ('Giulia', 'Rinaldi', 'Bologna')", y: 'Le colonne e i valori si corrispondono nell\'ordine.' },
  { nome: 'Un prodotto nuovo', t: 'Inserite il prodotto <b>Tappetino per mouse</b>, categoria <b>Periferiche</b>, prezzo <b>7.90</b>, scorta <b>60</b>.', sol: "INSERT INTO prodotti (nome, categoria, prezzo, scorta) VALUES ('Tappetino per mouse', 'Periferiche', 7.9, 60)", y: 'Nei numeri decimali si usa il punto, non la virgola.' },
  { nome: 'Arrivano le cuffie', t: 'Sono arrivate <b>20 cuffie</b> (prodotto con id 6): aggiornate la scorta.', sol: 'UPDATE prodotti SET scorta = scorta + 20 WHERE id = 6', vista: 'prodotti', y: 'A destra dell\'uguale si può usare il valore vecchio: scorta + 20.' },
  { nome: 'I monitor aumentano', t: 'Tutti i prodotti della categoria <b>Monitor</b> aumentano del <b>10%</b>.', sol: "UPDATE prodotti SET prezzo = prezzo * 1.1 WHERE categoria = 'Monitor'", vista: 'prodotti', y: 'Moltiplicare per 1.1 vuol dire aggiungere il 10%.' },
  { nome: 'Un cliente cambia città', t: 'Dario Moretti (id 4) si trasferisce a <b>Firenze</b>.', sol: "UPDATE clienti SET citta = 'Firenze' WHERE id = 4", vista: 'clienti', y: 'Senza WHERE avreste spostato a Firenze tutti i clienti.' },
  { nome: 'Via le righe dell\'ordine 7', t: 'Il cliente ha annullato l\'ordine 7: cancellate <b>le sue righe</b>.', sol: 'DELETE FROM righe WHERE ordine_id = 7', vista: 'righe' },
  { nome: 'Via l\'ordine 7', t: 'Ora cancellate anche <b>l\'ordine 7</b>. Provate prima a cancellarlo senza togliere le righe: il vincolo di chiave esterna lo impedisce.', sol: 'DELETE FROM righe WHERE ordine_id = 7; DELETE FROM ordini WHERE id = 7', vista: 'ordini', y: 'Prima i figli (le righe), poi il padre (l\'ordine): altrimenti le righe punterebbero a un ordine che non esiste più.' },
  { nome: 'Un ordine nuovo', t: 'Fabio Lombardi (id 6) ordina <b>2 chiavette USB</b> (prodotto 4) in data <b>2026-12-09</b>: inserite l\'ordine (avrà id 8) e la sua riga.', sol: "INSERT INTO ordini (cliente_id, data) VALUES (6, '2026-12-09'); INSERT INTO righe (ordine_id, prodotto_id, quantita) VALUES (8, 4, 2)", vista: 'ordini', y: 'Due istruzioni separate dal punto e virgola: prima l\'ordine, poi la riga che lo usa.' }
];
