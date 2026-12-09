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
  }
};
function schemi(root = document) {
  root.querySelectorAll('figure.schema[data-s]').forEach(f => {
    const g = SCHEMI[f.dataset.s]; if (!g || f.dataset.fatto) return; const s = g(); f.dataset.fatto = 1;
    f.innerHTML = `<svg viewBox="0 0 ${s.w} ${s.h}" role="img" aria-label="${escH(s.nota || f.dataset.s)}">${s.svg}</svg>` + (s.nota ? `<figcaption>${s.nota}</figcaption>` : '');
  });
}
schemi();
