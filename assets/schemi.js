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
  'ip-ottetti': () => {
    const N = [192, 168, 1, 10];
    let s = N.map((n, i) => {
      const x = 18 + i * 156;
      return `<rect class="${i ? 'sc-box' : 'sc-acc'}" x="${x}" y="14" width="136" height="104" rx="12"/><text class="sc-t" x="${x + 68}" y="42" style="font-size:22px">${n}</text>` +
        `<text class="sc-m" x="${x + 68}" y="78" style="font-size:16px">${n.toString(2).padStart(8, '0')}</text><text class="sc-s" x="${x + 68}" y="104">8 bit = 1 byte</text>` +
        (i < 3 ? `<text class="sc-t" x="${x + 146}" y="44" style="font-size:28px">.</text>` : '');
    }).join('');
    s += `<path class="sc-l sc-c1" d="M18 134 L18 146 L622 146 L622 134"/><text class="sc-t sc-c1" x="320" y="166" style="font-size:15px">32 bit in tutto: 4 numeri da 0 a 255</text>`;
    s += [128, 64, 32, 16, 8, 4, 2, 1].map((p, i) => { const b = (192 >> (7 - i)) & 1, x = 24 + i * 46;
      return `<rect class="${b ? 'sc-acc' : 'sc-box'}" x="${x}" y="188" width="40" height="52" rx="7"/><text class="sc-s" x="${x + 20}" y="202">${p}</text><text class="sc-m" x="${x + 20}" y="225" style="font-size:17px">${b}</text>`; }).join('') +
      `<text class="sc-t" x="400" y="204" style="font-size:15px;text-anchor:start">192 = 128 + 64</text><text class="sc-s" x="400" y="226" style="text-anchor:start">si sommano le posizioni con il bit a 1</text>`;
    return { w: 640, h: 250, nota: 'Un indirizzo IPv4: quattro numeri decimali, ognuno scritto in binario su 8 bit.', svg: s };
  },
  'dominio': () => {
    const p = 'dm' + (++scN), P = [['.', 'radice', 'sc-box'], ['it', '1° livello: il Paese', 'sc-c1'], ['gov', '2° livello: il tipo', 'sc-c2'], ['istruzione', '3° livello: l\'organizzazione', 'sc-c3'], ['www', 'il servizio web', 'sc-box']];
    let s = `<defs>${scFreccia(p, 'sc-pf')}</defs><text class="sc-m" x="320" y="26" style="font-size:24px"><tspan>www.</tspan><tspan class="sc-c3">istruzione</tspan><tspan>.</tspan><tspan class="sc-c2">gov</tspan><tspan>.</tspan><tspan class="sc-c1">it</tspan></text>` +
      `<line class="sc-l" x1="470" y1="52" x2="170" y2="52" marker-end="url(#${p})"/><text class="sc-s" x="320" y="70">si legge da destra a sinistra</text>`;
    s += P.map(([t, d, c], i) => {
      const x = 12 + i * 126, bx = c === 'sc-box' ? 'sc-box' : 'sc-acc';
      return `<rect class="${bx}" x="${x}" y="96" width="110" height="56" rx="10"/><text class="sc-t ${c === 'sc-box' ? '' : c}" x="${x + 55}" y="124" style="font-size:${t.length > 6 ? 15 : 19}px">${t}</text>` +
        `<text class="sc-s" x="${x + 55}" y="172" style="font-size:11.5px">${d}</text>` + (i < 4 ? `<line class="sc-l" x1="${x + 112}" y1="124" x2="${x + 124}" y2="124" marker-end="url(#${p})"/>` : '');
    }).join('');
    return { w: 640, h: 190, nota: 'Il DNS è un albero: dalla radice si scende al Paese, poi al tipo di organizzazione, poi all\'organizzazione.', svg: s };
  },
  'url': () => {
    const P = [['https', 'protocollo', 'sc-c1'], ['://', '', ''], ['www.istruzione.gov.it', 'dominio', 'sc-c2'], ['/studenti/calendario/', 'percorso', 'sc-c3'], ['vacanze.html', 'nome del file', 'sc-tn']];
    let x = 41, s = '';
    P.forEach(([t, d, c]) => {
      const w = t.length * 9;
      s += `<text class="sc-m ${c}" x="${x + w / 2}" y="40" style="font-size:15px" textLength="${w}" lengthAdjust="spacingAndGlyphs">${t}</text>`;
      if (d) {
        const lc = c === 'sc-tn' ? '' : c;
        s += `<path class="sc-l ${lc}" d="M${x + 2} 58 L${x + 2} 68 L${x + w - 2} 68 L${x + w - 2} 58" style="stroke-width:2.5"/><line class="sc-l ${lc}" x1="${x + w / 2}" y1="68" x2="${x + w / 2}" y2="84" style="stroke-width:2.5"/>` +
          `<text class="sc-t ${lc}" x="${x + w / 2}" y="100" style="font-size:14px">${d}</text>`;
      }
      x += w;
    });
    return { w: 640, h: 120, nota: 'Le parti di un URL: protocollo://dominio/percorso/nomeFile.', svg: s };
  },
  'posta': () => {
    const p = 'po' + (++scN), B = [['mittente', 'il suo dispositivo'], ['server di posta', 'del mittente'], ['server di posta', 'del destinatario'], ['destinatario', 'il suo dispositivo']];
    let s = `<defs>${scFreccia(p + 'a', 'sc-pf1')}${scFreccia(p + 'b', 'sc-pf2')}</defs>`;
    s += B.map(([t, d], i) => scBox(10 + i * 170, 40, 120, 70, `<tspan style="font-size:14px">${t}</tspan>`, d, i === 1 || i === 2 ? 'sc-acc' : 'sc-box')).join('');
    [0, 1, 2].forEach(i => {
      const x = 134 + i * 170, c = i < 2 ? 'sc-c1' : 'sc-c2';
      s += `<line class="sc-l ${c}" x1="${x}" y1="75" x2="${x + 42}" y2="75" marker-end="url(#${p}${i < 2 ? 'a' : 'b'})"/><text class="sc-s ${c}" x="${x + 21}" y="28" style="font-weight:700">${i < 2 ? 'SMTP' : 'POP o IMAP'}</text>`;
    });
    s += `<path class="sc-l sc-c1" d="M14 132 L14 142 L456 142 L456 132" style="stroke-width:2"/><text class="sc-s sc-c1" x="235" y="160" style="font-weight:700">posta in uscita</text>` +
      `<path class="sc-l sc-c2" d="M484 132 L484 142 L626 142 L626 132" style="stroke-width:2"/><text class="sc-s sc-c2" x="555" y="160" style="font-weight:700">posta in arrivo</text>`;
    return { w: 640, h: 175, nota: 'Il viaggio di un\'email: SMTP la spedisce fino al server del destinatario, POP o IMAP la portano sul suo dispositivo.', svg: s };
  },
  'cipolla': () => {
    const L = ['Kernel', 'Gestore della memoria', 'Gestore delle periferiche', 'Gestore del file system', 'Interprete dei comandi', 'Programmi applicativi'];
    const cx = 320, cy = 236, R = r => 44 + r * 36;
    let s = L.map((t, i) => L.length - 1 - i).map(i => `<path d="M${cx - R(i)} ${cy} A${R(i)} ${R(i)} 0 0 1 ${cx + R(i)} ${cy} Z" style="fill:color-mix(in srgb, var(--tg-acc) ${46 - i * 7}%, var(--tg-paper));stroke:var(--tg-acc);stroke-width:1.5"/>`).join('');
    s += L.map((t, i) => `<text class="sc-s" x="${cx}" y="${i ? cy - R(i) + 18 : cy - 20}" style="fill:var(--tg-ink);font-weight:${i ? 600 : 700};font-size:${i ? 13 : 15}px">${t}</text>`).join('');
    s += `<rect class="sc-box" x="${cx - R(5)}" y="${cy + 4}" width="${2 * R(5)}" height="30" rx="8"/><text class="sc-t" x="${cx}" y="${cy + 19}" style="font-size:14px">hardware</text>`;
    return { w: 640, h: 275, nota: 'Il modello a cipolla: ogni strato usa i servizi di quello più interno. Il kernel è l\'unico che parla direttamente con l\'hardware.', svg: s };
  },
  'versione': () => {
    const P = [['2', 'X', 'versione principale', 'major', 'sc-c1'], ['5', 'Y', 'versione minore', 'minor', 'sc-c2'], ['1', 'Z', 'patch', 'correzione', 'sc-c3']];
    let s = P.map(([n, l, t, e, c], i) => {
      const x = 120 + i * 200;
      return `<rect class="sc-acc" x="${x - 42}" y="14" width="84" height="76" rx="12"/><text class="sc-t ${c}" x="${x}" y="54" style="font-size:40px">${n}</text>` +
        (i < 2 ? `<text class="sc-t" x="${x + 100}" y="62" style="font-size:40px">.</text>` : '') +
        `<text class="sc-m ${c}" x="${x}" y="112" style="font-size:16px">${l}</text><text class="sc-t" x="${x}" y="138" style="font-size:15px">${t}</text><text class="sc-s" x="${x}" y="158">(${e})</text>`;
    }).join('');
    return { w: 640, h: 172, nota: 'Il numero di versione X.Y.Z: tre numeri, dal più importante al più piccolo.', svg: s };
  },
  'per': () => {
    const p = 'pr' + (++scN), F = `marker-end="url(#${p})"`;
    let s = `<defs>${scFreccia(p, 'sc-pf')}</defs>` +
      `<path class="sc-acc" d="M60 30 L220 30 L244 62 L220 94 L60 94 L36 62 Z"/><text class="sc-t" x="140" y="62" style="font-size:16px">Per i da 1 a 5</text>` +
      `<line class="sc-l" x1="140" y1="96" x2="140" y2="128" ${F}/><text class="sc-s" x="152" y="112" style="text-anchor:start">ripeti</text>` +
      scBox(70, 132, 140, 48, 'Scrivi i', '') +
      `<path class="sc-l" d="M70 156 L16 156 L16 62 L32 62" ${F}/><text class="sc-s" x="10" y="44" style="text-anchor:start">i + 1</text>` +
      `<path class="sc-l" d="M246 62 L290 62" ${F}/><text class="sc-s" x="268" y="44">fatto</text>`;
    s += [1, 2, 3, 4, 5].map((v, k) => `<circle class="sc-acc" cx="${352 + k * 58}" cy="62" r="22"/><text class="sc-t" x="${352 + k * 58}" y="63">${v}</text>`).join('') +
      `<path class="sc-l sc-c1" d="M330 100 L330 110 L586 110 L586 100" style="stroke-width:2"/><text class="sc-t sc-c1" x="458" y="132" style="font-size:15px">i assume 5 valori: il blocco si esegue 5 volte</text>` +
      `<text class="sc-s" x="458" y="156">con passo 2 i valori sarebbero 1, 3, 5</text>`;
    return { w: 640, h: 190, nota: 'Il blocco Per: la variabile parte dal valore iniziale, cresce del passo e si ferma dopo il valore finale.', svg: s };
  },
  'livelli': () => {
    const L = [['Linguaggio macchina', 'solo 0 e 1'], ['Assembly', 'sigle legate a una CPU'], ['Alto livello', 'vicino al linguaggio umano']];
    const p = 'lv' + (++scN);
    let s = `<defs>${scFreccia(p, 'sc-pf2')}</defs>` + L.map(([t, d], i) => scBox(170 + i * 134, 150 - i * 62, 200, 56, `<tspan style="font-size:15px">${t}</tspan>`, d, i === 2 ? 'sc-acc' : 'sc-box')).join('');
    s += `<line class="sc-l sc-c2" x1="90" y1="196" x2="90" y2="40" marker-end="url(#${p})"/><text class="sc-s sc-c2" x="10" y="22" style="font-weight:700;text-anchor:start">più vicino all'uomo</text>` +
      `<text class="sc-s" x="10" y="214" style="font-weight:700;text-anchor:start">più vicino alla macchina</text>`;
    return { w: 640, h: 225, nota: 'I livelli dei linguaggi: più si sale, più il codice è leggibile e indipendente dalla macchina.', svg: s };
  },
  'compila-interpreta': () => {
    const p = 'ci' + (++scN), R = [
      ['compilato', 'sc-c1', [['sorgente', 'box'], ['compilatore', 'acc'], ['eseguibile', 'box'], ['esecuzione', 'box']]],
      ['interpretato', 'sc-c2', [['sorgente', 'box'], ['interprete', 'acc', 'riga per riga, a ogni avvio'], ['esecuzione', 'box']]],
      ['bytecode + VM', 'sc-c3', [['sorgente', 'box'], ['compilatore', 'acc'], ['bytecode', 'box'], ['macchina virtuale', 'acc']]]];
    let s = `<defs>${scFreccia(p, 'sc-pf')}</defs>`;
    R.forEach(([n, c, B], r) => {
      const y = 14 + r * 72, w = B.length === 3 ? 150 : 110, g = (500 - B.length * w) / (B.length - 1);
      s += `<text class="sc-t ${c}" x="6" y="${y + 24}" style="font-size:14px;text-anchor:start">${n}</text>`;
      B.forEach(([t, k, d], i) => {
        const x = 130 + i * (w + g);
        s += `<rect class="sc-${k}" x="${x}" y="${y}" width="${w}" height="48" rx="10"/><text class="sc-t" x="${x + w / 2}" y="${y + (d ? 17 : 24)}" style="font-size:${t.length > 12 ? 11.5 : 13.5}px">${t}</text>` + (d ? `<text class="sc-s" x="${x + w / 2}" y="${y + 35}" style="font-size:10.5px">${d}</text>` : '') +
          (i < B.length - 1 ? `<line class="sc-l" x1="${x + w + 2}" y1="${y + 24}" x2="${x + w + g - 4}" y2="${y + 24}" marker-end="url(#${p})" style="stroke-width:2.5"/>` : '');
      });
    });
    return { w: 640, h: 226, nota: 'Tre modi di arrivare all\'esecuzione: tradurre tutto prima, tradurre mentre si esegue, oppure tradurre in un codice intermedio che una macchina virtuale esegue.', svg: s };
  },
  'tavole-logiche': () => {
    const T = (x, op, rows, h2) => {
      const cols = h2 ? ['A', 'B', op] : ['A', op], cw = 66;
      let s = `<text class="sc-m sc-c1" x="${x + cols.length * cw / 2}" y="18" style="font-size:18px">${op}</text>`;
      cols.forEach((c, i) => { s += `<rect class="sc-acc" x="${x + i * cw}" y="34" width="${cw}" height="28"/><text class="sc-m" x="${x + i * cw + cw / 2}" y="48">${c}</text>`; });
      rows.forEach((r, j) => r.forEach((v, i) => {
        const fin = i === r.length - 1;
        s += `<rect class="sc-box" x="${x + i * cw}" y="${62 + j * 28}" width="${cw}" height="28"/><text class="sc-m ${fin ? (v ? 'sc-c2' : 'sc-c3') : ''}" x="${x + i * cw + cw / 2}" y="${76 + j * 28}" style="font-weight:${fin ? 700 : 400}">${v ? 'true' : 'false'}</text>`;
      }));
      return s;
    };
    const B = [[0, 0], [0, 1], [1, 0], [1, 1]];
    return { w: 640, h: 210, nota: '&& vale true solo se sono vere tutte e due; || vale true se ne basta una; ! inverte il valore.',
      svg: T(10, 'A &amp;&amp; B', B.map(([a, b]) => [a, b, a && b]), 1) + T(240, 'A || B', B.map(([a, b]) => [a, b, a || b]), 1) + T(490, '!A', [[0, 1], [1, 0]], 0) };
  },
  'switch': () => {
    const p = 'sw' + (++scN), F = `marker-end="url(#${p})"`;
    const col = (x, brk) => {
      let s = `<text class="sc-t" x="${x + 140}" y="18" style="font-size:15px">${brk ? 'con break' : 'senza break'}</text>` +
        `<text class="sc-s" x="${x + 6}" y="62" style="text-anchor:start">livello = 2</text><path class="sc-l sc-c1" d="M${x + 76} 62 L${x + 96} 62 L${x + 96} 112 L${x + 112} 112" ${F}/>`;
      ['Facile', 'Medio', 'Difficile'].forEach((t, i) => {
        const y = 40 + i * 72, on = brk ? i === 1 : i >= 1;
        s += `<rect class="${on ? 'sc-acc' : 'sc-box'}" x="${x + 116}" y="${y}" width="160" height="48" rx="10"/><text class="sc-m" x="${x + 196}" y="${y + 16}" style="font-size:12px">case ${i + 1}:</text><text class="sc-t" x="${x + 196}" y="${y + 34}" style="font-size:14px">cout «${t}»</text>`;
        if (!brk && i < 2 && i >= 1) s += `<line class="sc-l sc-c3" x1="${x + 196}" y1="${y + 50}" x2="${x + 196}" y2="${y + 68}" ${F}/>`;
      });
      s += brk ? `<path class="sc-l sc-c2" d="M${x + 278} 136 L${x + 300} 136 L${x + 300} 270 L${x + 220} 270" ${F}/><text class="sc-s sc-c2" x="${x + 304}" y="200" style="text-anchor:start;font-weight:700">break</text>`
        : `<line class="sc-l sc-c3" x1="${x + 196}" y1="234" x2="${x + 196}" y2="258" ${F}/><text class="sc-s sc-c3" x="${x + 108}" y="174" style="text-anchor:end;font-weight:700">prosegue</text>`;
      s += `<text class="sc-s" x="${x + 196}" y="272" style="text-anchor:end">fine switch</text>`;
      return s;
    };
    return { w: 640, h: 290, nota: 'Lo switch salta al case giusto. Con break esce subito; senza break continua nei case successivi: stampa «Medio Difficile».', svg: `<defs>${scFreccia(p, 'sc-pf')}</defs>` + col(0, true) + col(322, false) };
  },
  'ciclo-while': () => {
    const p = 'wh' + (++scN), F = `marker-end="url(#${p})"`;
    const s = `<defs>${scFreccia(p, 'sc-pf')}</defs><g transform="translate(40 0)"><line class="sc-l" x1="200" y1="6" x2="200" y2="26" ${F}/>` +
      `<path class="sc-acc" d="M200 30 L290 72 L200 114 L110 72 Z"/><text class="sc-m" x="200" y="72" style="font-size:14px">i &lt;= 3 ?</text>` +
      `<line class="sc-l sc-c2" x1="200" y1="116" x2="200" y2="146" ${F}/><text class="sc-s sc-c2" x="212" y="132" style="text-anchor:start;font-weight:700">true</text>` +
      `<rect class="sc-box" x="130" y="150" width="140" height="56" rx="10"/><text class="sc-m" x="200" y="168" style="font-size:13px">cout &lt;&lt; i;</text><text class="sc-m" x="200" y="190" style="font-size:13px">i++;</text>` +
      `<path class="sc-l" d="M130 178 L70 178 L70 72 L106 72" ${F}/><text class="sc-s" x="64" y="128" style="text-anchor:end">si torna</text><text class="sc-s" x="64" y="144" style="text-anchor:end">alla domanda</text>` +
      `<path class="sc-l sc-c3" d="M292 72 L380 72" ${F}/><text class="sc-s sc-c3" x="336" y="58" style="font-weight:700">false</text>` +
      `<rect class="sc-box" x="384" y="48" width="130" height="48" rx="10"/><text class="sc-t" x="449" y="72" style="font-size:14px">fine del ciclo</text></g>` +
      `<text class="sc-s" x="480" y="160">La condizione si controlla prima del corpo:</text><text class="sc-s" x="480" y="180">se è subito falsa, il corpo non si esegue mai.</text>`;
    return { w: 640, h: 214, nota: 'Il ciclo while: finché la condizione è vera si esegue il corpo, poi si torna a controllarla.', svg: s };
  },
  'ciclo-for': () => {
    const P = [['for (', ''], ['int i = 1', 'sc-c1'], ['; ', ''], ['i <= 5', 'sc-c2'], ['; ', ''], ['i++', 'sc-c3'], [')', '']];
    let x = 120, s = '', pos = {};
    P.forEach(([t, c]) => { const w = t.length * 12; s += `<text class="sc-m ${c}" x="${x + w / 2}" y="34" style="font-size:20px" textLength="${w}" lengthAdjust="spacingAndGlyphs">${t.replace(/</g, '&lt;')}</text>`; if (c) pos[c] = x + w / 2; x += w; });
    [['sc-c1', '1', 'inizializzazione', 'una volta sola', 120], ['sc-c2', '2', 'condizione', 'prima di ogni giro', 320], ['sc-c3', '3', 'aggiornamento', 'dopo ogni giro', 520]].forEach(([c, n, t, d, lx]) => {
      const cx = pos[c];
      s += `<path class="sc-l ${c}" d="M${cx} 48 L${cx} 58 L${lx} 76 L${lx} 80" style="stroke-width:2"/><circle class="sc-acc" cx="${lx}" cy="94" r="14"/><text class="sc-t ${c}" x="${lx}" y="95" style="font-size:15px">${n}</text>` +
        `<text class="sc-t ${c}" x="${lx}" y="122" style="font-size:14px">${t}</text><text class="sc-s" x="${lx}" y="140">${d}</text>`;
    });
    const Q = [['1', 'sc-c1'], ['2', 'sc-c2'], ['corpo', ''], ['3', 'sc-c3'], ['2', 'sc-c2'], ['corpo', ''], ['3', 'sc-c3'], ['…', ''], ['2 falsa: esce', 'sc-c2']];
    let qx = 20;
    Q.forEach(([t, c], i) => { const w = t.length > 2 ? t.length * 8 + 16 : 28; s += `<rect class="${t === 'corpo' ? 'sc-box' : 'sc-acc'}" x="${qx}" y="162" width="${w}" height="30" rx="8"/><text class="sc-t ${c}" x="${qx + w / 2}" y="177" style="font-size:13px">${t}</text>` + (i < Q.length - 1 ? `<text class="sc-s" x="${qx + w + 10}" y="177">→</text>` : ''); qx += w + 20; });
    return { w: 640, h: 204, nota: 'Le tre parti del for e l\'ordine in cui vengono eseguite.', svg: s };
  },
  'annidati': () => {
    const R = 3, C = 5;
    let s = `<text class="sc-s sc-c2" x="360" y="16" style="font-weight:700">ciclo interno: c da 1 a ${C}</text><text class="sc-s sc-c1" x="140" y="108" style="font-weight:700;text-anchor:end">ciclo esterno:</text><text class="sc-s sc-c1" x="140" y="126" style="font-weight:700;text-anchor:end">r da 1 a ${R}</text>`;
    for (let c = 0; c < C; c++) s += `<text class="sc-m sc-c2" x="${246 + c * 56}" y="40">c=${c + 1}</text>`;
    for (let r = 0; r < R; r++) {
      s += `<text class="sc-m sc-c1" x="186" y="${76 + r * 46}">r=${r + 1}</text>`;
      for (let c = 0; c < C; c++) s += `<rect class="sc-box" x="${222 + c * 56}" y="${56 + r * 46}" width="48" height="40" rx="8"/><text class="sc-t" x="${246 + c * 56}" y="${80 + r * 46}" style="font-size:24px">*</text>`;
      s += `<text class="sc-s" x="510" y="${76 + r * 46}" style="text-anchor:start">endl ↵</text>`;
    }
    s += `<text class="sc-t" x="360" y="214" style="font-size:15px">${R} righe × ${C} asterischi = ${R * C} asterischi</text>`;
    return { w: 640, h: 228, nota: 'Nei cicli annidati il ciclo interno si ripete tutto a ogni giro di quello esterno.', svg: s };
  },
  'tipi': () => {
    const T = [['int', 'numero intero', '4 byte'], ['double', 'numero reale', '8 byte'], ['char', 'un carattere', '1 byte'], ['bool', 'true o false', '1 byte'], ['string', 'un testo', 'quanto serve']];
    return { w: 640, h: 132, nota: 'I tipi di dato del C++ più usati: che cosa contengono e quanta memoria occupano di solito.',
      svg: T.map(([t, d, b], i) => { const x = 6 + i * 127; return `<rect class="sc-acc" x="${x}" y="10" width="118" height="110" rx="12"/><text class="sc-m sc-c1" x="${x + 59}" y="38" style="font-size:19px">${t}</text>` +
        `<text class="sc-t" x="${x + 59}" y="72" style="font-size:14px">${d}</text><text class="sc-s" x="${x + 59}" y="100">${b}</text>`; }).join('') };
  }
};
function schemi(root = document) {
  root.querySelectorAll('figure.schema[data-s]').forEach(f => {
    const g = SCHEMI[f.dataset.s]; if (!g || f.dataset.fatto) return; const s = g(); f.dataset.fatto = 1;
    f.innerHTML = `<svg viewBox="0 0 ${s.w} ${s.h}" role="img" aria-label="${escH(s.nota || f.dataset.s)}">${s.svg}</svg>` + (s.nota ? `<figcaption>${s.nota}</figcaption>` : '');
  });
}
schemi();
