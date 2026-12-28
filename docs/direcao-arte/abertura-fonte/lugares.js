/*
 * LUGARES da clareira e a capa do folheto. Precisa de entalhe.js, figuras.js, visagens.js e telas.js.
 *   1. Tons: papel, mato e lugar, de dia e à noite
 *   2. Venda, Fogueira, Juazeiro e Porteira. Cada um tem forma aberta e forma fechada
 *   3. Paisagem da clareira: tudo em tom do papel, sem tinta. É o plano 1
 *   4. Capa de início: a mata seca, o broto e as lendas que somem
 * Lugar em tom do papel: está ali, sem pressa. Lugar em tinta: tem o que fazer. Só um por vez fica em tinta.
 */
(() => {
const E = window.ENTALHE, C = window.CORES, F = window.FIGURAS, V = window.VISAGENS, { talho, risco, oval, ORIGEM: O } = E;
const m = (d) => ({ d, c: 'tinta', treme: 0.35 }), c = (d) => ({ d, c: 'papel', nivel: 'corte' }), n1 = (v) => v.toFixed(1);

// ---------------------------------------------------------------- 1. tons
const papelDe = (hora) => (hora === 'noite' ? '#7a9a8c' : '#a9d3a0');
const tons = (hora) => { const p = papelDe(hora); return { papel: p, clarao: C.mistura(p, C.jornal, 0.72), risco: C.mistura(p, C.tinta, 0.9), mato: C.mistura(p, C.tom(p, 0.36, 1.05), 0.62), folha: C.mistura(p, C.tom(p, 0.36, 1.05), 0.36), lugar: C.escurece(C.tom(p, 0.34, 1.05), p, 3.4) }; };

// ---------------------------------------------------------------- 2. lugares, na prancha de 200 por 170
const DESENHO = {
  // Barraca de feira: toldo listrado, balcão, pote e saco
  venda: () => [m('M22 70 L30 160 L40 160 L36 70 Z'), m('M164 70 L162 160 L172 160 L178 70 Z'),
    m('M18 26 L176 18 L194 62 L180 74 L166 62 L150 75 L134 62 L118 76 L102 63 L86 76 L70 63 L54 76 L38 64 L22 76 L6 64 Z'),
    ...[[46, 26, 40, 60], [78, 25, 74, 60], [110, 23, 110, 60], [140, 22, 146, 58]].map(([a, b, x, y]) => c(`M${a} ${b} L${a + 14} ${b - 1} L${x + 15} ${y} L${x} ${y + 1} Z`)),
    m('M12 108 L188 104 L184 122 L16 126 Z'), m('M22 126 L178 122 L174 160 L28 162 Z'), c(talho(40, 134, 158, 130, 6)), c(talho(158, 148, 42, 152, 6)),
    m('M52 88 L74 87 L78 107 L48 108 Z'), m('M55 78 L71 77 L72 86 L54 87 Z'), c(talho(56, 104, 57, 92, 5)),
    m('M96 82 L106 86 L118 80 L112 90 L128 104 L88 106 L104 90 Z'), c(talho(100, 102, 105, 93, 4)), m('M140 94 L160 92 L162 105 L138 106 Z')],
  vendaFechada: () => [m('M22 70 L30 160 L40 160 L36 70 Z'), m('M164 70 L162 160 L172 160 L178 70 Z'), m('M18 60 L178 54 L180 66 L20 72 Z')],
  // Fogueira: lenha cruzada, fogo que sobe e dois tamboretes
  fogueira: () => [m('M70 148 L128 122 L134 132 L78 158 Z'), m('M132 150 L74 122 L68 132 L122 160 Z'),
    m('M100 14 C96 34 120 44 120 66 C126 60 128 52 126 44 C142 62 146 88 134 108 C126 122 112 128 100 128 C82 128 66 116 64 96 C62 80 72 68 80 56 C82 66 86 70 90 70 C82 50 88 28 100 14 Z'),
    c(O.fogo(104, 92, 58, 22)), c(O.fogo(82, 100, 26, 9, -1)),
    m('M8 122 L46 118 L48 128 L10 132 Z'), m('M14 131 L22 130 L18 160 L10 160 Z'), m('M36 129 L43 128 L48 158 L40 160 Z'),
    m('M154 120 L192 123 L190 133 L152 130 Z'), m('M157 130 L165 131 L161 160 L153 159 Z'), m('M180 133 L187 133 L191 160 L183 161 Z')],
  fogueiraFechada: () => [m('M70 148 L128 122 L134 132 L78 158 Z'), m('M132 150 L74 122 L68 132 L122 160 Z'), c(talho(122, 130, 92, 144, 5)), m('M96 112 L106 110 L104 122 L95 122 Z')],
  // Juazeiro: copa larga e cheia. Cada galho feito fecha um corte
  juazeiro: () => [m('M86 96 L112 94 L112 128 C116 144 130 152 146 160 L116 156 L102 162 L90 156 L58 162 C74 150 84 142 86 126 Z'),
    m('M100 6 L124 14 L144 10 L156 26 L178 34 L178 54 L194 72 L178 90 L156 94 L138 106 L112 100 L92 108 L68 100 L44 102 L30 86 L10 76 L20 56 L18 38 L42 32 L52 14 L76 16 Z'),
    c(talho(92, 98, 48, 62, 9, 5)), c(talho(100, 96, 98, 30, 10, -4)), c(talho(108, 96, 154, 56, 9, -5)), c(talho(70, 80, 66, 46, 6, 3)), c(talho(128, 78, 130, 42, 6, -3)), c(talho(98, 150, 99, 116, 6, 2))],
  // Um broto: duas folhas e a terra que racha
  juazeiroFechada: () => [m(risco([[100, 160, 6], [98, 142, 5], [101, 124, 3]])), m(risco([[100, 134, 2], [84, 118, 12], [66, 114, 1]])), m(risco([[101, 128, 2], [118, 108, 13], [138, 104, 1]])), m(talho(88, 160, 56, 158, 5)), m(talho(112, 161, 146, 158, 5))],
  // Porteira aberta: a folha gira e a trilha sai
  porteira: () => [m('M30 34 L52 24 L58 160 L34 160 Z'), m('M142 26 L162 34 L160 160 L138 160 Z'), m('M160 52 L196 34 L197 48 L161 68 Z'), m('M160 86 L196 72 L197 86 L161 102 Z'), m('M160 120 L196 110 L197 124 L161 136 Z'), m('M184 30 L194 28 L196 132 L186 132 Z'),
    m('M24 18 L168 14 L172 30 L26 36 Z'), c(talho(40, 28, 156, 22, 7)), c(talho(42, 150, 44, 52, 7, 2)), c(talho(150, 150, 151, 52, 7, -2))],
  porteiraFechada: () => [m('M30 34 L52 24 L58 160 L34 160 Z'), m('M142 26 L162 34 L160 160 L138 160 Z'), m('M50 58 L146 52 L146 68 L52 74 Z'), m('M50 92 L146 88 L146 104 L52 108 Z'), m('M50 126 L146 124 L146 140 L52 142 Z'), m('M60 136 L134 58 L142 66 L68 144 Z'), c(talho(42, 150, 44, 52, 7, 2)), c(talho(150, 150, 151, 52, 7, -2))],
};
// estado: 'tom' (está ali), 'tinta' (chama). fechado: ainda não abriu
function lugar(id, { estado = 'tom', fechado = false, hora = 'dia', papel = null } = {}) {
  const t = tons(hora), fundo = papel ?? t.papel, cor = estado === 'tinta' ? E.COR.tinta : t.lugar;
  const s = E.prova(DESENHO[id + (fechado ? 'Fechada' : '')](), { papel: '#PAPEL', jeito: { sobra: estado === 'tinta' ? { min: 1.6, tras: [-6, 3] } : null, passo: 9 }, sobraCor: '#SOBRA' });
  return `<svg viewBox="-8 -4 216 176" aria-hidden="true">${s.replaceAll(E.COR.tinta, cor).replaceAll('#PAPEL', fundo).replaceAll('#SOBRA', E.COR.jornal)}</svg>`;
}

// ---------------------------------------------------------------- 3. paisagem
// Moita: leque de folhas, talhada no tom. Dá a volta na clareira e deixa o meio livre
function moita(x, y, r, cor, corte, s) {
  const a = E.sorteio(s), n = 11, pts = []; for (let i = 0; i <= n; i += 1) { const g = -Math.PI + (i * Math.PI) / n, z = r * (i % 2 ? 0.8 : 1) * (0.92 + a() * 0.16); pts.push(`${n1(x + Math.cos(g) * z)} ${n1(y + Math.sin(g) * z * 0.86)}`); }
  let t = `<path d="M${n1(x - r)} ${n1(y + r * 0.42)} L${pts.join(' L')} L${n1(x + r)} ${n1(y + r * 0.42)} ${Array.from({ length: 9 }, (_, i) => `L${n1(x + r * (0.92 - i * 0.23))} ${n1(y + r * (i % 2 ? 0.4 : 0.62) + a() * r * 0.1)}`).join(' ')} Z" fill="${cor}"/>`;
  for (let i = 0; i < 6; i += 1) { const g = -Math.PI * (0.14 + 0.144 * i); t += `<path d="${talho(x + Math.cos(g) * r * 0.78, y + Math.sin(g) * r * 0.66, x + Math.cos(g) * r * 0.2, y + Math.sin(g) * r * 0.12, r * 0.09)}" fill="${corte}"/>`; }
  return t;
}
function paisagem(hora = 'dia') {
  const t = tons(hora), r = E.sorteio('clareira'), W = 1366, H = 768; let s = `<rect width="${W}" height="${H}" fill="${t.papel}"/>`;
  // O claro no meio: chão batido, onde a luta acontece
  s += `<path d="${E.faceta('M300 470 C420 380 960 372 1080 470 C1190 566 1040 690 690 694 C330 698 190 580 300 470 Z', { passo: 34, treme: 3 })}" fill="${t.clarao}"/>`;
  for (let i = 0; i < 54; i += 1) { const x = 60 + r() * 1240, y = 330 + r() * 400; for (let j = 0; j < 3; j += 1) s += `<path d="${talho(x + j * 5, y + j * 8, x + 28 + r() * 22, y + j * 8 + 1, 3.4)}" fill="${t.risco}"/>`; }
  for (let i = 0; i < 17; i += 1) s += moita(-20 + i * 88, 66 + Math.abs(i - 8) * 9 + r() * 34, 86 + r() * 16, t.mato, t.papel, `a${i}`);
  for (let i = 0; i < 16; i += 1) s += moita(18 + i * 92, 10 + Math.abs(i - 7.5) * 8 + r() * 12, 80 + r() * 14, t.folha, t.mato, `b${i}`);
  for (const [x, y, z] of [[-20, 300, 90], [-34, 520, 100], [10, 740, 96], [130, 790, 80], [1386, 300, 92], [1402, 520, 104], [1360, 740, 98], [1236, 790, 82]]) s += moita(x, y, z, t.mato, t.papel, `c${x}${y}`);
  return `<svg class="paisagem" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

// ---------------------------------------------------------------- 4. capa
const encantado = (id, papel, cores) => (id === 'boitata' ? V.capa(id, { papel }) : F.inteira(id, { papel, cores }));
// Tronco seco: sobe torto e abre em galho pelado
const tronco = (x, y, h, l, s) => { const a = E.sorteio(s), k = (v) => (a() - 0.5) * v; const gal = (t, g, z) => { const px = x + k(8), py = y - h * t; return risco([[px, py, l * 0.42], [px + g * 0.5, py - z * 0.45, l * 0.3], [px + g, py - z, 1]]); };
  return [risco([[x - l * 0.3, y, l * 1.5], [x + k(10), y - h * 0.35, l], [x + k(18), y - h * 0.7, l * 0.75], [x + k(26), y - h, 2]]), gal(0.5, l * 3 * (a() < 0.5 ? -1 : 1), h * 0.2), gal(0.68, l * 2.6 * (a() < 0.5 ? -1 : 1), h * 0.2), gal(0.8, l * 2 * (a() < 0.5 ? 1 : -1), h * 0.14)]; };
/* voltaram: ids que já estão com a pessoa, em tinta. As outras lendas são só papel, sumindo entre os troncos */
function capa(voltaram = []) {
  const P = '#c9b48c', S = C.mistura(P, C.tinta, 0.86), L = C.mistura(P, C.jornal, 0.42), W = 1366, H = 768; let s = `<rect width="${W}" height="${H}" fill="${P}"/>`;
  const r = E.sorteio('seca');
  // Sol de papel e a terra rachada
  s += `<path d="${E.faceta(oval(1010, 250, 150), { passo: 26, treme: 2 })}" fill="${L}"/>`; for (let i = 0; i < 26; i += 1) { const a = (i * Math.PI) / 13, z = 172, f = 214 + (i % 3) * 16; s += `<path d="${talho(1010 + Math.cos(a) * z, 250 + Math.sin(a) * z, 1010 + Math.cos(a) * f, 250 + Math.sin(a) * f, 11)}" fill="${L}"/>`; }
  const lugares = { boitata: [560, 470, 1.35], curupira: [738, 440, 1.5], iara: [1112, 470, 1.4], caipora: [1206, 420, 1.45], saci: [930, 428, 1.6] };
  for (const [x, h, l, k] of [[600, 420, 17, 'p'], [712, 500, 22, 'q'], [870, 380, 15, 'r'], [1090, 430, 18, 't'], [1196, 510, 22, 'u'], [1320, 430, 19, 'v']]) s += tronco(x, 640, h, l, k).map((d) => `<path d="${E.faceta(d)}" fill="${S}"/>`).join('');
  s += `<path d="${E.faceta('M-20 632 C240 604 520 626 760 616 C980 606 1180 628 1400 612 L1400 800 L-20 800 Z', { passo: 30, treme: 3 })}" fill="${E.COR.tinta}"/>`;
  for (let i = 0; i < 30; i += 1) { const x = r() * W, y = 654 + r() * 110, a = r() * 40 - 20; s += `<path d="${risco([[x, y, 4], [x + 22, y + a * 0.4, 3], [x + 48, y + a, 0.6]])}" fill="${P}"/>`; }
  for (const id of Object.keys(lugares)) if (!voltaram.includes(id)) { const [x, y, k] = lugares[id]; s += `<g transform="translate(${x} ${y}) scale(${k})">${fantasma(id, L, P)}</g>`; }
  for (const [x, h, l, k] of [[690, 430, 26, 'a'], [1290, 600, 34, 'c']]) s += tronco(x, 690, h, l, k).map((d) => `<path d="${E.faceta(d)}" fill="${E.COR.tinta}"/>`).join('');
  // Quem já voltou fica na frente, em tinta e com a pele dele
  voltaram.forEach((id, i) => { const x = [830, 1010, 648][i], k = 2.05; s += `<g transform="translate(${x} ${438}) scale(${k})">${encantado(id, P)}</g>`; });
  // O broto do juazeiro: a única coisa verde da capa
  if (!voltaram.length) s += `<g transform="translate(790 396) scale(1.5)">${E.prova([{ d: risco([[100, 160, 8], [97, 136, 7], [101, 108, 4]]), c: '#3f7a3a' }, { d: risco([[100, 126, 2], [78, 104, 18], [52, 100, 1]]), c: '#3f7a3a' }, { d: risco([[101, 114, 2], [124, 84, 20], [152, 80, 1]]), c: '#3f7a3a' }, { d: risco([[101, 110, 2], [92, 84, 14], [96, 62, 1]]), c: '#3f7a3a' }, { d: talho(94, 124, 66, 103, 4), c: '#a9d3a0', nivel: 'corte' }, { d: talho(107, 108, 138, 83, 4), c: '#a9d3a0', nivel: 'corte' }], { papel: P, sobraCor: E.COR.jornal })}</g>`;
  return `<svg class="paisagem" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
}
// Lenda que some: a mesma figura, só em papel, com os cortes quase da cor do fundo
const fantasma = (id, cor, fundo) => encantado(id, '#PAPEL', { barra: '#PAPEL' }).replace(/(fill|stroke)="#[0-9a-fA-F]{6}"/g, `$1="${cor}"`).replaceAll('#PAPEL', fundo);
window.LUGARES = { lugar, paisagem, capa, tons, papelDe, encantado };
})();
