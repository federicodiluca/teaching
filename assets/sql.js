/* sql: un motore SQL piccolo, scritto da noi (niente librerie), per le attività tg-act. Va caricato dopo assets/giochi.js.
   Capisce:
   - SELECT [DISTINCT] colonne | * | t.* FROM t [alias] [INNER | LEFT | RIGHT] JOIN t2 [alias] ON ... (anche FROM a, b)
     WHERE ... GROUP BY ... HAVING ... ORDER BY ... [ASC | DESC] LIMIT n [OFFSET m], con alias (AS) e sottoquery
     (IN (SELECT ...) e (SELECT ...) che restituisce un valore, anche correlate)
   - espressioni: = <> != < > <= >=, AND OR NOT, + - * / %, LIKE, IN (...), BETWEEN ... AND ..., IS [NOT] NULL
   - funzioni: COUNT SUM AVG MIN MAX (anche con DISTINCT), UPPER LOWER LENGTH ROUND CONCAT YEAR MONTH ABS IFNULL COALESCE
   - INSERT INTO t [(colonne)] VALUES (...), (...); UPDATE t SET c = ... [WHERE ...]; DELETE FROM t [WHERE ...]
   - più istruzioni separate da punto e virgola; commenti con --, # e barra asterisco
   Come MySQL: i confronti tra stringhe non guardano maiuscole e minuscole, NULL si confronta solo con IS NULL,
   con GROUP BY ogni colonna della SELECT deve stare nel GROUP BY o dentro una funzione come COUNT.
   Gli errori sono in italiano e dicono dove guardare (err.pos è la posizione nel testo).

   Il database è un oggetto { nome: { cols: [...], righe: [[...], ...], pk: 'id', fk: { colonna: ['tabella', 'colonna'] } } }:
   pk dà la chiave primaria (se in INSERT manca o è NULL vale la più alta + 1), fk i vincoli di chiave esterna.
   - sqlEsegui(db, testo) esegue e modifica db; restituisce l'elenco dei risultati, uno per istruzione:
     { cols, righe } per una SELECT, { msg, tab, n } per le altre.
   - sqlLab(el, { db, sfide }, etichetta): il laboratorio SQL dal vivo. Ogni sfida è { nome, t (consegna), sol (query giusta) }:
     una SELECT si controlla confrontando il risultato con quello della soluzione (l'ordine conta solo se la soluzione
     ha ORDER BY), un INSERT, UPDATE o DELETE confrontando le tabelle dopo la modifica.
   - SQL_SCUOLA: un database d'esempio (classi, studenti, voti) con nomi inventati.
   Gli stili sono in assets/giochi.css (sezione "sql"). */

const SQL_KW = new Set('SELECT DISTINCT FROM WHERE AND OR NOT JOIN INNER LEFT RIGHT OUTER ON GROUP BY ORDER ASC DESC HAVING AS LIMIT OFFSET IN BETWEEN LIKE IS NULL INSERT INTO VALUES UPDATE SET DELETE TRUE FALSE'.split(' '));
const SQL_AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
const SQL_FN = { COUNT: [1, 1], SUM: [1, 1], AVG: [1, 1], MIN: [1, 1], MAX: [1, 1], UPPER: [1, 1], LOWER: [1, 1], LENGTH: [1, 1], ROUND: [1, 2],
  CONCAT: [1, 20], YEAR: [1, 1], MONTH: [1, 1], ABS: [1, 1], IFNULL: [2, 2], COALESCE: [1, 20] };
function sqlErr(m, pos) { const e = new Error(m); e.sql = true; e.pos = pos; return e; }

/* ---------- dal testo ai pezzi ---------- */
function sqlTok(s) {
  const T = []; let i = 0;
  while (i < s.length) {
    const ch = s[i], p = i;
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '#' || s.startsWith('--', i)) { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2); if (j < 0) throw sqlErr('il commento /* non è chiuso da */', i); i = j + 2; continue; }
    if (ch === "'" || ch === '"') {
      let v = ''; i++;
      for (;;) {
        if (i >= s.length) throw sqlErr(`la stringa non è chiusa: manca la virgoletta ${ch} finale`, p);
        if (s[i] === ch && s[i + 1] === ch) { v += ch; i += 2; continue; }
        if (s[i] === ch) { i++; break; }
        if (s[i] === '\\' && i + 1 < s.length) { v += s[i + 1]; i += 2; continue; }
        v += s[i++];
      }
      T.push({ t: 'str', v, p, e: i }); continue;
    }
    if (/\d/.test(ch)) { const m = s.slice(i).match(/^\d+(\.\d+)?/)[0]; i += m.length; T.push({ t: 'num', v: +m, p, e: i }); continue; }
    if (/[A-Za-z_À-ÿ]/.test(ch)) {
      const m = s.slice(i).match(/^[\wÀ-ÿ]+/)[0]; i += m.length; const u = m.toUpperCase();
      T.push(SQL_KW.has(u) ? { t: 'kw', v: u, p, e: i } : { t: 'id', v: m, p, e: i }); continue;
    }
    if (ch === '`') { const j = s.indexOf('`', i + 1); if (j < 0) throw sqlErr('manca l\'apice inverso ` di chiusura', i); T.push({ t: 'id', v: s.slice(i + 1, j), p, e: j + 1 }); i = j + 1; continue; }
    const due = s.substr(i, 2);
    if (['<>', '!=', '<=', '>='].includes(due)) { i += 2; T.push({ t: 'op', v: due === '!=' ? '<>' : due, p, e: i }); continue; }
    if ('=<>+-*/%(),.;'.includes(ch)) { i++; T.push({ t: 'op', v: ch, p, e: i }); continue; }
    if (ch === '’' || ch === '‘') throw sqlErr('questo è un apostrofo tipografico: per le stringhe serve la virgoletta dritta \'', i);
    throw sqlErr(`simbolo inatteso «${ch}»`, i);
  }
  return T;
}

/* ---------- dai pezzi all'albero ---------- */
function sqlParse(src) {
  const T = sqlTok(src); let p = 0;
  const FINE = { t: 'fine', v: '', p: src.length, e: src.length };
  const pk = (o = 0) => T[p + o] || FINE;
  const is = (v, o) => { const x = pk(o); return (x.t === 'kw' || x.t === 'op') && x.v === v; };
  const acc = v => { if (is(v)) { p++; return true; } return false; };
  const vedi = x => x.t === 'fine' ? 'la fine della query' : `«${src.slice(x.p, x.e)}»`;
  const exp = (v, dove) => { if (!acc(v)) throw sqlErr(`manca ${v === '(' || v === ')' ? 'la parentesi ' + v : v}${dove ? ' ' + dove : ''}: ho trovato ${vedi(pk())}`, pk().p); };
  const nome = cosa => { const x = pk(); if (x.t !== 'id') throw sqlErr(`qui serve ${cosa}: ho trovato ${vedi(x)}${x.t === 'kw' ? ' (è una parola riservata di SQL)' : ''}`, x.p); p++; return x.v; };
  const lista = f => { const l = [f()]; while (acc(',')) l.push(f()); return l; };
  const intero = () => { const x = pk(); if (x.t !== 'num' || !Number.isInteger(x.v)) throw sqlErr(`qui serve un numero intero: ho trovato ${vedi(x)}`, x.p); p++; return x.v; };
  const tab = () => { const x = pk(), t = nome('il nome di una tabella'); let alias = t; if (acc('AS')) alias = nome('un alias'); else if (pk().t === 'id') alias = nome(); return { t, alias, p: x.p }; };

  const expr = () => or();
  const or = () => { let a = and(); while (acc('OR')) a = { k: 'bin', op: 'OR', a, b: and() }; return a; };
  const and = () => { let a = not(); while (acc('AND')) a = { k: 'bin', op: 'AND', a, b: not() }; return a; };
  const not = () => acc('NOT') ? { k: 'not', a: not() } : cmp();
  const cmp = () => {
    let a = add();
    for (;;) {
      const x = pk();
      if (x.t === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(x.v)) { p++; if (x.v === '=' && is('=')) throw sqlErr('in SQL l\'uguale è uno solo: = e non ==', pk().p); a = { k: 'bin', op: x.v, a, b: add() }; continue; }
      if (is('IS')) { p++; const n = acc('NOT'); exp('NULL', 'dopo IS'); a = { k: 'isnull', a, not: n }; continue; }
      let neg = false;
      if (is('NOT') && (is('IN', 1) || is('LIKE', 1) || is('BETWEEN', 1))) { p++; neg = true; }
      if (acc('IN')) {
        const q = pk().p; exp('(', 'dopo IN');
        if (is('SELECT')) { a = { k: 'in', a, sub: select(), not: neg, p: q }; } else a = { k: 'in', a, l: lista(expr), not: neg };
        exp(')', 'alla fine della lista di IN'); continue;
      }
      if (acc('LIKE')) { a = { k: 'like', a, b: add(), not: neg }; continue; }
      if (acc('BETWEEN')) { const lo = add(); exp('AND', 'in BETWEEN ... AND ...'); a = { k: 'between', a, lo, hi: add(), not: neg }; continue; }
      return a;
    }
  };
  const add = () => { let a = mul(); while (is('+') || is('-')) { const op = T[p++].v; a = { k: 'bin', op, a, b: mul() }; } return a; };
  const mul = () => { let a = un(); while (is('*') || is('/') || is('%')) { const op = T[p++].v; a = { k: 'bin', op, a, b: un() }; } return a; };
  const un = () => { if (acc('-')) return { k: 'neg', a: un() }; acc('+'); return prim(); };
  const prim = () => {
    const x = pk();
    if (x.t === 'num' || x.t === 'str') { p++; return { k: 'val', v: x.v }; }
    if (is('NULL')) { p++; return { k: 'val', v: null }; }
    if (is('TRUE') || is('FALSE')) { p++; return { k: 'val', v: x.v === 'TRUE' ? 1 : 0 }; }
    if (acc('(')) {
      if (is('SELECT')) { const q = select(); exp(')', 'per chiudere la sottoquery'); return { k: 'sub', q, p: x.p }; }
      const e = expr(); exp(')', 'per chiudere la parentesi'); return e;
    }
    if (x.t === 'id') {
      p++;
      if (is('(')) {
        p++; const n = x.v.toUpperCase();
        if (!SQL_FN[n]) throw sqlErr(`la funzione «${x.v}» non la conosco (conosco ${Object.keys(SQL_FN).join(', ')})`, x.p);
        const f = { k: 'fn', n, args: [], p: x.p };
        if (is('*')) { if (n !== 'COUNT') throw sqlErr(`l'asterisco va solo in COUNT(*), non in ${n}`, pk().p); p++; f.star = true; }
        else if (!is(')')) { f.distinct = acc('DISTINCT'); f.args = lista(expr); }
        exp(')', `per chiudere ${n}(`);
        const [mn, mx] = SQL_FN[n], k = f.star ? 1 : f.args.length;
        if (k < mn || k > mx) throw sqlErr(`${n} vuole ${mn === mx ? mn : 'da ' + mn + ' a ' + mx} ${mx === 1 ? 'argomento' : 'argomenti'}`, x.p);
        return f;
      }
      if (acc('.')) { const c = nome('il nome di una colonna dopo il punto'); return { k: 'col', t: x.v, c, p: x.p }; }
      return { k: 'col', c: x.v, p: x.p };
    }
    if (x.t === 'fine') throw sqlErr('la query finisce troppo presto: manca qualcosa', x.p);
    if (x.t === 'kw') throw sqlErr(`qui serve un valore o una colonna, invece c'è la parola ${x.v}${['FROM', 'WHERE', 'ORDER', 'GROUP'].includes(x.v) ? ' (c\'è una virgola di troppo prima?)' : ''}`, x.p);
    throw sqlErr(`non mi aspettavo ${vedi(x)} qui`, x.p);
  };

  function select() {
    const s = { k: 'select', cols: [], joins: [], p: pk().p }; p++;
    s.distinct = acc('DISTINCT');
    do {
      if (is('*')) { p++; s.cols.push({ star: true }); continue; }
      if (pk().t === 'id' && is('.', 1) && is('*', 2)) { s.cols.push({ star: true, t: pk().v, p: pk().p }); p += 3; continue; }
      const a = pk().p, e = expr(), txt = src.slice(a, T[p - 1].e).replace(/\s+/g, ' ');
      let alias = null;
      if (acc('AS')) { const y = pk(); if (y.t === 'str') { p++; alias = y.v; } else alias = nome('un nome dopo AS'); }
      else if (pk().t === 'id') alias = nome();
      else if (pk().t === 'str') { alias = pk().v; p++; }
      s.cols.push({ e, txt, alias });
    } while (acc(','));
    if (acc('FROM')) {
      s.from = tab();
      for (;;) {
        let tipo = null;
        if (is('JOIN')) { p++; tipo = 'INNER'; }
        else if (is('INNER')) { p++; exp('JOIN', 'dopo INNER'); tipo = 'INNER'; }
        else if (is('LEFT')) { p++; acc('OUTER'); exp('JOIN', 'dopo LEFT'); tipo = 'LEFT'; }
        else if (is('RIGHT')) { p++; acc('OUTER'); exp('JOIN', 'dopo RIGHT'); tipo = 'RIGHT'; }
        else if (is(',')) { p++; s.joins.push({ tipo: 'CROSS', ...tab() }); continue; }
        else break;
        const t = tab(); exp('ON', `dopo JOIN ${t.t}`); s.joins.push({ tipo, ...t, on: expr() });
      }
    } else if (pk().t !== 'fine' && !is(';') && !is(')')) throw sqlErr(`dopo le colonne serve FROM: ho trovato ${vedi(pk())} (manca una virgola tra due colonne?)`, pk().p);
    if (acc('WHERE')) s.where = expr();
    if (is('GROUP')) { p++; exp('BY', 'dopo GROUP'); s.group = lista(expr); }
    if (acc('HAVING')) s.having = expr();
    if (is('ORDER')) { p++; exp('BY', 'dopo ORDER'); s.order = lista(() => { const e = expr(), desc = acc('DESC'); if (!desc) acc('ASC'); return { e, desc }; }); }
    if (acc('LIMIT')) { let a = intero(); if (acc(',')) { s.offset = a; a = intero(); } else if (acc('OFFSET')) s.offset = intero(); s.limit = a; }
    if (is('WHERE') || is('GROUP') || is('HAVING') || is('ORDER') || is('LIMIT')) throw sqlErr(`${pk().v} è fuori posto: l'ordine è FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT`, pk().p);
    return s;
  }
  function insert() {
    p++; exp('INTO', 'dopo INSERT'); const x = pk(), t = nome('il nome della tabella'); let cols = null;
    if (acc('(')) { cols = lista(() => nome('il nome di una colonna')); exp(')', 'dopo l\'elenco delle colonne'); }
    exp('VALUES', 'prima dei valori');
    const righe = lista(() => { exp('(', 'prima dei valori'); const l = lista(expr); exp(')', 'dopo i valori'); return l; });
    return { k: 'insert', t, p: x.p, cols, righe };
  }
  function update() {
    p++; const x = pk(), t = nome('il nome della tabella'); exp('SET', 'dopo il nome della tabella');
    const set = lista(() => { const y = pk(), c = nome('il nome di una colonna'); exp('=', `dopo ${c}`); return { c, e: expr(), p: y.p }; });
    return { k: 'update', t, p: x.p, set, where: acc('WHERE') ? expr() : null };
  }
  function del() {
    p++; exp('FROM', 'dopo DELETE'); const x = pk(), t = nome('il nome della tabella');
    return { k: 'delete', t, p: x.p, where: acc('WHERE') ? expr() : null };
  }

  const L = [];
  while (pk().t !== 'fine') {
    if (acc(';')) continue;
    const x = pk();
    if (is('SELECT')) L.push(select());
    else if (is('INSERT')) L.push(insert());
    else if (is('UPDATE')) L.push(update());
    else if (is('DELETE')) L.push(del());
    else throw sqlErr(`un'istruzione comincia con SELECT, INSERT, UPDATE o DELETE: ho trovato ${vedi(x)}`, x.p);
    if (pk().t !== 'fine' && !acc(';')) throw sqlErr(`non capisco ${vedi(pk())}: forse manca una virgola, una parola chiave o un punto e virgola prima`, pk().p);
  }
  if (!L.length) throw sqlErr('scrivete una query', 0);
  return L;
}

/* ---------- valori ---------- */
const sqlNum = v => typeof v === 'number' ? v : (parseFloat(v) || 0);
const sqlVero = v => v !== null && sqlNum(v) !== 0;
const sqlNumStr = v => typeof v === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(v);
function sqlCmp(a, b) {
  if (typeof a === 'number' || typeof b === 'number') { const x = sqlNum(a), y = sqlNum(b); return x < y ? -1 : x > y ? 1 : 0; }
  const x = String(a).toLowerCase(), y = String(b).toLowerCase(); return x < y ? -1 : x > y ? 1 : 0;
}
const sqlChiave = v => v === null ? '\u2205' : typeof v === 'number' || sqlNumStr(v) ? 'n' + Math.round(sqlNum(v) * 1e4) / 1e4 : 's' + String(v).toLowerCase();
function sqlMostra(v) { if (v === null) return 'NULL'; if (typeof v === 'number') return String(Math.round(v * 1e4) / 1e4); return String(v); }

function sqlTab(db, n, pos) {
  const k = Object.keys(db).find(x => x.toLowerCase() === String(n).toLowerCase());
  if (!k) throw sqlErr(`la tabella «${n}» non esiste (ci sono: ${Object.keys(db).join(', ')})`, pos);
  return [k, db[k]];
}
function sqlCol(e, c) {
  const nm = e.c.toLowerCase(), t = e.t && e.t.toLowerCase(), trovate = [];
  if (t && !c.env.some(s => s.a === t)) {
    if (c.outer) return sqlCol(e, c.outer);
    throw sqlErr(`«${e.t}» non è una tabella della FROM (si usa il nome della tabella o il suo alias)`, e.p);
  }
  for (const s of c.env) { if (t && s.a !== t) continue; const i = s.cols.findIndex(x => x.toLowerCase() === nm); if (i >= 0) trovate.push([s, i]); }
  if (trovate.length > 1) throw sqlErr(`la colonna «${e.c}» è ambigua: c'è in ${trovate.map(f => f[0].a).join(' e ')}; scrivete per esempio ${trovate[0][0].a}.${e.c}`, e.p);
  if (trovate.length) { const [s, i] = trovate[0]; return s.v ? s.v[i] : null; }
  if (!t && c.al && c.al[nm]) return sqlVal(c.al[nm], { ...c, al: null });
  if (c.outer) return sqlCol(e, c.outer);
  const tutte = c.env.flatMap(s => s.cols.map(x => (c.env.length > 1 ? s.a + '.' : '') + x));
  throw sqlErr(`colonna sconosciuta «${e.t ? e.t + '.' : ''}${e.c}»${tutte.length ? ' (ci sono: ' + tutte.join(', ') + ')' : ''}${/^[A-Za-zÀ-ÿ]+$/.test(e.c) && !t ? '; se è un testo va tra virgolette: \'' + e.c + '\'' : ''}`, e.p);
}
function sqlVal(e, c) {
  switch (e.k) {
    case 'val': return e.v;
    case 'col': return sqlCol(e, c);
    case 'neg': { const v = sqlVal(e.a, c); return v === null ? null : -sqlNum(v); }
    case 'not': { const v = sqlVal(e.a, c); return v === null ? null : sqlVero(v) ? 0 : 1; }
    case 'isnull': return (sqlVal(e.a, c) === null) !== e.not ? 1 : 0;
    case 'in': {
      const v = sqlVal(e.a, c); if (v === null) return null;
      let l;
      if (e.sub) { const r = sqlSelect(c.db, e.sub, c); if (r.cols.length !== 1) throw sqlErr('la sottoquery dentro IN deve restituire una sola colonna', e.p); l = r.righe.map(x => x[0]); }
      else l = e.l.map(x => sqlVal(x, c));
      return l.some(x => x !== null && sqlCmp(v, x) === 0) !== e.not ? 1 : 0;
    }
    case 'like': {
      const v = sqlVal(e.a, c), pt = sqlVal(e.b, c); if (v === null || pt === null) return null;
      const re = new RegExp('^' + String(pt).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '[\\s\\S]') + '$', 'i');
      return re.test(String(v)) !== e.not ? 1 : 0;
    }
    case 'between': {
      const v = sqlVal(e.a, c), lo = sqlVal(e.lo, c), hi = sqlVal(e.hi, c); if (v === null || lo === null || hi === null) return null;
      return (sqlCmp(v, lo) >= 0 && sqlCmp(v, hi) <= 0) !== e.not ? 1 : 0;
    }
    case 'sub': {
      const r = sqlSelect(c.db, e.q, c);
      if (r.cols.length !== 1) throw sqlErr('la sottoquery deve restituire una sola colonna', e.p);
      if (r.righe.length > 1) throw sqlErr(`la sottoquery restituisce ${r.righe.length} righe, ma qui ne serve una sola (si può usare IN)`, e.p);
      return r.righe.length ? r.righe[0][0] : null;
    }
    case 'fn': return sqlFn(e, c);
    case 'bin': {
      if (e.op === 'AND') { const a = sqlVal(e.a, c); if (a !== null && !sqlVero(a)) return 0; const b = sqlVal(e.b, c); if (b !== null && !sqlVero(b)) return 0; return a === null || b === null ? null : 1; }
      if (e.op === 'OR') { const a = sqlVal(e.a, c); if (sqlVero(a)) return 1; const b = sqlVal(e.b, c); if (sqlVero(b)) return 1; return a === null || b === null ? null : 0; }
      const a = sqlVal(e.a, c), b = sqlVal(e.b, c); if (a === null || b === null) return null;
      switch (e.op) {
        case '=': return sqlCmp(a, b) === 0 ? 1 : 0; case '<>': return sqlCmp(a, b) !== 0 ? 1 : 0;
        case '<': return sqlCmp(a, b) < 0 ? 1 : 0; case '>': return sqlCmp(a, b) > 0 ? 1 : 0;
        case '<=': return sqlCmp(a, b) <= 0 ? 1 : 0; case '>=': return sqlCmp(a, b) >= 0 ? 1 : 0;
        case '+': return sqlNum(a) + sqlNum(b); case '-': return sqlNum(a) - sqlNum(b); case '*': return sqlNum(a) * sqlNum(b);
        case '/': return sqlNum(b) === 0 ? null : sqlNum(a) / sqlNum(b); case '%': return sqlNum(b) === 0 ? null : sqlNum(a) % sqlNum(b);
      }
    }
  }
  throw sqlErr('espressione non valida', 0);
}
function sqlFn(e, c) {
  const n = e.n;
  if (SQL_AGG.has(n)) {
    if (!c.grp) throw sqlErr(`${n}() lavora su un gruppo di righe: si usa nella SELECT, in HAVING o in ORDER BY, non in WHERE (per filtrare sui gruppi c'è HAVING)`, e.p);
    if (e.star) return c.grp.length;
    let vs = c.grp.map(env => sqlVal(e.args[0], { ...c, env, grp: null })).filter(v => v !== null);
    if (e.distinct) { const vis = new Set(); vs = vs.filter(v => { const k = sqlChiave(v); if (vis.has(k)) return false; vis.add(k); return true; }); }
    if (n === 'COUNT') return vs.length;
    if (!vs.length) return null;
    if (n === 'SUM') return vs.reduce((s, v) => s + sqlNum(v), 0);
    if (n === 'AVG') return vs.reduce((s, v) => s + sqlNum(v), 0) / vs.length;
    return vs.reduce((m, v) => (n === 'MIN' ? sqlCmp(v, m) < 0 : sqlCmp(v, m) > 0) ? v : m);
  }
  const a = e.args.map(x => sqlVal(x, c)), x = a[0];
  switch (n) {
    case 'UPPER': return x === null ? null : String(x).toUpperCase();
    case 'LOWER': return x === null ? null : String(x).toLowerCase();
    case 'LENGTH': return x === null ? null : String(x).length;
    case 'ABS': return x === null ? null : Math.abs(sqlNum(x));
    case 'ROUND': { if (x === null) return null; const d = a.length > 1 ? sqlNum(a[1]) : 0, f = 10 ** d; return Math.round(sqlNum(x) * f) / f; }
    case 'CONCAT': return a.includes(null) ? null : a.map(sqlMostra).join('');
    case 'YEAR': return x === null ? null : +String(x).slice(0, 4);
    case 'MONTH': return x === null ? null : +String(x).slice(5, 7);
    case 'IFNULL': return x === null ? a[1] : x;
    case 'COALESCE': return a.find(v => v !== null) ?? null;
  }
  return null;
}
function sqlHaAgg(e) {
  if (!e || typeof e !== 'object') return false;
  if (e.k === 'fn' && SQL_AGG.has(e.n)) return true;
  if (e.k === 'sub' || e.sub) return sqlHaAgg(e.a);
  return ['a', 'b', 'lo', 'hi'].some(k => sqlHaAgg(e[k])) || (e.l || []).some(sqlHaAgg) || (e.args || []).some(sqlHaAgg);
}
/* ---------- esecuzione ---------- */
function sqlSelect(db, s, outer = null) {
  const vero = (e, c) => sqlVero(sqlVal(e, c));
  let schema = [], envs = [[]];
  if (s.from) {
    const fonti = [s.from, ...s.joins], visti = new Set();
    for (const f of fonti) {
      const a = f.alias.toLowerCase();
      if (visti.has(a)) throw sqlErr(`«${f.alias}» compare due volte nella FROM: date alle due copie due alias diversi`, f.p);
      visti.add(a);
    }
    const [nm, tb] = sqlTab(db, s.from.t, s.from.p);
    schema = [{ a: s.from.alias.toLowerCase(), n: nm, cols: tb.cols }];
    envs = tb.righe.map(r => [{ ...schema[0], v: r }]);
    for (const j of s.joins) {
      const [nm2, tb2] = sqlTab(db, j.t, j.p), sc = { a: j.alias.toLowerCase(), n: nm2, cols: tb2.cols }, nuovo = [];
      const ok = env => !j.on || vero(j.on, { db, env, outer });
      if (j.tipo === 'RIGHT') {
        const vuoto = schema.map(x => ({ ...x, v: null }));
        for (const r of tb2.righe) { let m = false; for (const env of envs) { const e2 = [...env, { ...sc, v: r }]; if (ok(e2)) { nuovo.push(e2); m = true; } } if (!m) nuovo.push([...vuoto, { ...sc, v: r }]); }
      } else {
        for (const env of envs) { let m = false; for (const r of tb2.righe) { const e2 = [...env, { ...sc, v: r }]; if (ok(e2)) { nuovo.push(e2); m = true; } } if (!m && j.tipo === 'LEFT') nuovo.push([...env, { ...sc, v: null }]); }
      }
      schema.push(sc); envs = nuovo;
    }
  }
  if (s.where) envs = envs.filter(env => vero(s.where, { db, env, outer }));

  // le colonne del risultato
  const defs = [], al = {};
  for (const c of s.cols) {
    if (c.star) {
      if (!s.from) throw sqlErr('l\'asterisco vuole una FROM', s.p);
      const fonti = schema.filter(x => !c.t || x.a === c.t.toLowerCase());
      if (!fonti.length) throw sqlErr(`«${c.t}» non è una tabella della FROM`, c.p);
      for (const f of fonti) for (const col of f.cols) defs.push({ nome: col, e: { k: 'col', t: f.a, c: col } });
    } else { defs.push({ nome: c.alias || (c.e.k === 'col' ? c.e.c : c.txt), e: c.e }); if (c.alias) al[c.alias.toLowerCase()] = c.e; }
  }
  const realeCol = e => schema.some(x => (!e.t || x.a === e.t.toLowerCase()) && x.cols.some(y => y.toLowerCase() === e.c.toLowerCase()));

  const ordine = s.order || [];
  const agg = !!s.group || s.cols.some(c => c.e && sqlHaAgg(c.e)) || sqlHaAgg(s.having) || ordine.some(o => sqlHaAgg(o.e));
  let unita;
  if (agg) {
    if (s.cols.some(c => c.star)) throw sqlErr('con COUNT, SUM, AVG... o GROUP BY non si può usare *: scrivete le colonne', s.p);
    const chiave = e => JSON.stringify(e, (k, v) => k === 'p' ? undefined : typeof v === 'string' && k !== 'v' ? v.toLowerCase() : v);
    const alias = g => g.k === 'col' && !g.t && !realeCol(g) && al[g.c.toLowerCase()] ? al[g.c.toLowerCase()] : g;
    const gruppi = (s.group || []).map(alias), gk = new Set(gruppi.map(chiave));
    const controlla = e => {
      if (!e || typeof e !== 'object' || e.k === 'val' || e.k === 'sub') return;
      if (gk.has(chiave(e))) return;
      if (e.k === 'fn' && SQL_AGG.has(e.n)) return;
      if (e.k === 'col') {
        if (!realeCol(e) && !e.t && al[e.c.toLowerCase()]) return;
        if (gruppi.some(g => g.k === 'col' && g.c.toLowerCase() === e.c.toLowerCase() && (!g.t || !e.t || g.t.toLowerCase() === e.t.toLowerCase()))) return;
        throw sqlErr(s.group
          ? `la colonna «${e.t ? e.t + '.' : ''}${e.c}» non è nel GROUP BY: aggiungetela al GROUP BY oppure usatela dentro una funzione come COUNT, MAX o AVG`
          : `senza GROUP BY non si possono mettere insieme una colonna («${e.c}») e una funzione di gruppo come COUNT: aggiungete GROUP BY ${e.c}`, e.p);
      }
      ['a', 'b', 'lo', 'hi'].forEach(k => controlla(e[k])); (e.l || []).forEach(controlla); (e.args || []).forEach(controlla);
    };
    s.cols.forEach(c => controlla(c.e)); if (s.having) controlla(s.having); ordine.forEach(o => { if (!(o.e.k === 'val')) controlla(o.e); });
    if (!s.group) unita = [{ env: envs[0] || schema.map(x => ({ ...x, v: null })), grp: envs }];
    else {
      const m = new Map();
      for (const env of envs) { const k = s.group.map(g => sqlChiave(sqlVal(g, { db, env, outer, al }))).join('|'); if (!m.has(k)) m.set(k, []); m.get(k).push(env); }
      unita = [...m.values()].map(g => ({ env: g[0], grp: g }));
    }
    if (s.having) unita = unita.filter(u => vero(s.having, { db, env: u.env, grp: u.grp, outer, al }));
  } else {
    if (s.having) throw sqlErr('HAVING filtra i gruppi e si usa dopo GROUP BY; per filtrare le righe usate WHERE', s.p);
    unita = envs.map(env => ({ env, grp: null }));
  }
  let out = unita.map(u => { const ctx = { db, env: u.env, grp: u.grp, outer, al }; return { v: defs.map(d => sqlVal(d.e, ctx)), ctx }; });
  if (ordine.length) {
    const chiavi = out.map(o => ordine.map(ob => {
      if (ob.e.k === 'val' && typeof ob.e.v === 'number') { const i = ob.e.v - 1; if (i < 0 || i >= defs.length) throw sqlErr(`ORDER BY ${ob.e.v}: il risultato ha solo ${defs.length} colonne`, s.p); return o.v[i]; }
      return sqlVal(ob.e, o.ctx);
    }));
    const idx = out.map((_, i) => i).sort((i, j) => {
      for (let k = 0; k < ordine.length; k++) {
        const a = chiavi[i][k], b = chiavi[j][k]; let r = a === null ? (b === null ? 0 : -1) : b === null ? 1 : sqlCmp(a, b);
        if (ordine[k].desc) r = -r; if (r) return r;
      }
      return i - j;
    });
    out = idx.map(i => out[i]);
  }
  let righe = out.map(o => o.v);
  if (s.distinct) { const vis = new Set(); righe = righe.filter(r => { const k = r.map(sqlChiave).join('|'); if (vis.has(k)) return false; vis.add(k); return true; }); }
  if (s.limit !== undefined) righe = righe.slice(s.offset || 0, (s.offset || 0) + s.limit);
  return { cols: defs.map(d => d.nome), righe };
}
function sqlVincoli(db, nm, tb, riga, pos, salta) {
  if (tb.pk) {
    const k = tb.cols.indexOf(tb.pk);
    if (riga[k] === null) throw sqlErr(`la chiave primaria ${tb.pk} non può essere NULL`, pos);
    if (tb.righe.some(x => x !== salta && sqlCmp(x[k], riga[k]) === 0)) throw sqlErr(`chiave primaria duplicata: in ${nm} c'è già una riga con ${tb.pk} = ${sqlMostra(riga[k])}`, pos);
  }
  for (const [col, [t2, c2]] of Object.entries(tb.fk || {})) {
    const v = riga[tb.cols.indexOf(col)]; if (v === null) continue;
    const [n2, tb2] = sqlTab(db, t2, pos), i2 = tb2.cols.indexOf(c2);
    if (!tb2.righe.some(x => sqlCmp(x[i2], v) === 0)) throw sqlErr(`vincolo di chiave esterna: ${col} = ${sqlMostra(v)} ma in ${n2} non c'è nessuna riga con ${c2} = ${sqlMostra(v)}`, pos);
  }
}
function sqlUsata(db, nm, tb, riga, pos) {
  // una riga che altre tabelle usano tramite chiave esterna non si cancella (e la sua chiave non si cambia)
  for (const [n2, tb2] of Object.entries(db)) for (const [col, [t, c]] of Object.entries(tb2.fk || {})) {
    if (t.toLowerCase() !== nm.toLowerCase()) continue;
    const v = riga[tb.cols.indexOf(c)], i2 = tb2.cols.indexOf(col);
    if (tb2.righe.some(x => x[i2] !== null && sqlCmp(x[i2], v) === 0)) throw sqlErr(`vincolo di chiave esterna: la riga con ${c} = ${sqlMostra(v)} è usata da ${n2}.${col}, quindi non si può cancellare né cambiare`, pos);
  }
}
function sqlColIdx(tb, nm, c, pos) { const i = tb.cols.findIndex(x => x.toLowerCase() === c.toLowerCase()); if (i < 0) throw sqlErr(`la tabella ${nm} non ha la colonna «${c}» (ci sono: ${tb.cols.join(', ')})`, pos); return i; }
function sqlEsegui(db, testo) {
  return sqlParse(testo).map(st => {
    if (st.k === 'select') return sqlSelect(db, st);
    const [nm, tb] = sqlTab(db, st.t, st.p);
    const env = r => [{ a: nm.toLowerCase(), n: nm, cols: tb.cols, v: r }];
    const conta = (n, cosa) => ({ n, tab: nm, msg: `${n} ${n === 1 ? 'riga ' + cosa : 'righe ' + cosa.replace(/a$/, 'e')}` });
    if (st.k === 'insert') {
      const cols = st.cols ? st.cols.map(c => sqlColIdx(tb, nm, c, st.p)) : tb.cols.map((_, i) => i);
      const nuove = [];
      for (const r of st.righe) {
        if (r.length !== cols.length) throw sqlErr(`ci sono ${cols.length} colonne ma ${r.length} valori${st.cols ? '' : ' (senza elenco delle colonne servono tutte: ' + tb.cols.join(', ') + ')'}`, st.p);
        const riga = tb.cols.map(() => null); r.forEach((e, j) => { riga[cols[j]] = sqlVal(e, { db, env: [] }); });
        if (tb.pk) { const k = tb.cols.indexOf(tb.pk); if (riga[k] === null) riga[k] = Math.max(0, ...tb.righe.map(x => sqlNum(x[k]))) + 1; }
        sqlVincoli(db, nm, tb, riga, st.p); tb.righe.push(riga); nuove.push(riga);
      }
      return conta(nuove.length, 'inserita');
    }
    const ok = r => !st.where || sqlVero(sqlVal(st.where, { db, env: env(r) }));
    if (st.k === 'update') {
      const set = st.set.map(x => ({ i: sqlColIdx(tb, nm, x.c, x.p), e: x.e })); let n = 0;
      const prima = tb.righe.map(r => r.slice());
      try {
        tb.righe.forEach((r, k) => {
          if (!ok(prima[k])) return;
          const nuovi = set.map(x => sqlVal(x.e, { db, env: env(prima[k]) }));
          const pki = tb.pk ? tb.cols.indexOf(tb.pk) : -1;
          if (set.some((x, j) => x.i === pki && sqlCmp(nuovi[j], r[pki]) !== 0)) sqlUsata(db, nm, tb, r, st.p);
          set.forEach((x, j) => { r[x.i] = nuovi[j]; }); sqlVincoli(db, nm, tb, r, st.p, r); n++;
        });
      } catch (e) { tb.righe.forEach((r, k) => r.splice(0, r.length, ...prima[k])); throw e; }
      return conta(n, 'modificata');
    }
    const via = tb.righe.filter(ok);
    via.forEach(r => sqlUsata(db, nm, tb, r, st.p));
    tb.righe = tb.righe.filter(r => !via.includes(r));
    return conta(via.length, 'cancellata');
  });
}
const sqlCopia = db => JSON.parse(JSON.stringify(db));

/* ---------- un database d'esempio: la scuola (nomi inventati) ---------- */
const SQL_SCUOLA = {
  classi: { pk: 'id', cols: ['id', 'nome', 'indirizzo', 'aula'], righe: [
    [1, '3A', 'Informatica', 'Lab 1'], [2, '4A', 'Informatica', 'Lab 2'], [3, '5A', 'Informatica', 'Aula 12'], [4, '3B', 'Elettronica', 'Aula 7']] },
  studenti: { pk: 'id', fk: { classe_id: ['classi', 'id'] }, cols: ['id', 'nome', 'cognome', 'classe_id', 'nascita'], righe: [
    [1, 'Marco', 'Rossi', 1, '2010-03-14'], [2, 'Giulia', 'Bianchi', 1, '2010-07-02'], [3, 'Luca', 'Verdi', 1, '2009-11-23'],
    [4, 'Sara', 'Russo', 2, '2009-01-30'], [5, 'Andrea', 'Ferrari', 2, '2009-05-18'], [6, 'Chiara', 'Esposito', 2, '2008-12-09'],
    [7, 'Matteo', 'Romano', 3, '2008-02-27'], [8, 'Elena', 'Colombo', 3, '2008-09-15'], [9, 'Davide', 'Ricci', 3, '2007-10-04'],
    [10, 'Alessia', 'Marino', 1, '2010-01-21'], [11, 'Simone', 'Greco', 2, '2009-06-11'], [12, 'Martina', 'Bruno', 3, '2008-04-03'],
    [13, 'Paolo', 'Gallo', null, '2009-08-29']] },
  voti: { pk: 'id', fk: { studente_id: ['studenti', 'id'] }, cols: ['id', 'studente_id', 'materia', 'voto', 'data'], righe: [
    [1, 1, 'Informatica', 7, '2026-10-06'], [2, 1, 'Matematica', 5, '2026-10-13'], [3, 2, 'Informatica', 9, '2026-10-06'],
    [4, 2, 'Matematica', 8, '2026-10-13'], [5, 3, 'Informatica', 6, '2026-10-06'], [6, 3, 'Inglese', 4, '2026-10-20'],
    [7, 4, 'Informatica', 8, '2026-10-07'], [8, 4, 'Matematica', 7, '2026-10-14'], [9, 5, 'Informatica', 5, '2026-10-07'],
    [10, 5, 'Inglese', 6, '2026-10-21'], [11, 6, 'Informatica', 10, '2026-10-07'], [12, 6, 'Matematica', 9, '2026-10-14'],
    [13, 7, 'Informatica', 6, '2026-10-08'], [14, 7, 'Inglese', 7, '2026-10-22'], [15, 8, 'Informatica', 8, '2026-10-08'],
    [16, 8, 'Matematica', 6, '2026-10-15'], [17, 9, 'Informatica', 4, '2026-10-08'], [18, 9, 'Matematica', 5, '2026-10-15'],
    [19, 10, 'Informatica', 7, '2026-10-06'], [20, 10, 'Inglese', 8, '2026-10-20'], [21, 11, 'Informatica', 6, '2026-10-07'],
    [22, 12, 'Informatica', 9, '2026-10-08'], [23, 12, 'Scienze motorie', 8, '2026-10-29'], [24, 7, 'Scienze motorie', 9, '2026-10-29'],
    [25, 3, 'Scienze motorie', 7, '2026-10-27']] }
};

/* ---------- il laboratorio SQL ---------- */
function sqlTabellaHTML(r, nuove) {
  if (!r.cols.length) return '';
  return `<div class="sq-scroll"><table class="sq-t"><thead><tr>${r.cols.map(c => `<th>${escH(c)}</th>`).join('')}</tr></thead><tbody>${
    r.righe.length ? r.righe.map(x => `<tr${nuove && nuove.has(JSON.stringify(x)) ? ' class="nuova"' : ''}>${x.map(v => v === null ? '<td class="nul">NULL</td>' : `<td${typeof v === 'number' ? ' class="num"' : ''}>${escH(sqlMostra(v))}</td>`).join('')}</tr>`).join('')
      : `<tr><td class="vuoto" colspan="${r.cols.length}">nessuna riga</td></tr>`}</tbody></table></div>`;
}
function sqlConfronta(r, s, ordine) {
  if (!r || !r.cols) return 'L\'ultima istruzione non è una SELECT: qui serve una SELECT che mostri il risultato.';
  if (r.cols.length !== s.cols.length) return `Il risultato ha ${r.cols.length} ${r.cols.length === 1 ? 'colonna' : 'colonne'}, ne ${s.cols.length === 1 ? 'serve una' : 'servono ' + s.cols.length}. Rileggete che cosa chiede la consegna.`;
  const k = x => x.map(sqlChiave).join('|'), A = r.righe.map(k), B = s.righe.map(k);
  if (A.length !== B.length) return `Il risultato ha ${A.length} ${A.length === 1 ? 'riga' : 'righe'}, ne ${B.length === 1 ? 'serve una' : 'servono ' + B.length}. Controllate WHERE${/JOIN/.test(JSON.stringify(s)) ? ' e JOIN' : ''}.`;
  const ord = L => [...L].sort().join('\n');
  if (ord(A) !== ord(B)) {
    const kk = x => x.map(sqlChiave).sort().join('|');
    if (ord(r.righe.map(kk)) === ord(s.righe.map(kk))) return 'I valori sono giusti, ma le colonne sono in un altro ordine.';
    return 'Il numero di righe torna, ma non sono le righe giuste: controllate le condizioni.';
  }
  if (ordine && A.join('\n') !== B.join('\n')) return 'Le righe sono giuste ma l\'ordine no: controllate ORDER BY (ASC o DESC?).';
  return null;
}
function sqlStessoDb(a, b) {
  for (const n of Object.keys(b)) {
    const ta = a[n], tb = b[n], pk = tb.pk ? tb.cols.indexOf(tb.pk) : -1;
    const k = t => t.righe.map(r => r.filter((_, i) => i !== pk || !tb.pk).map(sqlChiave).join('|')).sort().join('\n');
    if (ta.righe.length !== tb.righe.length) return `Nella tabella ${n} ci sono ${ta.righe.length} righe, ne ${tb.righe.length === 1 ? 'serve una' : 'servono ' + tb.righe.length}.`;
    if (k(ta) !== k(tb)) return `La tabella ${n} non è ancora come dovrebbe: controllate i valori${tb.righe.length ? ' e la condizione WHERE' : ''}.`;
  }
  return null;
}
function sqlLab(el, cfg, label = 'Le query dal vivo') {
  const st = stat(label), sfide = cfg.sfide; let n = 0, db, atteso, fatti = {}, vista, nuove = null;
  el.innerHTML = `<div class="card sqlab">${turn()}<div class="row">${sfide.length > 1 ? `<select class="mt">${sfide.map((s, i) => `<option value="${i}">${i + 1}. ${escH(s.nome)}</option>`).join('')}</select>` : ''}<span class="sq-stato"></span></div>
   <p class="q"></p>
   <div class="sq-db"><div class="sq-tabs"></div><div class="sq-vista"></div></div>
   <label class="sq-lab"><span>La vostra query <small>(Ctrl+Invio per eseguire)</small></span><textarea class="sq-ed" spellcheck="false" autocomplete="off" autocapitalize="off" rows="4" aria-label="Query SQL"></textarea></label>
   <div class="row"><button class="btn" data-s="e">▶ Esegui</button><button class="btn sec" data-s="r">Ricomincia la sfida</button><button class="btn sec" data-s="s">Mostra la soluzione</button><button class="btn" data-s="n">Sfida successiva ▶</button></div>
   <p class="msg"></p><div class="sq-ris"></div><div class="stat"></div></div>`;
  const c = el.querySelector('.sqlab'), q = x => c.querySelector(x), ed = q('.sq-ed');
  const up = () => { q('.stat').textContent = `Sfide completate: ${Object.values(fatti).filter(x => x === 'ok').length} su ${sfide.length}`; };
  const base = () => sqlCopia(sfide[n].db || cfg.db);
  const mutante = s => !/^\s*SELECT/i.test(s.sol);
  function tabelle() {
    q('.sq-tabs').innerHTML = Object.keys(db).map(t => `<button class="${t === vista ? 'on' : ''}" data-t="${t}">${t} <small>${db[t].righe.length}</small></button>`).join('');
    const tb = db[vista], fk = tb.fk || {};
    q('.sq-vista').innerHTML = sqlTabellaHTML({ cols: tb.cols, righe: tb.righe }, nuove)
      .replace(/<th>([^<]*)<\/th>/g, (m, x) => `<th${x === tb.pk ? ' class="pk" title="chiave primaria"' : fk[x] ? ` class="fk" title="chiave esterna verso ${fk[x].join('.')}"` : ''}>${x}${x === tb.pk ? ' 🔑' : fk[x] ? '<small class="sq-fk"> →' + fk[x][0] + '</small>' : ''}</th>`);
    const nv = q('.sq-vista tr.nuova'); if (nv) { const sc = q('.sq-vista .sq-scroll'); sc.scrollTop = nv.offsetTop - sc.clientHeight / 2; }
  }
  function carica(i) {
    n = i; const s = sfide[n]; db = base(); nuove = null;
    if (q('.mt')) { q('.mt').value = n; q('.mt').dispatchEvent(new Event('sync')); }
    vista = s.vista || (mutante(s) ? sqlParse(s.sol)[0].t : null) || Object.keys(db)[0];
    vista = Object.keys(db).find(t => t.toLowerCase() === String(vista).toLowerCase()) || Object.keys(db)[0];
    const d = base(); atteso = sqlEsegui(d, s.sol); atteso = mutante(s) ? d : atteso[atteso.length - 1];
    q('.q').innerHTML = s.t; ed.value = s.inizio || ''; q('.msg').textContent = ''; q('.sq-ris').innerHTML = '';
    q('[data-s=n]').style.display = n < sfide.length - 1 ? '' : 'none';
    q('.sq-stato').innerHTML = fatti[n] === 'ok' ? '<b style="color:var(--ok)">✓ già fatta</b>' : '';
    tabelle();
  }
  function esegui() {
    const s = sfide[n], m = q('.msg'), testo = ed.value;
    const prima = Object.fromEntries(Object.entries(db).map(([k, t]) => [k, new Set(t.righe.map(r => JSON.stringify(r)))]));
    let ris;
    try { ris = sqlEsegui(db, testo); }
    catch (e) {
      if (!e.sql) throw e;
      const riga = testo.slice(0, e.pos).split('\n').length;
      m.innerHTML = `✖ Errore${testo.includes('\n') ? ' alla riga ' + riga : ''}: ${escH(e.message)}`; m.style.color = 'var(--ko)';
      q('.sq-ris').innerHTML = `<pre class="sq-dove">${escH(testo.slice(Math.max(0, e.pos - 40), e.pos))}<mark>${escH(testo.slice(e.pos, e.pos + 12) || ' ')}</mark>${escH(testo.slice(e.pos + 12, e.pos + 40))}</pre>`;
      return;
    }
    const ult = ris[ris.length - 1], toccata = ris.filter(r => r.tab).map(r => r.tab).pop();
    if (toccata) { vista = toccata; nuove = new Set(db[toccata].righe.map(r => JSON.stringify(r)).filter(x => !prima[toccata].has(x))); }
    else nuove = null;
    tabelle();
    q('.sq-ris').innerHTML = ris.map(r => r.cols ? `<div class="sq-cap">${r.righe.length} ${r.righe.length === 1 ? 'riga' : 'righe'}</div>${sqlTabellaHTML(r)}` : `<div class="sq-cap ok">✓ ${escH(r.msg)} in ${escH(r.tab)}</div>`).join('');
    const err = mutante(s) ? sqlStessoDb(db, atteso) : sqlConfronta(ult, atteso, /ORDER\s+BY/i.test(s.sol));
    if (!err) {
      if (!fatti[n]) { fatti[n] = 'ok'; st.tot++; st.ok++; up(); }
      m.innerHTML = `✓ Giusto!${s.y ? ' ' + s.y : ''}`; m.style.color = 'var(--ok)'; q('.sq-stato').innerHTML = '<b style="color:var(--ok)">Sfida completata!</b>';
    } else { m.textContent = err; m.style.color = 'var(--ko)'; }
  }
  ed.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); esegui(); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ed.setRangeText('  ', ed.selectionStart, ed.selectionEnd, 'end'); }
  });
  c.addEventListener('click', e => {
    const t = e.target.closest('.sq-tabs button'); if (t) { vista = t.dataset.t; tabelle(); return; }
    const b = e.target.closest('[data-s]'); if (!b) return;
    if (b.dataset.s === 'e') esegui();
    if (b.dataset.s === 'r') carica(n);
    if (b.dataset.s === 'n') carica(Math.min(n + 1, sfide.length - 1));
    if (b.dataset.s === 's') { if (!fatti[n]) { fatti[n] = 'sol'; st.tot++; up(); } db = base(); ed.value = sfide[n].sol; esegui(); }
  });
  if (q('.mt')) { q('.mt').onchange = () => carica(+q('.mt').value); if (typeof pillole === 'function') pillole(el); }
  up(); carica(0);
}
