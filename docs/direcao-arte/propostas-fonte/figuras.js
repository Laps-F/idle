/*
 * FIGURAS de corpo inteiro dos quatro, para a capa de 160 px e a escolha do inicial. A cara é a mesma de rostos.js, com
 * metade do tamanho. Precisa de entalhe.js e rostos.js. Cores: tinta e a madeira da pele. No mapa entra a cor da pessoa.
 */
(() => {
const E = globalThis.ENTALHE, R = globalThis.ROSTOS, { talho, risco, ORIGEM, oval } = E;
const m = (d, c, mais = {}) => ({ d, c, ...mais }), t = (d, c = 'papel') => ({ d, c, nivel: 'corte' });
// Cada pessoa tem o próprio gesto, tirado da quadra dela (01-28). Roupa de pano, e não tanga de folha
const CORPOS = {
  // "Roda, some e dá um nó": gira torto no pé, segura a ponta do gorro e abre o outro braço
  saci: { cabeca: [28, -3, 0.56], massas: [
      m('M57 46 L74 48 L75 62 L56 62 Z', 'pele'),
      m('M60 98 L77 97 C76 102 75 105 77 108 L92 110 C98 113 96 119 89 119 L59 119 C54 112 57 105 60 98 Z', 'pele'),
      m('M36 58 L42 65 L28 76 L16 68 L20 50 L28 52 L27 63 Z', 'pele'),
      m('M94 64 L109 72 L105 81 L90 75 Z', 'pele'), m('M104 71 L114 70 L122 73 L121 76 L114 75 L120 81 L117 83 L110 79 L111 86 L107 86 L103 81 Z', 'pele', { passo: 30, treme: 0.2, peso: [-1, 1] }),
      m('M51 56 L80 55 L98 65 L93 78 L83 73 L88 91 L46 92 L47 71 L32 64 L37 53 Z', 'camisa'),
      m('M46 88 L88 87 L84 101 L56 103 Z', 'calca')],
    veio: [t(risco([[48, 88.4, 1.6], [62, 90, 2.6], [87, 87, 1.4]]), 'corda'), t(risco([[62, 90, 2.4], [58, 97, 2], [54, 99, 0.6]]), 'corda'), t(risco([[63, 90, 2.4], [66, 97, 2], [65, 101, 0.6]]), 'corda'), t(ORIGEM.vento(42, 62, 13, 2.6, -40), 'corte'), t(ORIGEM.vento(88, 65, 13, 2.6, 30), 'corte'), t(ORIGEM.vento(77, 81, 20, 3, -14), 'corte'),
      ...[[[4, 104, 1], [16, 96, 4.6], [34, 96, 5.6], [47, 102, 3], [52, 108, 0.6]], [[18, 117, 0.6], [30, 109, 4], [44, 110, 4.4], [53, 115, 0.6]], [[84, 104, 0.6], [94, 98, 4], [108, 98, 5.4], [117, 105, 3.4], [113, 113, 0.6]]].map((l) => t(risco(l), 'tinta'))] , porCima: [m('M17 52 L15 44 L20 39 L29 41 L32 47 L28 53 Z', 'pele'), t(risco([[20, 46, 1.4], [25, 45, 1.8], [30, 46.6, 0.8]]), 'tinta')] },
  // "Quem guardar a mata inteira": de frente, plantado, punho na cintura. O corpo vem, e o pé vai
  curupira: { cabeca: [24, 0, 0.56], massas: [
      m('M52 50 L74 50 L76 64 L50 64 Z', 'pele'),
      m('M44 94 L59 94 L58 118 L16 118 C10 114 12 107 21 107 L42 105 Z', 'pele'), m('M69 94 L84 94 L86 118 L62 118 C56 114 58 107 65 107 L70 105 Z', 'pele'),
      m('M30 64 L38 74 L27 80 L42 84 L42 93 L30 93 L12 84 L11 78 Z', 'pele'), m('M98 64 L90 74 L101 80 L86 84 L86 93 L98 93 L116 84 L117 78 Z', 'pele'),
      m('M48 58 L79 58 L99 65 L95 78 L85 75 L89 98 L65 101 L40 98 L43 75 L33 78 L29 65 Z', 'camisa')],
    veio: [t(risco([[42, 86, 1.4], [64, 88.6, 2.8], [87, 86, 1.4]]), 'corda'), t(ORIGEM.mata(38, 72, 12, 2.6, 40), 'corte'), t(ORIGEM.mata(90, 72, 12, 2.6, -40), 'corte'), t(ORIGEM.mata(78, 84, 13, 2.6, 24), 'corte'), t(ORIGEM.mata(51, 98, 10, 2.4, 10), 'corte'), t(ORIGEM.mata(67, 100, 10, 2.4, -8), 'corte'), t(ORIGEM.mata(56, 80, 12, 2.6, -16), 'corte'), ...[22, 29, 69].map((x) => t(risco([[x, 111, 2.2], [x + 0.5, 117, 0.6]]), 'tinta'))] },
  // "Penteia o cabelo verde": canta de queixo erguido, segura a ponta do cabelo, de cotovelo baixo, e entrega a água com a outra
  iara: { cabeca: [24, -4, 0.58], massas: [
      m('M54 48 L69 50 L70 64 L54 64 Z', 'pele'),
      m('M50 58 L78 58 C82 66 82 74 80 84 L48 84 C48 74 48 66 50 58 Z', 'pele'),
      m('M52 60 L56 71 L40 84 L25 76 L26 66 L38 71 Z', 'pele'), 
      m('M76 60 L83 64 L88 76 L103 72 L105 80 L86 87 L76 78 Z', 'pele'), m('M101 71 L105 63 L109 64 L108 71 L121 68 L122 72 L114 79 L104 81 Z', 'pele', { passo: 30, treme: 0.2, peso: [-1, 1] }),
      m('M48 65 L82 64 L83 76 L47 77 Z', 'roupa'),
      m('M47 81 L81 80 C94 96 84 112 62 112 C44 112 34 104 28 96 C24 102 18 108 6 110 C8 102 10 98 14 94 C8 90 4 84 4 74 C16 76 26 80 30 88 C40 96 52 98 47 81 Z', 'roupa')],
    veio: [[64, 71, 20], [64, 88, 22], [62, 96, 26], [60, 104, 26], [17, 86, 14], [16, 102, 12]].map(([a, b, c]) => t(ORIGEM.agua(a, b, c, 3), 'corte')).concat([t(ORIGEM.agua(40, 116, 60, 3.4), 'tinta'), t(ORIGEM.agua(92, 114, 36, 3.2), 'tinta'), t(risco([[112, 80, 0.6], [115, 88, 3.6], [112, 96, 2.6], [115, 105, 0.5]]), 'tinta'), t(risco([[119, 78, 0.5], [122, 85, 2.8], [120, 92, 0.5]]), 'tinta')]) , porCima: [
      // Sem pente: em todo tamanho ele lia como arma ou mola (01-33). A mão pousa na ponta do cabelo, de cotovelo baixo
      m('M39 34 L43 50 L42 64 L40 76 L33 88 L27 84 L32 72 L35 56 Z', 'cabelo'), t(ORIGEM.agua(35, 79, 9, 2.4), 'corte'),
      m('M27 74 L22 67 L26 59 L34 56 L43 58 L45 63 L43 69 L34 74 Z', 'pele'), t(risco([[33, 60.6, 0.6], [38, 60.4, 1.6], [44, 61.6, 1]]), 'tinta'), t(risco([[33, 65, 0.6], [38, 65, 1.6], [43.6, 65.6, 1]]), 'tinta')] },
  // "Montada em porco-do-mato, conta os bichos": lança em pé, com a base no chão, e a outra mão na crina
  caipora: { cabeca: [24, -4, 0.48], massas: [
      m('M19 119 L20 24 L12 14 L21 -10 L32 11 L26 23 L27 119 Z', 'tinta', { fio: 0.9 }),
      m('M46 40 L62 42 L63 54 L46 54 Z', 'pele'),
      m('M18 94 L34 94 L30 118 L16 118 Z', 'bicho'), m('M44 96 L57 96 L60 118 L47 118 Z', 'bicho'), m('M70 96 L84 96 L80 118 L68 118 Z', 'bicho'), m('M92 92 L104 92 L108 117 L96 118 Z', 'bicho'),
      m('M8 90 C6 74 28 66 60 66 C82 64 98 68 105 78 L122 88 C122 96 118 100 104 102 C88 110 26 112 12 102 Z', 'bicho'), m('M88 72 L94 56 L104 76 Z', 'bicho'), m('M14 80 L0 72 L18 70 L12 58 L36 68 Z', 'bicho'),
      m('M52 92 L63 92 L64 103 L74 107 L73 112 L54 112 Z', 'pele'),
      m('M41 50 L67 50 L80 58 L77 68 L70 66 L75 79 C62 84 46 82 35 79 L38 66 L30 64 L31 55 Z', 'camisa'), m('M42 77 L68 77 L67 95 L50 95 Z', 'calca'),
      m('M31 56 L39 65 L30 71 L22 66 Z', 'pele'), m('M15 60 L25 58 L32 61 L33 69 L27 74 L16 72 Z', 'pele'), m('M76 60 L88 66 L95 65 L96 71 L87 75 L73 68 Z', 'pele')],
    veio: [t(risco([[80, 72, 3], [87, 85, 7], [79, 106, 2]])), t(oval(106, 85, 1.9, 2.2)), t(ORIGEM.mata(18, 96, 18, 3, 78)), t(ORIGEM.mata(76, 99, 12, 2.6, 70)), t(talho(22, 18, 21, -3, 4.6, 1)), t(ORIGEM.mata(35, 63, 10, 2.4, 50), 'corte'), t(ORIGEM.mata(62, 74, 13, 2.4, 62), 'corte'), t(risco([[38, 77, 1.2], [54, 80, 2.4], [74, 77, 1.2]]), 'corda'), t(risco([[15, 64, 1.6], [21, 63.4, 1.8], [29, 64.6, 0.6]]), 'tinta'), t(risco([[15.4, 68.4, 1.6], [21, 68, 1.6], [28, 69, 0.6]]), 'tinta')] },
};
// Corpo e cabeça são duas provas. A sobra de papel das duas vem antes de tudo, para o cabelo não cortar o ombro
function inteira(quem, { papel = E.COR.jornal, sobraCor = E.COR.jornal, cores = {}, mapa = false } = {}) {
  const c = CORPOS[quem], [x, y, k] = c.cabeca, pinta = { pele: R.PELE[quem], roupa: E.COR.tinta, bicho: E.COR.tinta, camisa: E.COR.tinta, calca: E.COR.tinta, corda: papel, corte: papel, cabelo: E.COR.tinta, papel, ...cores };
  const op = { papel, sobraCor, cores, semOmbro: true, mapa }, move = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  const [sobra, corpo] = E.prova([...c.massas, ...c.veio], { papel, sobraCor, cores: pinta }).split(/(?=<g data-camada="prova">)/);
  // Mão que segura o cabelo ou o gorro: vem por cima da cabeça
  const mao = c.porCima ? E.prova(c.porCima, { papel, cores: pinta, jeito: { sobra: null } }) : '';
  return sobra + move(R.busto(quem, 'B', { ...op, parte: 'sobra' })) + move(R.busto(quem, 'B', { ...op, parte: 'atras' })) + corpo + move(R.busto(quem, 'B', { ...op, sobra: false, parte: 'frente' })) + mao;
}
globalThis.FIGURAS = { CORPOS, inteira };
})();
