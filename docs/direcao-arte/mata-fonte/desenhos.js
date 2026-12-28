/*
 * DESENHOS que faltavam: as bênçãos sem figura, na prancha de 120, como os de telas.js. Entram na mesma lista de ícones.
 * BENCAOS traz ícone, nome, frase da carta, número e dono. Os textos são do designer-jogo, em ../partes/textos-mata.md
 */
(() => {
const E = window.ENTALHE, T = window.TELAS, { talho, risco, oval, ORIGEM: O } = E, m = (d) => ({ d, c: 'tinta', treme: 0.4 }), c = (d) => ({ d, c: 'papel', nivel: 'corte' }), I = T.ICONES;
// Vento a favor: três lufadas que empurram para o mesmo lado, cada uma com a volta na ponta
I.ventania = [m(risco([[6, 38, 2], [44, 34, 11], [84, 36, 12], [104, 22, 10], [90, 8, 7], [76, 17, 2]])), m(risco([[2, 66, 2], [50, 60, 12], [98, 62, 13], [116, 48, 9], [106, 37, 2]])), m(risco([[14, 92, 2], [50, 86, 10], [78, 90, 12], [92, 104, 9], [78, 114, 6], [66, 106, 2]]))];
// Dois caminhos: uma trilha que se abre em duas, cada uma com a sua ponta
I.caminhos = [m('M48 118 L52 84 C48 66 34 56 20 44 L30 34 C46 46 56 54 60 64 C66 54 76 46 92 34 L101 44 C86 56 74 66 70 84 L74 118 Z'), m('M4 14 L38 22 L14 50 Z'), m('M116 14 L82 22 L107 50 Z'), c(talho(61, 112, 60, 82, 7))];
// Água benta: cuia com água e um ramo que respinga
I.cuia = [m('M10 58 L110 54 C110 86 90 108 60 109 C30 109 10 90 10 58 Z'), c(O.agua(58, 74, 70, 8)), c(O.agua(62, 91, 42, 6)), m(risco([[70, 56, 6], [82, 32, 6], [98, 6, 2]])), m(risco([[84, 30, 2], [70, 22, 12], [58, 20, 1]])), m(risco([[90, 20, 2], [102, 22, 11], [114, 30, 1]])), m('M34 18 L42 34 L33 41 L26 33 Z'), m('M54 36 L59 47 L52 51 L47 45 Z')];
// Paciência de santo: vela acesa no pires, com a cera que escorre
I.vela = [m('M42 46 L78 44 L80 96 L40 98 Z'), m('M14 98 L106 94 L96 112 L26 114 Z'), m('M60 2 C76 16 78 28 70 38 L52 38 C44 26 50 14 60 2 Z'), c(O.fogo(61, 26, 20, 7)), c(risco([[47, 48, 4], [48, 66, 7], [47, 76, 2]])), c(talho(70, 90, 71, 58, 6))];
// Voz do rio: concha aberta em leque
I.concha = [m('M60 110 L48 98 C22 88 6 62 10 38 C16 28 28 30 34 24 C40 12 52 16 60 9 C68 16 80 12 86 24 C92 30 104 28 110 38 C114 62 98 88 72 98 Z'), ...[[26, 42], [43, 30], [60, 26], [77, 30], [94, 42]].map(([x, y]) => c(talho(x, y, 60 + (x - 60) * 0.16, 92, 7)))];
// Pés virados: a pegada com o calcanhar para a frente, e a sombra dela para o outro lado
I.virado = [m('M36 78 C20 74 10 60 16 40 C18 28 14 12 28 4 C42 0 50 10 48 24 C48 42 58 54 52 66 Z'), ...[[22, 90, 6.5, 8], [34, 95, 6, 7.5], [46, 92, 5.4, 7]].map((o) => m(oval(...o))), m('M86 42 C102 46 112 60 106 80 C104 92 108 108 94 116 C80 120 72 110 74 96 C74 78 64 66 70 54 Z'), ...[[100, 30, 6.5, 8], [88, 25, 6, 7.5], [76, 28, 5.4, 7]].map((o) => m(oval(...o))), c(talho(32, 62, 29, 22, 7)), c(talho(90, 58, 93, 98, 7))];
// Olho comprido: o olho e a lâmina que sai dele até longe
I.longe = [m('M4 88 C14 66 40 58 62 72 C54 98 22 108 4 88 Z'), c(oval(32, 84, 14, 13)), m(oval(33, 84, 7, 8)), m('M52 60 L88 22 L76 12 L118 2 L108 44 L97 32 L62 70 Z'), c(talho(66, 58, 95, 27, 6)), m(talho(8, 62, 26, 50, 8)), m(talho(34, 48, 42, 30, 8))];
// Chamado do rastro: a pegada e o chamado que se espalha a partir dela
I.chamado = [m('M26 104 C12 98 8 84 14 68 C16 58 13 46 24 39 C37 36 44 45 42 58 C42 74 50 84 45 96 C42 104 34 108 26 104 Z'), ...[[15, 27, 5.5, 7], [27, 22, 6, 7.5], [39, 26, 5, 6.5]].map((o) => m(oval(...o))), c(talho(25, 92, 27, 52, 7)), m(risco([[58, 38, 2], [70, 60, 10], [58, 86, 2]])), m(risco([[74, 22, 2], [92, 60, 12], [74, 102, 2]])), m(risco([[91, 8, 2], [114, 60, 13], [91, 114, 2]]))];
// Montada no caititu: a cabeça dele de lado, com a crina em pé e a presa
I.caititu = [m('M12 62 L22 44 L20 26 L34 34 L38 14 L50 28 L60 8 L68 28 L84 20 L80 40 C94 50 104 62 116 68 L118 86 L104 92 C92 92 84 98 72 100 L56 114 L24 112 C10 98 6 80 12 62 Z'), c(oval(76, 54, 6, 5)), c('M84 92 L92 72 L99 90 Z'), c(talho(112, 72, 109, 84, 5)), c(talho(26, 66, 48, 48, 7)), c(talho(24, 84, 50, 68, 7)), c(talho(34, 100, 58, 84, 7))];
// Olhos de brasa: dois olhos acesos, cada um com a sua labareda
I.brasa = [m('M4 74 C10 54 14 44 10 26 C24 32 26 42 30 48 C36 34 34 18 28 4 C48 16 58 44 55 76 C52 96 40 106 28 106 C14 106 4 92 4 74 Z'), m('M116 74 C110 54 106 44 110 26 C96 32 94 42 90 48 C84 34 86 18 92 4 C72 16 62 44 65 76 C68 96 80 106 92 106 C106 106 116 92 116 74 Z'), c('M14 72 L46 82 C44 96 34 100 27 97 C18 93 14 84 14 72 Z'), c('M106 72 L74 82 C76 96 86 100 93 97 C102 93 106 84 106 72 Z'), m(oval(32, 86, 5, 7)), m(oval(88, 86, 5, 7))];
window.BENCAOS = {
  'mao-benta': ['mao', 'Mão benta', 'Golpe mais forte', '20%'],
  'vento-a-favor': ['ventania', 'Vento a favor', 'Golpe mais rápido', '15%'],
  'olho-comprido': ['longe', 'Olho comprido', 'Golpe mais longe', '20%'],
  'dois-caminhos': ['caminhos', 'Dois caminhos', 'Acerta mais uma visagem', '+1'],
  'corpo-fechado': ['camisa', 'Corpo fechado', 'Encostada dói menos', '15%'],
  'agua-benta': ['cuia', 'Água benta', 'Cura a cada visagem', '2%'],
  'pe-ligeiro': ['passo', 'Pé ligeiro', 'Anda mais rápido', '10%'],
  'paciencia-de-santo': ['vela', 'Paciência de santo', 'Especial volta antes', '15%'],
  'chamado-do-rastro': ['chamado', 'Chamado do rastro', 'Pega pegada de longe', '3 vezes'],
  'gorro-encantado': ['gorro', 'Gorro encantado', 'Redemoinho maior', '40%', 'saci'],
  'pes-bem-virados': ['virado', 'Pés bem virados', 'Pés virados duram mais', '40%', 'curupira'],
  'voz-do-rio': ['concha', 'Voz do rio', 'Canto cura mais', '40%', 'iara'],
  'montada-no-caititu': ['caititu', 'Montada no caititu', 'Assobio mais longe', '40%', 'caipora'],
  'olhos-de-brasa': ['brasa', 'Olhos de brasa', 'Rastro de fogo mais forte', '40%', 'boitata'],
};
})();
