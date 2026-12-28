/*
 * CONTRAEXEMPLOS da assinatura: peças feitas para reprovar no medidor, e uma que passa e não presta.
 */
(() => {
const E = globalThis.ENTALHE, V = globalThis.VISAGENS, D = '#a9d3a0', C = {}, junta = (n, s) => { C[n] = s; };
// Contraexemplos. Cada um tenta uma saída fácil diferente
const svg = (s) => `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 120 120">${s}</svg>`;
const LENCOL = 'M60 10 C86 10 96 34 94 58 C94 80 96 96 104 108 L88 102 L74 112 L60 102 L46 112 L32 102 L16 108 C24 96 26 80 26 58 C24 34 34 10 60 10 Z';
const olhos = '<ellipse cx="48" cy="46" rx="6" ry="9" fill="#1b1612"/><ellipse cx="72" cy="46" rx="6" ry="9" fill="#1b1612"/>';
junta('contra/degrade-plastico', svg(`<defs><linearGradient id="contra-degrade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7fbff"/><stop offset="1" stop-color="#6f86b8"/></linearGradient></defs><path d="${LENCOL}" fill="url(#contra-degrade)" stroke="#1b1612" stroke-width="5"/><ellipse cx="46" cy="26" rx="12" ry="6" fill="#ffffff" opacity="0.7"/>${olhos}`));
junta('contra/espelho-perfeito', svg(`<path d="${LENCOL}" fill="#1b1612"/><g fill="${D}"><path d="M42 40 L54 46 L42 52 Z M78 40 L66 46 L78 52 Z M52 70 L60 76 L68 70 L60 66 Z M40 104 L36 80 L46 104 Z M80 104 L84 80 L74 104 Z"/></g>`));
const r = E.sorteio('sujeira'); let sujeira = '';
for (let i = 0; i < 900; i += 1) { const x = 28 + r() * 64, y = 14 + r() * 90; sujeira += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(0.4 + r()).toFixed(1)}" height="${(0.4 + r()).toFixed(1)}" fill="${r() < 0.5 ? '#f1ead8' : '#1b1612'}"/>`; }
junta('contra/ruido-colado', svg(`<path d="${E.faceta(LENCOL)}" fill="#7a5cb4" stroke="#1b1612" stroke-width="4"/>${sujeira}${olhos}`));
const vulto = V.BICHOS['vulto-da-capoeira'], camadas = [...vulto.corpo, ...vulto.rosto];
const igual = (cor, w) => vulto.corpo.map((l) => `<path d="${l.d}" fill="${cor}" stroke="${cor}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
junta('contra/contorno-de-adesivo', svg(`${igual('#f1ead8', 18)}${igual('#1b1612', 8)}${camadas.map((l) => `<path d="${l.d}" fill="${l.c === 'feicao' ? '#1b1612' : vulto.cor}"/>`).join('')}`));
junta('contra/traco-redondo', svg(`<g fill="none" stroke="#1b1612" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="58" cy="38" r="22" fill="#7a4c2c"/><path d="M58 60 L58 92 M58 70 Q38 72 30 60 M58 70 Q80 70 92 52 M58 92 L58 114 L72 114" /><path d="M48 44 Q58 52 68 44" stroke-width="3"/></g><circle cx="50" cy="34" r="4" fill="#1b1612"/><circle cx="66" cy="34" r="4" fill="#1b1612"/>`));
junta('contra/risco-de-perigo-fora-do-lugar', svg(`<clipPath id="contra-corte"><path d="${LENCOL}"/></clipPath><path d="${E.faceta(LENCOL)}" fill="#e2ad68" stroke="#1b1612" stroke-width="3"/><g clip-path="url(#contra-corte)" fill="#1b1612">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${10 + i * 16} 112 L${14 + i * 16} 112 L${64 + i * 16} 62 L${60 + i * 16} 62 Z"/>`).join('')}</g>${olhos}`));
// Este PASSA na conta e não presta: figura sem sentido, feita só para agradar o medidor. É o limite dele
const bola = 'M60 12 L88 20 L104 44 L98 74 L112 100 L70 108 L58 98 L30 110 L22 84 L10 60 L24 28 Z';
junta('limite/engana-o-medidor', E.svg(E.prova([{ d: bola, c: '#7a5cb4' }, ...[[40, 90, 44, 60], [60, 92, 58, 66], [80, 88, 74, 62], [84, 40, 66, 34]].map(([a, b, c, d]) => ({ d: E.talho(a, b, c, d, 6, 2), c: 'tinta', nivel: 'corte' }))], { jeito: { fio: 2.9, registro: [3.4, -2.6], sobra: { min: 2.2, tras: [-6, 2.6] } } }), { px: 480, folga: 16 }));
globalThis.CONTRA = C;
})();
