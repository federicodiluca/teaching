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
