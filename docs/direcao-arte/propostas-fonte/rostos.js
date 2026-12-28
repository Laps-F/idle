/*
 * ROSTOS: estudos da clareira para Saci, Curupira, Iara e Caipora. Precisa de entalhe.js.
 * Três jeitos sobre a mesma cara, para a escolha ser do jeito, e não do desenho:
 *   A  uma tinta só. A pele é talho fino que acompanha o rosto
 *   B  segunda madeira. A pele é um tom chapado, a feição é tinta, e a sombra é uma mancha só na borda
 *   C  sombra. O gorro, o cabelo ou a folha faz sombra na testa, e só o plano da luz mostra a pele
 * Nenhuma cara tem dente, olho redondo solto, boca clara ou pele em papel vazio.
 */
(() => {
const E = globalThis.ENTALHE;
const { risco, talho, ORIGEM, oval } = E;
const m = (d, c, mais = {}) => ({ d, c, ...mais });
const t = (d, c = 'tinta') => ({ d, c, nivel: 'corte' });
const PELE = { saci: '#7a4c2c', curupira: '#b87443', iara: '#a9693d', caipora: '#a3622f' };

// Olho: papel estreito, íris de tinta presa na pálpebra, pálpebra grossa. Nunca disco branco
const olho = (x, y, l, { iris = 3.3, olha = 1, abre = 5.4 } = {}) => [
  t(`M${x - l} ${y + 0.6} Q${x} ${y - abre} ${x + l} ${y} Q${x} ${y + abre * 0.72} ${x - l} ${y + 0.6} Z`, 'jornal'),
  t(oval(x + olha, y - 0.5, iris, iris * 1.12)),
  t(risco([[x - l - 1.6, y + 1.6, 0.8], [x - l * 0.5, y - abre * 0.62, 2.8], [x + l * 0.3, y - abre * 0.66, 3.2], [x + l + 1.2, y + 0.4, 1.2]])),
];

// ---------------------------------------------------------------- as caras: pele, feição, cabelo e luz
// Sombra: UMA mancha de tinta presa na borda de trás do rosto, com beira em dentes. Nunca um talho solto na pele: parece
// cicatriz ou pintura de corpo (contestação 01-06 do designer-jogo)
const SOMBRA = 'M36 58 L46 61 L44 67 L49 71 L46 77 L52 82 L50 88 L56 91 L58 99 L48 98 L38 78 Z';
const PESCOCO = 'M44 84 L62 97 L76 101 L84 94 L80 104 L73 107 L69 104 L63 108 L58 104 L48 106 Z';
const CARAS = {
  saci: {
    origem: 'vento',
    atras: [m('M12 122 C16 106 34 101 50 100 L78 99 C96 102 108 110 112 122 Z', 'camisa'), m('M50 84 L78 90 L79 104 C70 112 58 111 50 103 Z', 'pele')],
    gira: -9,
    cabeca: 'M40 46 L94 44 C95 52 95 57 96 61 C99 66 99 73 97 79 C94 88 88 94 80 97 C74 100 66 99 60 95 C49 90 42 82 41 70 Z',
    orelha: 'M44 62 C35 57 30 63 33 72 C35 79 42 80 46 76 Z',
    // Moleque de nariz largo e lábio cheio, na cor da pele. O riso está no olho apertado e na cabeça inclinada
    feicao: [...olho(62, 69, 7.2, { iris: 3.4, abre: 4.6 }), ...olho(85, 68, 5.6, { iris: 3, abre: 4.4 }),
      t(risco([[51, 61, 1.6], [60, 56.4, 4], [70, 60, 2]])), t(risco([[79, 59, 2], [87, 55.8, 3.6], [93, 60, 1.2]])),
      t(risco([[68.5, 79, 2.6], [69.5, 75.8, 2.2], [72.5, 75.6, 1.2]])), t(risco([[69, 79.4, 2.4], [73.5, 79, 3], [78, 80.6, 2.4], [83, 79.4, 3], [88, 79, 2.6], [89, 75.6, 1.4]])),
      t(risco([[66, 86.6, 0.5], [72, 84.6, 1.2], [77.4, 85.6, 1.4], [82, 84.6, 1.2], [88, 85, 0.5]])), t(risco([[60.6, 81.6, 1.6], [66, 87.4, 2.2], [76, 89.8, 2.8], [86, 87, 2.4], [92.6, 79.6, 1.6]])), t(risco([[71, 93, 0.4], [77.6, 94.6, 1.8], [84, 92.4, 0.4]]))],
    frente: [m('M37 48 C54 37 85 35 102 45 C102 21 88 3 64 3 C38 1 15 15 7 42 C4 55 2 66 -3 79 C8 79 16 73 19 65 C20 51 26 41 37 36 Z', 'gorro'),
      m('M35 60 C54 47 86 45 105 56 L104 45 C86 34 54 36 35 48 Z', 'barra', { fio: 1.6 })],
    veio: [t(ORIGEM.vento(58, 22, 40, 4.6, -20), 'papel'), t(ORIGEM.vento(27, 34, 30, 4.4, 122), 'papel'), t(ORIGEM.vento(89, 25, 22, 3.8, 58), 'papel'), t(ORIGEM.vento(10, 62, 16, 3.4, 106), 'papel')],
    teto: [[40, 56], [60, 48], [80, 45], [95, 52]],
  },
  curupira: {
    origem: 'mata',
    atras: [m('M10 122 C14 106 32 101 48 100 L80 100 C98 102 110 110 114 122 Z', 'camisa'), m('M48 86 L80 90 L81 104 C70 113 58 112 48 104 Z', 'pele'),
      m('M42 84 C36 91 30 88 13 100 C20 90 17 84 27 77 C18 74 10 83 -6 73 C6 72 10 62 25 57 C18 50 12 54 1 38 C13 45 20 38 35 38 C27 28 18 33 5 14 C20 23 34 10 53 21 C53 13 46 10 49 -6 C55 6 66 6 69 15 C72 8 66 2 77 -10 C77 2 92 6 91 18 C95 14 94 8 98 0 C105 14 106 34 101 48 L96 62 L60 40 Z', 'cabelo')],
    // De frente, porque ele barra o caminho: queixo largo, nariz curto, sobrancelha que quase se junta, riso fechado
    sombra: 'M32 54 L42 58 L41 66 L45 71 L42 79 L48 85 L47 92 L36 88 L32 70 Z',
    cabeca: 'M38 46 C46 36 92 36 99 46 C102 54 103 62 101 71 C101 84 94 95 83 99 C74 102 64 102 55 99 C43 94 37 84 36 71 C34 62 35 54 38 46 Z',
    orelha: 'M40 62 C31 56 25 62 28 72 C30 80 37 82 41 77 Z M97 62 C106 56 112 62 109 72 C107 80 100 82 96 77 Z',
    feicao: [...olho(54, 68, 7.4, { iris: 3.4, abre: 5, olha: 0.6 }), ...olho(83, 68, 7.2, { iris: 3.4, abre: 5, olha: 0.6 }),
      t(risco([[42, 57, 1.8], [51, 56, 5], [63.5, 62, 3.4]])), t(risco([[73.5, 62, 3.4], [86, 56, 5], [95, 57, 1.8]])),
      t(risco([[64, 66, 0.5], [62.6, 72, 1.4], [58.6, 76, 1.8], [59.6, 80, 3], [64.6, 79.4, 2.6], [68.6, 82, 3.4], [73, 79.4, 2.6], [78, 79.8, 3], [78.8, 76, 1.6]])),
      t(risco([[48, 84.6, 1.4], [55, 88.4, 2.6], [68.5, 90.4, 3.6], [82, 88, 2.8], [90, 82.6, 1.6]])), t(risco([[62, 95, 0.5], [69, 96, 2.4], [76, 94.6, 0.5]]))],
    frente: [m('M36 66 C32 52 34 42 40 35 L99 34 C105 44 104 55 102 64 C100 56 97 51 93 55 C90 48 85 48 81 55 C77 48 72 48 68 55 C63 48 58 49 55 56 C50 50 46 51 43 57 C40 55 38 58 36 66 Z', 'cabelo')],
    // Corte de fogo que sobe da raiz e morre antes da ponta. No meio da língua ele vira talo de pena
    veio: [[28, 82, 21, 91, 3.6, 2], [28, 65, 10, 72, 4.4, -3], [46, 38, 26, 24, 4.6, 4], [63, 34, 57, 17, 4.4, -2], [79, 36, 77, 8, 4.8, 4], [91, 38, 98, 24, 4, 2]].map(([a, b, c, d, w, k]) => t(talho(a, b, c, d, w, k), 'papel')),
    teto: [[40, 60], [55, 50], [78, 50], [96, 58]],
  },
  iara: {
    origem: 'agua', gira: -4,
    sombra: 'M42 74 L50 80 L54 88 L64 94 L74 96 L70 104 L50 100 L40 84 Z', veioDeCima: 5,
    atras: [m('M36 24 C46 2 88 0 98 26 C106 44 100 60 104 78 C108 94 104 110 110 122 L14 122 C22 104 14 92 22 74 C28 58 26 42 36 24 Z', 'cabelo'),
      m('M20 122 C24 108 38 103 52 101 L78 101 C92 104 102 110 104 122 Z', 'pele'), m('M52 86 L77 90 L78 104 C70 112 60 111 52 104 Z', 'pele')],
    cabeca: 'M44 44 C50 26 86 24 92 44 C93 50 92 54 93 58 C95 62 94 66 93 71 C91 82 86 92 79 98 C74 102 67 102 62 98 C52 91 46 82 44 70 Z',
    feicao: [...olho(63, 65, 7.4, { iris: 3, abre: 3.7 }), ...olho(83.5, 64, 5.2, { iris: 2.7, abre: 3.6 }),
      t(risco([[53, 59, 1.2], [61, 55.4, 3], [71, 57, 1.6]])), t(risco([[78, 56.4, 1.6], [84.5, 54, 2.8], [90.5, 57, 1]])),
      t(risco([[78, 63, 0.5], [80, 69, 1.4], [83.5, 73, 1.2], [87, 75, 2.2], [86, 77.8, 2.4], [81, 77.6, 1.8], [76.5, 78, 2.2], [75.4, 75, 0.7]])),
      // Boca de quem canta: pequena, entreaberta, em tinta, sem dente e sem claro
      t('M73.6 86.4 C75.4 83.2 78 84.6 79.6 83.8 C81.6 83.4 84.4 84.4 85 86.4 C84.4 91 75.6 91.6 73.6 86.4 Z'), t(risco([[70.6, 86.6, 0.6], [73, 86.6, 1.6], [75.6, 86.8, 1]])), t(risco([[74, 94, 0.5], [79.4, 94.8, 2], [84, 93, 0.5]]))],
    frente: [m('M70 20 C52 20 40 32 40 50 C39 66 46 82 36 104 C30 100 26 84 28 62 C30 36 44 14 70 14 C88 12 100 26 99 48 C100 62 96 74 98 88 C92 78 95 62 92 50 C90 36 82 26 70 20 Z', 'cabelo'),
      m('M26 40 C18 38 18 28 26 28 C26 20 36 20 37 27 C45 28 44 38 37 39 C36 47 27 47 26 40 Z', 'jornal', { fio: 1.4 })],
    veio: [t(oval(31.5, 33.5, 3)), ...[[58, 11, 26], [82, 15, 20], [33, 56, 13], [32, 70, 14], [30, 86, 15], [22, 100, 13], [19, 112, 11], [102, 84, 12], [103, 98, 13], [107, 112, 9]].map(([a, b, c]) => t(ORIGEM.agua(a, b, c, 3.6), 'papel'))],
    teto: [[44, 58], [56, 46], [76, 44], [93, 54]],
  },
  caipora: {
    origem: 'mata',
    sombra: 'M36 50 L50 50 L45 58 L48 64 L43 70 L46 78 L42 84 L36 74 Z',
    atras: [m('M14 122 C18 107 36 102 50 101 L80 101 C96 103 106 110 110 122 Z', 'camisa'), m('M50 86 L78 90 L79 104 C70 112 60 111 50 104 Z', 'pele'),
      m('M44 34 C26 30 8 44 6 68 C22 66 36 58 46 46 Z', 'cabelo'), m('M48 44 C34 50 22 68 26 90 C38 80 46 66 50 52 Z', 'cabelo'), m('M86 32 C104 30 116 44 118 66 C104 62 92 54 86 44 Z', 'cabelo')],
    cabeca: 'M42 46 C50 36 84 34 92 46 C93 52 93 55 94 59 C96 63 96 67 95 72 C95 83 90 92 83 98 C76 103 66 103 59 98 C49 92 43 84 42 72 Z',
    feicao: [...olho(62, 66, 7.2), ...olho(84, 65, 5.2, { iris: 2.9 }),
      t(risco([[51, 57, 2.4], [60, 53, 4.6], [70, 57, 2.6]])), t(risco([[78, 56.5, 2.6], [85, 52.6, 4.2], [92, 56, 1.4]])),
      t(risco([[77, 65, 0.6], [79.5, 70, 1.6], [84, 74, 1.4], [89, 76, 2.4], [88, 79.5, 2.8], [82, 79.4, 2], [76, 80, 2.6], [74.5, 76.5, 0.8]])),
      t(risco([[63, 88, 0.8], [69, 88.8, 2.6], [76, 87.6, 3.4], [82, 87.6, 2.8], [89, 83.6, 0.8]])), t(risco([[71, 94, 0.5], [77, 95, 2.2], [83, 93.2, 0.5]]))],
    frente: [m('M66 28 C50 24 34 38 34 62 C48 58 60 48 68 38 Z', 'cabelo'), m('M64 26 C80 22 100 36 102 60 C88 56 74 46 66 38 Z', 'cabelo'), m('M66 40 C52 28 48 14 54 0 C68 8 76 24 72 40 Z', 'cabelo'), m('M58 34 C38 32 24 20 20 6 C40 4 58 14 66 30 Z', 'cabelo'), m('M68 34 C76 14 92 8 108 12 C106 28 90 40 72 40 Z', 'cabelo'), m('M58 34 C58 46 64 56 74 60 C78 50 76 40 70 32 Z', 'cabelo')],
    veio: [[26, 12, 66, 32], [57, 6, 68, 36], [102, 16, 74, 36], [38, 57, 62, 34], [98, 55, 70, 34], [73, 56, 65, 38], [11, 63, 42, 40], [29, 84, 47, 52], [113, 62, 90, 40]].map(([a, b, c, d]) => t(talho(c, d, a, b, 3.6, 1), 'papel')),
    teto: [[42, 58], [56, 54], [78, 52], [95, 58]],
  },
};

// ---------------------------------------------------------------- os três jeitos
CARAS.curupira.feicaoMapa = [...olho(55, 68, 7.4, { iris: 3.4, abre: 5, olha: 3.6 }), ...olho(84, 68, 7.2, { iris: 3.4, abre: 5, olha: 3.4 }), ...CARAS.curupira.feicao.slice(6)];
let clipe = 0;
const preso = (d, dentro) => { const id = `c${(clipe += 1)}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path clip-path="url(#${id})" d="${dentro}" fill="${E.COR.tinta}"/>`; };
// A: a pele vira talho fino. Mais tinta atrás, mais papel na luz. A média fica no meio do caminho
function peleEmTalho(c, d, caixa, papel, densidade = 1) {
  const [x0, y0, x1, y1] = caixa, id = `c${(clipe += 1)}`; let s = '';
  for (let i = 0, y = y0; y < y1; y += 4.3, i += 1) {
    const w = (f) => (1 + 2.1 * f) * densidade, desce = 3.2;
    const meio = x0 + (x1 - x0) * (i % 2 ? 0.52 : 0.6);
    const curva = (a, b, wa, wb) => { const em = (u) => { const f = (u - x0) / (x1 - x0); return y + desce * 4 * f * (1 - f); }; return risco([[a, em(a), 0.3], [a + (b - a) * 0.3, em(a + (b - a) * 0.3), wa], [a + (b - a) * 0.75, em(a + (b - a) * 0.75), wb], [b, em(b), 0.4]], 3); };
    s += `<path d="${curva(x0 + 5 + (i % 3) * 1.6, meio - 1, w(0.05), w(0.45))} ${curva(meio + 1.6, x1 + 3, w(0.55), w(0.95))}" fill="${papel}" data-corte="1"/>`;
  }
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
}
function busto(quem, jeito, { papel = E.COR.jornal, sobraCor = E.COR.jornal, cores = {}, sobra = true, miudo = false, semOmbro = false, parte = null, mapa = false } = {}) {
  const cara = CARAS[quem], c = semOmbro ? { ...cara, atras: cara.atras.filter((l) => l.c !== 'pele' && l.c !== 'camisa') } : cara, pinta = { pele: jeito === 'A' ? E.COR.tinta : PELE[quem], gorro: E.COR.tinta, cabelo: E.COR.tinta, barra: papel, camisa: E.COR.tinta, papel, ...cores };
  const op = { papel, cores: pinta, sobraCor, jeito: { sobra: null } }, doRosto = [ ...(c.orelha ? [m(c.orelha, 'pele')] : []), m(c.cabeca, 'pele'), ...c.frente];
  const papelDe = (l) => E.prova(l.map((v) => ({ ...v, c: 'tinta' })), { sobraCor }).split('<g data-camada="prova">')[0];
  const fundo = !sobra ? '' : papelDe(c.atras) + `<g transform="rotate(${c.gira ?? 0} 66 98)">${papelDe(doRosto)}</g>`;
  if (parte === 'sobra') return fundo;
  // No cartão de 40 px, menos cortes e mais largos
  const fina = (l) => (miudo ? l.filter((_, i) => i % 2 === 0) : l);
  // No mapa, quem está de frente olha para onde anda
  const feicao = mapa && c.feicaoMapa ? c.feicaoMapa : c.feicao;
  const cabelo = E.prova(c.atras, op);
  if (parte === 'atras') return cabelo;
  let s = fundo + (parte === 'frente' ? '' : cabelo) + (jeito === 'A' ? peleEmTalho(c, c.atras.at(jeito === 'A' && quem === 'iara' ? -2 : 0).d, [14, 104, 110, 122], papel) : '');
  if (jeito !== 'A' && !semOmbro) s += preso('M46 80 L82 80 L84 106 L46 106 Z', PESCOCO);
  const antes = s; s = '';
  if (c.orelha) s += E.prova([m(c.orelha, 'pele')], op);
  s += E.prova([m(c.cabeca, 'pele')], op);
  if (jeito === 'A') {
    s += peleEmTalho(c, c.cabeca, [42, 44, 96, 102], papel);
    if (c.orelha) s += `<path d="${talho(37, 63, 43, 74, 2.6, 1)}" fill="${papel}" data-corte="1"/>`;
    // A feição ganha um respiro de papel em volta, para não se perder nos talhos
    s += `<g stroke="${papel}" stroke-width="2.4">${E.prova(c.feicao.filter((l) => l.c === 'tinta'), op)}</g>` + E.prova(c.feicao.map((l) => (l.c === 'jornal' ? { ...l, c: 'papel' } : l)), op);
  } else if (jeito === 'B') s += preso(c.cabeca, c.sombra ?? SOMBRA) + E.prova(feicao, op);
  else {
    // C: a sombra desce até o meio do olho, com beira em dentes do corte
    const [a, b, d, e] = c.teto, desce = 13;
    const dentes = `M${a[0] + 1} ${a[1] - 34} L${a[0] + 2} ${a[1] + desce + 12} L${a[0] + 9} ${a[1] + desce + 2} L${b[0] + 1} ${b[1] + desce + 9} L${b[0] + 9} ${b[1] + desce + 4} L${d[0] - 6} ${d[1] + desce + 9} L${d[0] - 1} ${d[1] + desce - 1} L${d[0] + 6} ${d[1] + desce + 4} L${e[0] - 1} ${e[1] + desce - 6} L${e[0]} ${e[1] - 34} Z`;
    const id = `c${(clipe += 1)}`;
    s += `<clipPath id="${id}"><path d="${c.cabeca}"/></clipPath><g clip-path="url(#${id})"><path d="${dentes}" fill="${E.COR.tinta}"/></g>`;
    s += preso(c.cabeca, SOMBRA) + E.prova([...c.feicao.filter((l, i) => ![1, 2, 4, 5].includes(i))], op);
    s += c.feicao.filter((l) => l.c === 'jornal').map((l) => `<path d="${l.d}" fill="${pinta.pele}"/>`).join('') + E.prova([c.feicao[1], c.feicao[4]], op);
  }
  s += E.prova(c.frente, op) + E.prova(fina(semOmbro ? c.veio.slice(0, c.veioDeCima ?? 99) : c.veio), op);
  return antes + (c.gira ? `<g transform="rotate(${c.gira} 66 98)">${s}</g>` : s);
}
globalThis.ROSTOS = { CARAS, PELE, busto };
})();
