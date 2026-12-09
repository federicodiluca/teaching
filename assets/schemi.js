/* schemi: illustrazioni SVG da mettere nelle consegne, che seguono il tema chiaro e scuro.
   Nella pagina: <figure class="schema" data-s="nome"></figure>, poi si carica questo file (dopo giochi.js).
   Gli schemi sono in SCHEMI: ognuno è una funzione che restituisce { w, h, svg, nota? } (nota = didascalia).
   Classi utili dentro lo svg (stili in giochi.css, sezione "schemi"): sc-box (riquadro), sc-acc (riquadro in evidenza),
   sc-t (testo), sc-s (testo piccolo), sc-l (linea), sc-c1 / sc-c2 / sc-c3 (blu, verde, arancione: linee e testi).
   freccia(id, colore) definisce una punta di freccia da usare con marker-end="url(#id)". */

function scBox(x, y, w, h, t, s, cls = 'sc-box') {
  return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="sc-t" x="${x + w / 2}" y="${y + h / 2 - (s ? 9 : 0)}">${t}</text>` +
    (s ? `<text class="sc-s" x="${x + w / 2}" y="${y + h / 2 + 13}">${s}</text>` : '');
}
function scFreccia(id, cls) {
  return `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="${cls}" d="M0 0L10 5L0 10z"/></marker>`;
}
function scCodice(x, y, righe, h = 20, z = 13) {
  return righe.map((r, i) => `<text class="sc-m" x="${x}" y="${y + i * h}" style="text-anchor:start;font-size:${z}px;white-space:pre">` +
    (Array.isArray(r) ? r : [[r, '']]).map(([t, c]) => `<tspan class="${c}"${c === 'sc-ca' ? ' style="fill:var(--tg-acc)"' : ''}>${t}</tspan>`).join('') + '</text>').join('');
}
function scCatena(id, B, y = 20, h = 64, w = 640) {
  const n = B.length, g = 30, bw = (w - 20 - g * (n - 1)) / n;
  return `<defs>${scFreccia(id, 'sc-pf')}</defs>` + B.map(([t, st, c], i) => scBox(10 + i * (bw + g), y, bw, h, t, st, c || 'sc-box') +
    (i < n - 1 ? `<line class="sc-l" x1="${12 + i * (bw + g) + bw}" y1="${y + h / 2}" x2="${6 + (i + 1) * (bw + g)}" y2="${y + h / 2}" marker-end="url(#${id})"/>` : '')).join('');
}
let scN = 0;
const SCHEMI = {
  'von-neumann': () => {
    const p = 'vn' + (++scN), B = [[20, 'CPU', 'CU, ALU, registri'], [230, 'Memoria centrale', 'programmi e dati'], [440, 'Input / output', 'tastiera, schermo, dischi']];
    return { w: 640, h: 250, nota: 'L\'architettura di Von Neumann: tre blocchi che si parlano attraverso il bus.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + B.map(([x, t, s], i) => scBox(x, 20, 180, 90, t, s, i === 0 ? 'sc-acc' : 'sc-box') +
        `<line class="sc-l" x1="${x + 90}" y1="114" x2="${x + 90}" y2="176" marker-start="url(#${p})" marker-end="url(#${p})"/>`).join('') +
        `<rect class="sc-bus" x="20" y="180" width="600" height="40" rx="10"/><text class="sc-t" x="320" y="200">bus di sistema</text>` };
  },
  'cpu': () => ({ w: 640, h: 230, nota: 'Dentro la CPU: l\'unità di controllo, l\'ALU e i registri.',
    svg: `<rect class="sc-acc" x="10" y="10" width="620" height="210" rx="16"/><text class="sc-s" x="40" y="32" style="text-anchor:start">CPU</text>` +
      scBox(30, 50, 190, 150, 'CU', 'unità di controllo') + scBox(240, 50, 170, 150, 'ALU', 'unità aritmetico-logica') +
      `<rect class="sc-box" x="430" y="50" width="180" height="150" rx="12"/><text class="sc-t" x="520" y="70">registri</text>` +
      ['PC', 'IR', 'MAR', 'MDR', 'ACC'].map((r, i) => `<rect class="sc-reg" x="${450 + (i % 2) * 74}" y="${88 + Math.floor(i / 2) * 36}" width="66" height="28" rx="6"/><text class="sc-m" x="${483 + (i % 2) * 74}" y="${102 + Math.floor(i / 2) * 36}">${r}</text>`).join('') }),
  'clock': () => {
    const p = 'ck' + (++scN), T = 140, y0 = 70, y1 = 150;
    let d = `M20 ${y1}`; for (let i = 0; i < 4; i++) { const x = 20 + i * T; d += ` L${x} ${y0} L${x + T / 2} ${y0} L${x + T / 2} ${y1} L${x + T} ${y1}`; }
    return { w: 640, h: 200, nota: 'Il clock: un\'onda quadra. Un ciclo dura T secondi; in un secondo ci sono f = 1 / T cicli.',
      svg: `<defs>${scFreccia(p, 'sc-pf1')}</defs><rect class="sc-onda-luce" x="20" y="${y0 - 10}" width="${T}" height="${y1 - y0 + 20}" rx="8"/><path class="sc-l sc-c1" d="${d}"/>` +
        `<line class="sc-l sc-c1" x1="22" y1="38" x2="${18 + T}" y2="38" marker-start="url(#${p})" marker-end="url(#${p})"/><text class="sc-t sc-c1" x="${20 + T / 2}" y="22">T = un ciclo</text>` +
        `<text class="sc-s" x="320" y="182">tempo →</text>` };
  },
  'bus': () => {
    const B = [['indirizzi', 'sc-c1', true], ['dati', 'sc-c2', false], ['controllo', 'sc-c3', false]];
    const p = 'bs' + (++scN), X = [240, 410, 570];
    let s = `<defs>${B.map((b, i) => scFreccia(p + i, 'sc-pf' + (i + 1))).join('')}</defs>` + [['CPU', 'sc-acc'], ['Memoria', 'sc-box'], ['I/O', 'sc-box']].map(([t, c], i) => scBox(X[i] - 65, 10, 130, 60, t, '', c)).join('');
    B.forEach(([n, c, uno], i) => {
      const y = 120 + i * 42;
      s += `<line class="sc-l ${c}" x1="150" y1="${y}" x2="630" y2="${y}"/><text class="sc-s ${c}" x="140" y="${y}" style="text-anchor:end;font-weight:700">bus ${n}</text>`;
      X.forEach((x, k) => { const dx = x - 36 + i * 36; s += uno ? (k === 0 ? `<line class="sc-l ${c}" x1="${dx}" y1="72" x2="${dx}" y2="${y - 4}" marker-end="url(#${p + i})"/>` : `<line class="sc-l ${c}" x1="${dx}" y1="${y}" x2="${dx}" y2="76" marker-end="url(#${p + i})"/>`)
        : `<line class="sc-l ${c}" x1="${dx}" y1="76" x2="${dx}" y2="${y - 4}" marker-start="url(#${p + i})" marker-end="url(#${p + i})"/>`; });
    });
    return { w: 640, h: 220, nota: 'I tre bus. Gli indirizzi vanno solo dalla CPU verso memoria e I/O, i dati nei due versi, il controllo porta comandi e segnali di stato.', svg: s };
  },
  'reti-estensione': () => {
    const R = [['PAN', 'pochi metri', 30], ['LAN', 'un edificio', 56], ['WAN', 'città e nazioni', 84], ['GAN', 'tutto il pianeta', 110]];
    return { w: 640, h: 230, nota: 'Le reti per estensione: ogni cerchio contiene il precedente.',
      svg: R.slice().reverse().map(([n, s, r], i) => `<circle class="sc-cerchio sc-k${3 - i}" cx="215" cy="${225 - r}" r="${r}"/>`).join('') +
        R.map(([n, s, r], i) => `<text class="sc-t" x="215" y="${225 - 2 * r + (i ? 15 : r)}" style="font-size:${14 + i}px">${n}</text>`).join('') +
        R.map(([n, s], i) => `<text class="sc-s" x="450" y="${50 + i * 46}" style="text-anchor:start"><tspan class="sc-tn">${n}</tspan>  ${s}</text>`).join('') };
  },
  'client-server': () => {
    const p = 'cs' + (++scN);
    return { w: 640, h: 220, nota: 'Il client chiede, il server risponde.',
      svg: `<defs>${scFreccia(p + 'a', 'sc-pf1')}${scFreccia(p + 'b', 'sc-pf2')}</defs>` +
        `<rect class="sc-box" x="30" y="60" width="150" height="100" rx="12"/><rect class="sc-schermo" x="55" y="75" width="100" height="58" rx="4"/><text class="sc-t" x="105" y="148" style="font-size:15px">client</text>` +
        `<rect class="sc-acc" x="460" y="30" width="150" height="160" rx="12"/>` + [0, 1, 2].map(i => `<rect class="sc-reg" x="480" y="${48 + i * 34}" width="110" height="24" rx="5"/><circle class="sc-led" cx="575" cy="${60 + i * 34}" r="4"/>`).join('') +
        `<text class="sc-t" x="535" y="170" style="font-size:15px">server</text>` +
        `<line class="sc-l sc-c1" x1="190" y1="90" x2="450" y2="90" marker-end="url(#${p}a)"/><text class="sc-s sc-c1" x="320" y="76">richiesta</text>` +
        `<line class="sc-l sc-c2" x1="450" y1="135" x2="190" y2="135" marker-end="url(#${p}b)"/><text class="sc-s sc-c2" x="320" y="155">risposta</text>` };
  },
  'flusso-blocchi': () => {
    const B = [['inizio / fine', x => `<rect class="sc-acc" x="${x - 62}" y="45" width="124" height="54" rx="27"/>`], ['input / output', x => `<path class="sc-acc" d="M${x - 50} 45 L${x + 66} 45 L${x + 50} 99 L${x - 66} 99 Z"/>`],
      ['istruzione', x => `<rect class="sc-acc" x="${x - 62}" y="45" width="124" height="54" rx="4"/>`], ['condizione', x => `<path class="sc-acc" d="M${x} 32 L${x + 68} 72 L${x} 112 L${x - 68} 72 Z"/>`]];
    return { w: 640, h: 150, nota: 'Le forme dei blocchi nei diagrammi di flusso.',
      svg: B.map(([n, f], i) => { const x = 80 + i * 160; return f(x) + `<text class="sc-s" x="${x}" y="134" style="font-weight:700">${n}</text>`; }).join('') };
  },
  'dischi': () => ({ w: 640, h: 230, nota: 'A sinistra un HDD (piatti che girano e una testina che si sposta), a destra un SSD (solo chip, niente parti in movimento).',
    svg: `<rect class="sc-box" x="10" y="10" width="300" height="210" rx="14"/><g class="sc-gira"><circle class="sc-piatto" cx="130" cy="115" r="85"/><circle class="sc-traccia" cx="130" cy="115" r="60"/><circle class="sc-traccia" cx="130" cy="115" r="38"/><path class="sc-settore" d="M130 115 L130 30 A85 85 0 0 1 190 55 Z"/></g><circle class="sc-perno" cx="130" cy="115" r="10"/>` +
      `<path class="sc-braccio" d="M280 40 L280 60 L165 95"/><circle class="sc-perno" cx="280" cy="40" r="10"/><text class="sc-t" x="160" y="208" style="font-size:13px">HDD</text>` +
      `<rect class="sc-box" x="330" y="10" width="300" height="210" rx="14"/><rect class="sc-pcb" x="350" y="40" width="260" height="150" rx="8"/>` +
      [0, 1, 2, 3].map(i => `<rect class="sc-chip" x="${366 + (i % 2) * 120}" y="${56 + Math.floor(i / 2) * 60}" width="108" height="48" rx="5"/><text class="sc-m sc-chipt" x="${420 + (i % 2) * 120}" y="${80 + Math.floor(i / 2) * 60}">flash</text>`).join('') +
      `<text class="sc-t" x="480" y="208" style="font-size:13px">SSD</text>` }),
  'strutture': () => {
    const p = 'st' + (++scN), F = `marker-end="url(#${p})"`, L = (x1, y1, x2, y2) => `<line class="sc-l" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${F}/>`;
    const R = (x, y, t) => `<rect class="sc-acc" x="${x - 45}" y="${y}" width="90" height="30" rx="4"/><text class="sc-s" x="${x}" y="${y + 15}" style="fill:var(--tg-ink)">${t}</text>`;
    const C = (x, y, t) => `<path class="sc-box" d="M${x} ${y} L${x + 50} ${y + 22} L${x} ${y + 44} L${x - 50} ${y + 22} Z"/><text class="sc-s" x="${x}" y="${y + 22}" style="fill:var(--tg-ink)">${t}</text>`;
    let s = `<defs>${scFreccia(p, 'sc-pf')}</defs>`;
    s += R(110, 20, 'istruzione 1') + L(110, 50, 110, 76) + R(110, 80, 'istruzione 2') + L(110, 110, 110, 136) + R(110, 140, 'istruzione 3');
    s += C(320, 14, 'condizione') + `<text class="sc-s" x="255" y="28">vero</text><text class="sc-s" x="385" y="28">falso</text>` + `<path class="sc-l" d="M270 36 L250 36 L250 76" ${F}/><path class="sc-l" d="M370 36 L390 36 L390 76" ${F}/>` +
      R(250, 80, 'ramo vero') + R(390, 80, 'ramo falso') + `<path class="sc-l" d="M250 110 L250 140 L312 140" ${F}/><path class="sc-l" d="M390 110 L390 140 L328 140" ${F}/><circle class="sc-perno" cx="320" cy="140" r="7"/>` + L(320, 147, 320, 172);
    s += C(540, 14, 'condizione') + L(540, 58, 540, 86) + `<text class="sc-s" x="556" y="72" style="text-anchor:start">vero</text>` + R(540, 90, 'corpo') +
      `<path class="sc-l" d="M495 105 L470 105 L470 36 L486 36" ${F}/><path class="sc-l" d="M590 36 L620 36 L620 150" ${F}/><text class="sc-s" x="606" y="24">falso</text>` +
      `<line class="sc-l" x1="495" y1="105" x2="495" y2="105"/>`;
    s += [['sequenza', 110], ['selezione', 320], ['iterazione', 540]].map(([t, x]) => `<text class="sc-t" x="${x}" y="198" style="font-size:15px">${t}</text>`).join('');
    return { w: 640, h: 210, nota: 'Le tre strutture di controllo: in fila, a bivio, in ciclo.', svg: s };
  },
  'mezzi': () => ({ w: 640, h: 170, nota: 'Mezzi guidati (il segnale viaggia dentro un cavo) e non guidati (il segnale viaggia nell\'aria).',
    svg: `<rect class="sc-box" x="10" y="10" width="300" height="150" rx="14"/><rect class="sc-box" x="330" y="10" width="300" height="150" rx="14"/>` +
      `<path class="sc-cavo" d="M40 90 C100 40 160 140 220 80 S270 70 285 90"/><rect class="sc-acc" x="20" y="78" width="26" height="24" rx="4"/><rect class="sc-acc" x="276" y="78" width="26" height="24" rx="4"/>` +
      `<text class="sc-t" x="160" y="140" style="font-size:15px">guidati: cavo, fibra</text>` +
      `<rect class="sc-acc" x="360" y="66" width="20" height="50" rx="4"/><circle class="sc-led" cx="370" cy="60" r="6"/>` +
      [1, 2, 3].map(i => { const r = 8 + i * 22, x = (370 + r * 0.8).toFixed(1), y = r * 0.6; return `<path class="sc-onda sc-o${i}" d="M${x} ${(60 - y).toFixed(1)} A${r} ${r} 0 0 1 ${x} ${(60 + y).toFixed(1)}"/>`; }).join('') +
      `<rect class="sc-schermo" x="560" y="46" width="44" height="64" rx="8"/><text class="sc-t" x="480" y="140" style="font-size:15px">non guidati: onde radio</text>` }),
  'url': () => {
    const P = [['https://', 'protocollo', 'sc-c1'], ['www.scuola.it', 'dominio', 'sc-c2'], ['/didattica/', 'percorso', 'sc-c3'], ['orario.html', 'nome del file', 'sc-ca']], cw = 13.2;
    let x = (640 - P.reduce((n, [t]) => n + t.length, 0) * cw) / 2, s = '';
    P.forEach(([t, n, c]) => { const w = t.length * cw;
      s += `<text class="sc-u ${c}" x="${x + w / 2}" y="50">${t}</text><path class="sc-l ${c}" d="M${x + 3} 76 L${x + 3} 86 L${x + w - 3} 86 L${x + w - 3} 76"/><text class="sc-s ${c}" x="${x + w / 2}" y="108" style="font-weight:700">${n}</text>`; x += w; });
    return { w: 640, h: 130, nota: 'Le parti di un URL: protocollo://dominio/percorso/nome del file.', svg: s };
  },
  'dominio': () => {
    const N = [['.', 320, 30, 'sc-acc'], ['it', 170, 100, 'sc-box'], ['com', 320, 100, 'sc-box'], ['org', 470, 100, 'sc-box'], ['scuola', 110, 170, 'sc-box'], ['comune', 230, 170, 'sc-box'], ['www', 110, 240, 'sc-box']];
    const E = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [4, 6]];
    return { w: 640, h: 280, nota: 'L\'albero dei domini. www.scuola.it si legge da destra: it (primo livello), scuola (secondo livello), www (terzo livello).',
      svg: E.map(([a, b]) => `<line class="sc-l" x1="${N[a][1]}" y1="${N[a][2] + 16}" x2="${N[b][1]}" y2="${N[b][2] - 16}"/>`).join('') +
        N.map(([t, x, y, c], i) => `<rect class="${c}${[1, 4, 6].includes(i) ? ' sc-evid' : ''}" x="${x - 48}" y="${y - 16}" width="96" height="32" rx="8"/><text class="sc-m" x="${x}" y="${y}" style="font-size:15px">${t}</text>`).join('') +
        [['radice', 30], ['primo livello', 100], ['secondo livello', 170], ['terzo livello', 240]].map(([t, y]) => `<text class="sc-s" x="630" y="${y}" style="text-anchor:end">${t}</text>`).join('') };
  },
  'ipv4': () => {
    const O = [192, 168, 1, 10];
    return { w: 640, h: 190, nota: 'Un indirizzo IPv4: quattro numeri da 0 a 255, ognuno grande 8 bit. In tutto 32 bit.',
      svg: O.map((n, i) => { const x = 20 + i * 152;
        return `<rect class="sc-acc" x="${x}" y="14" width="140" height="48" rx="10"/><text class="sc-t" x="${x + 70}" y="38" style="font-size:22px">${n}</text>` + (i < 3 ? `<text class="sc-t" x="${x + 146}" y="44" style="font-size:26px">.</text>` : '') +
          [...n.toString(2).padStart(8, '0')].map((b, k) => `<rect class="${b === '1' ? 'sc-acc' : 'sc-box'}" x="${x + k * 17.5}" y="84" width="15.5" height="30" rx="3"/><text class="sc-m" x="${x + k * 17.5 + 7.75}" y="99">${b}</text>`).join('') +
          `<path class="sc-l sc-c1" d="M${x + 2} 122 L${x + 2} 130 L${x + 138} 130 L${x + 138} 122"/><text class="sc-s sc-c1" x="${x + 70}" y="146" style="font-weight:700">8 bit</text>`; }).join('') +
        `<text class="sc-t" x="320" y="176" style="font-size:15px">4 × 8 = 32 bit</text>` };
  },
  'albero': () => {
    const R = [['C:\\', 20, 30], ['Documenti', 60, 75], ['Scuola', 100, 120], ['compito.txt', 140, 165], ['Giochi', 60, 210]];
    return { w: 640, h: 240, nota: 'Lo stesso file con due percorsi: l\'assoluto parte dalla radice, il relativo dalla cartella dove si trova il prompt.',
      svg: `<path class="sc-l sc-sottile" d="M34 44 L34 210 L56 210 M34 75 L56 75 M74 89 L74 120 L96 120 M114 134 L114 165 L136 165"/>` +
        R.map(([t, x, y], i) => `<rect class="${i === 3 ? 'sc-acc' : 'sc-box'}" x="${x}" y="${y - 15}" width="${t.length * 9 + 22}" height="30" rx="6"/><text class="sc-m" x="${x + 11}" y="${y}" style="text-anchor:start;font-size:14px">${t}</text>`).join('') +
        `<text class="sc-s sc-c3" x="150" y="210" style="text-anchor:start;font-weight:700">◀ il prompt è qui</text>` +
        `<text class="sc-s" x="330" y="60" style="text-anchor:start">assoluto, dalla radice:</text><text class="sc-m sc-c1" x="330" y="86" style="text-anchor:start">C:\\Documenti\\Scuola\\compito.txt</text>` +
        `<text class="sc-s" x="330" y="140" style="text-anchor:start">relativo, dalla cartella Giochi:</text><text class="sc-m sc-c2" x="330" y="166" style="text-anchor:start">..\\Documenti\\Scuola\\compito.txt</text>` };
  },
  'byte': () => ({ w: 640, h: 150, nota: 'Un bit vale 0 oppure 1. Otto bit messi in fila formano un byte.',
    svg: [...'01000001'].map((b, k) => `<rect class="${k === 7 ? 'sc-acc' : 'sc-box'}" x="${150 + k * 44}" y="20" width="38" height="44" rx="6"/><text class="sc-m" x="${169 + k * 44}" y="42" style="font-size:18px">${b}</text>`).join('') +
      `<path class="sc-l sc-c3" d="M480 68 L480 76 L498 76 L498 68"/><text class="sc-s sc-c3" x="489" y="94" style="font-weight:700">1 bit</text>` +
      `<path class="sc-l sc-c1" d="M152 100 L152 110 L496 110 L496 100"/><text class="sc-s sc-c1" x="324" y="130" style="font-weight:700">1 byte = 8 bit</text>` }),
  'release': () => {
    const P = [['2', 'major', 'cambi grandi, anche incompatibili', 'sc-c1'], ['14', 'minor', 'funzioni nuove', 'sc-c2'], ['3', 'patch', 'correzioni di errori', 'sc-c3']], X = [140, 320, 500];
    return { w: 640, h: 170, nota: 'Il numero di versione X.Y.Z: quale parte cresce dipende da che cosa è cambiato.',
      svg: P.map(([n, t, s, c], i) => `<text class="sc-u ${c}" x="${X[i]}" y="44" style="font-size:40px">${n}</text>` + (i < 2 ? `<text class="sc-u" x="${X[i] + 90}" y="44" style="font-size:40px">.</text>` : '') +
        `<path class="sc-l ${c}" d="M${X[i] - 60} 78 L${X[i] - 60} 88 L${X[i] + 60} 88 L${X[i] + 60} 78"/><text class="sc-t ${c}" x="${X[i]}" y="112" style="font-size:16px">${t}</text><text class="sc-s" x="${X[i]}" y="138">${s}</text>`).join('') };
  },
  'posta': () => {
    const p = 'po' + (++scN), F = c => `marker-end="url(#${p + c})"`;
    return { w: 640, h: 210, nota: 'SMTP spedisce la posta fino al server di chi la riceve; POP o IMAP la portano dal server al destinatario.',
      svg: `<defs>${scFreccia(p + 1, 'sc-pf1')}${scFreccia(p + 2, 'sc-pf2')}</defs>` + scBox(10, 70, 120, 64, 'mittente', 'client di posta') + scBox(185, 70, 120, 64, 'server', 'del mittente', 'sc-acc') +
        scBox(360, 70, 120, 64, 'server', 'del destinatario', 'sc-acc') + scBox(520, 70, 110, 64, 'destinatario', 'client di posta') +
        `<line class="sc-l sc-c1" x1="132" y1="102" x2="181" y2="102" ${F(1)}/><line class="sc-l sc-c1" x1="307" y1="102" x2="356" y2="102" ${F(1)}/><line class="sc-l sc-c2" x1="482" y1="102" x2="516" y2="102" ${F(2)}/>` +
        `<path class="sc-l sc-c1 sc-sottile" d="M70 150 L70 166 L420 166 L420 150"/><text class="sc-s sc-c1" x="245" y="186" style="font-weight:700">SMTP: invio</text>` +
        `<path class="sc-l sc-c2 sc-sottile" d="M420 54 L420 38 L575 38 L575 54"/><text class="sc-s sc-c2" x="497" y="20" style="font-weight:700">POP o IMAP: ricezione</text>` };
  },
  'porte': () => {
    const y = 70, I = (x, a, b) => `<path class="sc-l sc-sottile" d="M${x - 75} ${y - 15} L${a} ${y - 15} M${x - 75} ${y + 15} L${b} ${y + 15}"/>`;
    const G = [[110, x => I(x, x - 40, x - 40) + `<path class="sc-acc" d="M${x - 40} ${y - 32} L${x} ${y - 32} A32 32 0 0 1 ${x} ${y + 32} L${x - 40} ${y + 32} Z"/>`, 32, 'AND', 'A · B: 1 solo se tutti e due valgono 1'],
      [320, x => I(x, x - 34, x - 34) + `<path class="sc-acc" d="M${x - 45} ${y - 32} Q${x - 5} ${y - 32} ${x + 35} ${y} Q${x - 5} ${y + 32} ${x - 45} ${y + 32} Q${x - 28} ${y} ${x - 45} ${y - 32} Z"/>`, 35, 'OR', 'A + B: 1 se almeno uno vale 1'],
      [530, x => `<path class="sc-l sc-sottile" d="M${x - 75} ${y} L${x - 35} ${y}"/><path class="sc-acc" d="M${x - 35} ${y - 28} L${x + 18} ${y} L${x - 35} ${y + 28} Z"/><circle class="sc-acc" cx="${x + 25}" cy="${y}" r="6"/>`, 31, 'NOT', 'Ā: rovescia il valore']];
    return { w: 640, h: 170, nota: 'I simboli delle tre porte logiche: gli ingressi entrano da sinistra, l\'uscita esce a destra.',
      svg: G.map(([x, f, o, n, s]) => f(x) + `<path class="sc-l sc-sottile" d="M${x + o} ${y} L${x + 70} ${y}"/><text class="sc-t" x="${x}" y="128">${n}</text><text class="sc-s" x="${x}" y="152">${s}</text>`).join('') };
  },
  'risoluzione': () => {
    let s = '';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) s += `<rect class="${r === 2 && c === 5 ? 'sc-acc sc-evid' : 'sc-box'}" x="${30 + c * 26}" y="${20 + r * 26}" width="24" height="24" rx="3"/>`;
    s += `<text class="sc-s" x="134" y="160">8 × 5 = 40 pixel</text><path class="sc-l sc-sottile sc-c2" d="M190 85 L330 85"/>`;
    s += [['R', 255, '#ef4444'], ['G', 128, '#10b981'], ['B', 0, '#3b82f6']].map(([n, v, c], i) => `<rect x="340" y="${28 + i * 40}" width="${30 + v * 0.6}" height="30" rx="5" style="fill:${c}"/><text class="sc-m" x="${330}" y="${43 + i * 40}" style="text-anchor:end">${n}</text><text class="sc-m" x="${380 + v * 0.6}" y="${43 + i * 40}" style="text-anchor:start">${v} (1 byte)</text>`).join('');
    s += `<text class="sc-s" x="470" y="160">un pixel = 3 byte = 24 bit</text><text class="sc-t" x="320" y="196" style="font-size:15px">peso = 40 pixel × 3 byte = 120 byte</text>`;
    return { w: 640, h: 215, nota: 'Un\'immagine è una griglia di pixel; ogni pixel ha tre numeri, rosso, verde e blu.', svg: s };
  },
  'compilazione': () => {
    const p = 'cp' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 270, nota: 'Dal sorgente all\'eseguibile: nei riquadri colorati i programmi che lavorano, in quelli grigi i file che passano di mano.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + scBox(20, 20, 170, 64, 'main.cpp', 'sorgente') + scBox(235, 20, 170, 64, 'preprocessore', '', 'sc-acc') + scBox(450, 20, 170, 64, 'compilatore', '', 'sc-acc') +
        scBox(450, 130, 170, 64, 'main.o', 'codice oggetto') + scBox(235, 130, 170, 64, 'linker', '', 'sc-acc') + scBox(20, 130, 170, 64, 'main.exe', 'eseguibile') + scBox(235, 212, 170, 46, 'librerie', '') +
        `<line class="sc-l" x1="192" y1="52" x2="231" y2="52" ${F}/><line class="sc-l" x1="407" y1="52" x2="446" y2="52" ${F}/><line class="sc-l" x1="535" y1="86" x2="535" y2="126" ${F}/>` +
        `<line class="sc-l" x1="448" y1="162" x2="409" y2="162" ${F}/><line class="sc-l" x1="233" y1="162" x2="194" y2="162" ${F}/><line class="sc-l" x1="320" y1="210" x2="320" y2="198" ${F}/>` };
  },
  'ohm': () => ({ w: 640, h: 200, nota: 'Il triangolo della legge di Ohm: si copre la grandezza che si cerca e si legge la formula che resta.',
    svg: `<path class="sc-acc" d="M160 15 L30 185 L290 185 Z"/><path class="sc-l sc-sottile" d="M84 115 L236 115 M160 115 L160 185"/>` +
      `<text class="sc-u sc-c1" x="160" y="78" style="font-size:34px">V</text><text class="sc-u sc-c2" x="118" y="150" style="font-size:30px">R</text><text class="sc-u sc-c3" x="202" y="150" style="font-size:30px">I</text>` +
      [['V = R × I', 'tensione, in volt (V)', 'sc-c1'], ['I = V ÷ R', 'corrente, in ampere (A)', 'sc-c3'], ['R = V ÷ I', 'resistenza, in ohm (Ω)', 'sc-c2']].map(([f, s, c], i) =>
        `<text class="sc-u ${c}" x="330" y="${45 + i * 55}" style="text-anchor:start">${f}</text><text class="sc-s" x="490" y="${45 + i * 55}" style="text-anchor:start">${s}</text>`).join('') }),
  'breadboard': () => {
    const X = i => 60 + i * 27, H = (x, y) => `<circle class="sc-foro" cx="${x}" cy="${y}" r="4"/>`;
    let s = `<rect class="sc-box" x="20" y="6" width="600" height="238" rx="10"/><rect class="sc-solco" x="40" y="119" width="560" height="12" rx="4"/>`;
    [[20, '+'], [34, '−'], [216, '+'], [230, '−']].forEach(([y, t]) => { s += `<text class="sc-m" x="38" y="${y}">${t}</text>`; for (let i = 0; i < 20; i++) if (i % 5 !== 4) s += H(X(i), y); });
    s += `<path class="sc-l sc-c3" d="M${X(0) - 8} 20 L${X(19) + 8} 20" style="opacity:.55"/>`;
    for (let i = 0; i < 20; i++) for (let r = 0; r < 5; r++) { s += H(X(i), 56 + r * 13); s += H(X(i), 142 + r * 13); }
    s += `<path class="sc-l sc-c2" d="M${X(6)} 50 L${X(6)} 114" style="opacity:.55"/><path class="sc-l sc-c2" d="M${X(13)} 136 L${X(13)} 200" style="opacity:.55"/>`;
    return { w: 640, h: 250, nota: 'La breadboard: i cinque fori di ogni colonna (in verde) sono collegati tra loro, il solco in mezzo li separa; le file lunghe ai bordi (in arancione) portano l\'alimentazione.', svg: s };
  },
  'setup-loop': () => {
    const p = 'sl' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 200, nota: 'All\'accensione Arduino esegue setup() una volta sola, poi ripete loop() all\'infinito.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-box" x="10" y="44" width="120" height="50" rx="25"/><text class="sc-t" x="70" y="69" style="font-size:15px">accensione</text>` +
        scBox(170, 34, 180, 70, 'setup()', 'una volta sola') + scBox(390, 34, 230, 70, 'loop()', 'leggi, decidi, scrivi', 'sc-acc') +
        `<line class="sc-l" x1="132" y1="69" x2="166" y2="69" ${F}/><line class="sc-l" x1="352" y1="69" x2="386" y2="69" ${F}/>` +
        `<path class="sc-l sc-c3" d="M560 106 L560 150 L450 150 L450 110" ${F}/><text class="sc-s sc-c3" x="505" y="172" style="font-weight:700">si ripete per sempre</text>` };
  },
  'adc': () => ({ w: 640, h: 180, nota: 'Il convertitore ADC a 10 bit trasforma la tensione sul pin (da 0 a 5 V) in un numero da 0 a 1023.',
    svg: `<rect class="sc-scala1" x="80" y="40" width="480" height="20" rx="6"/><rect class="sc-scala2" x="80" y="120" width="480" height="20" rx="6"/>` +
      `<text class="sc-s" x="320" y="22">tensione sul pin</text><text class="sc-s" x="320" y="162">valore letto da analogRead()</text>` +
      [[0, '0 V', '0'], [0.5, '2,5 V', '512'], [1, '5 V', '1023']].map(([f, a, b]) => { const x = 80 + f * 480;
        const an = f === 1 ? 'end' : 'start', dx = f === 1 ? -6 : 6;
        return `<path class="sc-l sc-sottile" d="M${x} 62 L${x} 118" style="stroke-dasharray:5 5;opacity:.6"/><text class="sc-m" x="${x + dx}" y="76" style="text-anchor:${an};font-size:14px">${a}</text><text class="sc-m" x="${x + dx}" y="104" style="text-anchor:${an};font-size:14px">${b}</text>`; }).join('') }),
  'for': () => {
    const P = [['for (', ''], ['int i = 0', 'sc-c1'], ['; ', ''], ['i < 5', 'sc-c2'], ['; ', ''], ['i++', 'sc-c3'], [')', '']], cw = 13.2;
    let x = (640 - P.reduce((n, [t]) => n + t.length, 0) * cw) / 2, s = '';
    P.forEach(([t, c]) => { const w = t.length * cw; s += `<text class="sc-u ${c}" x="${x + w / 2}" y="36" style="white-space:pre">${t}</text>`;
      if (c) s += `<path class="sc-l ${c}" d="M${x + 2} 58 L${x + 2} 66 L${x + w - 2} 66 L${x + w - 2} 58"/>`; x += w; });
    s += [['partenza', 'eseguita una volta sola, prima del primo giro', 'sc-c1'], ['condizione', 'controllata prima di ogni giro: se è falsa il ciclo finisce', 'sc-c2'], ['passo', 'eseguito alla fine di ogni giro', 'sc-c3']]
      .map(([n, d, c], i) => `<text class="sc-s ${c}" x="120" y="${96 + i * 26}" style="text-anchor:start;font-weight:700">${n}</text><text class="sc-s" x="210" y="${96 + i * 26}" style="text-anchor:start">${d}</text>`).join('');
    return { w: 640, h: 170, nota: 'Le tre parti del for. Questo ciclo fa 5 giri, con i che vale 0, 1, 2, 3 e 4.', svg: s };
  },
  'variabili': () => {
    const V = [['int', 'eta', '15', 'numero intero'], ['double', 'media', '7.5', 'numero con la virgola'], ['char', 'iniziale', "'A'", 'un carattere'], ['bool', 'promosso', 'true', 'vero o falso']];
    return { w: 640, h: 160, nota: 'Una variabile è un cassetto con un nome: il tipo dice che cosa ci può stare dentro.',
      svg: V.map(([t, n, v, d], i) => { const x = 85 + i * 157;
        return `<rect class="sc-acc" x="${x - 62}" y="10" width="124" height="66" rx="10"/><text class="sc-u" x="${x}" y="44">${v}</text>` +
          `<text class="sc-t" x="${x}" y="98" style="font-size:15px">${n}</text><text class="sc-s sc-c1" x="${x}" y="122" style="font-weight:700">${t}</text><text class="sc-s" x="${x}" y="142">${d}</text>`; }).join('') };
  },
  'riferimenti': () => {
    const p = 'rf' + (++scN), C = ['', 'A', 'B', 'C'], cw = 86, ch = 32, x0 = 20, y0 = 20;
    const V = { A1: '10', B1: '2', A2: '20', A3: '30', C1: '=A1*$B$1', C2: '=A2*$B$1', C3: '=A3*$B$1' }, K = { A1: 'sc-ev1', A2: 'sc-ev1', A3: 'sc-ev1', B1: 'sc-ev3', C1: 'sc-acc', C2: 'sc-acc', C3: 'sc-acc' };
    let s = `<defs>${scFreccia(p, 'sc-pf')}</defs>`;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = x0 + c * cw - (c ? 0 : 0), y = y0 + r * ch, w = c ? cw : 40, xx = c ? x0 + 40 + (c - 1) * cw : x0, id = C[c] + r;
      const h = !r || !c; s += `<rect class="${h ? 'sc-box' : (K[id] || 'sc-cella')}" x="${xx}" y="${y}" width="${w}" height="${ch}"/>`;
      const t = !r ? C[c] : !c ? r : (V[id] || ''); if (t !== '') s += `<text class="sc-m" x="${xx + w / 2}" y="${y + ch / 2}" style="font-size:${h ? 13 : 12}px">${t}</text>`; }
    s += `<path class="sc-l" d="M${x0 + 40 + 3 * cw + 10} ${y0 + ch * 1.5} C${x0 + 40 + 3 * cw + 40} ${y0 + ch * 1.5} ${x0 + 40 + 3 * cw + 40} ${y0 + ch * 3.5} ${x0 + 40 + 3 * cw + 14} ${y0 + ch * 3.5}" marker-end="url(#${p})"/><text class="sc-s" x="${x0 + 40 + 3 * cw + 48}" y="${y0 + ch * 2.5}" style="text-anchor:start">trascino in giù</text>`;
    s += [['A1', 'relativo: copiando la formula cambia (A2, A3)', 'sc-c1'], ['$B$1', 'assoluto: il $ lo blocca, non cambia mai', 'sc-c3'], ['$A1  A$1', 'misti: si blocca solo la colonna o solo la riga', '']]
      .map(([r, d, c], i) => `<text class="sc-m ${c}" x="30" y="${170 + i * 24}" style="text-anchor:start;font-size:14px">${r}</text><text class="sc-s" x="130" y="${170 + i * 24}" style="text-anchor:start">${d}</text>`).join('');
    return { w: 640, h: 230, nota: 'Riferimenti relativi e assoluti: la formula scritta in C1 e copiata in C2 e C3.', svg: s };
  },
  'cd': () => {
    const p = 'cd' + (++scN), F = c => `marker-end="url(#${p + c})"`, R = [['C:\\', 40, 30], ['Documenti', 100, 90], ['Scuola', 160, 150]];
    return { w: 640, h: 200, nota: 'Muoversi tra le cartelle con cd: si scende scrivendo il nome della cartella, si sale di un livello con cd .. e si torna alla radice con cd \\.',
      svg: `<defs>${scFreccia(p + 1, 'sc-pf1')}${scFreccia(p + 2, 'sc-pf2')}${scFreccia(p + 3, 'sc-pf3')}</defs><path class="sc-l sc-sottile" d="M60 46 L60 90 L96 90 M120 106 L120 150 L156 150"/>` +
        R.map(([t, x, y]) => `<rect class="sc-box" x="${x}" y="${y - 15}" width="${t.length * 9 + 22}" height="30" rx="6"/><text class="sc-m" x="${x + 11}" y="${y}" style="text-anchor:start;font-size:14px">${t}</text>`).join('') +
        [90, 150, 30].map(y => `<path class="sc-l sc-sottile" d="M${y === 30 ? 90 : y === 90 ? 210 : 240} ${y} L610 ${y}" style="stroke-dasharray:3 6;opacity:.45"/>`).join('') +
        `<line class="sc-l sc-c1" x1="360" y1="96" x2="360" y2="142" ${F(1)}/><text class="sc-m sc-c1" x="370" y="120" style="text-anchor:start">cd Scuola</text>` +
        `<line class="sc-l sc-c2" x1="480" y1="144" x2="480" y2="98" ${F(2)}/><text class="sc-m sc-c2" x="490" y="120" style="text-anchor:start">cd ..</text>` +
        `<line class="sc-l sc-c3" x1="570" y1="144" x2="570" y2="38" ${F(3)}/><text class="sc-m sc-c3" x="580" y="90" style="text-anchor:start">cd \\</text>` };
  },
  'jvm': () => {
    const p = 'jv' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 220, nota: 'Java si compila una volta sola in bytecode; poi la JVM di ogni sistema operativo lo esegue.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + scBox(10, 80, 120, 60, 'Ciao.java', 'sorgente') + scBox(160, 80, 100, 60, 'javac', 'compilatore', 'sc-acc') + scBox(290, 80, 140, 60, 'Ciao.class', 'bytecode') +
        `<line class="sc-l" x1="132" y1="110" x2="156" y2="110" ${F}/><line class="sc-l" x1="262" y1="110" x2="286" y2="110" ${F}/>` +
        ['Windows', 'Linux', 'macOS'].map((n, i) => scBox(480, 14 + i * 68, 150, 54, 'JVM', n, 'sc-acc') + `<line class="sc-l" x1="432" y1="110" x2="476" y2="${41 + i * 68}" ${F}/>`).join('') };
  },
  'firma': () => {
    const P = [['public static ', ''], ['int', 'sc-c1'], [' ', ''], ['somma', 'sc-c2'], ['(', ''], ['int a, int b', 'sc-c3'], [')', '']], cw = 13.2;
    let x = (640 - P.reduce((n, [t]) => n + t.length, 0) * cw) / 2, s = '';
    P.forEach(([t, c]) => { const w = t.length * cw; s += `<text class="sc-u ${c}" x="${x + w / 2}" y="36" style="white-space:pre">${t}</text>`;
      if (c) s += `<path class="sc-l ${c}" d="M${x + 2} 58 L${x + 2} 66 L${x + w - 2} 66 L${x + w - 2} 58"/>`; x += w; });
    s += [['tipo restituito', 'che cosa torna indietro con return (void se niente)', 'sc-c1'], ['nome', 'come si chiama il metodo quando lo si usa', 'sc-c2'], ['parametri', 'i valori che il metodo riceve, ognuno con il suo tipo', 'sc-c3']]
      .map(([n, d, c], i) => `<text class="sc-s ${c}" x="90" y="${96 + i * 26}" style="text-anchor:start;font-weight:700">${n}</text><text class="sc-s" x="210" y="${96 + i * 26}" style="text-anchor:start">${d}</text>`).join('');
    return { w: 640, h: 170, nota: 'La firma di un metodo. Si chiama così: int r = somma(3, 4);', svg: s };
  },
  'array': () => {
    const V = [7, 3, 9, 1, 5, 8], x0 = 150, cw = 64;
    return { w: 640, h: 170, nota: 'Un array di 6 elementi: gli indici vanno da 0 a length - 1, cioè da 0 a 5.',
      svg: `<text class="sc-m" x="${x0 - 14}" y="55" style="text-anchor:end;font-size:16px">voti</text>` + V.map((v, i) => `<rect class="${i === 2 ? 'sc-acc sc-evid' : 'sc-box'}" x="${x0 + i * cw}" y="30" width="${cw}" height="50" rx="4"/><text class="sc-u" x="${x0 + i * cw + cw / 2}" y="56">${v}</text><text class="sc-m sc-c1" x="${x0 + i * cw + cw / 2}" y="98">${i}</text>`).join('') +
        `<text class="sc-s sc-c1" x="${x0 - 14}" y="98" style="text-anchor:end;font-weight:700">indice</text>` +
        `<text class="sc-m sc-c2" x="${x0 + 2.5 * cw}" y="130" style="font-size:15px">voti[2] vale 9</text><text class="sc-m" x="${x0 + 2.5 * cw}" y="155" style="font-size:15px">voti.length vale 6</text>` };
  },
  'stringa': () => {
    const S = 'CIAO MONDO', x0 = 90, cw = 46;
    return { w: 640, h: 190, nota: 'Una stringa è una fila di caratteri numerati da 0. Anche lo spazio è un carattere.',
      svg: [...S].map((c, i) => `<rect class="${i === 5 ? 'sc-acc sc-evid' : i < 4 ? 'sc-ev1' : 'sc-box'}" x="${x0 + i * cw}" y="20" width="${cw}" height="48" rx="4"/><text class="sc-u" x="${x0 + i * cw + cw / 2}" y="45">${c === ' ' ? '␣' : c}</text><text class="sc-m" x="${x0 + i * cw + cw / 2}" y="84" style="opacity:.75">${i}</text>`).join('') +
        `<text class="sc-m sc-c1" x="${x0}" y="120" style="text-anchor:start;font-size:15px">s.substring(0, 4) vale "CIAO"</text><text class="sc-m sc-c2" x="${x0}" y="146" style="text-anchor:start;font-size:15px">s.charAt(5) vale 'M'</text>` +
        `<text class="sc-m" x="${x0}" y="172" style="text-anchor:start;font-size:15px">s.length() vale 10</text>` };
  },
  'divisione': () => {
    let s = '';
    for (let i = 0; i < 17; i++) { const g = Math.floor(i / 5), k = i % 5, x = g < 3 ? 40 + g * 130 + k * 22 : 430 + k * 22; s += `<circle class="${g < 3 ? 'sc-pallino1' : 'sc-pallino3'}" cx="${x + 10}" cy="40" r="9"/>`; }
    s += [0, 1, 2].map(g => `<rect class="sc-l sc-c1 sc-sottile" x="${40 + g * 130 - 6}" y="24" width="${22 * 5 + 10}" height="32" rx="8"/>`).join('') + `<rect class="sc-l sc-c3 sc-sottile" x="424" y="24" width="54" height="32" rx="8"/>`;
    s += [['17 / 5 = 3', 'quanti gruppi interi da 5 (tra due int il risultato è int)', 'sc-c1'], ['17 % 5 = 2', 'quanti ne avanzano: il resto', 'sc-c3'], ['17.0 / 5 = 3.4', 'se uno dei due è double, si tengono i decimali', '']]
      .map(([e, d, c], i) => `<text class="sc-m ${c}" x="40" y="${90 + i * 26}" style="text-anchor:start;font-size:15px">${e}</text><text class="sc-s" x="200" y="${90 + i * 26}" style="text-anchor:start">${d}</text>`).join('');
    return { w: 640, h: 160, nota: 'Divisione intera e resto: 17 palline in gruppi da 5.', svg: s };
  },
  'javafx': () => ({ w: 640, h: 250, nota: 'In JavaFX ogni cosa sta dentro un\'altra: lo Stage (la finestra) contiene la Scene, la Scene contiene il layout, il layout contiene i controlli.',
    svg: `<rect class="sc-box" x="10" y="10" width="620" height="230" rx="12"/><text class="sc-t" x="30" y="30" style="text-anchor:start;font-size:15px">Stage</text><text class="sc-s" x="96" y="30" style="text-anchor:start">la finestra</text>` +
      `<rect class="sc-acc" x="30" y="46" width="580" height="180" rx="10"/><text class="sc-t" x="50" y="66" style="text-anchor:start;font-size:15px">Scene</text><text class="sc-s" x="112" y="66" style="text-anchor:start">il contenuto</text>` +
      `<rect class="sc-ev1" x="50" y="82" width="540" height="130" rx="8"/><text class="sc-t sc-c1" x="70" y="100" style="text-anchor:start;font-size:15px;fill:#3b82f6">VBox</text><text class="sc-s" x="120" y="100" style="text-anchor:start">il layout: mette i figli in colonna</text>` +
      `<rect class="sc-box" x="70" y="116" width="220" height="26" rx="5"/><text class="sc-m" x="80" y="129" style="text-anchor:start">Label: Nome</text>` +
      `<rect class="sc-cella" x="70" y="148" width="220" height="26" rx="5"/><text class="sc-m" x="80" y="161" style="text-anchor:start;opacity:.6">TextField</text>` +
      `<rect class="sc-ev3" x="70" y="180" width="110" height="26" rx="13"/><text class="sc-m" x="125" y="193">Button</text>` +
      `<text class="sc-s" x="440" y="160">i controlli: Label, TextField, Button</text>` }),
  'fxml': () => {
    const p = 'fx' + (++scN), F = c => `marker-end="url(#${p + c})"`;
    return { w: 640, h: 230, nota: 'Il file FXML descrive la finestra, il controller dice che cosa fare. Si collegano con fx:id (i controlli) e onAction (i metodi).',
      svg: `<defs>${scFreccia(p + 1, 'sc-pf1')}${scFreccia(p + 2, 'sc-pf2')}</defs>` +
        `<rect class="sc-box" x="10" y="10" width="270" height="200" rx="12"/><text class="sc-t" x="145" y="30" style="font-size:15px">Vista.fxml</text>` +
        `<text class="sc-m" x="24" y="70" style="text-anchor:start;font-size:12px">&lt;TextField</text><text class="sc-m sc-c1" x="24" y="90" style="text-anchor:start;font-size:12px">  fx:id="campoNome"/&gt;</text>` +
        `<text class="sc-m" x="24" y="130" style="text-anchor:start;font-size:12px">&lt;Button text="Aggiungi"</text><text class="sc-m sc-c2" x="24" y="150" style="text-anchor:start;font-size:12px">  onAction="#aggiungi"/&gt;</text>` +
        `<rect class="sc-acc" x="360" y="10" width="270" height="200" rx="12"/><text class="sc-t" x="495" y="30" style="font-size:15px">Controller.java</text>` +
        `<text class="sc-m" x="374" y="70" style="text-anchor:start;font-size:12px">@FXML</text><text class="sc-m sc-c1" x="374" y="90" style="text-anchor:start;font-size:12px">TextField campoNome;</text>` +
        `<text class="sc-m" x="374" y="130" style="text-anchor:start;font-size:12px">@FXML</text><text class="sc-m sc-c2" x="374" y="150" style="text-anchor:start;font-size:12px">void aggiungi() { ... }</text>` +
        `<line class="sc-l sc-c1" x1="224" y1="90" x2="366" y2="90" ${F(1)}/><line class="sc-l sc-c2" x1="216" y1="150" x2="370" y2="150" ${F(2)}/>` +
        `<text class="sc-s sc-c1" x="320" y="76" style="font-weight:700">fx:id</text><text class="sc-s sc-c2" x="320" y="136" style="font-weight:700">onAction</text>` };
  },
  'classe-oggetti': () => {
    const p = 'co' + (++scN), F = `marker-end="url(#${p})"`, O = [['s1', 'Anna', '7.5'], ['s2', 'Luca', '8.0']];
    return { w: 640, h: 230, nota: 'La classe è lo stampo, gli oggetti sono le copie fatte con new: ognuno ha i suoi valori negli attributi.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-acc" x="10" y="20" width="230" height="190" rx="10"/><text class="sc-t" x="125" y="42">Studente</text><path class="sc-l sc-sottile" d="M10 58 L240 58 M10 122 L240 122"/>` +
        `<text class="sc-m sc-c1" x="24" y="80" style="text-anchor:start">- nome: String</text><text class="sc-m sc-c1" x="24" y="102" style="text-anchor:start">- media: double</text>` +
        `<text class="sc-m sc-c2" x="24" y="144" style="text-anchor:start">+ Studente(nome)</text><text class="sc-m sc-c2" x="24" y="166" style="text-anchor:start">+ getMedia()</text><text class="sc-m sc-c2" x="24" y="188" style="text-anchor:start">+ setMedia(m)</text>` +
        O.map(([n, a, m], i) => { const y = 20 + i * 104;
          return `<line class="sc-l" x1="244" y1="115" x2="${396}" y2="${y + 43}" ${F}/><text class="sc-m" x="320" y="${i ? 158 : 74}" style="font-size:13px">new</text>` +
            `<rect class="sc-box" x="400" y="${y}" width="230" height="86" rx="10"/><text class="sc-t" x="515" y="${y + 20}" style="font-size:15px">${n}: Studente</text>` +
            `<text class="sc-m sc-c1" x="416" y="${y + 48}" style="text-anchor:start">nome = "${a}"</text><text class="sc-m sc-c1" x="416" y="${y + 70}" style="text-anchor:start">media = ${m}</text>`; }).join('') };
  },
  'lista': () => {
    const C = (x, y, v, c) => `<rect class="${c}" x="${x}" y="${y}" width="44" height="40" rx="4"/><text class="sc-u" x="${x + 22}" y="${y + 21}" style="font-size:18px">${v}</text>`;
    return { w: 640, h: 210, nota: 'L\'array ha una lunghezza fissa decisa con new; l\'ArrayList cresce e si accorcia con add e remove.',
      svg: `<text class="sc-m" x="20" y="22" style="text-anchor:start;font-size:14px">int[] a = new int[4];</text>` + [5, 2, 8, 0].map((v, i) => C(20 + i * 46, 36, v, 'sc-box')).join('') + `<text class="sc-s" x="230" y="56" style="text-anchor:start">sempre 4 posti</text>` +
        `<text class="sc-m sc-c2" x="20" y="112" style="text-anchor:start;font-size:14px">ArrayList&lt;Integer&gt; l = new ArrayList&lt;&gt;();</text>` + [5, 2, 8].map((v, i) => C(20 + i * 46, 126, v, 'sc-acc')).join('') +
        `<rect class="sc-ev3" x="158" y="126" width="44" height="40" rx="4" style="stroke-dasharray:5 4"/><text class="sc-u sc-c3" x="180" y="147" style="font-size:18px">+</text>` +
        `<text class="sc-m sc-c3" x="230" y="140" style="text-anchor:start;font-size:14px">l.add(7);</text><text class="sc-s" x="230" y="162" style="text-anchor:start">size() passa da 3 a 4</text>` };
  },
  'eccezione': () => {
    const p = 'ec' + (++scN), L = [['main()', 'try { ... } catch (...)', 'sc-acc'], ['registra()', '', 'sc-box'], ['calcolaMedia()', 'qui nasce l\'eccezione', 'sc-ev3']];
    return { w: 640, h: 220, nota: 'Un\'eccezione risale da un metodo a chi lo ha chiamato, finché non trova un catch che la gestisce. Se nessuno la cattura, il programma si ferma.',
      svg: `<defs>${scFreccia(p, 'sc-pf3')}</defs>` + L.map(([n, s, c], i) => `<rect class="${c}" x="60" y="${14 + i * 66}" width="300" height="54" rx="8"/><text class="sc-m" x="80" y="${i ? 41 + i * 66 - (s ? 9 : 0) : 32}" style="text-anchor:start;font-size:15px">${n}</text>` + (s ? `<text class="sc-s" x="80" y="${i ? 50 + i * 66 : 54}" style="text-anchor:start">${s}</text>` : '')).join('') +
        `<path class="sc-l sc-c3" d="M370 170 C470 170 470 104 370 104" marker-end="url(#${p})"/><path class="sc-l sc-c3" d="M370 104 C470 104 470 41 370 41" marker-end="url(#${p})"/>` +
        `<text class="sc-s sc-c3" x="470" y="138" style="text-anchor:start;font-weight:700">risale</text><text class="sc-s sc-c3" x="470" y="72" style="text-anchor:start;font-weight:700">risale</text>` +
        `<text class="sc-s sc-c2" x="470" y="24" style="text-anchor:start;font-weight:700">catturata qui</text>` };
  },
  'ereditarieta': () => {
    const p = 'ed' + (++scN), F = `marker-end="url(#${p})"`;
    const K = (x, y, n, a, c) => `<rect class="${c}" x="${x}" y="${y}" width="190" height="${30 + a.length * 22}" rx="8"/><text class="sc-t" x="${x + 95}" y="${y + 16}" style="font-size:15px">${n}</text>` +
      a.map(([t, k], i) => `<text class="sc-m ${k}" x="${x + 14}" y="${y + 44 + i * 22}" style="text-anchor:start">${t}</text>`).join('');
    return { w: 640, h: 230, nota: 'Cane e Gatto ereditano da Animale: hanno già nome e mangia(), ridefiniscono verso() a modo loro e possono aggiungere metodi nuovi.',
      svg: `<defs>${scFreccia(p, 'sc-pfv')}</defs>` + K(225, 6, 'Animale', [['nome', ''], ['mangia()', ''], ['verso()', '']], 'sc-acc') +
        K(40, 130, 'Cane', [['verso(): "Bau"', 'sc-c3'], ['riporta()', 'sc-c2']], 'sc-box') + K(410, 130, 'Gatto', [['verso(): "Miao"', 'sc-c3'], ['fusa()', 'sc-c2']], 'sc-box') +
        `<path class="sc-l" d="M135 128 L135 112 L320 112 L320 104" ${F}/><path class="sc-l" d="M505 128 L505 112 L320 112"/>` +
        `<text class="sc-s sc-c3" x="320" y="176" style="font-weight:700">ridefinito</text><text class="sc-s sc-c2" x="320" y="198" style="font-weight:700">nuovo</text>` };
  },
  'pagina-html': () => {
    const T = (x, y, t, c = '') => `<text class="sc-m ${c}" x="${x}" y="${y}" style="text-anchor:start;font-size:14px">${t}</text>`;
    return { w: 640, h: 250, nota: 'La struttura di ogni pagina: in head le informazioni per il browser, in body quello che si vede.',
      svg: `<rect class="sc-box" x="10" y="10" width="300" height="230" rx="10"/>` + T(24, 32, '&lt;html&gt;') +
        `<rect class="sc-ev1" x="30" y="46" width="260" height="76" rx="8"/>` + T(44, 66, '&lt;head&gt;', 'sc-c1') + T(64, 88, '&lt;meta charset&gt;') + T(64, 108, '&lt;title&gt;') +
        `<rect class="sc-acc" x="30" y="132" width="260" height="96" rx="8"/>` + T(44, 152, '&lt;body&gt;', 'sc-c2') + T(64, 176, '&lt;h1&gt;, &lt;p&gt;, &lt;img&gt;') + T(64, 198, 'e tutto il resto') +
        `<rect class="sc-box" x="360" y="30" width="270" height="190" rx="10"/><rect class="sc-ev1" x="360" y="30" width="270" height="34" rx="10"/><text class="sc-s" x="495" y="47" style="fill:var(--tg-ink)">titolo nella scheda</text>` +
        `<text class="sc-t" x="380" y="100" style="text-anchor:start">Titolo</text><rect class="sc-cella" x="380" y="122" width="220" height="10" rx="3"/><rect class="sc-cella" x="380" y="142" width="190" height="10" rx="3"/><rect class="sc-cella" x="380" y="162" width="205" height="10" rx="3"/>` +
        `<text class="sc-s sc-c2" x="495" y="200" style="font-weight:700">il body, nel browser</text>` };
  },
  'titoli': () => ({ w: 640, h: 210, nota: 'Sei livelli di titolo: h1 è il titolo della pagina, gli altri sono sottotitoli via via meno importanti. Si usano in ordine, senza saltare livelli.',
    svg: [32, 26, 21, 17, 14, 12].map((z, i) => `<text class="sc-m sc-c1" x="30" y="${22 + i * 33}" style="text-anchor:start;font-size:13px">h${i + 1}</text><text class="sc-t" x="80" y="${22 + i * 33}" style="text-anchor:start;font-size:${z}px">Titolo di livello ${i + 1}</text>`).join('') }),
  'liste': () => {
    const L = (x, t, r) => `<rect class="sc-box" x="${x}" y="10" width="196" height="170" rx="10"/><text class="sc-m sc-c1" x="${x + 98}" y="32" style="font-size:15px">${t}</text>` + r.join('');
    const r = (x, y, m, t, c = '') => `<text class="sc-m ${c}" x="${x + 20}" y="${y}" style="text-anchor:start">${m}</text><text class="sc-s" x="${x + 46}" y="${y}" style="text-anchor:start;fill:var(--tg-ink)">${t}</text>`;
    return { w: 640, h: 190, nota: 'ul fa un elenco puntato, ol un elenco numerato, dl coppie di termine e definizione.',
      svg: L(10, '&lt;ul&gt;', [r(10, 70, '•', 'latte'), r(10, 100, '•', 'pane'), r(10, 130, '•', 'uova')]) + L(222, '&lt;ol&gt;', [r(222, 70, '1.', 'accendi'), r(222, 100, '2.', 'scrivi'), r(222, 130, '3.', 'salva')]) +
        L(434, '&lt;dl&gt;', [`<text class="sc-m" x="454" y="70" style="text-anchor:start">CPU</text><text class="sc-s" x="474" y="92" style="text-anchor:start">il processore</text><text class="sc-m" x="454" y="122" style="text-anchor:start">RAM</text><text class="sc-s" x="474" y="144" style="text-anchor:start">la memoria</text>`]) };
  },
  'celle-unite': () => {
    const C = (x, y, w, h, t, c = 'sc-cella') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/><text class="sc-m" x="${x + w / 2}" y="${y + h / 2}">${t}</text>`;
    return { w: 640, h: 190, nota: 'colspan unisce celle della stessa riga, rowspan celle della stessa colonna.',
      svg: C(40, 20, 240, 40, 'colspan="2"', 'sc-ev1') + C(280, 20, 120, 40, 'C') + C(40, 60, 120, 80, 'rowspan="2"', 'sc-ev3') + C(160, 60, 120, 40, 'E') + C(280, 60, 120, 40, 'F') + C(160, 100, 120, 40, 'H') + C(280, 100, 120, 40, 'I') +
        `<text class="sc-m sc-c1" x="430" y="40" style="text-anchor:start;font-size:12px">&lt;td colspan="2"&gt;</text><text class="sc-m sc-c3" x="430" y="100" style="text-anchor:start;font-size:12px">&lt;td rowspan="2"&gt;</text>` +
        `<text class="sc-s" x="220" y="168">righe da 2, 3 e 2 td: le celle unite prendono il posto delle altre</text>` };
  },
  'get-post': () => ({ w: 640, h: 200, nota: 'Con GET i dati del form finiscono nell\'URL e si vedono; con POST viaggiano nel corpo della richiesta.',
    svg: `<rect class="sc-box" x="10" y="10" width="300" height="180" rx="10"/><text class="sc-t sc-c1" x="160" y="32" style="fill:#3b82f6">method="get"</text>` +
      `<rect class="sc-cella" x="24" y="54" width="272" height="34" rx="17"/><text class="sc-m" x="36" y="71" style="text-anchor:start;font-size:11px">cerca.php<tspan class="sc-c1" style="fill:#3b82f6">?nome=Anna&amp;eta=15</tspan></text>` +
      `<text class="sc-s" x="160" y="114">i dati nella barra degli indirizzi</text><text class="sc-s" x="160" y="138">va bene per ricerche e filtri</text><text class="sc-s" x="160" y="162">mai per le password</text>` +
      `<rect class="sc-box" x="330" y="10" width="300" height="180" rx="10"/><text class="sc-t" x="480" y="32" style="fill:#10b981">method="post"</text>` +
      `<rect class="sc-cella" x="344" y="54" width="272" height="34" rx="17"/><text class="sc-m" x="356" y="71" style="text-anchor:start;font-size:11px">login.php</text>` +
      `<rect class="sc-ev1" x="380" y="100" width="200" height="40" rx="6" style="stroke:#10b981;fill:color-mix(in srgb,#10b981 20%,var(--tg-paper))"/><text class="sc-m" x="480" y="120" style="font-size:11px">utente=anna&amp;pw=•••</text>` +
      `<text class="sc-s" x="480" y="162">i dati nel corpo della richiesta</text>` }),
  'semantica': () => {
    const B = (x, y, w, h, t, c = 'sc-box') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text class="sc-m" x="${x + w / 2}" y="${y + h / 2}" style="font-size:14px">&lt;${t}&gt;</text>`;
    return { w: 640, h: 250, nota: 'I tag semantici dicono che cosa è ogni parte della pagina, non come appare.',
      svg: B(120, 10, 400, 40, 'header', 'sc-acc') + B(120, 56, 400, 30, 'nav', 'sc-ev1') + `<rect class="sc-box" x="120" y="92" width="400" height="110" rx="6"/><text class="sc-m" x="134" y="106" style="text-anchor:start;font-size:14px">&lt;main&gt;</text>` +
        B(134, 118, 250, 76, 'article', 'sc-cella') + B(392, 118, 116, 76, 'aside', 'sc-ev3') + B(120, 208, 400, 34, 'footer', 'sc-acc') };
  },
  'box-calcolo': () => {
    const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    return { w: 640, h: 240, nota: 'Con box-sizing: content-box la larghezza totale è content + 2 × padding + 2 × border; il margin aggiunge spazio fuori.',
      svg: R(20, 20, 380, 200, 'sc-box sc-tratt') + R(40, 40, 340, 160, 'sc-ev3') + R(50, 50, 320, 140, 'sc-ev1') + R(90, 90, 240, 60, 'sc-acc') +
        `<text class="sc-s" x="210" y="32">margin 20</text><text class="sc-s" x="210" y="72">padding 40</text><text class="sc-m" x="210" y="120">width: 240px</text>` +
        `<text class="sc-m" x="420" y="70" style="text-anchor:start;font-size:14px">240</text><text class="sc-s" x="470" y="70" style="text-anchor:start">content</text>` +
        `<text class="sc-m sc-c1" x="420" y="95" style="text-anchor:start;font-size:14px">+ 80</text><text class="sc-s" x="470" y="95" style="text-anchor:start">padding (40 × 2)</text>` +
        `<text class="sc-m sc-c3" x="420" y="120" style="text-anchor:start;font-size:14px">+ 20</text><text class="sc-s" x="470" y="120" style="text-anchor:start">border (10 × 2)</text>` +
        `<path class="sc-l sc-sottile" d="M420 136 L620 136"/><text class="sc-m" x="420" y="156" style="text-anchor:start;font-size:14px">= 340</text><text class="sc-s" x="470" y="156" style="text-anchor:start">larghezza visibile</text>` +
        `<text class="sc-s" x="420" y="188" style="text-anchor:start">+ 40 di margin: occupa 380</text>` };
  },
  'specificita': () => {
    const P = [['#menu', 'sc-c1'], [' ', ''], ['.voce', 'sc-c2'], [' ', ''], ['a', 'sc-c3']], cw = 13.2;
    let x = 60, s = '';
    P.forEach(([t, c]) => { const w = t.length * cw; s += `<text class="sc-u ${c}" x="${x + w / 2}" y="36" style="white-space:pre">${t}</text>`; x += w; });
    s += [['id', '1', 'sc-c1'], ['classi, attributi, pseudo-classi', '1', 'sc-c2'], ['tag e pseudo-elementi', '1', 'sc-c3']].map(([n, v, c], i) => { const X = 360 + i * 90;
      return `<rect class="sc-box" x="${X}" y="14" width="80" height="50" rx="8"/><text class="sc-u ${c}" x="${X + 40}" y="40">${v}</text>`; }).join('') +
      [['id', 'sc-c1'], ['classi', 'sc-c2'], ['tag', 'sc-c3']].map(([n, c], i) => `<text class="sc-s ${c}" x="${400 + i * 90}" y="80" style="font-weight:700">${n}</text>`).join('') +
      `<text class="sc-s" x="360" y="108" style="text-anchor:start">specificità (1, 1, 1)</text>` +
      `<text class="sc-s" x="60" y="140" style="text-anchor:start">Si confronta da sinistra: vince chi ha più id; a parità, più classi; poi più tag.</text>` +
      `<text class="sc-s" x="60" y="164" style="text-anchor:start">Lo stile inline batte tutti i selettori; !important batte anche lo stile inline.</text>`;
    return { w: 640, h: 185, nota: 'La specificità di un selettore si conta in tre colonne.', svg: s };
  },
  'griglia-linee': () => {
    let s = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += `<rect class="sc-cella" x="${120 + c * 130}" y="${30 + r * 60}" width="120" height="50" rx="4"/>`;
    s += `<rect class="sc-acc sc-evid" x="120" y="30" width="250" height="110" rx="6"/><text class="sc-m" x="245" y="78" style="font-size:13px">grid-column: 1 / 3</text><text class="sc-m" x="245" y="98" style="font-size:13px">grid-row: 1 / 3</text>`;
    s += [0, 1, 2, 3].map(i => `<text class="sc-m sc-c1" x="${115 + i * 130}" y="16" style="font-size:14px">${i + 1}</text>`).join('') + [0, 1, 2, 3].map(i => `<text class="sc-m sc-c3" x="100" y="${25 + i * 60}" style="font-size:14px">${i + 1}</text>`).join('');
    return { w: 640, h: 220, nota: 'Le linee della griglia si contano da 1: una griglia di 3 colonne ha 4 linee verticali. 1 / 3 vuol dire dalla linea 1 alla linea 3, cioè due celle.', svg: s };
  },
  'flex-assi': () => {
    const p = 'fa' + (++scN);
    return { w: 640, h: 220, nota: 'Con flex-direction: row l\'asse principale è orizzontale: justify-content sposta lungo quello, align-items lungo l\'asse trasversale.',
      svg: `<defs>${scFreccia(p + 1, 'sc-pf1')}${scFreccia(p + 3, 'sc-pf3')}</defs><rect class="sc-box" x="60" y="20" width="440" height="160" rx="10"/>` +
        [0, 1, 2].map(i => `<rect class="sc-acc" x="${90 + i * 140}" y="70" width="100" height="60" rx="6"/><text class="sc-t" x="${140 + i * 140}" y="100">${i + 1}</text>`).join('') +
        `<line class="sc-l sc-c1" x1="60" y1="200" x2="500" y2="200" marker-end="url(#${p}1)"/><text class="sc-s sc-c1" x="280" y="214" style="font-weight:700">asse principale: justify-content</text>` +
        `<line class="sc-l sc-c3" x1="530" y1="20" x2="530" y2="180" marker-end="url(#${p}3)"/><text class="sc-s sc-c3" x="545" y="90" style="text-anchor:start;font-weight:700">asse</text><text class="sc-s sc-c3" x="545" y="108" style="text-anchor:start;font-weight:700">trasversale:</text><text class="sc-s sc-c3" x="545" y="126" style="text-anchor:start;font-weight:700">align-items</text>` };
  },
  'media-query': () => ({ w: 640, h: 220, nota: '@media (max-width: 600px) applica le regole solo quando la finestra è larga al massimo 600 pixel.',
    svg: `<rect class="sc-box" x="20" y="20" width="110" height="180" rx="14"/><rect class="sc-acc" x="32" y="40" width="86" height="30" rx="4"/>` + [0, 1, 2].map(i => `<rect class="sc-cella" x="32" y="${78 + i * 38}" width="86" height="30" rx="4"/>`).join('') +
      `<text class="sc-s" x="75" y="214">400 px</text>` +
      `<rect class="sc-box" x="190" y="20" width="430" height="180" rx="10"/><rect class="sc-acc" x="204" y="34" width="402" height="30" rx="4"/>` + [0, 1, 2].map(i => `<rect class="sc-cella" x="${204 + i * 136}" y="74" width="130" height="110" rx="4"/>`).join('') +
      `<text class="sc-s" x="405" y="214">1200 px</text><path class="sc-l sc-c3" d="M160 10 L160 210" style="stroke-dasharray:6 5"/><text class="sc-m sc-c3" x="160" y="6" style="font-size:12px">600 px</text>` }),
  'regola-css': () => {
    const P = [['p', 'sc-c1'], [' { ', ''], ['color', 'sc-c2'], [': ', ''], ['red', 'sc-c3'], ['; }', '']], cw = 13.2;
    let x = (640 - P.reduce((n, [t]) => n + t.length, 0) * cw) / 2, s = '';
    P.forEach(([t, c]) => { const w = t.length * cw; s += `<text class="sc-u ${c}" x="${x + w / 2}" y="36" style="white-space:pre">${t}</text>`;
      if (c) s += `<path class="sc-l ${c}" d="M${x + 1} 58 L${x + 1} 66 L${x + w - 1} 66 L${x + w - 1} 58"/>`; x += w; });
    s += [['selettore', 'a chi si applica', 'sc-c1'], ['proprietà', 'che cosa si cambia', 'sc-c2'], ['valore', 'come lo si cambia', 'sc-c3']].map(([n, d, c], i) =>
      `<text class="sc-s ${c}" x="${140 + i * 180}" y="92" style="font-weight:700">${n}</text><text class="sc-s" x="${140 + i * 180}" y="112">${d}</text>`).join('');
    return { w: 640, h: 130, nota: 'Una regola CSS: il selettore, poi tra graffe le dichiarazioni proprietà: valore;', svg: s };
  },
  'esadecimale': () => {
    const P = [['FF', 255, '#ef4444'], ['88', 136, '#10b981'], ['00', 0, '#3b82f6']];
    return { w: 640, h: 190, nota: 'Un colore esadecimale sono tre coppie di cifre: rosso, verde e blu, ognuna da 00 a FF (da 0 a 255).',
      svg: `<text class="sc-u" x="96" y="40" style="font-size:30px">#</text>` + P.map(([h, d, c], i) => { const x = 160 + i * 100;
        return `<text class="sc-u" x="${x}" y="40" style="font-size:30px;fill:${c}">${h}</text><path class="sc-l sc-sottile" d="M${x} 62 L${x} 92" style="stroke:${c}"/><text class="sc-m" x="${x}" y="110" style="font-size:16px">${d}</text>`; }).join('') +
        `<text class="sc-s" x="260" y="150">rgb(255, 136, 0)</text><rect x="470" y="20" width="140" height="140" rx="14" style="fill:#ff8800"/>` };
  },
  'uguaglianza': () => ({ w: 640, h: 170, nota: '== converte i tipi prima di confrontare, === no: per questo conviene usare sempre ===.',
    svg: [['5 == "5"', 'true', 'prima trasforma "5" nel numero 5, poi confronta', 'sc-c3'], ['5 === "5"', 'false', 'numero e stringa: tipi diversi, quindi falso', 'sc-c2'], ['5 === 5', 'true', 'stesso tipo e stesso valore', 'sc-c2']]
      .map(([e, r, d, c], i) => `<text class="sc-u" x="30" y="${30 + i * 52}" style="text-anchor:start;font-size:20px">${e}</text><text class="sc-u ${c}" x="230" y="${30 + i * 52}" style="text-anchor:start;font-size:20px">${r}</text><text class="sc-s" x="320" y="${30 + i * 52}" style="text-anchor:start">${d}</text>`).join('') }),
  'catena-array': () => {
    const p = 'ca' + (++scN), F = `marker-end="url(#${p})"`, R = (y, v, c) => v.map((n, i) => `<rect class="${c}" x="${40 + i * 50}" y="${y}" width="44" height="36" rx="5"/><text class="sc-u" x="${62 + i * 50}" y="${y + 19}" style="font-size:18px">${n}</text>`).join('');
    return { w: 640, h: 250, nota: 'I metodi degli array si possono mettere in fila: ognuno lavora sul risultato del precedente e l\'array di partenza non cambia.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + R(10, [1, 2, 3, 4], 'sc-box') + R(90, [2, 4, 6, 8], 'sc-ev1') + R(170, [6, 8], 'sc-ev3') +
        `<rect class="sc-acc" x="40" y="214" width="94" height="32" rx="5"/><text class="sc-u" x="87" y="231" style="font-size:18px">14</text>` +
        [[48, 86, '.map(x => x * 2)', 'raddoppia ogni elemento', 'sc-c1'], [128, 166, '.filter(x => x > 5)', 'tiene solo quelli maggiori di 5', 'sc-c3'], [208, 212, '.reduce((a, x) => a + x, 0)', 'li somma in un solo valore', 'sc-c2']]
          .map(([a, b, m, d, c]) => `<line class="sc-l" x1="20" y1="${a - 18}" x2="20" y2="${b + 18}" ${F}/><text class="sc-m ${c}" x="260" y="${a + 12}" style="text-anchor:start;font-size:14px">${m}</text><text class="sc-s" x="260" y="${a + 32}" style="text-anchor:start">${d}</text>`).join('') };
  },
  'albero-dom': () => {
    const N = [['document', 320, 22, ''], ['html', 320, 72, ''], ['head', 180, 122, ''], ['body', 460, 122, ''], ['title', 180, 172, ''], ['h1', 330, 172, ''], ['p#saluto', 440, 172, 'sc-c1'], ['button.invia', 570, 172, 'sc-c2']];
    const E = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [3, 6], [3, 7]];
    return { w: 640, h: 230, nota: 'Il browser trasforma l\'HTML in un albero di oggetti. Con querySelector("#saluto") o querySelector(".invia") si prende un nodo per lavorarci.',
      svg: E.map(([a, b]) => `<line class="sc-l sc-sottile" x1="${N[a][1]}" y1="${N[a][2] + 14}" x2="${N[b][1]}" y2="${N[b][2] - 14}"/>`).join('') +
        N.map(([t, x, y, c], i) => `<rect class="${c ? 'sc-acc' : 'sc-box'}" x="${x - t.length * 4.6 - 12}" y="${y - 14}" width="${t.length * 9.2 + 24}" height="28" rx="6"/><text class="sc-m ${c}" x="${x}" y="${y}" style="font-size:14px">${t}</text>`).join('') +
        `<text class="sc-m sc-c1" x="440" y="214" style="font-size:11px">#saluto: id</text><text class="sc-m sc-c2" x="570" y="214" style="font-size:11px">.invia: classe</text>` };
  },
  'stati-http': () => ({ w: 640, h: 200, nota: 'La prima cifra del codice di stato dice com\'è andata la richiesta.',
    svg: [['2xx', 'tutto bene', '200 OK, 201 Created', '#10b981'], ['3xx', 'vai altrove', '301 spostato per sempre', '#3b82f6'], ['4xx', 'errore di chi chiede', '404 Not Found, 401, 403', '#f59e0b'], ['5xx', 'errore del server', '500 Internal Server Error', '#ef4444']]
      .map(([c, t, e, k], i) => { const x = 10 + i * 157; return `<rect class="sc-box" x="${x}" y="10" width="148" height="180" rx="10" style="stroke:${k}"/><text class="sc-u" x="${x + 74}" y="50" style="fill:${k};font-size:30px">${c}</text>` +
        `<text class="sc-t" x="${x + 74}" y="100" style="font-size:15px">${t}</text>` + e.split(', ').map((r, j) => `<text class="sc-s" x="${x + 74}" y="${135 + j * 20}">${r}</text>`).join(''); }).join('') }),
  'try-catch': () => {
    const p = 'tc' + (++scN), F = c => `marker-end="url(#${p + c})"`;
    return { w: 640, h: 230, nota: 'Se nel try qualcosa va storto si salta subito al catch; il finally viene eseguito in ogni caso.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}${scFreccia(p + 3, 'sc-pf3')}${scFreccia(p + 2, 'sc-pf2')}</defs>` + scBox(220, 10, 200, 50, 'try { ... }', '', 'sc-acc') + scBox(40, 100, 200, 50, 'catch (e) { ... }', '', 'sc-ev3') + scBox(220, 172, 200, 50, 'finally { ... }', '', 'sc-box') +
        `<path class="sc-l sc-c3" d="M240 62 L170 96" ${F(3)}/><text class="sc-s sc-c3" x="150" y="68" style="font-weight:700">errore!</text>` +
        `<path class="sc-l sc-c2" d="M400 62 L470 130 L422 182" ${F(2)}/><text class="sc-s sc-c2" x="520" y="120" style="font-weight:700">tutto bene</text>` +
        `<path class="sc-l" d="M150 152 L240 176" ${F('')}/><text class="sc-s" x="320" y="160">sempre</text>` };
  },
  'campionamento': () => {
    const f = x => 100 - 60 * Math.sin((x - 40) / 85) - 18 * Math.sin((x - 40) / 31);
    let d = 'M40 ' + f(40).toFixed(1); for (let x = 42; x <= 600; x += 2) d += ` L${x} ${f(x).toFixed(1)}`;
    let s = [40, 60, 80, 100, 120, 140, 160].map(y => `<line class="sc-l sc-sottile" x1="36" y1="${y}" x2="604" y2="${y}" style="opacity:.18"/>`).join('') + `<path class="sc-l sc-c1" d="${d}" style="opacity:.7"/>`;
    for (let x = 40; x <= 600; x += 40) { const y = f(x), q = Math.round(y / 20) * 20; s += `<line class="sc-l sc-sottile" x1="${x}" y1="180" x2="${x}" y2="${y.toFixed(1)}" style="opacity:.35"/><circle class="sc-pallino3" cx="${x}" cy="${q}" r="5"/>`; }
    return { w: 640, h: 200, nota: 'In blu il segnale analogico. Campionare: si misura a intervalli regolari (le linee verticali). Quantizzare: ogni misura si arrotonda al livello più vicino (i punti arancioni).', svg: s };
  },
  'posizionale': () => {
    const C = [['4', '10²', '400'], ['3', '10¹', '30'], ['2', '10⁰', '2']], D = [['1', '2²', '4'], ['0', '2¹', '0'], ['1', '2⁰', '1']];
    const R = (y, A, t, c) => `<text class="sc-s" x="20" y="${y + 24}" style="text-anchor:start;font-weight:700">${t}</text>` + A.map(([d, p, v], i) => `<rect class="sc-acc" x="${150 + i * 70}" y="${y}" width="60" height="48" rx="6"/><text class="sc-u" x="${180 + i * 70}" y="${y + 25}">${d}</text><text class="sc-m ${c}" x="${180 + i * 70}" y="${y + 66}">${p}</text>`).join('') +
      `<text class="sc-m" x="380" y="${y + 25}" style="text-anchor:start;font-size:15px">= ${A.map(([d, p]) => d + '·' + p).join(' + ')}</text>`;
    return { w: 640, h: 200, nota: 'Nei sistemi posizionali ogni cifra vale cifra × base elevata alla sua posizione, contando da 0 a destra.',
      svg: R(10, C, 'base 10', 'sc-c1') + `<text class="sc-m" x="380" y="60" style="text-anchor:start">= 432</text>` + R(110, D, 'base 2', 'sc-c2') + `<text class="sc-m" x="380" y="160" style="text-anchor:start">= 5</text>` };
  },
  'divisioni': () => {
    const p = 'dv' + (++scN), R = [[13, 6, 1], [6, 3, 0], [3, 1, 1], [1, 0, 1]];
    return { w: 640, h: 220, nota: 'Le divisioni successive per 2: si divide finché il quoziente è 0, poi si leggono i resti dal basso verso l\'alto. 13 in base 10 = 1101 in base 2.',
      svg: `<defs>${scFreccia(p, 'sc-pf3')}</defs>` + R.map(([n, q, r], i) => `<text class="sc-m" x="120" y="${30 + i * 44}" style="font-size:17px;text-anchor:end">${n} : 2 =</text><text class="sc-m" x="150" y="${30 + i * 44}" style="font-size:17px">${q}</text>` +
        `<text class="sc-s" x="200" y="${30 + i * 44}">resto</text><rect class="sc-ev3" x="230" y="${14 + i * 44}" width="34" height="32" rx="6"/><text class="sc-u sc-c3" x="247" y="${31 + i * 44}" style="font-size:18px">${r}</text>`).join('') +
        `<path class="sc-l sc-c3" d="M290 160 L290 26" marker-end="url(#${p})"/><text class="sc-s sc-c3" x="304" y="94" style="text-anchor:start;font-weight:700">si legge dal basso</text>` +
        `<text class="sc-u sc-c3" x="500" y="94" style="font-size:30px">1101</text>` };
  },
  'lunghezza-fissa': () => ({ w: 640, h: 210, nota: 'Con n bit si scrivono 2ⁿ parole diverse. Per codificare 5 simboli servono 3 bit, perché 2 bit danno solo 4 parole.',
    svg: [[1, ['0', '1']], [2, ['00', '01', '10', '11']], [3, ['000', '001', '010', '011', '100', '101', '110', '111']]].map(([n, P], r) => { const y = 14 + r * 64;
      return `<text class="sc-t" x="20" y="${y + 18}" style="text-anchor:start;font-size:15px">${n} bit</text><text class="sc-s" x="20" y="${y + 40}" style="text-anchor:start">${P.length} parole</text>` +
        P.map((w, i) => `<rect class="${r === 2 && i < 5 ? 'sc-acc' : 'sc-box'}" x="${110 + i * 64}" y="${y}" width="58" height="34" rx="5"/><text class="sc-m" x="${139 + i * 64}" y="${y + 17}" style="font-size:14px">${w}</text>`).join(''); }).join('') +
      `<text class="sc-s sc-c1" x="270" y="196" style="font-weight:700">i 5 simboli A, B, C, D, E stanno nelle prime 5 parole da 3 bit</text>` }),
  'stati-processo': () => {
    const p = 'sp' + (++scN), F = `marker-end="url(#${p})"`, N = { n: [70, 50, 'nuovo'], p: [250, 50, 'pronto'], e: [450, 50, 'in esecuzione'], t: [570, 150, 'terminato'], a: [350, 170, 'in attesa'] };
    const B = ([x, y, t], c) => `<rect class="${c}" x="${x - 62}" y="${y - 20}" width="124" height="40" rx="20"/><text class="sc-t" x="${x}" y="${y}" style="font-size:14px">${t}</text>`;
    const L = (d, t, x, y) => `<path class="sc-l sc-sottile" d="${d}" ${F}/><text class="sc-s" x="${x}" y="${y}">${t}</text>`;
    return { w: 640, h: 210, nota: 'Gli stati di un processo: solo uno alla volta per CPU è in esecuzione, gli altri aspettano il loro turno (pronti) o un dato (in attesa).',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + B(N.n, 'sc-box') + B(N.p, 'sc-ev1') + B(N.e, 'sc-acc') + B(N.t, 'sc-box') + B(N.a, 'sc-ev3') +
        L('M132 50 L184 50', 'ammesso', 158, 34) + L('M312 42 L384 42', 'scelto dallo scheduler', 350, 22) + L('M388 60 L316 60', 'tempo scaduto', 350, 76) +
        L('M470 72 L550 128', 'finito', 535, 96) + L('M440 72 L380 148', 'aspetta I/O', 450, 120) + L('M290 170 L250 74', 'I/O completato', 228, 128) };
  },
  'paginazione': () => {
    const p = 'pg' + (++scN), F = `marker-end="url(#${p})"`, T = [[0, 5], [1, 2], [2, 7], [3, 0]], K = ['sc-ev1', 'sc-ev3', 'sc-acc', 'sc-cella'];
    let s = `<defs>${scFreccia(p, 'sc-pf')}</defs><text class="sc-s" x="80" y="14" style="font-weight:700">pagine del processo</text><text class="sc-s" x="320" y="14" style="font-weight:700">tabella delle pagine</text><text class="sc-s" x="550" y="14" style="font-weight:700">frame in RAM</text>`;
    T.forEach(([pg, fr], i) => { s += `<rect class="${K[i]}" x="30" y="${28 + i * 44}" width="100" height="38" rx="4"/><text class="sc-m" x="80" y="${47 + i * 44}">pagina ${pg}</text>` +
      `<rect class="sc-cella" x="270" y="${28 + i * 44}" width="50" height="38"/><text class="sc-m" x="295" y="${47 + i * 44}">${pg}</text><rect class="sc-cella" x="320" y="${28 + i * 44}" width="50" height="38"/><text class="sc-m sc-c1" x="345" y="${47 + i * 44}">${fr}</text>` +
      `<line class="sc-l sc-sottile" x1="134" y1="${47 + i * 44}" x2="266" y2="${47 + i * 44}" ${F}/>`; });
    for (let k = 0; k < 8; k++) { const i = T.findIndex(([, fr]) => fr === k); s += `<rect class="${i < 0 ? 'sc-box' : K[i]}" x="500" y="${24 + k * 22}" width="100" height="20" rx="3"/><text class="sc-m" x="614" y="${34 + k * 22}" style="font-size:11px">${k}</text>`; }
    T.forEach(([, fr], i) => { s += `<line class="sc-l sc-sottile sc-c1" x1="374" y1="${47 + i * 44}" x2="496" y2="${34 + fr * 22}" ${F}/>`; });
    return { w: 640, h: 210, nota: 'La paginazione: il processo è diviso in pagine della stessa grandezza; la tabella dice in quale frame della RAM sta ogni pagina, anche in posti non vicini.', svg: s };
  },
  'permessi': () => {
    const G = [['-', 'tipo', '', ''], ['rwx', 'proprietario', '4 + 2 + 1 = 7', 'sc-c1'], ['r-x', 'gruppo', '4 + 0 + 1 = 5', 'sc-c2'], ['---', 'altri', '0 + 0 + 0 = 0', 'sc-c3']];
    let x = 110, s = '';
    G.forEach(([t, n, v, c]) => { const w = t.length * 26; s += `<text class="sc-u ${c}" x="${x + w / 2}" y="36" style="font-size:40px;letter-spacing:4px">${t}</text>` +
      `<path class="sc-l ${c || 'sc-sottile'}" d="M${x + 3} 66 L${x + 3} 74 L${x + w - 3} 74 L${x + w - 3} 66"/><text class="sc-s ${c}" x="${x + w / 2}" y="94" style="font-weight:700">${n}</text><text class="sc-m" x="${x + w / 2}" y="118" style="font-size:12px">${v}</text>`; x += w + 40; });
    s += `<text class="sc-s" x="320" y="152">tipo: - file, d cartella; r = lettura (4), w = scrittura (2), x = esecuzione (1)</text><text class="sc-m" x="320" y="178" style="font-size:16px">chmod 750 file</text>`;
    return { w: 640, h: 195, nota: 'I permessi UNIX: tre gruppi di tre lettere, che si possono scrivere anche come tre cifre ottali.', svg: s };
  },
  'cipolla': () => ({ w: 640, h: 290, nota: 'La struttura a cipolla: al centro il kernel, che parla con l\'hardware; ogni strato usa i servizi di quello più interno e l\'utente vede solo quello esterno.',
    svg: [['programmi applicativi', 'sc-k0'], ['interprete dei comandi (shell)', 'sc-k1'], ['file system', 'sc-k1'], ['gestione delle periferiche', 'sc-k2'], ['gestione della memoria', 'sc-k2'], ['kernel', 'sc-k3']]
      .map(([t, c], i) => { const ry = 140 - i * 24; return `<ellipse class="sc-cerchio ${c}" cx="320" cy="145" rx="${ry * 2.2}" ry="${ry}"/><text class="sc-s" x="320" y="${i === 5 ? 145 : 145 - ry + 13}" style="fill:var(--tg-ink);font-weight:${i === 5 ? 700 : 400}">${t}</text>`; }).join('') }),
  'gray': () => {
    const B = n => n.toString(2).padStart(3, '0'), G = n => B(n ^ (n >> 1));
    let s = `<text class="sc-s" x="160" y="14" style="font-weight:700">binario naturale</text><text class="sc-s" x="460" y="14" style="font-weight:700">Gray</text>`;
    for (let n = 0; n < 8; n++) { const y = 34 + n * 24, b = B(n), g = G(n), pb = n ? B(n - 1) : b, pg = n ? G(n - 1) : g;
      s += `<text class="sc-m" x="40" y="${y}" style="font-size:14px">${n}</text>` + [...b].map((c, k) => `<text class="sc-m ${n && c !== pb[k] ? 'sc-c3' : ''}" x="${136 + k * 22}" y="${y}" style="font-size:16px">${c}</text>`).join('') +
        `<text class="sc-s sc-c3" x="230" y="${y}">${n ? [...b].filter((c, k) => c !== pb[k]).length + ' cambiano' : ''}</text>` +
        [...g].map((c, k) => `<text class="sc-m ${n && c !== pg[k] ? 'sc-c2' : ''}" x="${436 + k * 22}" y="${y}" style="font-size:16px">${c}</text>`).join('') + (n ? `<text class="sc-s sc-c2" x="530" y="${y}">1 cambia</text>` : ''); }
    return { w: 640, h: 230, nota: 'Contando da un numero al successivo, nel binario naturale possono cambiare più bit insieme; nel codice di Gray ne cambia sempre uno solo.', svg: s };
  },
  'barre-qr': () => {
    let s = '', x = 60; const W = [2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 2, 1, 3, 1, 1, 2];
    W.forEach((w, i) => { if (i % 2 === 0) s += `<rect x="${x}" y="30" width="${w * 3}" height="110" style="fill:var(--tg-ink)"/>`; x += w * 3 + 2; });
    const Q = (ox, oy) => `<rect x="${ox}" y="${oy}" width="42" height="42" style="fill:var(--tg-ink)"/><rect x="${ox + 6}" y="${oy + 6}" width="30" height="30" style="fill:var(--tg-paper)"/><rect x="${ox + 12}" y="${oy + 12}" width="18" height="18" style="fill:var(--tg-ink)"/>`;
    s += Q(400, 25) + Q(518, 25) + Q(400, 143);
    let r = 7; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { r = (r * 73 + 41) % 101; const a = i * 10 + 400, b = j * 10 + 25; if (r % 2 && !((i < 5 && j < 5) || (i > 6 && j < 5) || (i < 5 && j > 6))) s += `<rect x="${a}" y="${b}" width="10" height="10" style="fill:var(--tg-ink)"/>`; }
    s += `<text class="sc-s" x="150" y="168" style="font-weight:700">monodimensionale</text><text class="sc-s" x="150" y="186">si legge in una sola direzione</text>` +
      `<text class="sc-s" x="460" y="208" style="font-weight:700">bidimensionale</text>`;
    return { w: 640, h: 220, nota: 'A sinistra un codice a barre (le informazioni stanno nella larghezza delle barre), a destra un QR Code (le informazioni stanno in una griglia di moduli).', svg: s };
  },
  'bcd': () => ({ w: 640, h: 170, nota: 'In BCD ogni cifra decimale si scrive da sola con 4 bit (pesi 8 4 2 1). Non è la conversione in binario di tutto il numero: 59 in binario sarebbe 111011.',
    svg: [['5', '0101'], ['9', '1001']].map(([d, b], i) => { const x = 180 + i * 280;
      return `<text class="sc-u" x="${x}" y="34" style="font-size:36px">${d}</text><path class="sc-l sc-sottile" d="M${x} 58 L${x} 84"/>` + [...b].map((c, k) => `<rect class="${c === '1' ? 'sc-acc' : 'sc-box'}" x="${x - 82 + k * 42}" y="90" width="38" height="40" rx="5"/><text class="sc-u" x="${x - 63 + k * 42}" y="111" style="font-size:18px">${c}</text><text class="sc-m sc-c1" x="${x - 63 + k * 42}" y="146" style="font-size:12px">${[8, 4, 2, 1][k]}</text>`).join(''); }).join('') }),
  'codice-fiscale': () => {
    const P = [['RSS', 'cognome', 'sc-c1'], ['MRA', 'nome', 'sc-c2'], ['80', 'anno', 'sc-c3'], ['A', 'mese', 'sc-ca'], ['01', 'giorno', 'sc-c1'], ['H501', 'comune', 'sc-c2'], ['U', 'controllo', 'sc-c3']], cw = 17;
    let x = 64, s = '';
    P.forEach(([t, n, c], i) => { const w = t.length * cw + 8; s += `<text class="sc-u ${c}" x="${x + w / 2}" y="34" style="font-size:28px">${t}</text><path class="sc-l ${c}" d="M${x + 2} 58 L${x + 2} 66 L${x + w - 2} 66 L${x + w - 2} 58"/>` +
      `<text class="sc-s ${c}" x="${x + w / 2}" y="${i % 2 ? 108 : 86}" style="font-weight:700">${n}</text>`; x += w + 10; });
    return { w: 640, h: 125, nota: 'Le parti del codice fiscale, sull\'esempio classico di Mario Rossi nato a Roma il 1° gennaio 1980. Per le donne al giorno si aggiunge 40.', svg: s };
  },
  'parita': () => ({ w: 640, h: 180, nota: 'Il bit di parità (pari) si aggiunge in fondo perché il numero di 1 sia pari. Se all\'arrivo il conteggio è dispari, c\'è stato un errore.',
    svg: [['1011001', '0', 'quattro 1: si aggiunge 0', ''], ['1011011', '1', 'cinque 1: si aggiunge 1', '']].map(([d, b, t], r) => { const y = 14 + r * 80;
      return [...d].map((c, k) => `<rect class="sc-box" x="${60 + k * 44}" y="${y}" width="40" height="40" rx="5"/><text class="sc-u" x="${80 + k * 44}" y="${y + 21}" style="font-size:18px">${c}</text>`).join('') +
        `<rect class="sc-ev3" x="${60 + 7 * 44 + 14}" y="${y}" width="40" height="40" rx="5"/><text class="sc-u sc-c3" x="${80 + 7 * 44 + 14}" y="${y + 21}" style="font-size:18px">${b}</text><text class="sc-s" x="${60 + 8 * 44 + 30}" y="${y + 21}" style="text-anchor:start">${t}</text>`; }).join('') +
      `<text class="sc-s sc-c3" x="${80 + 7 * 44 + 14}" y="172" style="font-weight:700">bit di parità</text>` }),
  'prologo-epilogo': () => {
    const p = 'pe' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 220, nota: 'Prologo P(mutex), sezione critica, epilogo V(mutex): con mutex che parte da 1 nella sezione critica entra un processo alla volta, gli altri aspettano in coda.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + scBox(200, 10, 240, 44, 'P(mutex)', '', 'sc-ev3') + scBox(200, 82, 240, 54, 'sezione critica', 'un processo alla volta', 'sc-acc') + scBox(200, 164, 240, 44, 'V(mutex)', '', 'sc-ev1') +
        `<line class="sc-l" x1="320" y1="56" x2="320" y2="78" ${F}/><line class="sc-l" x1="320" y1="138" x2="320" y2="160" ${F}/>` +
        `<text class="sc-s sc-c3" x="455" y="24" style="text-anchor:start;font-weight:700">prologo</text><text class="sc-s" x="455" y="42" style="text-anchor:start">mutex 1 → 0, si entra</text>` +
        `<text class="sc-s sc-c1" x="455" y="178" style="text-anchor:start;font-weight:700">epilogo</text><text class="sc-s" x="455" y="196" style="text-anchor:start">sveglia chi aspetta</text>` +
        ['P2', 'P3'].map((n, i) => `<circle class="sc-ev3" cx="${60 + i * 54}" cy="32" r="20"/><text class="sc-m" x="${60 + i * 54}" y="32">${n}</text>`).join('') + `<text class="sc-s" x="87" y="70">in coda su mutex</text>` +
        `<circle class="sc-acc" cx="160" cy="109" r="20"/><text class="sc-m" x="160" y="109">P1</text>` };
  },
  'memoria-messaggi': () => {
    const p = 'mm' + (++scN), F = c => `marker-end="url(#${p + c})"`, P = (x, y, t) => `<circle class="sc-acc" cx="${x}" cy="${y}" r="24"/><text class="sc-m" x="${x}" y="${y}">${t}</text>`;
    return { w: 640, h: 210, nota: 'Due modi di comunicare: con la memoria comune i processi leggono e scrivono le stesse variabili; con lo scambio di messaggi ognuno ha la sua memoria e si mandano messaggi.',
      svg: `<defs>${scFreccia(p + 1, 'sc-pf1')}${scFreccia(p + 2, 'sc-pf2')}</defs><rect class="sc-box" x="10" y="10" width="300" height="190" rx="10"/><text class="sc-t" x="160" y="30" style="font-size:15px">memoria comune</text>` +
        P(60, 150, 'P1') + P(260, 150, 'P2') + `<rect class="sc-ev1" x="110" y="56" width="100" height="50" rx="6"/><text class="sc-m" x="160" y="81">x = 5</text>` +
        `<line class="sc-l sc-c1" x1="76" y1="132" x2="112" y2="104" ${F(1)}/><line class="sc-l sc-c1" x1="244" y1="132" x2="208" y2="104" ${F(1)}/><text class="sc-s" x="160" y="180">tutti e due la leggono e la scrivono</text>` +
        `<rect class="sc-box" x="330" y="10" width="300" height="190" rx="10"/><text class="sc-t" x="480" y="30" style="font-size:15px">scambio di messaggi</text>` + P(380, 110, 'P1') + P(580, 110, 'P2') +
        `<rect class="sc-ev3" x="450" y="66" width="60" height="38" rx="4"/><path class="sc-l sc-sottile sc-c3" d="M450 66 L480 88 L510 66"/>` +
        `<line class="sc-l sc-c2" x1="406" y1="120" x2="554" y2="120" ${F(2)}/><text class="sc-m sc-c2" x="480" y="140" style="font-size:12px">send / receive</text><text class="sc-s" x="480" y="180">niente variabili in comune</text>` };
  },
  'semaforo': () => ({ w: 640, h: 210, nota: 'Un semaforo è un contatore con una coda. P (wait) lo abbassa e, se non si può, mette il processo in coda; V (signal) lo alza o sveglia il primo della coda.',
    svg: `<rect class="sc-acc" x="230" y="20" width="180" height="90" rx="12"/><text class="sc-s" x="320" y="38" style="fill:var(--tg-ink)">semaforo s</text><text class="sc-u" x="320" y="76" style="font-size:36px">0</text>` +
      `<rect class="sc-box" x="230" y="130" width="180" height="60" rx="10"/><text class="sc-s" x="320" y="146">coda</text>` + ['P3', 'P4'].map((n, i) => `<circle class="sc-ev3" cx="${290 + i * 60}" cy="170" r="15"/><text class="sc-m" x="${290 + i * 60}" y="170" style="font-size:12px">${n}</text>`).join('') +
      `<text class="sc-u sc-c3" x="110" y="50" style="font-size:24px">P(s)</text><text class="sc-s" x="110" y="80">se s > 0: s = s - 1</text><text class="sc-s" x="110" y="100">altrimenti: in coda</text>` +
      `<text class="sc-u sc-c1" x="530" y="50" style="font-size:24px">V(s)</text><text class="sc-s" x="530" y="80">se c'è coda: sveglia</text><text class="sc-s" x="530" y="100">altrimenti: s = s + 1</text>` }),
  'overlap-interleave': () => {
    const B = (x, y, w, c, t) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="26" rx="4"/><text class="sc-m" x="${x + w / 2}" y="${y + 13}" style="font-size:12px">${t}</text>`;
    return { w: 640, h: 200, nota: 'Overlapping: con più CPU i processi vanno davvero insieme. Interleaving: con una CPU sola si alternano a pezzetti, e l\'ordine dei pezzetti può cambiare.',
      svg: `<text class="sc-t" x="20" y="20" style="text-anchor:start;font-size:15px">overlapping</text><text class="sc-s" x="20" y="52" style="text-anchor:start">CPU 1</text><text class="sc-s" x="20" y="84" style="text-anchor:start">CPU 2</text>` +
        B(90, 39, 440, 'sc-ev1', 'P1') + B(90, 71, 440, 'sc-ev3', 'P2') +
        `<text class="sc-t" x="20" y="130" style="text-anchor:start;font-size:15px">interleaving</text><text class="sc-s" x="20" y="162" style="text-anchor:start">CPU</text>` +
        [[90, 100, 'sc-ev1', 'P1'], [190, 80, 'sc-ev3', 'P2'], [270, 60, 'sc-ev1', 'P1'], [330, 110, 'sc-ev3', 'P2'], [440, 90, 'sc-ev1', 'P1']].map(([x, w, c, t]) => B(x, 149, w, c, t)).join('') +
        `<path class="sc-l sc-sottile" d="M90 194 L600 194"/><text class="sc-s" x="610" y="182" style="text-anchor:end">tempo →</text>` };
  },
  'attesa-circolare': () => {
    const p = 'ac' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 220, nota: 'Il grafo di Holt di un deadlock: P1 tiene R1 e aspetta R2, P2 tiene R2 e aspetta R1. Il ciclo vuol dire che nessuno dei due può andare avanti.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><circle class="sc-acc" cx="180" cy="50" r="30"/><text class="sc-t" x="180" y="50">P1</text><circle class="sc-acc" cx="460" cy="170" r="30"/><text class="sc-t" x="460" y="170">P2</text>` +
        `<rect class="sc-ev3" x="430" y="20" width="60" height="60" rx="4"/><text class="sc-t" x="460" y="50">R2</text><rect class="sc-ev3" x="150" y="140" width="60" height="60" rx="4"/><text class="sc-t" x="180" y="170">R1</text>` +
        `<line class="sc-l" x1="214" y1="50" x2="424" y2="50" ${F}/><text class="sc-s" x="320" y="36">P1 chiede R2</text>` +
        `<line class="sc-l" x1="460" y1="84" x2="460" y2="136" ${F}/><text class="sc-s" x="470" y="110" style="text-anchor:start">R2 è assegnata a P2</text>` +
        `<line class="sc-l" x1="426" y1="170" x2="216" y2="170" ${F}/><text class="sc-s" x="320" y="190">P2 chiede R1</text>` +
        `<line class="sc-l" x1="180" y1="136" x2="180" y2="84" ${F}/><text class="sc-s" x="170" y="110" style="text-anchor:end">R1 è assegnata a P1</text>` };
  },
  'lettori-scrittori': () => {
    const P = (x, y, t, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="18"/><text class="sc-m" x="${x}" y="${y}" style="font-size:12px">${t}</text>`;
    return { w: 640, h: 200, nota: 'Più lettori possono leggere insieme, perché nessuno cambia i dati; uno scrittore invece deve stare da solo.',
      svg: `<rect class="sc-box" x="10" y="10" width="300" height="180" rx="10"/><text class="sc-t sc-c2" x="160" y="30" style="font-size:15px;fill:#10b981">sì: tanti lettori insieme</text><rect class="sc-acc" x="110" y="70" width="100" height="70" rx="8"/><text class="sc-s" x="160" y="105" style="fill:var(--tg-ink)">i dati</text>` +
        P(60, 70, 'L1', 'sc-ev1') + P(60, 140, 'L2', 'sc-ev1') + P(260, 70, 'L3', 'sc-ev1') + P(260, 140, 'L4', 'sc-ev1') +
        `<rect class="sc-box" x="330" y="10" width="300" height="180" rx="10"/><text class="sc-t" x="480" y="30" style="font-size:15px;fill:#ef4444">uno scrittore da solo</text><rect class="sc-acc" x="430" y="70" width="100" height="70" rx="8"/><text class="sc-s" x="480" y="105" style="fill:var(--tg-ink)">i dati</text>` +
        P(380, 105, 'S', 'sc-ev3') + P(580, 70, 'L1', 'sc-ev1') + P(580, 140, 'S2', 'sc-ev3') + `<text class="sc-s" x="580" y="174">aspettano</text>` };
  },
  'monitor': () => ({ w: 640, h: 230, nota: 'Un monitor: i dati privati si toccano solo con le sue procedure, e dentro c\'è un processo alla volta. Chi deve aspettare una condizione va nella sua coda con wait.',
    svg: `<rect class="sc-acc" x="180" y="10" width="300" height="210" rx="14"/><text class="sc-t" x="330" y="30">monitor</text>` +
      `<rect class="sc-ev3" x="200" y="46" width="260" height="44" rx="6"/><text class="sc-s" x="330" y="68" style="fill:var(--tg-ink)">dati privati: libere = 0</text>` +
      `<rect class="sc-box" x="200" y="100" width="125" height="40" rx="6"/><text class="sc-m" x="262" y="120" style="font-size:12px">alloca()</text><rect class="sc-box" x="335" y="100" width="125" height="40" rx="6"/><text class="sc-m" x="397" y="120" style="font-size:12px">rilascia()</text>` +
      `<rect class="sc-box" x="200" y="152" width="260" height="54" rx="6"/><text class="sc-m sc-c1" x="215" y="170" style="text-anchor:start;font-size:12px">condition c: coda di wait</text>` + ['P4', 'P5'].map((n, i) => `<circle class="sc-ev1" cx="${235 + i * 40}" cy="192" r="11"/><text class="sc-m" x="${235 + i * 40}" y="192" style="font-size:10px">${n}</text>`).join('') +
      ['P1', 'P2', 'P3'].map((n, i) => `<circle class="sc-ev3" cx="${40 + i * 44}" cy="120" r="17"/><text class="sc-m" x="${40 + i * 44}" y="120" style="font-size:11px">${n}</text>`).join('') + `<text class="sc-s" x="84" y="156">coda d\'ingresso</text>` +
      `<text class="sc-s" x="560" y="110">un processo</text><text class="sc-s" x="560" y="128">alla volta</text>` }),
  'buffer-circolare': () => {
    const p = 'bc' + (++scN), N = 8, cx = 220, cy = 115, R = 85, r = 45;
    let s = `<defs>${scFreccia(p + 1, 'sc-pf1')}${scFreccia(p + 2, 'sc-pf2')}</defs>`;
    for (let i = 0; i < N; i++) { const a0 = (i / N) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / N) * 2 * Math.PI - Math.PI / 2, pt = (a, k) => [(cx + k * Math.cos(a)).toFixed(1), (cy + k * Math.sin(a)).toFixed(1)];
      const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r), [x3, y3] = pt(a0, r), pieno = i >= 2 && i < 6;
      s += `<path class="${pieno ? 'sc-acc' : 'sc-box'}" d="M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r} ${r} 0 0 0 ${x3} ${y3} Z"/>`;
      const [tx, ty] = pt((a0 + a1) / 2, (R + r) / 2); s += `<text class="sc-m" x="${tx}" y="${ty}" style="font-size:12px">${pieno ? '●' : i}</text>`; }
    const pa = k => { const a = (k / N) * 2 * Math.PI - Math.PI / 2; return [(cx + (R + 30) * Math.cos(a)).toFixed(1), (cy + (R + 30) * Math.sin(a)).toFixed(1), (cx + (R + 4) * Math.cos(a)).toFixed(1), (cy + (R + 4) * Math.sin(a)).toFixed(1)]; };
    const [ax, ay, bx, by] = pa(6.5), [cx2, cy2, dx, dy] = pa(2.5);
    s += `<line class="sc-l sc-c1" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" marker-end="url(#${p}1)"/><line class="sc-l sc-c2" x1="${cx2}" y1="${cy2}" x2="${dx}" y2="${dy}" marker-end="url(#${p}2)"/>`;
    s += `<text class="sc-s sc-c1" x="380" y="60" style="text-anchor:start;font-weight:700">in: dove scrive il produttore</text><text class="sc-s sc-c2" x="380" y="90" style="text-anchor:start;font-weight:700">out: dove legge il consumatore</text>` +
      `<text class="sc-s" x="380" y="130" style="text-anchor:start">dopo l'ultima cella si riparte da 0:</text><text class="sc-m" x="380" y="154" style="text-anchor:start">in = (in + 1) % N</text>`;
    return { w: 640, h: 230, nota: 'Il buffer circolare con N = 8 celle: quattro sono piene. Il produttore scrive in in, il consumatore legge da out, e tutti e due girano in tondo.', svg: s };
  },
  'mailbox': () => {
    const p = 'mb' + (++scN), F = `marker-end="url(#${p})"`, P = (x, y, t) => `<circle class="sc-acc" cx="${x}" cy="${y}" r="24"/><text class="sc-m" x="${x}" y="${y}">${t}</text>`;
    return { w: 640, h: 200, nota: 'Con la mailbox chi manda e chi riceve non si conoscono: tutti usano la stessa casella, che tiene i messaggi in coda.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + P(60, 50, 'P1') + P(60, 150, 'P2') + P(580, 100, 'P3') +
        `<rect class="sc-ev3" x="250" y="60" width="140" height="80" rx="10"/><text class="sc-t" x="320" y="50" style="font-size:15px">mailbox</text>` + [0, 1, 2].map(i => `<rect class="sc-box" x="${262 + i * 40}" y="82" width="34" height="36" rx="3"/><path class="sc-l sc-sottile" d="M${262 + i * 40} 82 L${279 + i * 40} 100 L${296 + i * 40} 82"/>`).join('') +
        `<line class="sc-l" x1="86" y1="58" x2="246" y2="88" ${F}/><line class="sc-l" x1="86" y1="142" x2="246" y2="112" ${F}/><line class="sc-l" x1="394" y1="100" x2="552" y2="100" ${F}/>` +
        `<text class="sc-m" x="160" y="50" style="font-size:12px">send(M, msg)</text><text class="sc-m" x="160" y="160" style="font-size:12px">send(M, msg)</text><text class="sc-m" x="470" y="88" style="font-size:12px">receive(M)</text>` };
  },
  'php-server': () => {
    const p = 'ps' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 210, nota: 'Il PHP viene eseguito sul server: al browser arriva solo l\'HTML che il programma ha prodotto, mai il codice PHP.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-box" x="10" y="20" width="200" height="170" rx="10"/><text class="sc-t" x="110" y="40" style="font-size:15px">browser</text>` +
        scCodice(26, 80, [[['&lt;p&gt;Ciao Anna&lt;/p&gt;', 'sc-c2']]]) + `<text class="sc-s" x="110" y="130">vede solo HTML</text>` +
        `<rect class="sc-acc" x="400" y="20" width="230" height="170" rx="10"/><text class="sc-t" x="515" y="40" style="font-size:15px">server web + PHP</text>` +
        scCodice(414, 80, [[['&lt;p&gt;Ciao ', ''], ['&lt;?= $nome ?&gt;', 'sc-c3'], ['&lt;/p&gt;', '']]], 20, 12) + `<text class="sc-s" x="515" y="130">esegue il PHP</text>` +
        `<line class="sc-l sc-c1" x1="214" y1="70" x2="396" y2="70" ${F}/><text class="sc-s sc-c1" x="305" y="56" style="font-weight:700">richiesta: saluto.php</text>` +
        `<line class="sc-l sc-c2" x1="396" y1="150" x2="214" y2="150" ${F}/><text class="sc-s sc-c2" x="305" y="170" style="font-weight:700">risposta: solo HTML</text>` };
  },
  'pdo': () => ({ w: 640, h: 200, nota: 'Con PDO la query si prepara con i segnaposto, poi si esegue passando i valori: così l\'input dell\'utente non diventa mai codice SQL.',
    svg: scCatena('pd' + (++scN), [['new PDO', 'connessione'], ['prepare', 'query con ?', 'sc-acc'], ['execute', 'i valori', 'sc-acc'], ['fetch', 'le righe']], 14) +
      scCodice(20, 116, [[['$st = $pdo->prepare(', ''], ['"SELECT * FROM studenti WHERE classe = ?"', 'sc-c1'], [');', '']], [['$st->execute([', ''], ['$classe', 'sc-c3'], [']);', '']], [['$righe = $st->fetchAll();', 'sc-c2']]], 24, 12) }),
  'sessione-cookie': () => {
    const p = 'sk' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 200, nota: 'La sessione: i dati stanno sul server, il browser tiene solo un cookie con il numero della sessione e lo rimanda a ogni richiesta.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-box" x="10" y="20" width="220" height="160" rx="10"/><text class="sc-t" x="120" y="40" style="font-size:15px">browser</text>` +
        `<rect class="sc-ev3" x="30" y="70" width="180" height="50" rx="8"/><text class="sc-s" x="120" y="86" style="fill:var(--tg-ink);font-weight:700">cookie</text>` + scCodice(42, 106, [[['PHPSESSID=a7f3', 'sc-c3']]], 20, 12) +
        `<rect class="sc-acc" x="410" y="20" width="220" height="160" rx="10"/><text class="sc-t" x="520" y="40" style="font-size:15px">server</text>` +
        scCodice(426, 80, [[['sessione a7f3:', 'sc-c3']], [['$_SESSION["utente"]', 'sc-c1']], [['  = "anna"', '']]], 22, 12) +
        `<line class="sc-l" x1="234" y1="95" x2="406" y2="95" ${F}/><text class="sc-s" x="320" y="80">ogni richiesta porta il cookie</text>` };
  },
  'php-misto': () => {
    const p = 'pm' + (++scN);
    return { w: 640, h: 200, nota: 'In un file PHP l\'HTML esce così com\'è, mentre i pezzi tra &lt;?php e ?&gt; vengono eseguiti e sostituiti da quello che stampano.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-box" x="10" y="10" width="290" height="180" rx="10"/><text class="sc-t" x="155" y="30" style="font-size:15px">voti.php</text>` +
        scCodice(24, 64, ['&lt;ul&gt;', [['&lt;?php foreach ($voti as $v) {', 'sc-c3']], [['  echo "&lt;li&gt;$v&lt;/li&gt;";', 'sc-c3']], [['} ?&gt;', 'sc-c3']], '&lt;/ul&gt;'], 24, 12) +
        `<line class="sc-l" x1="306" y1="100" x2="336" y2="100" marker-end="url(#${p})"/>` +
        `<rect class="sc-acc" x="340" y="10" width="290" height="180" rx="10"/><text class="sc-t" x="485" y="30" style="font-size:15px">HTML che arriva</text>` +
        scCodice(354, 64, ['&lt;ul&gt;', [['&lt;li&gt;7&lt;/li&gt;', 'sc-c2']], [['&lt;li&gt;8&lt;/li&gt;', 'sc-c2']], [['&lt;li&gt;6&lt;/li&gt;', 'sc-c2']], '&lt;/ul&gt;'], 24, 12) };
  },
  'rest-verbi': () => ({ w: 640, h: 210, nota: 'In REST l\'indirizzo dice su quale risorsa si lavora, il metodo HTTP dice che cosa farci. La risposta di solito è in JSON.',
    svg: [['GET', '/studenti', 'leggi l\'elenco', 'sc-c2'], ['GET', '/studenti/7', 'leggi lo studente 7', 'sc-c2'], ['POST', '/studenti', 'creane uno nuovo', 'sc-c1'], ['PUT', '/studenti/7', 'modifica lo studente 7', 'sc-c3'], ['DELETE', '/studenti/7', 'cancella lo studente 7', 'sc-ca']]
      .map(([m, u, d, c], i) => scCodice(40, 24 + i * 38, [[[m.padEnd(7, ' '), c], [u, '']]], 20, 16) + `<text class="sc-s" x="340" y="${24 + i * 38}" style="text-anchor:start">${d}</text>`).join('') }),
  'p2p': () => {
    const C = (x, y, c, t) => `<circle class="${c}" cx="${x}" cy="${y}" r="20"/><text class="sc-m" x="${x}" y="${y}" style="font-size:11px">${t}</text>`, L = (a, b, c, d) => `<line class="sc-l sc-sottile" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;
    const st = [[60, 50], [60, 170], [260, 50], [260, 170]], pp = [[400, 60], [580, 60], [370, 160], [610, 160], [490, 190]];
    return { w: 640, h: 220, nota: 'A sinistra client-server: tutti parlano con il server. A destra peer-to-peer: ogni nodo è insieme client e server e parla con gli altri.',
      svg: st.map(([x, y]) => L(160, 110, x, y)).join('') + `<rect class="sc-acc" x="130" y="85" width="60" height="50" rx="6"/><text class="sc-m" x="160" y="110" style="font-size:11px">server</text>` + st.map(([x, y]) => C(x, y, 'sc-box', 'client')).join('') +
        pp.flatMap((a, i) => pp.slice(i + 1).map(b => L(a[0], a[1], b[0], b[1]))).join('') + pp.map(([x, y]) => C(x, y, 'sc-ev1', 'peer')).join('') +
        `<text class="sc-t" x="160" y="212" style="font-size:14px">client-server</text><text class="sc-t" x="490" y="22" style="font-size:14px">peer-to-peer</text>` };
  },
  'tre-livelli': () => ({ w: 640, h: 150, nota: 'L\'architettura a tre livelli: presentazione nel browser, logica sul server applicativo, dati nel database.',
    svg: scCatena('tl' + (++scN), [['presentazione', 'browser: HTML, CSS, JS'], ['logica', 'server: PHP, Java', 'sc-acc'], ['dati', 'database: MySQL']], 20, 70) +
      `<text class="sc-s" x="320" y="125">ogni livello parla solo con quello vicino</text>` }),
  'flynn': () => ({ w: 640, h: 230, nota: 'Le categorie di Flynn: quanti flussi di istruzioni e quanti flussi di dati elabora la macchina nello stesso momento.',
    svg: [['SISD', 'un PC con una CPU a un core', 0, 0], ['SIMD', 'GPU, calcolo vettoriale', 1, 0], ['MISD', 'raro: sistemi ridondanti', 0, 1], ['MIMD', 'multicore, cluster', 1, 1]]
      .map(([n, d, c, r]) => `<rect class="${n === 'MISD' ? 'sc-box' : 'sc-acc'}" x="${200 + c * 215}" y="${30 + r * 95}" width="205" height="85" rx="8"/><text class="sc-t" x="${302 + c * 215}" y="${60 + r * 95}">${n}</text><text class="sc-s" x="${302 + c * 215}" y="${88 + r * 95}">${d}</text>`).join('') +
      `<text class="sc-s sc-c1" x="302" y="16" style="font-weight:700">un flusso di dati</text><text class="sc-s sc-c1" x="517" y="16" style="font-weight:700">più flussi di dati</text>` +
      `<text class="sc-s sc-c3" x="190" y="72" style="text-anchor:end;font-weight:700">una istruzione</text><text class="sc-s sc-c3" x="190" y="167" style="text-anchor:end;font-weight:700">più istruzioni</text>` }),
  'distribuito': () => {
    const N = [[90, 60], [90, 160], [250, 40], [250, 180], [400, 110]];
    return { w: 640, h: 220, nota: 'Un sistema distribuito: tanti computer collegati in rete che lavorano insieme, ma all\'utente sembrano un sistema solo.',
      svg: `<rect class="sc-ev1" x="30" y="10" width="440" height="200" rx="16" style="stroke-dasharray:6 5"/>` + [[0, 2], [0, 1], [1, 3], [2, 4], [3, 4], [2, 3], [0, 4]].map(([a, b]) => `<line class="sc-l sc-sottile" x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}"/>`).join('') +
        N.map(([x, y]) => `<rect class="sc-acc" x="${x - 26}" y="${y - 18}" width="52" height="36" rx="5"/><rect class="sc-schermo" x="${x - 18}" y="${y - 12}" width="36" height="20" rx="2"/>`).join('') +
        `<circle class="sc-box" cx="570" cy="80" r="22"/><path class="sc-l sc-sottile" d="M530 150 Q570 110 610 150"/><text class="sc-s" x="570" y="180">l\'utente vede</text><text class="sc-s" x="570" y="198">un sistema solo</text><line class="sc-l sc-sottile" x1="474" y1="110" x2="530" y2="110" style="stroke-dasharray:4 4"/>` };
  },
  'markdown': () => {
    const p = 'md' + (++scN);
    return { w: 640, h: 200, nota: 'Markdown: si scrive testo semplice con pochi simboli, e il programma lo mostra formattato.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-box" x="10" y="10" width="290" height="180" rx="10"/>` +
        scCodice(24, 36, [[['# ', 'sc-c3'], ['Ricetta', '']], '', [['**', 'sc-c3'], ['Ingredienti', ''], ['**', 'sc-c3']], [['- ', 'sc-c3'], ['farina', '']], [['- ', 'sc-c3'], ['uova', '']], [['[', 'sc-c3'], ['video', 'sc-c1'], ['](https://...)', 'sc-c3']]], 26, 14) +
        `<line class="sc-l" x1="306" y1="100" x2="336" y2="100" marker-end="url(#${p})"/><rect class="sc-acc" x="340" y="10" width="290" height="180" rx="10"/>` +
        `<text class="sc-t" x="356" y="38" style="text-anchor:start;font-size:22px">Ricetta</text><text class="sc-t" x="356" y="86" style="text-anchor:start;font-size:14px">Ingredienti</text>` +
        `<text class="sc-s" x="364" y="112" style="text-anchor:start;fill:var(--tg-ink)">• farina</text><text class="sc-s" x="364" y="138" style="text-anchor:start;fill:var(--tg-ink)">• uova</text><text class="sc-s sc-c1" x="356" y="166" style="text-anchor:start;text-decoration:underline">video</text>` };
  },
  'json-tipi': () => ({ w: 640, h: 220, nota: 'I tipi dei valori JSON: stringhe tra virgolette doppie, numeri, true e false, null, array tra quadre e oggetti tra graffe.',
    svg: scCodice(30, 24, ['{', [['  "nome": ', ''], ['"Anna"', 'sc-c2'], [',', '']], [['  "eta": ', ''], ['16', 'sc-c1'], [',', '']], [['  "promossa": ', ''], ['true', 'sc-c3'], [',', '']], [['  "tutor": ', ''], ['null', 'sc-ca'], [',', '']], [['  "voti": ', ''], ['[7, 8, 6]', 'sc-c1'], [',', '']], [['  "classe": ', ''], ['{ "anno": 5, "sez": "B" }', 'sc-c3']], '}'], 24, 15) +
      [['stringa', 'sc-c2', 48], ['numero', 'sc-c1', 72], ['booleano', 'sc-c3', 96], ['null', 'sc-ca', 120], ['array', 'sc-c1', 144], ['oggetto', 'sc-c3', 168]].map(([t, c, y]) => `<text class="sc-s ${c}" x="560" y="${y}" style="text-anchor:start;font-weight:700${c === 'sc-ca' ? ';fill:var(--tg-acc)' : ''}">${t}</text>`).join('') }),
  'yaml-indent': () => ({ w: 640, h: 210, nota: 'In YAML conta il rientro: quello che sta più a destra appartiene alla riga sopra. Il trattino apre un elemento di una lista. Mai tabulazioni, solo spazi.',
    svg: `<rect class="sc-ev1" x="20" y="34" width="14" height="150" rx="3" style="opacity:.6"/><rect class="sc-ev3" x="50" y="58" width="14" height="126" rx="3" style="opacity:.6"/>` +
      scCodice(24, 22, [[['jobs:', 'sc-c1']], [['  test:', 'sc-c3']], [['    runs-on: ', ''], ['ubuntu-latest', 'sc-c2']], [['    steps:', '']], [['      - ', 'sc-ca'], ['run: npm install', '']], [['      - ', 'sc-ca'], ['run: npm test', '']]], 26, 15) +
      `<text class="sc-s" x="380" y="48" style="text-anchor:start">test sta dentro jobs</text><text class="sc-s" x="380" y="100" style="text-anchor:start">runs-on e steps dentro test</text><text class="sc-s" x="380" y="152" style="text-anchor:start">steps è una lista di due elementi</text>` }),
  'xml-albero': () => {
    const N = [['classe', 320, 30], ['studente', 180, 100], ['studente', 460, 100], ['nome', 110, 170], ['voto', 250, 170], ['nome', 390, 170], ['voto', 530, 170]];
    return { w: 640, h: 210, nota: 'Un documento XML è un albero: c\'è un solo elemento radice e ogni elemento si chiude dentro quello che lo contiene.',
      svg: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b]) => `<line class="sc-l sc-sottile" x1="${N[a][1]}" y1="${N[a][2] + 14}" x2="${N[b][1]}" y2="${N[b][2] - 14}"/>`).join('') +
        N.map(([t, x, y], i) => `<rect class="${i ? 'sc-box' : 'sc-acc'}" x="${x - 52}" y="${y - 14}" width="104" height="28" rx="6"/><text class="sc-m" x="${x}" y="${y}" style="font-size:13px">&lt;${t}&gt;</text>`).join('') +
        `<text class="sc-s sc-c1" x="320" y="198" style="font-weight:700">la radice ha due figli, ogni studente ne ha due</text>` };
  },
  'devops': () => {
    const F = ['plan', 'code', 'build', 'test', 'release', 'deploy', 'operate', 'monitor'], P = [[150, 60], [80, 110], [150, 160], [250, 110], [390, 60], [460, 110], [390, 160], [320, 110]];
    return { w: 640, h: 220, nota: 'Il ciclo DevOps è un otto che non finisce: a sinistra lo sviluppo, a destra l\'esercizio, e quello che si osserva in produzione torna nel piano successivo.',
      svg: `<path class="sc-l sc-c1" d="M320 110 C250 30 60 30 60 110 C60 190 250 190 320 110" style="opacity:.5;stroke-width:14"/><path class="sc-l sc-c2" d="M320 110 C390 30 580 30 580 110 C580 190 390 190 320 110" style="opacity:.5;stroke-width:14"/>` +
        [[150, 34], [80, 110], [150, 186], [260, 160], [490, 34], [560, 110], [490, 186], [380, 160]].map(([x, y], i) => `<rect class="sc-box" x="${x - 42}" y="${y - 13}" width="84" height="26" rx="13"/><text class="sc-m" x="${x}" y="${y}" style="font-size:12px">${F[i]}</text>`).join('') +
        `<text class="sc-t sc-c1" x="190" y="110" style="font-size:15px;fill:#3b82f6">Dev</text><text class="sc-t" x="450" y="110" style="font-size:15px;fill:#10b981">Ops</text>` };
  },
  'branch': () => {
    const p = 'br' + (++scN), C = (x, y, c, t) => `<circle class="${c}" cx="${x}" cy="${y}" r="13"/>` + (t ? `<text class="sc-m" x="${x}" y="${y + 28}" style="font-size:11px">${t}</text>` : '');
    return { w: 640, h: 200, nota: 'Un branch è una linea di lavoro separata: si fanno i commit sulla funzione nuova senza toccare main, poi con merge si riuniscono.',
      svg: `<path class="sc-l sc-c1" d="M40 60 L600 60"/><path class="sc-l sc-c2" d="M200 60 Q230 140 280 140 L420 140 Q470 140 500 60"/>` +
        [80, 200, 330, 500, 580].map((x, i) => C(x, 60, i === 3 ? 'sc-acc sc-evid' : 'sc-ev1', '')).join('') + [280, 360, 440].map(x => C(x, 140, 'sc-acc', '')).join('') +
        `<text class="sc-m sc-c1" x="40" y="30" style="text-anchor:start">main</text><text class="sc-m sc-c2" x="290" y="182" style="text-anchor:start">feature/login</text>` +
        `<text class="sc-m" x="200" y="30" style="font-size:12px">git switch -c</text><text class="sc-m" x="500" y="30" style="font-size:12px">git merge</text><text class="sc-m" x="360" y="110" style="font-size:12px">git commit</text>` };
  },
  'git-aree': () => ({ w: 640, h: 180, nota: 'Le tre aree di Git: si lavora sui file, con add si scelgono le modifiche da salvare, con commit diventano una versione nella storia.',
    svg: scCatena('ga' + (++scN), [['working directory', 'i file su cui lavori'], ['staging area', 'le modifiche scelte', 'sc-acc'], ['repository', 'la storia dei commit']], 20, 74) +
      `<text class="sc-m sc-c1" x="217" y="122" style="font-size:14px">git add</text><text class="sc-m sc-c2" x="423" y="122" style="font-size:14px">git commit</text>` +
      `<text class="sc-s" x="320" y="160">git status dice in quale area sta ogni modifica</text>` }),
  'pull-request': () => ({ w: 640, h: 170, nota: 'Proporre una modifica su GitHub: si lavora su un branch, si apre una pull request, qualcuno la rivede e poi la si unisce.',
    svg: scCatena('pr' + (++scN), [['branch', 'lavoro a parte'], ['push', 'su GitHub'], ['pull request', 'la proposta', 'sc-acc'], ['review', 'commenti'], ['merge', 'in main']], 20, 70) +
      `<text class="sc-s" x="320" y="130">se la review chiede modifiche, si torna a fare commit e push sullo stesso branch</text>` }),
  'ci-cd': () => {
    const S = ['commit', 'build', 'test', 'rilascio', 'produzione'], R = [['continuous integration', 3, ''], ['continuous delivery', 4, 'manuale'], ['continuous deployment', 5, '']];
    return { w: 640, h: 220, nota: 'Integration: ogni commit viene compilato e testato. Delivery: è sempre pronto da rilasciare, ma qualcuno preme il pulsante. Deployment: va in produzione da solo.',
      svg: S.map((t, i) => `<text class="sc-s" x="${150 + i * 110}" y="16" style="font-weight:700">${t}</text>`).join('') +
        R.map(([n, k, m], r) => { const y = 40 + r * 60; return `<text class="sc-s" x="10" y="${y + 16}" style="text-anchor:start;font-weight:700">${n.split(' ')[1]}</text>` +
          S.map((t, i) => i < k ? `<rect class="${['sc-ev1', 'sc-ev3', 'sc-acc'][r]}" x="${100 + i * 110}" y="${y}" width="100" height="32" rx="6"/>` + (m && i === k - 1 ? `<text class="sc-m" x="${150 + i * 110}" y="${y + 16}" style="font-size:12px">${m}</text>` : '') : '').join(''); }).join('') };
  },
  'socket-java': () => {
    const p = 'sj' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 210, nota: 'In Java il server crea un ServerSocket su una porta e aspetta con accept(); il client crea un Socket verso indirizzo e porta. Poi tutti e due leggono e scrivono sugli stream.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-acc" x="10" y="10" width="290" height="190" rx="10"/><text class="sc-t" x="155" y="30" style="font-size:15px">server</text>` +
        scCodice(24, 66, [[['ServerSocket ss =', 'sc-c3']], [['  new ServerSocket(5000);', '']], [['Socket s = ss.accept();', 'sc-c2']], 'leggi e scrivi'], 28, 12) +
        `<rect class="sc-box" x="340" y="10" width="290" height="190" rx="10"/><text class="sc-t" x="485" y="30" style="font-size:15px">client</text>` +
        scCodice(354, 66, [[['Socket s = new Socket(', 'sc-c2']], [['  "127.0.0.1", 5000);', '']], '', 'leggi e scrivi'], 28, 12) +
        '' };
  },
  'association': () => ({ w: 640, h: 150, nota: 'Una connessione tra due socket è identificata da cinque elementi: il protocollo e, per ognuno dei due capi, indirizzo IP e porta.',
    svg: [['protocollo', 'TCP', 'sc-acc'], ['IP locale', '192.168.1.5', 'sc-ev1'], ['porta locale', '51234', 'sc-ev1'], ['IP remoto', '93.184.216.34', 'sc-ev3'], ['porta remota', '443', 'sc-ev3']]
      .map(([t, v, c], i) => `<rect class="${c}" x="${10 + i * 126}" y="30" width="116" height="60" rx="8"/><text class="sc-m" x="${68 + i * 126}" y="60" style="font-size:12px">${v}</text><text class="sc-s" x="${68 + i * 126}" y="108" style="font-weight:700">${t}</text>`).join('') +
      `<text class="sc-s sc-c1" x="194" y="16" style="font-weight:700">questo computer</text><text class="sc-s sc-c3" x="446" y="16" style="font-weight:700">l'altro capo</text>` }),
  'tcp-udp': () => {
    const p = 'tu' + (++scN), F = c => `marker-end="url(#${p + c})"`, A = (y, t, c, d) => `<line class="sc-l sc-sottile ${c}" x1="${d ? 290 : 50}" y1="${y}" x2="${d ? 54 : 286}" y2="${y + 14}" ${F(c === 'sc-c1' ? 1 : 2)}/><text class="sc-m ${c}" x="170" y="${y - 2}" style="font-size:11px">${t}</text>`;
    return { w: 640, h: 230, nota: 'TCP prima apre la connessione (SYN, SYN-ACK, ACK), poi ogni pacchetto riceve la sua conferma. UDP manda e basta: più veloce, ma niente garanzie.',
      svg: `<defs>${scFreccia(p + 1, 'sc-pf1')}${scFreccia(p + 2, 'sc-pf2')}</defs><text class="sc-t" x="170" y="14" style="font-size:15px">TCP</text><text class="sc-t" x="480" y="14" style="font-size:15px">UDP</text>` +
        `<line class="sc-l sc-sottile" x1="50" y1="30" x2="50" y2="220"/><line class="sc-l sc-sottile" x1="290" y1="30" x2="290" y2="220"/><line class="sc-l sc-sottile" x1="360" y1="30" x2="360" y2="220"/><line class="sc-l sc-sottile" x1="600" y1="30" x2="600" y2="220"/>` +
        A(42, 'SYN', 'sc-c1', 0) + A(70, 'SYN-ACK', 'sc-c1', 1) + A(98, 'ACK', 'sc-c1', 0) + A(140, 'dati', 'sc-c2', 0) + A(168, 'ACK', 'sc-c2', 1) + A(196, 'dati', 'sc-c2', 0) +
        [50, 90, 130, 170].map(y => `<line class="sc-l sc-sottile sc-c2" x1="360" y1="${y}" x2="596" y2="${y + 14}" ${F(2)}/><text class="sc-m sc-c2" x="480" y="${y - 2}" style="font-size:11px">dati</text>`).join('') };
  },
  'cast': () => {
    const T = (ox, n, on, t) => { const xs = [0, 1, 2, 3, 4].map(i => ox + 20 + i * 38);
      return `<circle class="sc-acc" cx="${ox + 96}" cy="40" r="16"/>` + xs.map((x, i) => `<line class="sc-l sc-sottile ${on.includes(i) ? 'sc-c2' : ''}" x1="${ox + 96}" y1="56" x2="${x}" y2="124" style="${on.includes(i) ? '' : 'opacity:.2'}"/><circle class="${on.includes(i) ? 'sc-ev1' : 'sc-box'}" cx="${x}" cy="136" r="12"/>`).join('') +
        `<text class="sc-t" x="${ox + 96}" y="172" style="font-size:15px">${n}</text><text class="sc-s" x="${ox + 96}" y="194">${t}</text>`; };
    return { w: 640, h: 210, nota: 'Unicast: a uno solo. Broadcast: a tutti quelli della rete. Multicast: solo a chi si è iscritto al gruppo.',
      svg: T(10, 'unicast', [2], 'a uno') + T(220, 'broadcast', [0, 1, 2, 3, 4], 'a tutti') + T(430, 'multicast', [0, 2, 3], 'al gruppo') };
  },
  'regex-simboli': () => ({ w: 640, h: 220, nota: 'I simboli più usati nelle espressioni regolari.',
    svg: [['^ e $', 'inizio e fine della stringa'], ['\\d', 'una cifra, da 0 a 9'], ['[A-Z]', 'una lettera maiuscola'], ['{3}', 'esattamente 3 volte'], ['+  *  ?', 'una o più, zero o più, zero o una volta']]
      .map(([a, b], i) => `<text class="sc-u sc-c1" x="40" y="${22 + i * 34}" style="text-anchor:start;font-size:18px">${a}</text><text class="sc-s" x="190" y="${22 + i * 34}" style="text-anchor:start">${b}</text>`).join('') +
      scCodice(40, 200, [[['^\\d{5}$', 'sc-c3'], ['   un CAP: esattamente cinque cifre', '']]], 20, 14) }),
  'pattern-matcher': () => ({ w: 640, h: 190, nota: 'In Java la RegEx si compila una volta in un Pattern; il Matcher la applica a un testo: matches() controlla tutto, find() cerca un pezzo alla volta.',
    svg: scCatena('pt' + (++scN), [['Pattern.compile', 'la RegEx', 'sc-acc'], ['matcher(testo)', 'sul testo'], ['matches() o find()', 'il risultato']], 10, 64) +
      scCodice(20, 116, [[['Pattern p = Pattern.compile(', ''], ['"\\\\d+"', 'sc-c3'], [');', '']], [['Matcher m = p.matcher(', ''], ['"ho 3 gatti e 12 pesci"', 'sc-c2'], [');', '']], [['while (m.find()) System.out.println(m.group());', 'sc-c1']]], 24, 12) }),
  'xsd': () => ({ w: 640, h: 220, nota: 'Nello schema XSD un tipo semplice contiene solo testo (una stringa, un numero); un tipo complesso contiene altri elementi.',
    svg: `<rect class="sc-acc" x="10" y="10" width="380" height="200" rx="10"/>` +
      scCodice(24, 36, [[['&lt;xs:element name="studente"&gt;', 'sc-c3']], [['  &lt;xs:complexType&gt;', 'sc-c3']], '    &lt;xs:sequence&gt;', [['      &lt;xs:element name="nome" type="xs:string"/&gt;', 'sc-c1']], [['      &lt;xs:element name="voto" type="xs:int"/&gt;', 'sc-c1']], '    &lt;/xs:sequence&gt;', '  &lt;/xs:complexType&gt;', '&lt;/xs:element&gt;'], 22, 10) +
      `<text class="sc-s sc-c3" x="410" y="50" style="text-anchor:start;font-weight:700">tipo complesso</text><text class="sc-s" x="410" y="70" style="text-anchor:start">studente contiene</text><text class="sc-s" x="410" y="88" style="text-anchor:start">nome e voto, in ordine</text>` +
      `<text class="sc-s sc-c1" x="410" y="130" style="text-anchor:start;font-weight:700">tipi semplici</text><text class="sc-s" x="410" y="150" style="text-anchor:start">nome è una stringa,</text><text class="sc-s" x="410" y="168" style="text-anchor:start">voto un intero</text>` }),
  'ciclo-gestione': () => {
    const p = 'cg' + (++scN), F = `marker-end="url(#${p})"`, N = [['finanziamento', 'si trovano i soldi', 320, 30], ['investimento', 'si comprano i fattori', 540, 110], ['trasformazione', 'si produce', 320, 190], ['vendita', 'si incassa', 100, 110]];
    return { w: 640, h: 225, nota: 'Le operazioni della gestione si ripetono in cerchio: con i ricavi della vendita si finanzia il ciclo successivo.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + N.map(([t, d, x, y], i) => `<rect class="${i % 2 ? 'sc-box' : 'sc-acc'}" x="${x - 85}" y="${y - 24}" width="170" height="48" rx="24"/><text class="sc-t" x="${x}" y="${y - 7}" style="font-size:14px">${t}</text><text class="sc-s" x="${x}" y="${y + 11}">${d}</text>`).join('') +
        `<path class="sc-l" d="M410 40 Q520 50 540 82" ${F}/><path class="sc-l" d="M540 138 Q520 180 410 188" ${F}/><path class="sc-l" d="M230 188 Q120 180 100 138" ${F}/><path class="sc-l" d="M100 82 Q120 50 230 40" ${F}/>` };
  },
  'domanda-offerta': () => ({ w: 640, h: 230, nota: 'La domanda scende quando il prezzo sale, l\'offerta sale. Dove le due curve si incontrano ci sono il prezzo e la quantità di equilibrio.',
    svg: `<path class="sc-l sc-sottile" d="M80 10 L80 200 L470 200"/><text class="sc-s" x="70" y="20" style="text-anchor:end">prezzo</text><text class="sc-s" x="470" y="216" style="text-anchor:end">quantità</text>` +
      `<path class="sc-l sc-c1" d="M110 30 L440 180"/><path class="sc-l sc-c2" d="M110 180 L440 30"/><text class="sc-t sc-c1" x="452" y="184" style="text-anchor:start;fill:#3b82f6;font-size:15px">domanda</text><text class="sc-t" x="452" y="30" style="text-anchor:start;fill:#10b981;font-size:15px">offerta</text>` +
      `<path class="sc-l sc-sottile sc-c3" d="M80 105 L275 105 L275 200" style="stroke-dasharray:5 5"/><circle class="sc-pallino3" cx="275" cy="105" r="7"/><text class="sc-s sc-c3" x="70" y="105" style="text-anchor:end;font-weight:700">P*</text><text class="sc-s sc-c3" x="275" y="216" style="font-weight:700">Q*</text><text class="sc-s sc-c3" x="290" y="92" style="text-anchor:start;font-weight:700">equilibrio</text>` }),
  'organigramma': () => {
    const B = (x, y, w, t, c) => `<rect class="${c}" x="${x - w / 2}" y="${y}" width="${w}" height="40" rx="6"/><text class="sc-t" x="${x}" y="${y + 20}" style="font-size:14px">${t}</text>`, X = [100, 253, 406, 559];
    return { w: 640, h: 190, nota: 'Un organigramma con struttura funzionale: sotto la direzione, un\'area per ogni funzione aziendale. Ogni casella è una posizione, le linee dicono chi dipende da chi.',
      svg: `<path class="sc-l sc-sottile" d="M320 54 L320 82 M${X[0]} 82 L${X[3]} 82 ${X.map(x => `M${x} 82 L${x} 104`).join(' ')} M${X[1]} 144 L${X[1]} 150"/>` + B(320, 14, 200, 'direzione generale', 'sc-acc') +
        ['produzione', 'commerciale', 'amministrazione', 'personale'].map((t, i) => B(X[i], 104, 146, t, 'sc-box')).join('') + `<text class="sc-s" x="320" y="176">una linea per ogni rapporto di dipendenza</text>` };
  },
  'dato-informazione': () => ({ w: 640, h: 190, nota: 'Un dato da solo dice poco; elaborato e messo in un contesto diventa un\'informazione, che serve a decidere.',
    svg: scCatena('di' + (++scN), [['dati', '120, 95, 143, 88'], ['elaborazione', 'media, confronto', 'sc-acc'], ['informazione', 'vendite in calo a marzo'], ['decisione', 'campagna sconti']], 20, 70) +
      `<text class="sc-s" x="320" y="128">il sistema informativo raccoglie, conserva, elabora e distribuisce le informazioni</text>` }),
  'requisiti': () => ({ w: 640, h: 200, nota: 'I requisiti utente dicono che cosa serve, con parole semplici; i requisiti di sistema dicono in dettaglio che cosa farà il software.',
    svg: `<rect class="sc-box" x="10" y="10" width="300" height="180" rx="10"/><text class="sc-t" x="160" y="32" style="font-size:15px">requisito utente</text>` +
      `<text class="sc-s" x="30" y="70" style="text-anchor:start;fill:var(--tg-ink)">«Il docente deve poter</text><text class="sc-s" x="30" y="92" style="text-anchor:start;fill:var(--tg-ink)">inserire i voti della classe.»</text><text class="sc-s" x="160" y="150">per il cliente: linguaggio naturale</text>` +
      `<rect class="sc-acc" x="330" y="10" width="300" height="180" rx="10"/><text class="sc-t" x="480" y="32" style="font-size:15px">requisiti di sistema</text>` +
      ['1. accesso con nome utente e password', '2. scelta della classe da un elenco', '3. voto da 1 a 10, anche con mezzi voti', '4. salvataggio con data e materia'].map((t, i) => `<text class="sc-s" x="346" y="${64 + i * 22}" style="text-anchor:start;fill:var(--tg-ink)">${t}</text>`).join('') +
      `<text class="sc-s" x="480" y="172">per chi sviluppa: preciso e verificabile</text>` }),
  'wbs': () => {
    const B = (x, y, w, t, c) => `<rect class="${c}" x="${x - w / 2}" y="${y}" width="${w}" height="34" rx="6"/><text class="sc-m" x="${x}" y="${y + 17}" style="font-size:12px">${t}</text>`;
    const L1 = [[110, '1 analisi'], [320, '2 sviluppo'], [530, '3 collaudo']], L2 = [[250, '2.1 database'], [390, '2.2 interfaccia']];
    return { w: 640, h: 210, nota: 'La WBS scompone il progetto in parti sempre più piccole fino ai work package, abbastanza piccoli da stimarne tempi e costi. Ogni livello contiene il 100% del livello sopra.',
      svg: `<path class="sc-l sc-sottile" d="M320 48 L320 64 M110 64 L530 64 M110 64 L110 80 M320 64 L320 80 M530 64 L530 80 M320 114 L320 130 M250 130 L390 130 M250 130 L250 146 M390 130 L390 146"/>` +
        B(320, 14, 200, 'progetto: registro online', 'sc-acc') + L1.map(([x, t]) => B(x, 80, 140, t, 'sc-box')).join('') + L2.map(([x, t]) => B(x, 146, 130, t, 'sc-ev1')).join('') +
        `<text class="sc-s sc-c1" x="320" y="198" style="font-weight:700">work package</text>` };
  },
  'cascata': () => {
    const p = 'cs' + (++scN), F = ['analisi', 'progettazione', 'sviluppo', 'collaudo', 'rilascio', 'manutenzione'];
    return { w: 640, h: 230, nota: 'Il modello a cascata: ogni fase parte quando la precedente è finita, e il suo risultato è il punto di partenza della successiva.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + F.map((t, i) => `<rect class="${i % 2 ? 'sc-box' : 'sc-acc'}" x="${10 + i * 100}" y="${10 + i * 34}" width="120" height="30" rx="6"/><text class="sc-m" x="${70 + i * 100}" y="${25 + i * 34}" style="font-size:12px">${t}</text>` +
        (i < 5 ? `<path class="sc-l sc-sottile" d="M${130 + i * 100} ${25 + i * 34} L${150 + i * 100} ${25 + i * 34} L${150 + i * 100} ${40 + i * 34}" marker-end="url(#${p})"/>` : '')).join('') };
  },
  'matrice': () => {
    const C = ['informatica', 'marketing', 'acquisti'], R = ['progetto A', 'progetto B'];
    return { w: 640, h: 210, nota: 'La struttura a matrice: le persone restano nella loro funzione (colonne) ma lavorano anche per un progetto (righe), con due capi, il responsabile di funzione e il project manager.',
      svg: C.map((t, i) => `<rect class="sc-ev1" x="${180 + i * 150}" y="10" width="140" height="190" rx="8" style="opacity:.8"/><text class="sc-t" x="${250 + i * 150}" y="28" style="font-size:14px">${t}</text>`).join('') +
        R.map((t, r) => `<rect class="sc-ev3" x="20" y="${70 + r * 64}" width="610" height="44" rx="8" style="opacity:.75"/><text class="sc-t" x="90" y="${92 + r * 64}" style="font-size:14px">${t}</text>` +
          C.map((_, i) => `<circle class="sc-acc" cx="${250 + i * 150}" cy="${92 + r * 64}" r="13"/>`).join('')).join('') };
  },
  'vincoli': () => ({ w: 640, h: 220, nota: 'Il triangolo dei vincoli: tempi, costi e ambito si tengono insieme; se ne cambia uno, cambiano anche gli altri, e ne risente la qualità al centro.',
    svg: `<path class="sc-acc" d="M320 20 L150 190 L490 190 Z"/><text class="sc-t" x="320" y="135" style="font-size:15px">qualità</text>` +
      `<text class="sc-t sc-c1" x="320" y="12" style="fill:#3b82f6;font-size:15px">ambito</text><text class="sc-t" x="130" y="206" style="fill:#10b981;font-size:15px">tempi</text><text class="sc-t" x="510" y="206" style="fill:#f59e0b;font-size:15px">costi</text>` +
      `<text class="sc-s" x="560" y="80">più funzioni</text><text class="sc-s" x="560" y="98">vuol dire più tempo</text><text class="sc-s" x="560" y="116">o più soldi</text>` }),
  'earned-value': () => {
    const L = (d, c) => `<path class="sc-l ${c}" d="${d}"/>`;
    return { w: 640, h: 220, nota: 'A metà progetto: BCWS è il lavoro previsto, BCWP il valore del lavoro fatto, ACWP quanto si è speso davvero. Qui si è in ritardo (BCWP sotto BCWS) e si spende troppo (ACWP sopra BCWP).',
      svg: `<path class="sc-l sc-sottile" d="M60 10 L60 190 L480 190"/><text class="sc-s" x="52" y="18" style="text-anchor:end">€</text><text class="sc-s" x="480" y="206" style="text-anchor:end">tempo</text><path class="sc-l sc-sottile" d="M300 14 L300 190" style="stroke-dasharray:4 4"/><text class="sc-s" x="300" y="206">oggi</text>` +
        L('M60 190 C160 170 300 110 460 30', 'sc-c1') + L('M60 190 C150 180 230 150 300 140', 'sc-c2') + L('M60 190 C140 170 230 110 300 90', 'sc-c3') +
        `<text class="sc-m sc-c1" x="470" y="30" style="text-anchor:start">BCWS</text><text class="sc-m sc-c2" x="310" y="146" style="text-anchor:start">BCWP</text><text class="sc-m sc-c3" x="310" y="86" style="text-anchor:start">ACWP</text>` +
        `<text class="sc-s" x="500" y="100" style="text-anchor:start">previsto</text><text class="sc-s" x="500" y="122" style="text-anchor:start">fatto</text><text class="sc-s" x="500" y="144" style="text-anchor:start">speso</text>` +
        `<rect class="sc-ev1" x="486" y="92" width="8" height="16"/><rect x="486" y="114" width="8" height="16" style="fill:#10b981"/><rect class="sc-ev3" x="486" y="136" width="8" height="16"/>` };
  },
  'else-if': () => {
    const p = 'ei' + (++scN), F = `marker-end="url(#${p})"`, C = (x, y, t) => `<path class="sc-box" d="M${x} ${y} L${x + 80} ${y + 24} L${x} ${y + 48} L${x - 80} ${y + 24} Z"/><text class="sc-m" x="${x}" y="${y + 24}" style="font-size:13px">${t}</text>`;
    const R = (x, y, t, c) => `<rect class="${c}" x="${x}" y="${y}" width="150" height="34" rx="6"/><text class="sc-s" x="${x + 75}" y="${y + 17}" style="fill:var(--tg-ink);font-weight:700">${t}</text>`;
    return { w: 640, h: 230, nota: 'La catena else if: le condizioni si controllano in ordine e parte solo il ramo della prima vera. Se nessuna è vera, parte l\'else finale.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + C(140, 10, 'voto >= 9') + C(140, 90, 'voto >= 6') + R(330, 17, 'ottimo', 'sc-ev1') + R(330, 97, 'sufficiente', 'sc-acc') + R(65, 176, 'insufficiente', 'sc-ev3') +
        `<line class="sc-l" x1="222" y1="34" x2="326" y2="34" ${F}/><line class="sc-l" x1="222" y1="114" x2="326" y2="114" ${F}/><line class="sc-l" x1="140" y1="60" x2="140" y2="86" ${F}/><line class="sc-l" x1="140" y1="140" x2="140" y2="172" ${F}/>` +
        `<text class="sc-s sc-c2" x="270" y="22" style="font-weight:700">vero</text><text class="sc-s sc-c2" x="270" y="102" style="font-weight:700">vero</text><text class="sc-s sc-c3" x="160" y="74" style="text-anchor:start;font-weight:700">falso</text><text class="sc-s sc-c3" x="160" y="156" style="text-anchor:start;font-weight:700">falso</text>` +
        scCodice(500, 40, [[['if', 'sc-c1'], [' (voto >= 9)', '']], [['else if', 'sc-c1'], [' (...)', '']], [['else', 'sc-c1']]], 30, 13) };
  },
  'stampa-unione': () => {
    const p = 'su' + (++scN), F = `marker-end="url(#${p})"`;
    return { w: 640, h: 220, nota: 'La stampa unione: un documento modello con i campi tra «», più un elenco di dati, danno una lettera personalizzata per ogni riga dell\'elenco.',
      svg: `<defs>${scFreccia(p, 'sc-pf')}</defs><rect class="sc-box" x="10" y="10" width="200" height="100" rx="8"/><text class="sc-s" x="110" y="26" style="font-weight:700">documento modello</text>` +
        `<text class="sc-s" x="24" y="56" style="text-anchor:start;fill:var(--tg-ink)">Caro <tspan class="sc-c1" style="fill:#3b82f6">«Nome»</tspan>,</text><text class="sc-s" x="24" y="80" style="text-anchor:start;fill:var(--tg-ink)">ti aspettiamo il <tspan class="sc-c1" style="fill:#3b82f6">«Data»</tspan></text>` +
        `<rect class="sc-box" x="10" y="120" width="200" height="90" rx="8"/><text class="sc-s" x="110" y="136" style="font-weight:700">elenco dati</text>` +
        [['Nome', 'Data'], ['Luca', '3 maggio'], ['Sara', '5 maggio']].map((r, i) => r.map((c, k) => `<rect class="${i ? 'sc-cella' : 'sc-ev1'}" x="${24 + k * 86}" y="${148 + i * 20}" width="86" height="20"/><text class="sc-m" x="${67 + k * 86}" y="${158 + i * 20}" style="font-size:11px">${c}</text>`).join('')).join('') +
        `<line class="sc-l" x1="214" y1="60" x2="300" y2="100" ${F}/><line class="sc-l" x1="214" y1="165" x2="300" y2="125" ${F}/>` + scBox(304, 86, 100, 54, 'unione', '', 'sc-acc') + `<line class="sc-l" x1="406" y1="113" x2="440" y2="113" ${F}/>` +
        [['Luca', '3 maggio'], ['Sara', '5 maggio']].map(([n, d], i) => `<rect class="sc-box" x="${446 + i * 20}" y="${40 + i * 60}" width="170" height="80" rx="6"/><text class="sc-s" x="${458 + i * 20}" y="${66 + i * 60}" style="text-anchor:start;fill:var(--tg-ink)">Caro <tspan style="fill:#10b981;font-weight:700">${n}</tspan>,</text><text class="sc-s" x="${458 + i * 20}" y="${88 + i * 60}" style="text-anchor:start;fill:var(--tg-ink)">il <tspan style="fill:#10b981;font-weight:700">${d}</tspan></text>`).join('') };
  },
  'vr-ar': () => ({ w: 640, h: 210, nota: 'La realtà virtuale sostituisce il mondo vero con uno costruito al computer; la realtà aumentata aggiunge oggetti digitali sopra il mondo vero.',
    svg: `<rect class="sc-box" x="10" y="10" width="300" height="190" rx="10"/><text class="sc-t" x="160" y="30" style="font-size:15px">realtà virtuale</text>` +
      `<rect class="sc-acc" x="70" y="70" width="180" height="64" rx="30"/><circle class="sc-schermo" cx="125" cy="102" r="20"/><circle class="sc-schermo" cx="195" cy="102" r="20"/><text class="sc-s" x="160" y="170">visore: si vede solo il mondo digitale</text>` +
      `<rect class="sc-box" x="330" y="10" width="300" height="190" rx="10"/><text class="sc-t" x="480" y="30" style="font-size:15px">realtà aumentata</text>` +
      `<rect class="sc-acc" x="420" y="46" width="120" height="110" rx="12"/><rect x="430" y="56" width="100" height="90" rx="4" style="fill:color-mix(in srgb,#10b981 25%,var(--tg-paper))"/><path d="M430 146 L460 106 L485 126 L505 96 L530 146 Z" style="fill:#10b981;opacity:.6"/>` +
      `<rect class="sc-ev3" x="470" y="66" width="52" height="24" rx="5"/><text class="sc-m" x="496" y="78" style="font-size:10px">info</text><text class="sc-s" x="480" y="176">telefono: il mondo vero più oggetti digitali</text>` }),
  'funzione-cpp': () => {
    const P = [['int', 'sc-c1'], [' ', ''], ['somma', 'sc-c2'], ['(', ''], ['int a, int b', 'sc-c3'], [') {', '']], cw = 13.2;
    let x = 140, s = '';
    P.forEach(([t, c]) => { const w = t.length * cw; s += `<text class="sc-u ${c}" x="${x + w / 2}" y="30" style="white-space:pre">${t}</text>`;
      if (c) s += `<path class="sc-l ${c}" d="M${x + 2} 50 L${x + 2} 58 L${x + w - 2} 58 L${x + w - 2} 50"/>`; x += w; });
    s += scCodice(140, 84, [[['    return ', 'sc-ca'], ['a + b;', '']], '}'], 26, 22).replace(/font-size:22px/g, 'font-size:22px;font-weight:700');
    s += [['tipo restituito', 'int, double, bool... oppure void se non restituisce niente', 'sc-c1'], ['nome', 'si usa per chiamarla: somma(3, 4)', 'sc-c2'], ['parametri', 'ricevono una copia degli argomenti (con & un riferimento)', 'sc-c3'], ['return', 'restituisce il valore e termina la funzione', 'sc-ca']]
      .map(([n, d, c], i) => `<text class="sc-s ${c}" x="20" y="${150 + i * 24}" style="text-anchor:start;font-weight:700${c === 'sc-ca' ? ';fill:var(--tg-acc)' : ''}">${n}</text><text class="sc-s" x="140" y="${150 + i * 24}" style="text-anchor:start">${d}</text>`).join('');
    return { w: 640, h: 235, nota: 'Le parti di una funzione C++.', svg: s };
  },
  'array-cpp': () => {
    const V = [7, 3, 9, 1, 5], x0 = 170, cw = 64;
    return { w: 640, h: 180, nota: 'int a[5]: cinque posti dello stesso tipo, uno dopo l\'altro. Gli indici vanno da 0 a 4: a[5] è già fuori dall\'array.',
      svg: `<text class="sc-m" x="${x0 - 14}" y="55" style="text-anchor:end;font-size:16px">a</text>` + V.map((v, i) => `<rect class="${i === 2 ? 'sc-acc sc-evid' : 'sc-box'}" x="${x0 + i * cw}" y="30" width="${cw}" height="50" rx="4"/><text class="sc-u" x="${x0 + i * cw + cw / 2}" y="56">${v}</text><text class="sc-m sc-c1" x="${x0 + i * cw + cw / 2}" y="98">${i}</text>`).join('') +
        `<rect class="sc-box sc-tratt" x="${x0 + 5 * cw}" y="30" width="${cw}" height="50" rx="4" style="opacity:.5"/><text class="sc-m sc-c3" x="${x0 + 5.5 * cw}" y="56" style="font-size:12px">a[5] ✗</text>` +
        `<text class="sc-s sc-c1" x="${x0 - 14}" y="98" style="text-anchor:end;font-weight:700">indice</text>` +
        scCodice(x0, 132, [[['int a[5] = {7, 3, 9, 1, 5};', '']], [['a[2]', 'sc-c2'], [' vale 9', '']]], 24, 15) };
  },
  'stringa-cpp': () => {
    const S = 'CIAO MONDO', x0 = 90, cw = 46;
    return { w: 640, h: 190, nota: 'Una string è una fila di caratteri numerati da 0; s[i] è un char, tra apici singoli.',
      svg: [...S].map((c, i) => `<rect class="${i === 5 ? 'sc-acc sc-evid' : i < 4 ? 'sc-ev1' : 'sc-box'}" x="${x0 + i * cw}" y="20" width="${cw}" height="48" rx="4"/><text class="sc-u" x="${x0 + i * cw + cw / 2}" y="45">${c === ' ' ? '␣' : c}</text><text class="sc-m" x="${x0 + i * cw + cw / 2}" y="84" style="opacity:.75">${i}</text>`).join('') +
        scCodice(x0, 120, [[['s.substr(0, 4)', 'sc-c1'], [' vale "CIAO"', '']], [['s[5]', 'sc-c2'], [" vale 'M'", '']], [['s.length()', ''], [' vale 10', '']]], 26, 15) };
  },
  'struct': () => ({ w: 640, h: 210, nota: 'Una struct mette insieme dati di tipo diverso che descrivono la stessa cosa. Ai campi si arriva con il punto.',
    svg: `<rect class="sc-box" x="10" y="10" width="290" height="190" rx="10"/>` +
      scCodice(24, 40, [[['struct ', 'sc-c3'], ['Studente {', '']], [['    string ', 'sc-c1'], ['nome;', '']], [['    int ', 'sc-c1'], ['classe;', '']], [['    double ', 'sc-c1'], ['media;', '']], '};'], 28, 15) +
      `<rect class="sc-acc" x="340" y="10" width="290" height="190" rx="10"/><text class="sc-t" x="485" y="32" style="font-size:15px">Studente s</text>` +
      [['s.nome', '"Anna"'], ['s.classe', '2'], ['s.media', '7.5']].map(([k, v], i) => `<rect class="sc-cella" x="360" y="${52 + i * 46}" width="250" height="38" rx="6"/><text class="sc-m sc-c2" x="374" y="${71 + i * 46}" style="text-anchor:start;font-size:14px">${k}</text><text class="sc-m" x="596" y="${71 + i * 46}" style="text-anchor:end;font-size:14px">${v}</text>`).join('') }),
  'fronte': () => {
    const L = [0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0], dx = 48, x0 = 100; let p = `M${x0} 70`, f = '', c = 0;
    L.forEach((v, i) => { const x = x0 + i * dx, y = v ? 20 : 70; p += ` L${x} ${y} L${x + dx} ${y}`;
      if (v && !L[i - 1]) { c++; f += `<line class="sc-l sc-c3" x1="${x}" y1="84" x2="${x}" y2="104" marker-end="url(#fr1)"/><text class="sc-t sc-c3" x="${x}" y="126">${c}</text>`; }
      f += `<text class="sc-m" x="${x + dx / 2}" y="${v ? 40 : 62}" style="font-size:12px">${v}</text>`; });
    return { w: 700, h: 150, nota: 'Il fronte di salita: si conta solo quando la lettura passa da 0 a 1. Qui il pulsante resta premuto per più giri, ma le pressioni sono 3.',
      svg: `<defs>${scFreccia('fr1', 'sc-pf')}</defs><text class="sc-s" x="50" y="24">premuto</text><text class="sc-s" x="50" y="74">rilasciato</text><text class="sc-s" x="50" y="126">conta</text><path class="sc-l sc-c1" style="fill:none" d="${p}"/>` + f };
  },
  'matrice': () => {
    const m = [[4, 7, 1, 9], [2, 8, 5, 3], [6, 0, 7, 2]], x0 = 150, y0 = 40, c = 64, h = 44;
    let s = '';
    for (let j = 0; j < 4; j++) s += `<text class="sc-s sc-c3" x="${x0 + j * c + c / 2}" y="${y0 - 12}">col ${j}</text>`;
    m.forEach((r, i) => { s += `<text class="sc-s sc-c1" x="${x0 - 40}" y="${y0 + i * h + h / 2 + 4}">riga ${i}</text>`;
      r.forEach((v, j) => { const on = i === 1 && j === 2; s += `<rect class="${on ? 'sc-acc' : 'sc-cella'}" x="${x0 + j * c}" y="${y0 + i * h}" width="${c}" height="${h}" rx="4"/><text class="sc-t" x="${x0 + j * c + c / 2}" y="${y0 + i * h + h / 2 + 5}">${v}</text>`; }); });
    s += scCodice(440, 70, [[['int ', 'sc-c1'], ['m[3][4];', '']], '', [['m[', ''], ['1', 'sc-c1'], ['][', ''], ['2', 'sc-c3'], ['] vale 5', '']]], 26, 15);
    return { w: 640, h: 190, nota: 'Una matrice è una tabella: il primo indice sceglie la riga, il secondo la colonna. Entrambi partono da 0.', svg: s };
  },
  'ricorsione': () => {
    const n = 4, w = 150; let s = `<defs>${scFreccia('ri1', 'sc-pf')}</defs>`, r = 1;
    for (let k = n; k >= 1; k--) { const i = n - k, x = 20 + i * 40, y = 10 + i * 54, h = 38;
      s += scBox(x, y, w, h, `fatt(${k})`, '', k === 1 ? 'sc-acc' : 'sc-box');
      if (k > 1) s += `<line class="sc-l" x1="${x + 60}" y1="${y + h + 1}" x2="${x + 60}" y2="${y + 52}" marker-end="url(#ri1)"/>`;
      s += `<text class="sc-s" x="${x + w + 120}" y="${y + 25}">${k === 1 ? 'caso base: restituisce 1' : `${k} x fatt(${k - 1})`}</text>`; }
    const v = [24, 6, 2, 1];
    v.forEach((x, i) => { const y = 10 + i * 54 + 25; s += `<text class="sc-t sc-c2" x="${560}" y="${y}">= ${x}</text>`; });
    s += `<line class="sc-l sc-c2" x1="600" y1="180" x2="600" y2="30" marker-end="url(#ri1)"/><text class="sc-s sc-c2" x="620" y="110" style="writing-mode:vertical-rl">ritorno</text>`;
    return { w: 640, h: 214, nota: 'La ricorsione: fatt(4) chiama fatt(3), che chiama fatt(2)... fino al caso base. Poi i risultati tornano su.', svg: s };
  },
  'file-flussi': () => ({ w: 640, h: 150, nota: 'Il programma parla con i file attraverso i flussi: ofstream per scrivere, ifstream per leggere. Servono #include <fstream>.',
    svg: `<defs>${scFreccia('ff1', 'sc-pf')}</defs>` + scBox(20, 20, 170, 80, 'programma', 'variabili in RAM') + scBox(450, 20, 170, 80, 'voti.txt', 'sul disco', 'sc-acc') +
      `<line class="sc-l sc-c3" x1="195" y1="42" x2="444" y2="42" marker-end="url(#ff1)"/><text class="sc-m sc-c3" x="320" y="32" style="font-size:13px">ofstream f &lt;&lt; x</text>` +
      `<line class="sc-l sc-c1" x1="444" y1="82" x2="195" y2="82" marker-end="url(#ff1)"/><text class="sc-m sc-c1" x="320" y="104" style="font-size:13px">ifstream f &gt;&gt; x</text>` +
      `<text class="sc-s" x="320" y="136">ios::app aggiunge in fondo invece di riscrivere</text>` }),
  'crud': () => {
    const R = [['Leggere', 'C', 'GET', 'SELECT', 'sc-c1'], ['Creare', 'C', 'POST', 'INSERT', 'sc-c2'], ['Modificare', 'U', 'POST', 'UPDATE', 'sc-c3'], ['Cancellare', 'D', 'POST', 'DELETE', 'sc-c1']];
    let s = [['azione', 110], ['dal browser', 300], ['nel database', 500]].map(([t, x]) => `<text class="sc-s" x="${x}" y="22">${t}</text>`).join('');
    R.forEach(([a, , h, q, c], i) => { const y = 34 + i * 40;
      s += scBox(30, y, 160, 32, a, '', 'sc-box') + `<rect class="sc-cella" x="240" y="${y}" width="120" height="32" rx="6"/><text class="sc-m" x="300" y="${y + 21}">${h}</text>` +
        `<rect class="sc-acc" x="420" y="${y}" width="160" height="32" rx="6"/><text class="sc-m ${c}" x="500" y="${y + 21}">${q}</text>`; });
    return { w: 640, h: 200, nota: 'Il CRUD: Create, Read, Update, Delete. Si legge con GET; tutto quello che cambia i dati passa da un modulo POST e da una query preparata.', svg: s };
  },
  'login-flusso': () => ({ w: 640, h: 150, nota: 'Il login: si cerca l\'utente, password_verify confronta la password con l\'hash, i dati vanno in sessione. Ogni pagina protetta controlla la sessione.',
    svg: scCatena('lf1', [['modulo', 'POST utente e password'], ['SELECT', 'WHERE utente = ?'], ['password_verify', 'password e hash', 'sc-acc'], ['$_SESSION', 'id e ruolo']], 20, 70) +
      `<text class="sc-s" x="320" y="125">in ogni pagina protetta: session_start() e controllo di $_SESSION['ruolo']</text>` }),
  'pwm': () => {
    const T = 120;
    return { w: 640, h: 220, nota: 'Il PWM: l\'onda è sempre lunga uguale, cambia solo quanto resta accesa. È il duty cycle.',
      svg: [[0.25, 'sc-c1', '64'], [0.5, 'sc-c2', '128'], [0.75, 'sc-c3', '191']].map(([d, c, v], r) => { const y = 14 + r * 68; let p = `M140 ${y + 46}`;
        for (let i = 0; i < 4; i++) { const x = 140 + i * T; p += ` L${x} ${y + 6} L${x + T * d} ${y + 6} L${x + T * d} ${y + 46} L${x + T} ${y + 46}`; }
        return `<path class="sc-l ${c}" d="${p}"/><text class="sc-t ${c}" x="60" y="${y + 18}">${d * 100}%</text><text class="sc-m" x="60" y="${y + 40}" style="font-size:12px">analogWrite ${v}</text>`; }).join('') };
  }
};
function schemi(root = document) {
  root.querySelectorAll('figure.schema[data-s]').forEach(f => {
    const g = SCHEMI[f.dataset.s]; if (!g || f.dataset.fatto) return; const s = g(); f.dataset.fatto = 1;
    f.innerHTML = `<svg viewBox="0 0 ${s.w} ${s.h}" role="img" aria-label="${escH(s.nota || f.dataset.s)}">${s.svg}</svg>` + (s.nota ? `<figcaption>${s.nota}</figcaption>` : '');
  });
}
schemi();
