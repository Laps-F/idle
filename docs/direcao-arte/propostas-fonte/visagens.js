/*
 * VISAGENS, Corpo-Seco, Boitatá e Mula na assinatura. Precisa de entalhe.js.
 *   mapa(id, op)  a cor cheia, com tinta grossa atrás. É a figura de 53, 86 ou 130 px
 *   capa(id, op)  tinta cheia e papel. É a figura de 160 px da clareira. Só o Boitatá tem a segunda madeira
 *   vida          de 0 a 5 talhos abertos, na ordem de "abre". Só visagem e chefe. Nunca encantado, e nunca no rosto
 *   foge [x, y]   para onde a cor escorrega no aviso. Sem aviso, vale o registro fixo de visagem
 */
(() => {
const E = globalThis.ENTALHE, { talho, risco, ORIGEM, oval } = E;
const m = (d, c, mais = {}) => ({ d, c, ...mais }), t = (d, c) => ({ d, c, nivel: 'corte' });
const O = (x, y, t2, w, l = 1) => ORIGEM.fogo(x, y, t2, w, l);
const REGISTRO_VISAGEM = [2.6, -2];
// Quem está inteira tem a barra lisa: o corte de família fica no ombro, e o desfiado só nasce do golpe (01-22)
// Risco aberto por golpe: entra largo na beira do corpo e morre em ponta lá dentro
const lasca = (x0, y0, x1, y1, w = 9) => talho(x0, y0, x1, y1, w, 1.5);
const BICHOS = {
  'visagem-da-neblina': { cor: '#e4ecf0', corpo: [m('M54 7 C80 2 97 21 97 46 C97 60 101 72 114 80 C106 87 98 84 93 91 C99 98 110 97 119 104 C102 113 86 104 71 111 C54 118 34 108 6 117 C18 109 24 105 26 97 C16 100 4 99 -5 92 C13 90 21 82 23 70 C15 73 6 71 -1 64 C14 62 24 56 25 46 C25 26 34 11 54 7 Z', 'cor')],
    veio: [talho(31, 72, 37, 34, 5.4, -4), talho(43, 40, 54, 15, 4.8, -3), talho(42, 88, 47, 62, 4.8, -1)],
    rosto: [t(oval(64, 43, 5.6, 10), 'feicao'), t(oval(86, 41, 5, 9.4), 'feicao'), t(oval(77, 68, 5.2, 7.4), 'feicao')],
    lascas: [talho(22, 34, 2, 42, 9)], // fiapo que ficou para trás dela
    abre: [[60, 118, 58, 80, 10], [106, 108, 88, 80, 9], [8, 100, 40, 84, 9], [84, 112, 78, 88, 8], [32, 114, 44, 94, 8]] },
  'vulto-da-capoeira': { cor: '#7a5cb4', corpo: [m('M12 118 C10 98 14 82 24 70 L8 57 L31 56 L24 34 L46 42 C52 18 78 8 96 22 C112 34 112 56 100 68 C108 84 108 102 106 118 L92 110 L82 119 L66 111 L52 119 L38 111 L26 119 Z', 'cor'), m('M28 72 C14 82 4 96 0 114 L12 108 L18 117 L25 106 C28 96 34 88 42 82 Z', 'cor'), m('M88 70 C104 76 116 92 121 112 L109 107 L104 118 L97 107 C92 98 84 90 74 88 Z', 'cor')],
    veio: [talho(37, 70, 49, 40, 5.6, -3), talho(54, 36, 68, 18, 5, -3), talho(44, 92, 52, 68, 5, -1)],
    rosto: [t('M62 35 L82 46 L78 50 L64 50 Z', 'feicao'), t('M109 36 L92 46 L95 50 L107 50 Z', 'feicao'), t(risco([[70, 63, 1.4], [79, 66.5, 3.4], [87, 62.5, 3], [96, 66, 1]]), 'feicao')],
    abre: [[72, 118, 72, 80, 10], [4, 104, 26, 84, 9], [94, 114, 88, 84, 9], [22, 60, 46, 62, 8], [118, 108, 98, 88, 8]] },
  'assombro-do-brejo': { cor: '#e2ad68', corpo: [m('M12 108 L4 54 L9 53 L18 106 Z', 'tinta'), m('M6 56 C-1 46 0 32 6 27 C12 33 14 46 10 56 Z', 'tinta'), m('M106 106 L113 74 L117 75 L112 107 Z', 'tinta'), m('M113 77 C108 68 110 57 116 53 C121 60 122 70 117 78 Z', 'tinta'),
      m('M3 117 C3 103 14 98 18 84 C22 56 30 46 40 44 C40 34 54 29 60 36 C66 26 86 27 87 40 C100 48 105 66 106 84 C107 98 119 103 117 117 Z', 'cor')],
    veio: [talho(28, 86, 38, 54, 6, -3), talho(44, 56, 54, 38, 4.8, -2), talho(38, 104, 44, 82, 5, -1)],
    rosto: [t(oval(62, 64, 11, 11.6), 'claro'), t(oval(88, 62, 9.6, 10.4), 'claro'), t(oval(66, 66, 5, 5.6), 'tinta'), t(oval(91, 64, 4.6, 5.2), 'tinta'), t(risco([[56, 91, 1.4], [65, 86.4, 3.6], [75, 90.6, 3.2], [85, 87, 3.6], [94, 90, 1]]), 'feicao')],
    abre: [[104, 119, 98, 92, 10], [12, 106, 34, 88, 9], [40, 119, 42, 98, 9], [112, 98, 98, 80, 8], [26, 119, 28, 100, 8]] },
  // O morto que a terra não quis: raiz, osso e casca, comprido e curvado. Vem de cabeça baixa, com os braços na frente dele
  'corpo-seco': { cor: '#ead9ab', corpo: [
      m(risco([[50, 40, 7], [34, 52, 6], [24, 70, 7.4], [20, 88, 5], [17, 98, 6]]), 'cor'), m(risco([[18, 95, 4.6], [9, 106, 3.6], [4, 118, 1.2]]), 'cor'), m(risco([[18, 96, 4.6], [17, 110, 3.6], [14, 121, 1.2]]), 'cor'), m(risco([[19, 95, 4.4], [25, 107, 3.4], [25, 119, 1.2]]), 'cor'),
      m(risco([[46, 80, 9], [36, 92, 7], [31, 104, 7.6], [27, 113, 6], [14, 119, 2]]), 'cor'), m(risco([[54, 80, 9], [67, 91, 7.4], [64, 104, 7.6], [66, 113, 6], [82, 119, 2]]), 'cor'),
      m('M44 38 L58 28 L71 36 L70 46 L65 51 L66 58 L60 62 L61 70 L57 74 L60 84 L52 88 L43 85 L42 76 L46 72 L41 66 L44 60 L38 53 Z', 'cor'),
      m(risco([[60, 40, 9], [69, 30, 6.4], [76, 16, 7]]), 'cor'),
      m(risco([[64, 44, 7.6], [78, 60, 6.4], [90, 68, 8], [103, 62, 5.4], [109, 58, 6.4]]), 'cor'), m(risco([[108, 58, 4.8], [120, 57, 3.8], [127, 66, 1.2]]), 'cor'), m(risco([[109, 59, 4.8], [118, 66, 3.8], [120, 78, 1.2]]), 'cor'), m(risco([[107, 60, 4.6], [109, 71, 3.6], [107, 82, 1.2]]), 'cor'),
      m('M69.6 -6.8 C79.2 -13.2 92.8 -9.2 97.6 0.4 C100.8 5.2 100.0 9.2 102.4 14.8 L101.6 21.2 L96.8 22.0 L96.8 31.6 L90.4 35.6 L84.8 31.6 L83.2 22.8 C75.2 22.0 68.0 17.2 66.4 8.4 C65.6 2.8 66.4 -2.8 69.6 -6.8 Z', 'cor'),
      m(risco([[50, 36, 4], [38, 26, 3], [30, 12, 1]]), 'tinta', { fio: 0.9 }), m(risco([[40, 27, 2.6], [29, 28, 2], [20, 24, 0.8]]), 'tinta', { fio: 0.9 }), m(risco([[44, 46, 3.6], [32, 42, 2.6], [22, 44, 0.8]]), 'tinta', { fio: 0.9 })],
    veio: [talho(52, 38, 48, 58, 4.4, 2), talho(60, 36, 55, 58, 4.6, 2), talho(66, 42, 61, 56, 3.6, 1), talho(49, 66, 48, 82, 4, 1), talho(55, 66, 53, 80, 3.6, 1), talho(74, -8, 71, 6, 3.4, 2), talho(28, 58, 23, 74, 3, 1), talho(33, 98, 29, 110, 3.2, 1), talho(65, 96, 65, 110, 3.2, 1)],
    rosto: [t('M80.8 2.8 L91.2 5.2 L91.2 12.4 L86.4 15.6 L80.8 10.8 Z', 'feicao'), t('M95.2 5.2 L100.0 6.8 L100.8 12.4 L96.8 14.0 Z', 'feicao'), t('M93.6 14.8 L92.0 19.6 L96.0 19.6 Z', 'feicao'), t('M84.8 22.8 L100.0 21.2 L96.0 24.4 L95.2 30.0 L89.6 32.4 L86.4 28.4 Z', 'feicao')],
    abre: [[50, 83, 49, 58, 8], [61, 70, 63, 45, 7], [42, 62, 50, 39, 7], [30, 112, 35, 92, 6], [65, 114, 65, 97, 6]] },
  mula: { cor: '#b3301a', corpo: [
      m('M24 50 C12 54 6 50 -6 58 C-4 48 -8 42 -16 38 C-4 36 0 30 -2 20 C10 24 18 30 30 42 Z', 'cor'),
      m('M22 54 L8 76 L-8 92 L0 102 L18 88 L38 74 Z', 'pelo'), m('M34 66 L26 88 L37 108 L47 103 L39 88 L52 74 Z', 'pelo'), m('M90 60 L112 70 L128 88 L120 96 L106 84 L82 76 Z', 'pelo'), m('M74 68 L88 88 L82 110 L72 107 L76 90 L60 76 Z', 'pelo'),
      m('M20 50 C28 38 48 40 62 42 C76 42 88 36 96 24 L116 34 C113 50 105 62 96 70 C84 78 66 74 54 74 C40 80 22 76 18 64 Z', 'pelo'),
      m('M98 34 C84 26 90 16 78 4 C92 8 98 0 92 -14 C106 -8 110 0 111 8 C117 2 116 -8 129 -15 C125 0 134 8 130 20 C128 32 120 38 110 40 Z', 'cor')],
    veio: [talho(24, 58, 52, 52, 5.6, -3), talho(40, 72, 62, 66, 4.6, -2), talho(66, 70, 90, 56, 4.6, -3), talho(96, 50, 104, 34, 4.4, 1)],
    rosto: [t(ORIGEM.fogo(110, 24, 28, 9), 'claro'), t(ORIGEM.fogo(101, 24, 18, 5, -1), 'claro'), t(ORIGEM.fogo(6, 42, 16, 5), 'claro'), t('M-8 92 L-3 87 L5 97 L0 102 Z', 'claro'), t('M37 108 L34 101 L44 97 L47 103 Z', 'claro'), t('M120 96 L114 91 L122 82 L128 88 Z', 'claro'), t('M72 107 L73 100 L84 103 L82 110 Z', 'claro')], abre: [] },
  boitata: { cor: '#f3c53c', bom: true, corpo: [
      m('M40 88 C34 76 38 64 30 54 C44 58 54 66 62 80 Z', 'cor'), m('M4 108 C6 98 -4 92 -4 82 C8 86 18 92 24 104 Z', 'cor'), m('M96 98 C104 90 116 90 118 78 C124 92 118 106 100 112 Z', 'cor'),
      m(risco([[-2, 113, 2], [10, 111, 8], [26, 102, 14], [40, 86, 17], [54, 84, 18], [66, 97, 19], [82, 101, 20], [95, 86, 19], [90, 68, 18], [77, 54, 17], [78, 38, 17], [92, 30, 16]]), 'cor'),
      m('M80 40 C68 40 60 32 44 36 C52 26 60 24 66 26 C62 18 58 12 48 10 C60 4 72 8 78 16 C78 8 76 0 68 -8 C86 -6 96 4 100 18 L104 28 Z', 'cor'),
      m('M78 36 C80 20 98 14 112 21 C124 27 128 40 118 47 C104 56 78 54 78 36 Z', 'cor')],
    veio: [O(26, 101, 16, 4.3), O(41, 85, 18, 4.8, -1), O(56, 85, 17, 4.8), O(68, 97, 17, 4.8, -1), O(83, 101, 18, 5.1), O(95, 86, 19, 5.1, -1), O(88, 66, 17, 4.8), O(77, 52, 15, 4.3, -1)],
    rosto: [t(ORIGEM.fogo(84, 12, 24, 6), 'claro'), t(ORIGEM.fogo(44, 68, 18, 5), 'claro'), t(ORIGEM.fogo(5, 98, 16, 4.6), 'claro'), t(ORIGEM.fogo(112, 94, 18, 5, -1), 'claro'), t(oval(96, 31, 7.4, 7.8), 'claro'), t(oval(113, 33, 6, 7), 'claro'), t(oval(98.6, 32, 3.8, 4.4), 'tinta'), t(oval(115, 34, 3.4, 4), 'tinta'), t(risco([[88, 46, 1], [100, 49.6, 3.2], [112, 48, 3], [119, 43, 1]]), 'veia'), t(risco([[117, 44, 3], [124, 47, 2], [130, 53, 0.6]]), 'tinta'), t(risco([[121, 45, 2.4], [127, 44, 1.8], [133, 40, 0.6]]), 'tinta')], abre: [] },
};
// Tonto: o Corpo-Seco de joelhos, mãos no chão e cabeça pendurada. É a mesma ossada, girada peça por peça
const gira = (d, g, [cx, cy], [x, y]) => { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); return d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, a, b) => `${(x + (a - cx) * c - (b - cy) * s).toFixed(1)} ${(y + (a - cx) * s + (b - cy) * c).toFixed(1)}`); };
{ const o = BICHOS['corpo-seco'], T = (l) => ({ ...l, d: gira(l.d, 45, [52, 84], [34, 99]) }), K = (l) => ({ ...l, d: gira(l.d, 72, [76, 16], [97, 68]) }), G = (d) => gira(d, 45, [52, 84], [34, 99]);
  const osso = (...p) => m(risco(p), 'cor'), dedos = (x, y, l = 1) => [[-7, 3], [2, 4], [10, 2]].map(([a, b]) => osso([x, y, 4], [x + a * l, y + b, 1.2]));
  BICHOS['corpo-seco-tonto'] = { cor: o.cor, corpo: [
    osso([60, 76, 7], [55, 96, 6], [58, 114, 5]), ...dedos(58, 113, -1), osso([32, 97, 9], [42, 113, 8], [24, 117, 6], [4, 119, 2]), ...o.corpo.slice(13).map(T), T(o.corpo[6]), T(o.corpo[7]),
    osso([38, 99, 9], [56, 112, 8.4], [38, 118, 6], [18, 119, 2]), osso([70, 80, 7.6], [84, 96, 7], [86, 114, 5.4]), ...dedos(86, 114), K(o.corpo[12])],
  veio: [...o.veio.slice(0, 5).map(G), gira(o.veio[5], 72, [76, 16], [97, 68]), talho(74, 84, 84, 96, 3.2, 1), talho(56, 110, 42, 103, 3.4, 1)],
  rosto: o.rosto.map(K), abre: [[41, 88, 62, 78, 8], [52, 96, 58, 74, 7], [30, 92, 46, 84, 7], [88, 104, 82, 92, 6], [46, 116, 44, 108, 6]] }; }
// No mapa o talho ganha beira de tinta: papel verde sobre a Neblina branca dá 1,4 e some
const talhos = (b, vida, beira = 0) => b.abre.slice(0, vida).flatMap(([x0, y0, x1, y1, w]) => {
  const n = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / n, v = (y1 - y0) / n;
  return [...(beira ? [t(lasca(x0, y0, x1 + u * beira, y1 + v * beira, w + 2 * beira), 'tinta')] : []), t(lasca(x0, y0, x1, y1, w), 'papel')];
});
// Retrato do Boitatá: cabeça, crista e um pescoço que acaba reto. Sem pedaço de cauda solto (04-01)
const CABECA = { boitata: { ...BICHOS.boitata, corpo: [m('M76 40 L108 42 L104 58 L110 74 L112 94 L58 94 L68 74 L78 58 Z', 'cor'), ...BICHOS.boitata.corpo.slice(-2)], veio: [O(78, 76, 18, 6), O(95, 78, 18, 6, -1), O(90, 60, 14, 5)], rosto: BICHOS.boitata.rosto.filter((_, i) => i === 0 || i > 3) } };

// O Boitatá vai em tinta também no mapa: amarelo é o recorte de quem está em campo e o pote da Botija (01-20)
function mapa(id, { papel = '#a9d3a0', sobraCor = E.COR.jornal, vida = 0, foge = null, sobra = undefined } = {}) {
  if (BICHOS[id].bom) return capa(id, { papel, sobraCor });
  const b = BICHOS[id], reg = foge ?? (b.bom ? [0.7, -0.6] : REGISTRO_VISAGEM);
  return E.prova([...b.corpo, ...b.veio.map((d) => t(d, 'tinta')), ...b.rosto, ...talhos(b, vida, 2.6)], { papel, sobraCor, lascas: b.lascas ?? [], cores: { cor: b.cor, veia: E.COR.tinta, feicao: E.COR.tinta, claro: E.COR.jornal, pelo: '#7b5230' }, jeito: { registro: reg, fio: b.bom ? 1.6 : 4.2, sobra: { min: 1.8, tras: [-8, 3.4] }, ...(sobra === undefined ? {} : { sobra }) } });
}
// Na capa, assombração é tinta e papel, sem segunda madeira. Encantado tem: no Boitatá, ela é o olho aceso e o fogo (01-17)
function capa(id, { papel = '#a9d3a0', sobraCor = E.COR.jornal, vida = 0, busto = false } = {}) {
  const b = busto ? CABECA[id] : BICHOS[id], aceso = b.bom ? b.cor : papel;
  return E.prova([...b.corpo.map((l) => ({ ...l, c: 'tinta' })), ...b.veio.map((d) => t(d, 'papel')), ...b.rosto, ...talhos(b, vida)], { papel, sobraCor, cores: { feicao: papel, veia: papel, claro: aceso }, jeito: { sobra: { min: 1.4, tras: [-5.5, 2.4] } } });
}
// Faixa de perigo: risco em 45 graus que entra largo e sai em ponta, dentes para fora. Só o perigo risca assim
function perigo({ larg = 120, alt = 52, cheio = 1, papel = '#a9d3a0' } = {}) {
  const n = 7, d = `M0 8 ${Array.from({ length: 13 }, (_, i) => `L${((i + 0.5) * larg) / 13} ${i % 3 ? 1 : 3} L${((i + 1) * larg) / 13} 8`).join(' ')} L${larg} ${alt - 6} L0 ${alt - 6} Z`;
  const riscos = Array.from({ length: n }, (_, i) => { const x = -14 + (i * (larg + 6)) / n; return `<path d="${talho(x, alt - 6, x + 38 + (i % 2) * 3, alt - 44 - (i % 2) * 3, 9 + (i % 3))}" fill="${E.COR.urucum}" data-corte="tinta"/>`; }).join('');
  // As setas dizem de que lado ela vem. Tinta por fora, papel por dentro, por cima do risco (01-22)
  const seta = (x, f) => { const y = (alt - 6) / 2 + 1, b = 13 - f, g = 12 - f; return `M${x - g * 0.5 + f * 0.6} ${y - b} L${x + g * 0.35 - f * 0.2} ${y - b + 1} L${x + g + 4 - f * 0.8} ${y + 0.6} L${x + g * 0.3 - f * 0.2} ${y + b} L${x - g * 0.55 + f * 0.6} ${y + b - 1} L${x + g * 0.35} ${y} Z`; };
  const setas = [0.27, 0.72].map((p) => `<path d="${seta(p * larg, -2.4)}" fill="${E.COR.tinta}"/><path d="${seta(p * larg, 1)}" fill="${E.COR.jornal}"/>`).join('');
  return `<g data-camada="sobra"><path d="${E.faceta(d)}" fill="${E.COR.jornal}" stroke="${E.COR.jornal}" stroke-width="5" transform="translate(-2 2)"/></g><path d="${E.faceta(d)}" fill="${E.COR.tinta}" stroke="${E.COR.tinta}" stroke-width="2"/><clipPath id="faixa"><path d="M8 9.6 L${larg + 1} 8.8 L${larg + 1} ${alt - 15} L9 ${alt - 17} Z"/></clipPath><g clip-path="url(#faixa)"><rect width="${larg}" height="${alt}" fill="${E.COR.jornal}"/>${riscos}${setas}</g>`;
}
// As mesmas marca e linha em SVG, só para o medidor
function marcaSvg(cheio = 0.5) {
  const r = E.sorteio('dentes da marca'), pt = [], cx = 60, cy = 60; for (let i = 0; i < 28; i += 1) { const a = (i * Math.PI) / 14 + (r() - 0.5) * 0.08, z = i % 2 ? 42 : 56 + r() * 5; pt.push(`${(cx + z * Math.cos(a)).toFixed(1)} ${(cy + z * Math.sin(a)).toFixed(1)}`); }
  const risco45 = (cor, w, n, tipo) => Array.from({ length: n }, (_, i) => { const u = -90 + (i * 180) / n; return `<path d="${talho(cx + u - 46, cy + 46, cx + u + 46, cy - 46, w)}" fill="${cor}" data-corte="${tipo}"/>`; }).join('');
  const T0 = E.COR.tinta, J0 = E.COR.jornal, d = `M${pt.join(' L')} Z`;
  return `<path d="${d}" fill="${J0}" stroke="${J0}" stroke-width="5" transform="translate(-8 6)"/><path d="${d}" fill="${T0}"/><path d="${d}" fill="${T0}" transform="translate(-9 8)"/><clipPath id="mk"><path d="${E.faceta(oval(61, 59, 39))}"/></clipPath><g clip-path="url(#mk)"><rect width="120" height="120" fill="${J0}"/>${risco45(E.COR.urucum, 14, 8, 'tinta')}</g><clipPath id="mk2"><path d="${E.faceta(oval(61, 59, 39 * cheio))}"/></clipPath><g clip-path="url(#mk2)"><rect width="120" height="120" fill="${E.COR.urucum}"/>${risco45(T0, 4, 12, 'tinta')}</g>`;
}
function linhaSvg() {
  const T0 = E.COR.tinta, J0 = E.COR.jornal, seta = (f) => `M${4 - f} ${50 - f} L86 ${50 - f} L${84 - f * 1.4} ${38 - f * 1.4} L${116 + f * 1.8} 60 L${84 - f * 1.4} ${82 + f * 1.4} L86 ${70 + f} L${4 - f} ${70 + f} Z`;
  // Riscos de papel onde ainda falta encher, e de tinta onde já encheu
  const rs = Array.from({ length: 6 }, (_, i) => { const x = 5 + i * 12, w = i > 2 ? 6.4 : 4; return `<path d="M${x} 70 L${x + w} 70 L${x + 20 + w * 0.4} 50 L${x + 20} 50 Z" fill="${i > 2 ? J0 : T0}" data-corte="tinta"/>`; }).join('');
  return `<path d="${E.faceta(seta(6))}" fill="${J0}" transform="translate(-3 2.4)"/><path d="${E.faceta(seta(1.6))}" fill="${T0}"/><path d="${E.faceta(seta(2.6))}" fill="${T0}" transform="translate(-2.6 3.2)"/><path d="${seta(0)}" fill="${E.COR.urucum}"/>${rs}`;
}
globalThis.VISAGENS = { marcaSvg, linhaSvg, perigo, BICHOS, mapa, capa };
})();
