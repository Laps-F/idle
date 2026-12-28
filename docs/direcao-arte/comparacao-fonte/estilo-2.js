/*
 * VERSÃO 2: cordel fiel.
 * Uma tinta só, como a capa da clareira: massa preta com corte claro. As figuras saem das poses de src/components/art/figures.tsx,
 * com menos cortes e mais grossos, para valerem a 53 px. A segunda tinta, urucum, só imprime o que machuca.
 * Tinta contra tinta se resolve por VALOR: a Neblina é papel jornal, o Assombro é listrado, o Vulto é cheio. O miolo da mata
 * e da água vai em tinta rala: o preto cheio é de quem se mexe. O golpe da comitiva é papel jornal com fio de tinta.
 * Quem está em campo é a única figura recortada em papel de outro folheto (amarelo, ou rosa no Cerrado), com um fio de tinta em volta.
 */
(() => {
  const M = window.MOTOR, { C, T, W, H, FAIXA, goiva, folha, circulo, F } = M;
  const J = C.jornal, I = C.tinta, P = 'papel';
  const m = (d, w) => ({ d, c: I, w }), corte = (d, w) => ({ d, c: P, w, dentro: true }), traco = (d, w) => ({ d, c: I, w, dentro: true });
  const liso = (l) => ({ ...l, forca: 0 }), olho = (x, y, r = 4.6) => liso(corte(circulo(x, y, r)));
  const sobre = (d) => [{ d, c: P, w: 8, dentro: true }, { d, c: I, dentro: true }];

  // Rosto de gente, em uma tinta só: perfil com nariz e queixo, olho pequeno em corte e um corte fino embaixo do queixo.
  // Sem boca clara e sem olho redondo. (x, y) é o centro da cabeça
  const perfil = (x, y) => { const p = (u, v) => `${x + u} ${y + v}`; return m(`M${p(-18, -8)} C${p(-17, -18)} ${p(-4, -21)} ${p(6, -19)} C${p(15, -17)} ${p(18, -10)} ${p(18, -4)} L${p(22.5, 4)} L${p(19, 8)} L${p(21, 11)} L${p(17, 13)} L${p(18, 18)} C${p(13, 24)} ${p(2, 23)} ${p(-4, 19)} C${p(-14, 14)} ${p(-19, 4)} ${p(-18, -8)} Z`); };
  const rosto = (x, y) => [liso(corte(`M${x + 4} ${y - 1} Q${x + 9.5} ${y - 6.5} ${x + 15} ${y - 1} Q${x + 9.5} ${y + 3} ${x + 4} ${y - 1} Z`)), corte(`M${x - 12} ${y + 9} Q${x - 2} ${y + 23} ${x + 15} ${y + 21}`, 4)];
  const figuras = {
    saci: [
      m('M54 88 L72 88 L70 107 L88 110 L88 119 L50 119 Z'), m('M46 60 L78 60 L83 94 L40 94 Z'), m('M48 62 L22 74 L28 87 L52 76 Z'), m('M74 62 L98 50 L108 34 L117 40 L106 62 L78 77 Z'),
      perfil(62, 42), m('M42 38 C33 37 23 43 15 56 L3 48 C8 20 32 0 62 1 C82 2 93 16 90 32 C74 24 57 28 42 38 Z'),
      m('M8 106 Q26 92 42 106 M84 102 Q100 90 114 104 M12 120 Q24 111 38 119', 6),
      corte('M43 40 Q62 23 90 34', 4.5), corte(goiva(26, 24, 58, 12, 6)), ...rosto(63, 44),
      corte('M43 78 L81 78', 5), corte(goiva(52, 94, 53, 82, 6)), corte(goiva(70, 94, 69, 82, 6)),
    ],
    curupira: [
      m('M42 92 L56 92 L56 119 L18 119 L16 108 L42 105 Z'), m('M70 92 L85 92 L86 119 L62 119 L62 108 L70 105 Z'),
      m('M44 64 L80 64 L86 96 L38 96 Z'), m('M46 66 L18 56 L15 68 L46 82 Z'), m('M78 66 L106 76 L101 89 L76 82 Z'),
      m('M42 58 L16 52 L30 44 L8 28 L34 30 L28 2 L50 18 L62 -6 L72 16 L94 2 L88 26 L82 30 L60 30 Z'), perfil(64, 45),
      corte(goiva(42, 36, 26, 14, 6)), corte(goiva(56, 26, 58, 6, 6)), corte(goiva(72, 24, 84, 10, 5)), corte(goiva(38, 47, 18, 36, 5.5)),
      corte('M46 46 Q50 30 82 30', 4.5), ...rosto(65, 47),
      corte(folha(51, 79, 96, 20, 6)), corte(folha(64, 79, 90, 20, 6)), corte(folha(76, 79, 84, 20, 6)),
      corte('M59 101 L59 121', 5), corte(goiva(14, 113, 32, 113, 4.5)),
    ],
    iara: [
      m('M38 36 C32 4 52 -4 66 -2 C82 0 88 10 86 24 L60 34 C52 52 50 76 24 92 C32 72 30 54 38 36 Z'),
      m('M48 58 L76 58 L79 78 L44 78 Z'), m('M50 62 L30 74 L36 86 L54 74 Z'), m('M74 60 L98 66 L108 50 L117 56 L104 80 L74 74 Z'),
      m('M44 76 L79 76 C87 96 72 109 52 109 C42 109 35 105 30 99 L12 115 L12 79 L32 91 C40 97 48 93 44 76 Z'),
      m('M2 119 Q16 109 30 117 T58 117 T86 117 T116 115', 5.5), perfil(64, 37),
      corte('M46 44 Q48 20 84 22', 4.5), ...rosto(65, 39), corte(goiva(42, 48, 34, 82, 6)), liso(corte(circulo(46, 16, 6))),
      corte('M46 71 L78 71', 5), corte('M52 86 Q62 94 76 86', 5), corte('M46 98 Q58 106 70 99', 5), corte(goiva(15, 97, 32, 97, 5)),
    ],
    caipora: [
      m('M18 98 L33 98 L31 119 L16 119 Z'), m('M42 100 L55 100 L56 119 L43 119 Z'), m('M68 100 L82 100 L80 119 L67 119 Z'), m('M88 96 L101 96 L104 119 L91 119 Z'),
      m('M8 90 C8 72 34 66 60 67 C84 65 98 69 104 79 L123 89 L120 100 L102 103 C88 110 24 111 12 103 Z'), m('M88 73 L95 56 L105 77 Z'),
      m('M8 82 L0 66 L16 72 L16 60 L30 70 Z'), m('M98 4 L101 70', 6.5), m('M90 12 L98 -14 L108 12 Z'),
      m('M36 50 L68 50 L74 76 L32 76 Z'), m('M62 54 L96 42 L101 53 L68 68 Z'), perfil(52, 37),
      // Chapéu de folhas caídas, largas e com nervura: para não parecer cocar nem coroa
      ...[[44, 30, 140, 28], [42, 27, 176, 31], [44, 22, -145, 29], [52, 20, -98, 25], [59, 22, -50, 27], [63, 25, -8, 29]].map(([x, y, g, l]) => m(folha(x, y, g, l, 18))),
      ...[[44, 30, 140, 25], [42, 27, 176, 28], [44, 22, -145, 26], [52, 20, -98, 22], [59, 22, -50, 24], [63, 25, -8, 26]].map(([x, y, g, l]) => corte(`M${x + 7 * Math.cos((g * Math.PI) / 180)} ${y + 7 * Math.sin((g * Math.PI) / 180)} L${x + l * Math.cos((g * Math.PI) / 180)} ${y + l * Math.sin((g * Math.PI) / 180)}`, 4)),
      ...rosto(53, 41),
      corte('M80 68 C92 78 90 98 80 110', 7), olho(106, 87, 4), corte('M30 78 Q52 86 76 78', 5.5),
      corte(goiva(16, 92, 44, 90, 5.5)), corte(goiva(20, 101, 58, 100, 5.5)),
    ],
    boitata: [
      { d: 'M12 104 C26 72 46 78 52 96 C58 114 80 110 80 88 C80 68 56 64 60 44 C64 32 80 30 90 36', c: I, w: 25 },
      m('M66 42 C66 22 90 14 106 22 C122 30 124 46 112 54 C98 62 68 60 66 42 Z'),
      m('M2 112 L-8 92 L10 96 L4 76 L22 90 Z'), m('M48 52 L32 34 L52 38 L44 14 L64 30 Z'), m('M70 28 L66 4 L82 18 L90 -8 L100 20 Z'),
      m('M114 52 L126 58 M114 52 L126 46', 5.5),
      corte('M28 76 L36 96', 6), corte('M46 82 L38 100', 6), corte('M64 92 L68 116', 6), corte('M68 82 L92 84', 6), corte('M50 62 L74 58', 6),
      liso(corte(circulo(87, 36, 7.5))), liso(corte(circulo(106, 38, 7))), liso(traco(circulo(89, 37, 3.4))), liso(traco(circulo(108, 39, 3.2))),
    ],
    // Papel jornal com poucos riscos: a mais clara do bando
    'visagem-da-neblina': [
      { d: 'M62 6 C90 6 100 32 97 58 C96 78 103 94 112 105 C100 102 90 104 84 116 C77 104 69 104 61 116 C54 104 46 104 38 116 C32 104 22 102 10 106 C22 92 28 78 27 58 C24 32 36 6 62 6 Z', c: J },
      liso(traco(circulo(52, 46, 7, 11))), liso(traco(circulo(76, 46, 7, 11))), liso(traco(circulo(64, 73, 6.5, 9))),
      traco(goiva(40, 104, 42, 82, 5.5)), traco(goiva(62, 106, 62, 90, 5.5)), traco(goiva(84, 104, 82, 82, 5.5)),
    ],
    // Cheio: a mancha mais preta, com olho em fresta e capim cortado na barra
    'vulto-da-capoeira': [
      m('M60 8 C78 8 90 24 88 42 C102 54 106 78 104 118 L16 118 C14 80 22 56 36 44 C34 24 44 8 60 8 Z'),
      m('M34 58 L4 94 L6 112 L14 102 L18 114 L24 102 L44 78 Z'), m('M88 58 L116 94 L114 112 L106 102 L102 114 L96 102 L78 76 Z'),
      corte('M44 32 L58 42', 7), corte('M80 32 L66 42', 7), corte('M50 55 Q62 62 75 54', 5),
      corte('M38 66 C32 78 28 88 26 100 M84 66 C90 78 94 88 95 100', 5),
      corte(goiva(42, 119, 46, 76, 7)), corte(goiva(61, 119, 61, 72, 7)), corte(goiva(80, 119, 76, 76, 7)),
    ],
    // Listrado: metade papel, metade tinta. Olhos grandes e taboas
    'assombro-do-brejo': [
      m('M6 106 L5 58 M115 106 L116 64', 5), m(circulo(5, 48, 5.5, 12)), m(circulo(116, 54, 5.5, 12)),
      { d: 'M10 116 C10 96 18 86 22 74 C28 50 42 36 60 36 C84 36 98 54 101 76 C103 90 111 98 111 116 Z', c: J },
      traco('M40 48 L80 48 M26 84 L98 84 M20 95 L104 95 M14 106 L108 106', 5.5),
      liso(traco(circulo(47, 65, 12))), liso(traco(circulo(76, 65, 12))), liso({ d: circulo(50, 65, 5), c: J, dentro: true }), liso({ d: circulo(79, 65, 5), c: J, dentro: true }),
    ],
    'corpo-seco': [
      m(circulo(60, 22, 20)), m('M46 32 L74 32 L71 50 L49 50 Z'), m('M36 56 L84 56 L76 96 L44 96 Z'), m('M55 48 L65 48 L65 58 L55 58 Z'),
      m('M38 58 L16 42 L10 14 L20 13 L25 34 L48 52 Z'), m('M12 16 L2 6 M15 14 L13 0 M19 14 L25 2', 4),
      m('M80 58 L105 76 L108 102 L99 103 L96 82 L74 66 Z'), m('M101 102 L95 113 M104 102 L105 115 M107 101 L115 111', 4),
      m('M45 92 L57 92 L54 118 L42 118 Z'), m('M63 92 L76 92 L78 118 L66 118 Z'),
      liso(corte(circulo(52, 21, 6, 6.5))), liso(corte(circulo(68, 21, 6, 6.5))), corte('M60 27 L55 36 L65 36 Z'), corte('M53 43 L53 49 M60 43 L60 49 M67 43 L67 49', 3.4),
      corte('M42 63 L56 64 M64 64 L79 63 M44 73 L56 74 M64 74 L77 73 M46 83 L56 84 M64 84 L75 83', 5.4),
    ],
    mula: [
      { d: 'M24 48 C10 50 4 44 -8 52 C-6 42 -10 36 -18 32 C-4 30 2 24 0 14 C12 20 20 28 32 40 Z', c: C.urucum },
      m('M20 56 L8 76 L-8 92 L0 102 L18 88 L36 76 Z'), m('M32 68 L26 88 L37 108 L47 103 L39 88 L50 76 Z'), m('M90 62 L112 70 L128 88 L120 96 L106 84 L82 78 Z'), m('M76 70 L88 88 L82 110 L72 107 L76 90 L62 78 Z'),
      m('M20 50 C28 38 48 40 62 42 C76 42 88 36 96 24 L116 34 C113 50 105 62 96 70 C84 78 66 74 54 74 C40 80 22 76 18 64 Z'),
      { d: 'M98 32 C84 26 90 16 78 6 C92 8 98 0 92 -14 C106 -8 110 0 111 8 C117 2 116 -8 127 -14 C125 0 134 8 130 20 C128 32 120 38 110 38 Z', c: C.urucum },
      corte('M104 30 C96 22 102 12 98 4 M112 32 C108 22 114 12 118 2 M120 30 C122 22 122 16 124 8', 4),
      corte(goiva(26, 52, 58, 50, 6)), corte(goiva(26, 63, 52, 61, 6)), corte(goiva(88, 46, 64, 52, 6)), corte(goiva(88, 58, 66, 62, 6)), corte(goiva(102, 38, 96, 58, 6)),
      corte('M16 72 L4 86 M36 78 L32 90 M100 70 L114 80 M74 78 L80 90', 4.5),
    ],
  };
  const JEITO = { tinta: 1.6, beira: 6, passo: 7, forca: 1.1 };
  const golpes = {
    saci: [m('M60 60 C48 36 66 12 96 20 C80 26 74 40 78 56 C104 50 118 74 104 100 C100 82 86 74 72 78 C62 104 34 106 20 84 C38 88 50 80 54 66 Z'), liso({ d: circulo(66, 62, 7), c: J, dentro: true })],
    curupira: [m('M24 12 C86 8 118 52 98 112 C96 74 72 46 24 12 Z'), { d: 'M58 26 C84 40 98 62 98 86', c: J, w: 6, dentro: true }],
    iara: [m('M112 60 C86 20 14 22 12 60 C14 98 86 100 112 60 Z'), { d: 'M34 48 C44 38 60 38 74 44', c: J, w: 7, dentro: true }],
    caipora: [m('M12 64 C14 40 48 34 72 38 C88 40 96 50 98 56 L116 68 L112 80 L94 84 C76 94 22 92 12 64 Z'), m('M26 84 L18 106 L30 106 L40 86 Z M74 86 L88 106 L100 102 L88 82 Z M72 42 L80 22 L90 44 Z'), { d: 'M62 40 C74 54 72 78 60 92', c: J, w: 9, dentro: true }, liso({ d: circulo(94, 62, 5), c: J, dentro: true })],
    boitata: [m('M114 60 C104 94 66 98 48 84 L8 94 L30 72 L0 60 L30 48 L8 26 L48 36 C66 22 104 26 114 60 Z'), { d: 'M94 60 C86 72 70 72 60 66 L38 60 L60 54 C70 48 86 48 94 60 Z', c: J, dentro: true }],
    especial: [m('M118 60 C104 100 74 96 60 86 L46 108 L42 84 L12 100 L24 76 L-6 62 L24 46 L10 22 L42 36 L48 10 L62 34 C78 24 106 24 118 60 Z'), { d: 'M98 60 C88 76 72 74 60 68 L36 72 L42 60 L34 48 L62 52 C74 44 90 46 98 60 Z', c: J, dentro: true }],
  };

  const risca = (k, linhas) => { for (const l of linhas) { k.beginPath(); l.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); } };
  const estilo = {
    ...M.base, id: 2, titulo: 'Cordel fiel', figuras,
    paleta(bioma, hora) { const papel = C.papelDe(bioma, hora); return { papel, rala: C.rala(papel), noite: hora === 'noite', eu: C.papel[bioma === 'cerrado' ? 'pantanal' : 'cerrado'] }; },
    jeito(pal, mais = {}) { return { ...JEITO, corBeira: pal.papel, papel: pal.papel, ...mais }; },
    // Papel liso com fibra. A trilha é pontilhado de tinta: não barra, então não tem beira
    chao(k, mapa, pal, larg, alt) {
      k.fillStyle = pal.papel; k.fillRect(0, 0, larg, alt); M.fibra(k, larg, alt, pal.papel, 1600);
      const r = M.sorteio('trilha'); k.fillStyle = pal.rala;
      for (const c of M.regiao(mapa, ':').casas) for (let i = 0; i < 9; i += 1) { const x = c.px + ((i % 3) + 0.2 + r() * 0.6) * 16, y = c.py + (Math.floor(i / 3) + 0.2 + r() * 0.6) * 16; k.fillRect(Math.round(x), Math.round(y), 3 + Math.floor(r() * 5), 2); }
      mapa.linhas.forEach((linha, y) => [...linha].forEach((l, x) => {
        if (l !== '.' || r() > 0.16) return; const a = x * T + 10 + r() * 28, b = y * T + 20 + r() * 22;
        for (const [u, v] of [[-8, -7], [0, -12], [8, -7]]) k.fill(new Path2D(goiva(a + u * 0.35, b, a + u, b + v, 3)));
      }));
    },
    // Mata em escamas de folha e água em ondas: dois meios-tons de risco, um curvo e um deitado, com beira grossa
    cenario(k, mapa, pal) {
      const agua = M.regiao(mapa, '~', 2.5), mata = M.regiao(mapa, 'T', 2.5);
      k.lineJoin = 'round'; k.strokeStyle = I;
      k.fillStyle = C.mistura(pal.papel, J, pal.noite ? 0.8 : 0.55); for (const c of agua.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px, c.py, T, T); }
      k.lineWidth = 2.2; k.save(); k.beginPath(); for (const c of agua.casas) k.rect(c.px, c.py, T, T); k.clip();
      k.strokeStyle = pal.rala; for (let y = 8, l = 0; y < mapa.linhas.length * T; y += 12, l += 1) { k.beginPath(); for (let x = 0; x <= mapa.linhas[0].length * T; x += 2) k.lineTo(x, y + 3.4 * Math.abs(Math.sin((x + (l % 2) * 9) / 5.73)) - 1.7); k.stroke(); } // marola: arcos iguais, em linhas desencontradas
      k.restore(); k.strokeStyle = I;
      // Uma árvore por quadrado: copa em tinta rala com folhas cortadas, tronco e chão riscado até a beira do quadrado que barra
      k.fillStyle = pal.papel; for (const c of mata.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px, c.py, T, T); }
      const s = M.sorteio('copa');
      for (const c of mata.casas) {
        const x = c.px + 24, y = c.py + 20, giro = s() * 0.7;
        k.fillStyle = pal.rala; for (const v of [36, 41, 46]) { k.fillRect(c.px + 2, c.py + v - 1, 14, 2); k.fillRect(c.px + 32, c.py + v - 1, 14, 2); } k.fillRect(x - 5, y + 14, 10, 15);
        k.beginPath(); for (let i = 0; i <= 9; i += 1) { const a = giro + (i * 2 * Math.PI) / 9, d = a - Math.PI / 9; if (i === 0) k.moveTo(x + 19 * Math.cos(a), y + 17 * Math.sin(a)); else k.quadraticCurveTo(x + 28 * Math.cos(d), y + 24 * Math.sin(d), x + 19 * Math.cos(a), y + 17 * Math.sin(a)); } k.fill();
        // Folhas em leque, saindo do tronco para cima: copa, e não flor
        k.fillStyle = pal.papel; for (const [n, raio, comp] of [[5, 21, 13], [4, 8, 11]]) for (let i = 0; i < n; i += 1) { const g = -168 + (i * 156) / (n - 1) + (s() - 0.5) * 10, a = (g * Math.PI) / 180; k.fill(new Path2D(folha(x + raio * Math.cos(a), y + 11 + raio * Math.sin(a), g, comp, 4.6))); } k.fillRect(x - 1.5, y + 18, 3, 10);
      }
      k.lineWidth = 5; risca(k, mata.beiras.map((b) => b.pontos)); k.lineWidth = 4; risca(k, agua.beiras.map((b) => b.pontos));
    },
    // Lama: pontilhado com beira. Ponto não aparece em mais nada que se pise
    lama({ k, pal }, x, y, r, uid) {
      const c = M.carimbo(`lama2|${uid % 4}|${Math.round(r)}|${pal.papel}`, 2 * r + 20, 2 * r + 20, (n) => {
        n.translate(r + 10, r + 10); const s = M.sorteio(`lama${uid % 4}`), pontos = [];
        for (let i = 0; i < 22; i += 1) { const a = (i * 2 * Math.PI) / 22, d = r * (0.9 + 0.14 * s()); pontos.push([d * Math.cos(a), d * Math.sin(a)]); }
        M.poligono(n, pontos); n.closePath(); n.fillStyle = C.mistura(pal.papel, I, 0.72); n.fill(); n.strokeStyle = I; n.lineWidth = 4; n.stroke(); n.clip(); n.fillStyle = I;
        for (let v = -r, l = 0; v < r; v += 9, l += 1) for (let u = -r + (l % 2 ? 5 : 0); u < r; u += 10) { n.beginPath(); n.arc(u, v, 2.4, 0, 7); n.fill(); }
      });
      k.drawImage(c, Math.round(x - r - 10), Math.round(y - r - 10));
    },
    roda({ k, pal }, x, y, R, s) {
      const c = M.carimbo(`roda2|${pal.papel}`, 2 * R + 12, 2 * R + 12, (n) => {
        n.translate(R + 6, R + 6); n.fillStyle = C.mistura(pal.papel, J, 0.78); n.beginPath(); n.arc(0, 0, R, 0, 7); n.fill(); n.strokeStyle = I; n.lineWidth = 1.6;
        for (let i = 0; i < 36; i += 1) { const a = (i * 2 * Math.PI) / 36, g = i % 3 ? 12 : 30; n.beginPath(); n.moveTo(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5)); n.lineTo(Math.cos(a) * (R - 5 - g), Math.sin(a) * (R - 5 - g)); n.stroke(); }
        n.lineWidth = 2.4; n.setLineDash([3, 6]); n.beginPath(); n.arc(0, 0, R - 1, 0, 7); n.stroke();
      });
      k.drawImage(c, Math.round(x - R - 6), Math.round(y - R - 6));
      if (s.progress > 0) for (const [cor, l] of [[I, 10], [J, 5]]) { k.strokeStyle = cor; k.lineWidth = l; k.beginPath(); k.arc(x, y, R - 6, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * s.progress); k.stroke(); }
      M.figura(k, 'toco2', [m('M22 58 L98 58 L104 100 L118 116 L84 112 L60 118 L36 112 L2 116 L16 100 Z'), { d: circulo(60, 56, 40, 15), c: I }, corte(circulo(60, 56, 31, 9.5), 5), corte(goiva(34, 78, 34, 108, 7)), corte(goiva(60, 78, 60, 110, 7)), corte(goiva(86, 78, 88, 106, 7))], x, y + 14, 56, this.jeito(pal));
    },
    premio({ k }, x, y, tipo) {
      const b = y - 26; k.fillStyle = I; k.beginPath(); k.arc(x, b, 21, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, b, 18.5, 0, 7); k.fill();
      const jeito = { tinta: 1, beira: 0, forca: 0.6 };
      if (tipo === 'cura') M.figura(k, 'cura2', [m(M.FORMAS.CORACAO), { d: M.FORMAS.CRUZ, c: J, dentro: true }], x, b + 1, 29, jeito);
      else M.figura(k, 'bencao2', [m('M60 4 L76 36 L108 38 L84 60 L92 94 L60 76 L28 94 L36 60 L12 38 L44 36 Z'), { d: circulo(60, 52, 10), c: J, dentro: true }], x, b + 1, 32, jeito);
    },
    luzDaBotija({ k }, x, y) { k.fillStyle = I; for (let i = 0; i < 24; i += 1) { const a = (i * 2 * Math.PI) / 24, g = i % 2 ? 58 : 78; k.fill(new Path2D(goiva(x + 38 * Math.cos(a), y + 38 * Math.sin(a), x + g * Math.cos(a), y + g * Math.sin(a), 5))); } },
    botija({ k }, x, y) { k.fillStyle = I; k.beginPath(); k.arc(x, y, 31, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, y, 28, 0, 7); k.fill();
      M.figura(k, 'pote2', [m('M36 14 L84 14 L86 32 L78 42 C104 54 106 96 76 112 L44 112 C14 96 16 54 42 42 L34 32 Z'), corte('M32 60 L88 60 M28 78 L92 78 M40 27 L80 27', 6)], x, y + 1, 42, { tinta: 1.5, beira: 0 }); },
    // Perigo: escada de urucum entre dois serrotes de tinta. Os degraus engrossam até fechar
    faixa({ k }, f) {
      k.save();
      for (const [a, b, c, d] of f.trechos) { k.fillStyle = I; const passo = 18;
        if (f.deitada) for (let x = a; x < c; x += passo) for (const [y, v] of [[b, -11], [d, 11]]) { k.beginPath(); k.moveTo(x, y); k.lineTo(x + passo / 2, y + v); k.lineTo(x + passo, y); k.fill(); }
        else for (let y = b; y < d; y += passo) for (const [x, v] of [[a, -11], [c, 11]]) { k.beginPath(); k.moveTo(x, y); k.lineTo(x + v, y + passo / 2); k.lineTo(x, y + passo); k.fill(); } }
      M.traçaFaixa(k, f, 2.5); k.fillStyle = I; k.fill(); M.traçaFaixa(k, f, 0); k.fillStyle = J; k.fill();
      const degraus = (alvo, esp, passo) => { k.save(); M.traçaFaixa(k, alvo, 0); k.clip(); k.fillStyle = C.urucum; if (f.deitada) for (let x = 0; x < W; x += passo) k.fillRect(x, 0, esp, H); else for (let y = 0; y < H; y += passo) k.fillRect(0, y, W, esp); k.restore(); };
      degraus(f, 7, 12); degraus(f.corre ? f : M.parteCheia(f), 10.5, 12);
      M.traçaFaixa(k, f, 0); k.clip();
      if (!f.corre) M.setas(f, (x, y, ang, meia) => { M.chevron(k, x, y, ang, meia, 20); k.lineJoin = 'miter'; k.strokeStyle = J; k.lineWidth = 7; k.stroke(); k.fillStyle = I; k.fill(); });
      k.restore();
    },
    pegada({ k, pal }, x, y, p) {
      if (p.isBond) M.figura(k, 'laco2', [{ d: M.FORMAS.LACO, c: C.anil }], x, y, 36, { tinta: 5, beira: 4, corBeira: pal.papel });
      else M.figura(k, 'pe2', [m(M.FORMAS.PE), ...M.FORMAS.DEDOS.map(([a, b, r]) => m(circulo(a, b, r))), { d: circulo(58, 60, 9), c: J, dentro: true }], x, y, 34, { tinta: 1.5, beira: 7, forca: 0.5 });
      M.rotulo(k, p.isBond ? 'Laço' : `Pegada: ${p.name}`, x, y - 24, p.isBond ? { cor: J, fundo: C.anil } : {});
    },
    marca({ k }, x, y, p) {
      const R = 27, fora = R + 29 * (1 - p);
      k.strokeStyle = J; k.lineWidth = 8; k.beginPath(); k.arc(x, y, fora, 0, 7); k.stroke(); k.strokeStyle = I; k.lineWidth = 4; k.stroke();
      k.fillStyle = I; k.beginPath(); k.arc(x, y, R + 2, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, y, R - 1, 0, 7); k.fill();
      k.strokeStyle = C.urucum; for (const r of [22, 13, 4]) { k.lineWidth = 5.5 + 3.6 * p; k.beginPath(); k.arc(x, y, r, 0, 7); k.stroke(); }
      M.figura(k, 'neblina-marca2', figuras['visagem-da-neblina'], x, y, Math.max(16, Math.round(40 * p)), { tinta: 5, beira: 0, papel: J });
    },
    visagem(E, e, x, y, tam, vira) {
      const { k, pal } = E, fig = figuras[e.enemyId] ?? figuras['vulto-da-capoeira'], clara = e.enemyId === 'visagem-da-neblina' || e.enemyId === 'assombro-do-brejo';
      if (e.isFading) { const s = tam / 120, p = M.entalha(fig[0].d, 7, 1); k.save(); k.translate(x - tam / 2, y - tam / 2); k.scale(s, s); k.strokeStyle = I; k.lineWidth = 5; k.setLineDash([7, 9]); k.stroke(p); k.restore(); return; }
      M.figura(k, `2|${e.enemyId}`, fig, x + (e.isWarning ? 1.5 : 0), y, tam, this.jeito(pal, { vira, ...(clara ? { tinta: 4.6, beira: 4.4 } : {}), ...(e.isBoss ? { tinta: 1.6, beira: 8 } : {}) }));
      if (e.isSlowed) { k.lineCap = 'round'; const m2 = tam * 0.52, v = y + tam / 2; for (const dy of [-10, -2]) { k.beginPath(); k.moveTo(x - m2, v + dy); for (let i = 0; i < 4; i += 1) k.quadraticCurveTo(x - m2 + (i + 0.5) * (m2 / 2), v + dy + (i % 2 ? 6 : -6), x - m2 + (i + 1) * (m2 / 2), v + dy); for (const [cor, l] of [[pal.papel, 9], [I, 6], [J, 2.4]]) { k.strokeStyle = cor; k.lineWidth = l; k.stroke(); } } }
      if (e.isBurning) M.figura(k, 'brasa2', [m('M10 110 L18 70 L34 90 L44 44 L60 84 L76 36 L86 88 L104 66 L110 110 Z'), { d: 'M34 106 L46 80 L60 100 L74 76 L88 106 Z', c: J, dentro: true }], x, y + tam / 2 - 6, 34, { tinta: 1.5, beira: 6 });
    },
    golpe({ k }, x, y, g) { const px = g.isSpecial ? 40 : g.isExtra ? 24 : 34, vaza = (l) => ({ ...l, c: l.c === I ? J : I }); M.figura(k, `g2|${g.isSpecial ? 'especial' : g.ownerId}`, (g.isSpecial ? golpes.especial : golpes[g.ownerId] ?? golpes.saci).map(vaza), x, y, px, { tinta: 7, beira: 0, forca: 0.8 }); },
    pe({ k, pal }, x, y) { for (const [cor, a, b] of [[I, 36, 15], [pal.eu, 33, 12.6], [I, 27, 9], [pal.eu, 24.5, 7.4]]) { k.fillStyle = cor; k.beginPath(); k.ellipse(x, y - 1, a, b, 0, 0, 7); k.fill(); } },
    // Recorte de papel de outra cor, com fio de tinta em volta: só quem está em campo tem
    personagem({ k, pal }, id, x, y, tam) { const fig = figuras[id] ?? figuras.saci; M.figura(k, `2r|${id}`, fig, x, y, tam, { ...JEITO, tinta: 13, beira: 5, corBeira: I, corTinta: pal.eu, papel: pal.eu }); },
    mula({ k, pal }, x, y, tam, mu) { M.figura(k, '2|mula', figuras.mula, x, y, tam, this.jeito(pal, { tinta: 2.4, beira: 9, corBeira: J, papel: J, passo: 5, vira: mu.isHorizontal ? mu.direction : 1, gira: mu.isHorizontal ? 0 : 38 * mu.direction })); },
    // Faixas de tinta cheia, letra vazada
    painel({ k, q }) {
      const n = (v) => String(Math.round(v)), t = (s, x, y, alinha = 'left', fonte = F.texto(14)) => M.texto(k, s, x, y, { fonte, alinha, cor: J, larg: 0 });
      const barra = (x, y, l, a, p, cor) => { k.fillStyle = J; k.fillRect(x - 2, y - 2, l + 4, a + 4); k.fillStyle = I; k.fillRect(x, y, l, a); k.fillStyle = J; k.fillRect(x + 1, y + 1, l - 2, a - 2); k.fillStyle = cor; k.fillRect(x + 1, y + 1, Math.round((l - 2) * Math.max(0, Math.min(1, p))), a - 2); };
      const min = Math.ceil(q.secondsLeft), tempo = min >= 60 ? `${Math.floor(min / 60)}min ${String(min % 60).padStart(2, '0')}s` : `${min}s`;
      k.fillStyle = I; k.fillRect(0, 0, W, FAIXA); k.fillStyle = J; k.fillRect(0, FAIXA - 4, W, 1.5);
      M.figura(k, 'vida2', [{ d: M.FORMAS.CORACAO, c: C.urucum }], 24, 20, 25, { tinta: 7, beira: 0, corTinta: J });
      t(`Vida ${n(q.hp)} / ${n(q.maxHp)}`, 44, 16); barra(46, 22, 186, 12, q.hpFraction, C.urucum); t(q.specialReadiness >= 1 ? 'Espaço: golpe especial pronto' : 'Golpe especial', 260, 16); barra(262, 22, 196, 12, q.specialReadiness, I);
      t(`Falta ${tempo}`, 640, 27, 'center', F.titulo(16)); t(`Bolsa: ${q.lootCount} · Rastros: ${q.trailCount}`, W - 12, 26, 'right');
      if (q.team.length < 2) return;
      const y = H - FAIXA; k.fillStyle = I; k.fillRect(0, y, W, FAIXA); k.fillStyle = J; k.fillRect(0, y + 2.5, W, 1.5);
      q.team.forEach((c, i) => {
        const x = 12 + i * 236; k.globalAlpha = c.isDown ? 0.45 : 1; if (c.isActive) { k.strokeStyle = J; k.lineWidth = 2.5; k.strokeRect(x - 5, y + 7, 230, FAIXA - 11); }
        k.fillStyle = J; k.fillRect(x, y + 11, 56, 28); M.texto(k, c.key, x + 11, y + 31, { fonte: F.titulo(15), larg: 0 }); M.figura(k, `2|${c.encantadoId}`, figuras[c.encantadoId], x + 38, y + 25, 28, { ...JEITO, beira: 0 });
        t(c.isDown ? `${c.name} (caiu)` : c.name, x + 62, y + 21); barra(x + 64, y + 26, 154, 6, c.hpFraction, C.urucum); k.fillStyle = J; k.fillRect(x + 64, y + 36, Math.round(154 * c.specialReadiness), 2); k.globalAlpha = 1;
      });
      const x = 12 + q.team.length * 236; t(q.swapReadiness >= 1 ? 'Troca pronta' : 'Troca', x, y + 21); barra(x + 2, y + 26, Math.min(260, W - x - 16), 9, q.swapReadiness, I);
    },
    desenhaFigura(k, id, x, y, px, vira = 1, pal = { papel: C.papel['mata-atlantica'] }) { M.figura(k, `2|${id}`, figuras[id], x, y, px, this.jeito(pal, { vira, ...(id === 'visagem-da-neblina' || id === 'assombro-do-brejo' ? { tinta: 4.6, beira: 4.4 } : id === 'mula' ? { tinta: 2.4 } : {}) })); },
  };
  M.registra(2, estilo);
})();
