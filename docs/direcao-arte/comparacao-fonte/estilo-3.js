/*
 * VERSÃO 3: cordel com cor chapada.
 * A figura é uma matriz de tinta com UMA chapa de cor por cima, um pouco fora de registro, e cortes de goiva.
 * A cor da criatura sai do gorro, do cabelo, da água, da folha ou do fogo, e nunca da pele.
 * A pele aparece no tom do jogo de hoje, com sombra em corte de goiva. Rosto de gente nunca é preto chapado com boca clara.
 */
(() => {
  const M = window.MOTOR, { C, T, W, H, FAIXA, goiva, folha, circulo, F } = M;
  const J = C.jornal, I = C.tinta;
  const m = (d, w) => ({ d, c: I, w });                       // matriz de tinta: faz a silhueta
  const corte = (d, w) => ({ d, c: J, w, dentro: true });      // corte claro, de 2 px ou mais no mapa
  const traco = (d, w) => ({ d, c: I, w, dentro: true });      // tinta por cima da cor
  const liso = (l) => ({ ...l, forca: 0 });                   // olho e miolo não levam faceta: a 53 px viram losango
  const olho = (x, y, r = 4.6) => liso(corte(circulo(x, y, r)));
  // Peça de pele: tom chapado com fio de tinta em volta, para o braço não sumir no corpo
  const peca = (d, c) => [{ d, c }, { d, c: I, w: 5, dentro: true }, { d, c, dentro: true }];
  // Rosto: olho amendoado pequeno, sobrancelha e boca em tinta
  const rosto = (xa, xb, y) => [...[xa, xb].flatMap((x) => [liso(corte(`M${x - 5} ${y} Q${x} ${y - 5.6} ${x + 5} ${y} Q${x} ${y + 4.4} ${x - 5} ${y} Z`)), liso(traco(circulo(x + 1, y - 0.3, 2.5)))]), traco(`M${xa - 5} ${y - 7} L${xa + 5} ${y - 8} M${xb - 4} ${y - 8} L${xb + 5} ${y - 7}`, 3), traco(`M${xa + 1} ${y + 11} Q${(xa + xb) / 2 + 1} ${y + 15} ${xb - 1} ${y + 10}`, 3.4)];

  // ------------------------------------------------------------------ figuras, na prancha de 120
  const figuras = {
    saci: (() => { const c = C.saci, p = C.pele.saci, chapa = (d) => ({ d, c }); return [
      ...peca('M54 88 L76 88 L73 107 L92 110 L92 119 L52 119 Z', p), ...peca('M50 62 L26 72 L30 96 L44 93 L41 80 L55 76 Z', p),
      ...peca('M46 60 L82 60 L85 92 L43 92 Z', p), ...peca('M76 62 L94 54 L102 34 L113 38 L107 64 L82 78 Z', p),
      traco(goiva(46, 64, 64, 66, 6)), traco(goiva(45, 72, 60, 73, 5)), traco(goiva(54, 112, 72, 113, 5)),
      chapa('M44 80 L83 80 L86 97 L41 97 Z'), traco('M43 80 L84 80', 4), traco(goiva(54, 98, 55, 84, 6)),
      ...peca(circulo(65, 42, 20), p), traco(goiva(46, 50, 57, 56, 6)), ...rosto(65, 79, 43),
      chapa('M44 35 C37 34 25 39 17 52 L4 45 C8 20 32 2 62 3 C82 4 92 18 89 33 C74 25 57 27 44 35 Z'), traco('M44 35 C57 27 74 25 89 33', 4.5),
      traco(goiva(22, 30, 52, 14, 6)), traco(goiva(46, 28, 78, 18, 5)),
      { d: 'M20 106 C34 94 50 98 54 103 M78 103 C92 96 104 100 104 108 C102 118 72 126 38 118', c: J, w: 6 },
    ]; })(),
    curupira: (() => { const c = C.curupira, p = C.pele.curupira; return [
      ...peca('M44 90 L60 90 L58 119 L16 119 L13 108 L42 104 Z', p), ...peca('M74 90 L90 90 L92 119 L62 119 L60 108 L74 104 Z', p),
      ...peca('M50 68 L22 80 L27 93 L56 84 Z', p), ...peca('M84 68 L110 58 L115 71 L88 84 Z', p), ...peca('M48 66 L88 66 L92 96 L44 96 Z', p),
      traco(goiva(47, 72, 64, 73, 6)), traco('M22 110 L22 118 M30 110 L30 118 M69 111 L69 118', 3.4), // dedos na ponta de trás
      { d: 'M36 60 L14 54 L28 45 L10 30 L36 31 L30 6 L52 20 L64 -4 L76 18 L96 4 L95 27 L116 30 L103 43 L104 58 Z', c },
      traco(goiva(44, 47, 24, 35, 7)), traco(goiva(52, 31, 42, 14, 7)), traco(goiva(66, 26, 64, 6, 7)), traco(goiva(83, 29, 90, 12, 7)), traco(goiva(97, 43, 110, 33, 6)),
      ...peca(circulo(70, 49, 20), p), traco(goiva(51, 56, 62, 63, 6)), ...rosto(70, 84, 49),
      ...[[50, 78, 104], [63, 80, 93], [76, 80, 86], [88, 78, 76]].flatMap(([x, y, g]) => [{ d: folha(x, y, g, 23, 10), c: I, w: 5, dentro: true }, { d: folha(x, y, g, 23, 10), c, dentro: true }]), traco('M45 79 L91 79', 5),
    ]; })(),
    iara: (() => { const c = C.iara, p = C.pele.iara, chapa = (d) => ({ d, c }); return [
      m('M44 34 C38 8 56 0 72 2 C94 4 98 24 90 44 L84 58 L52 62 C48 80 42 92 20 94 C34 78 32 54 44 34 Z'),
      corte(goiva(52, 14, 42, 36, 6)), corte(goiva(42, 48, 32, 82, 7)),
      ...peca('M55 62 L36 75 L42 87 L60 77 Z', p), ...peca('M54 56 L82 56 L84 82 L48 82 Z', p), ...peca('M78 60 L98 68 L106 50 L116 55 L105 83 L80 75 Z', p),
      chapa('M48 78 L85 78 C96 100 74 114 52 108 C40 106 34 100 29 95 L8 110 L9 74 L31 84 C42 92 52 92 48 78 Z'), traco('M48 78 L85 78', 4),
      chapa('M52 64 L84 64 L85 74 L50 74 Z'),
      { d: 'M8 117 Q20 108 34 116 T62 116 T90 116 T114 114', c: J, w: 6 },
      ...peca('M55 40 C55 24 68 20 80 22 C92 24 94 36 91 46 C88 58 76 62 68 58 C58 54 55 48 55 40 Z', p), traco('M54 40 C60 24 80 20 92 32 L93 22 L70 12 L52 22 Z'), corte('M60 26 Q74 16 88 22', 4), ...rosto(68, 82, 40),
      liso(corte(circulo(50, 21, 7.5))), liso(traco(circulo(50, 21, 2.6))),
      traco('M56 88 Q66 95 78 87', 5), traco('M50 100 Q60 105 71 99', 5), traco(goiva(12, 92, 30, 91, 6)),
    ]; })(),
    caipora: (() => { const c = C.caipora, p = C.pele.caipora, f = (...a) => ({ d: folha(...a), c }); return [
      { d: 'M18 98 L34 98 L30 119 L15 119 Z', c: I }, { d: 'M42 100 L56 100 L59 119 L46 119 Z', c: I }, { d: 'M70 100 L84 100 L81 119 L68 119 Z', c: I }, { d: 'M90 96 L103 96 L108 118 L95 119 Z', c: I },
      { d: 'M8 90 C8 72 34 66 60 67 C84 65 98 69 104 79 L123 90 L120 100 L102 103 C88 110 24 111 12 103 Z', c: I },
      { d: 'M88 73 L95 57 L105 77 Z', c: I }, { d: 'M14 80 L2 68 L22 72 L18 60 L36 69 Z', c: I },
      m('M97 2 L99 72', 6), { d: 'M89 10 L97 -16 L107 9 Z', c: J },
      corte('M82 68 C94 77 92 97 82 109 L69 110 C80 97 82 80 71 68 Z'), olho(107, 87, 4), corte(goiva(14, 96, 44, 94, 7)),
      ...peca('M38 50 L68 50 L74 78 Q52 86 32 78 Z', p), ...peca('M62 52 L94 40 L100 51 L68 68 Z', p), traco(goiva(38, 58, 54, 61, 6)),
      ...[[40, 68, 116], [53, 69, 92], [66, 68, 68]].flatMap(([x, y, g]) => [{ d: folha(x, y, g, 21, 9), c: I, w: 5, dentro: true }, { d: folha(x, y, g, 21, 9), c, dentro: true }]),
      ...peca(circulo(54, 36, 20), p), traco(goiva(35, 43, 46, 50, 6)), ...rosto(54, 68, 38),
      // Chapéu de folhas caídas e largas: para não parecer cocar nem coroa
      ...[[43, 27, 156, 30, 15], [42, 22, -168, 33, 15], [48, 18, -122, 28, 15], [59, 17, -62, 28, 15], [65, 20, -14, 30, 15]].flatMap((a) => [f(...a), { d: folha(...a), c: I, w: 4, dentro: true }, { ...f(...a), dentro: true }]),
      ...[[43, 27, 156, 26], [42, 22, -168, 29], [48, 18, -122, 24], [59, 17, -62, 24], [65, 20, -14, 26]].map(([x, y, g, l]) => traco(goiva(x, y, x + l * Math.cos((g * Math.PI) / 180), y + l * Math.sin((g * Math.PI) / 180), 4.5))),
    ]; })(),
    boitata: (() => { const c = C.boitata; return [
      { d: 'M20 114 L-6 108 L4 96 L-6 80 L14 86 L22 72 L32 96 Z', c },
      { d: 'M16 104 C22 82 38 82 46 98 C54 114 70 112 72 92 C74 74 56 68 62 52 C66 42 76 38 84 38', c, w: 23 },
      { d: 'M36 78 L34 58 L52 78 Z M58 66 L38 56 L58 46 Z', c },
      { d: 'M92 24 C80 24 72 14 54 18 C62 10 58 2 48 -4 C66 -6 76 0 82 6 C82 -4 80 -12 88 -20 C92 -6 102 0 104 12 L108 26 Z', c },
      { d: 'M70 40 C70 22 90 16 106 22 C122 28 126 42 116 50 C102 60 72 58 70 40 Z', c },
      traco('M114 50 L126 56 M114 50 L126 44', 5),
      traco('M28 78 L30 96', 5), traco('M46 84 L36 104', 5), traco('M60 98 L62 118', 5), traco('M62 86 L84 90', 5), traco('M54 68 L74 62', 5),
      liso(corte(circulo(90, 34, 8))), liso(corte(circulo(108, 36, 7.5))), liso(traco(circulo(93, 35, 4.2))), liso(traco(circulo(110, 37, 4))),
      traco('M80 49 Q96 54 114 47', 4),
    ]; })(),
    'visagem-da-neblina': (() => { const c = C.neblina; return [
      { d: 'M64 5 C94 5 104 31 101 58 C99 78 106 93 117 103 C103 102 94 104 88 117 C79 104 71 104 62 117 C54 104 45 104 35 115 C28 104 18 102 3 107 C17 93 23 78 24 57 C22 29 36 5 64 5 Z', c },
      traco(goiva(24, 50, 46, 53, 7)), traco(goiva(23, 65, 41, 67, 7)), traco(goiva(20, 80, 46, 81, 7)), traco(goiva(14, 95, 34, 94, 6)),
      liso(traco(circulo(67, 45, 7, 11.5))), liso(traco(circulo(90, 45, 6.5, 11.5))), liso(traco(circulo(79, 74, 6, 8.5))),
    ]; })(),
    'vulto-da-capoeira': (() => { const c = C.vulto; return [
      { d: 'M12 118 C10 98 14 82 24 70 L10 56 L32 56 L26 34 L46 42 C52 18 78 8 96 22 C112 34 112 56 100 68 C108 84 108 102 106 118 Z', c },
      { d: 'M28 72 C14 82 4 96 2 114 L12 108 L18 117 L25 106 C28 96 34 88 42 82 Z', c },
      { d: 'M88 70 C104 76 116 92 120 112 L109 107 L104 118 L97 107 C92 98 84 90 74 88 Z', c },
      traco('M30 82 C24 90 22 98 22 108 M84 84 C94 92 98 98 98 110', 4.5),
      traco(goiva(44, 118, 48, 84, 8)), traco(goiva(60, 118, 60, 92, 8)), traco(goiva(76, 118, 74, 98, 7)),
      traco(goiva(42, 56, 54, 40, 6)), traco(goiva(40, 68, 56, 60, 6)),
      traco('M62 36 L82 47 L64 51 Z'), traco('M108 38 L92 47 L106 52 Z'),
      traco('M70 63 L79 67 L87 62 L96 66', 4.5),
    ]; })(),
    'assombro-do-brejo': (() => { const c = C.assombro; return [
      m('M14 104 L7 52', 4.5), m('M108 104 L115 60', 4.5), m('M6 34 L6 24 M116 42 L117 32', 3.5), m(circulo(6, 44, 5.5, 12)), m(circulo(116, 52, 5.5, 12)),
      { d: 'M3 117 C3 103 14 98 18 84 C24 52 42 34 64 34 C90 34 106 58 106 84 C107 98 119 103 117 117 Z', c },
      liso(corte(circulo(62, 64, 12.5))), liso(corte(circulo(90, 64, 12))), liso(traco(circulo(66, 66, 6))), liso(traco(circulo(93, 66, 6))),
      traco('M55 91 Q65 82 75 90 T95 88', 5.5),
      traco(goiva(22, 117, 30, 92, 9)), traco(goiva(42, 117, 44, 102, 8)), traco(goiva(34, 64, 48, 50, 6)),
    ]; })(),
    'corpo-seco': (() => { const c = C.corpoSeco, o = (d, w) => ({ d, c, w }); return [
      o('M55 96 L48 114 M78 96 L86 114', 9), o('M48 114 L34 119 M48 114 L56 119 M86 114 L100 119 M86 114 L78 119', 5),
      o('M50 62 L27 56 L17 32', 8), o('M17 32 L4 24 M17 32 L14 14 M17 32 L29 18', 5),
      o('M84 62 L103 72 L112 52', 8), o('M112 52 L102 38 M112 52 L117 34 M112 52 L125 45', 5),
      o('M47 56 L87 56 L83 84 L92 104 L78 96 L73 107 L66 96 L58 107 L54 96 L42 104 L51 84 Z'),
      o('M37 26 C37 6 52 -2 67 -2 C84 -2 97 8 95 28 C95 38 89 42 84 45 L83 55 L52 55 L52 46 C43 44 37 38 37 26 Z'),
      liso(traco(circulo(57, 26, 7.5, 8.5))), liso(traco(circulo(79, 26, 7.5, 8.5))), traco('M68 33 L63 42 L73 42 Z'),
      traco('M60 47 L60 55 M68 47 L68 55 M76 47 L76 55', 3), traco(goiva(74, -2, 68, 12, 5)), traco(goiva(40, 16, 48, 12, 4)),
      traco(goiva(46, 66, 64, 67, 6)), traco(goiva(88, 66, 71, 67, 6)), traco(goiva(47, 77, 64, 77, 6)), traco(goiva(86, 77, 71, 77, 6)), traco(goiva(50, 88, 64, 87, 5)), traco(goiva(84, 88, 71, 87, 5)),
    ]; })(),
    mula: (() => { const c = C.urucum, pelo = (d) => peca(d, C.pelo); return [
      { d: 'M24 50 C12 54 6 50 -6 58 C-4 48 -8 42 -16 38 C-4 36 0 30 -2 20 C10 24 18 30 30 42 Z', c },
      ...pelo('M20 56 L8 76 L-8 92 L0 102 L18 88 L36 76 Z'), ...pelo('M32 68 L26 88 L37 108 L47 103 L39 88 L50 76 Z'),
      ...pelo('M90 62 L112 70 L128 88 L120 96 L106 84 L82 78 Z'), ...pelo('M76 70 L88 88 L82 110 L72 107 L76 90 L62 78 Z'),
      ...pelo('M20 50 C28 38 48 40 62 42 C76 42 88 36 96 24 L116 34 C113 50 105 62 96 70 C84 78 66 74 54 74 C40 80 22 76 18 64 Z'),
      { d: 'M98 32 C84 26 90 16 78 6 C92 8 98 0 92 -14 C106 -8 110 0 111 8 C117 2 116 -8 127 -14 C125 0 134 8 130 20 C128 32 120 38 110 38 Z', c },
      { d: 'M106 30 C98 24 102 16 99 8 C108 14 109 14 111 18 C115 12 117 8 122 4 C120 14 124 20 120 28 C116 34 110 34 106 30 Z', c: J, dentro: true },
      traco(goiva(26, 56, 50, 54, 6)), traco(goiva(84, 52, 64, 56, 6)), traco(goiva(40, 68, 60, 67, 5)), traco(goiva(100, 40, 94, 58, 6)), 
      corte('M-6 94 L-1 101', 6), corte('M36 106 L47 101', 6), corte('M120 95 L127 88', 6), corte('M72 105 L82 108', 6),
    ]; })(),
  };
  // O jeito desta versão: contorno de tinta com faceta, beira de papel jornal
  const JEITO = { tinta: 4.4, beira: 4.4, passo: 7, forca: 1 };

  // ------------------------------------------------------------------ golpes: papel e tinta, com a cor de quem bate no miolo
  const golpes = {
    saci: [{ d: 'M60 60 C48 36 66 12 96 20 C80 26 74 40 78 56 C104 50 118 74 104 100 C100 82 86 74 72 78 C62 104 34 106 20 84 C38 88 50 80 54 66 Z', c: J }, { d: circulo(66, 62, 9), c: C.saci, dentro: true }],
    curupira: [{ d: 'M24 14 C82 10 116 52 98 110 C94 72 68 44 24 14 Z', c: J }, { d: 'M50 26 C82 34 98 60 97 88 C88 62 74 42 50 26 Z', c: C.curupira, dentro: true }],
    iara: [{ d: 'M108 60 C84 24 18 24 14 60 C18 96 84 96 108 60 Z', c: J }, { d: 'M82 60 C68 44 34 42 32 60 C34 78 68 76 82 60 Z', c: C.iara, dentro: true }],
    caipora: [{ d: 'M14 62 C16 38 48 32 72 36 C88 38 96 48 98 54 L114 66 L110 78 L94 82 C76 92 24 90 14 62 Z', c: J }, { d: 'M26 82 L18 104 L30 104 L40 84 Z', c: J }, { d: 'M74 84 L88 104 L100 100 L88 80 Z', c: J }, { d: 'M72 40 L80 20 L90 42 Z', c: J },
      traco('M68 36 C78 50 78 74 68 88 L56 89 C66 74 66 50 56 35 Z'), { d: circulo(94, 60, 5.5), c: I, dentro: true }],
    boitata: [{ d: 'M112 60 C104 92 66 96 48 82 L10 92 L30 70 L4 60 L30 50 L10 28 L48 38 C66 24 104 28 112 60 Z', c: J }, { d: 'M98 60 C90 78 70 80 58 70 L38 62 L58 50 C70 40 90 42 98 60 Z', c: C.boitata, dentro: true }],
    especial: [{ d: 'M116 60 C104 98 74 94 60 84 L46 106 L42 82 L14 98 L24 74 L-4 62 L24 48 L12 24 L42 38 L48 12 L62 36 C78 26 106 26 116 60 Z', c: J }, { d: 'M100 60 C90 80 72 78 60 70 L44 78 L44 64 L26 60 L46 52 L46 38 L62 50 C76 40 92 44 100 60 Z', c: C.boitata, dentro: true }],
  };

  const estilo = {
    ...M.base, id: 3, titulo: 'Cordel com cor chapada', figuras, golpes, JEITO,
    paleta(bioma, hora) {
      const papel = C.papelDe(bioma, hora), noite = hora === 'noite';
      return { papel, noite, eu: C.euDe(bioma), mata: C.tom(papel, noite ? 0.26 : 0.36, noite ? 1.1 : 1.05), folha: C.tom(papel, noite ? 0.35 : 0.49, 1), trilha: C.mistura(papel, J, noite ? 0.62 : 0.45), agua: noite ? C.aguaNoite : C.agua };
    },
    // Papel com fibra, trilha de papel mais claro e tufos de goiva
    chao(k, mapa, pal, larg, alt) {
      k.fillStyle = pal.papel; k.fillRect(0, 0, larg, alt); M.fibra(k, larg, alt, pal.papel);
      const { casas, beiras } = M.regiao(mapa, ':', 5);
      k.fillStyle = pal.trilha; for (const c of casas) { M.poligono(k, c.pontos); k.fill(); }
      const r = M.sorteio('tufos'), escuro = C.rala(pal.papel);
      k.strokeStyle = escuro; k.lineWidth = 2.2;
      for (const b of beiras) { k.beginPath(); b.pontos.forEach(([x, y], i) => (i % 3 === 2 ? k.moveTo(x, y) : k.lineTo(x, y))); k.stroke(); }
      k.fillStyle = escuro;
      mapa.linhas.forEach((linha, y) => [...linha].forEach((l, x) => {
        if (l !== '.' || r() > 0.3) return; const a = x * T + 8 + r() * 30, b = y * T + 18 + r() * 24;
        for (const [u, v] of [[-7, -7], [0, -11], [7, -7]]) k.fill(new Path2D(goiva(a + u * 0.35, b, a + u, b + v, 3)));
      }));
    },
    cenario(k, mapa, pal) {
      const agua = M.regiao(mapa, '~', 3), mata = M.regiao(mapa, 'T', 2), r = M.sorteio('mata');
      k.fillStyle = pal.agua; for (const c of agua.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px + 4, c.py + 4, T - 8, T - 8); }
      k.lineCap = 'butt';
      for (const c of agua.casas) for (const [u, v, w] of [[6, 14, 26], [20, 28, 24], [4, 41, 20]]) { // ondas de goiva
        const a = c.px + u + r() * 5, b = c.py + v; k.fillStyle = C.mistura(pal.agua, J, 0.74);
        k.beginPath(); k.moveTo(a, b); k.quadraticCurveTo(a + w * 0.25, b - 6, a + w * 0.5, b - 1); k.quadraticCurveTo(a + w * 0.75, b + 4, a + w, b - 2); k.quadraticCurveTo(a + w * 0.75, b + 1, a + w * 0.5, b + 2.4); k.quadraticCurveTo(a + w * 0.25, b - 2, a, b); k.fill();
      }
      k.lineJoin = 'round';
      for (const [cor, l] of [[I, 5]]) { k.strokeStyle = cor; k.lineWidth = l; for (const b of agua.beiras) { k.beginPath(); b.pontos.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); } }
      // Mata: o quadrado inteiro que barra é verde fechado, com beira de tinta. A copa é uma chapa clara com escamas de folha
      k.fillStyle = pal.mata; for (const c of mata.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px, c.py, T, T); }
      for (const c of mata.casas) {
        const x = c.px + 24, y = c.py + 23, gomos = 9, giro = r() * 0.6;
        k.beginPath();
        for (let i = 0; i <= gomos; i += 1) { const a = giro + (i * 2 * Math.PI) / gomos, b = a - Math.PI / gomos; if (i === 0) k.moveTo(x + 18 * Math.cos(a), y + 18 * Math.sin(a)); else k.quadraticCurveTo(x + 27 * Math.cos(b), y + 27 * Math.sin(b), x + 18 * Math.cos(a), y + 18 * Math.sin(a)); }
        k.fillStyle = pal.folha; k.fill(); k.strokeStyle = pal.mata;
        k.lineWidth = 2.4; k.lineCap = 'round';
        for (const [u, v] of [[-9, -9], [4, -11], [-14, 2], [-2, 0], [10, 0], [-7, 11], [6, 11]]) { k.beginPath(); k.arc(x + u, y + v - 2, 5, 0.35, Math.PI - 0.35); k.stroke(); }
      }
      k.strokeStyle = I; k.lineCap = 'butt'; k.lineWidth = 5; for (const b of mata.beiras) { k.beginPath(); b.pontos.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); }
    },
    lama({ k, pal }, x, y, r, uid) {
      const c = M.carimbo(`lama3|${uid % 4}|${Math.round(r)}|${pal.papel}`, 2 * r + 20, 2 * r + 20, (n) => {
        n.translate(r + 10, r + 10); const s = M.sorteio(`lama${uid % 4}`), pontos = [];
        for (let i = 0; i < 22; i += 1) { const a = (i * 2 * Math.PI) / 22, d = r * (0.9 + 0.14 * s()); pontos.push([d * Math.cos(a), d * Math.sin(a)]); }
        M.poligono(n, pontos); n.closePath(); n.fillStyle = C.lama; n.fill(); n.strokeStyle = I; n.lineWidth = 4; n.stroke(); n.clip();
        n.fillStyle = C.mistura(C.lama, J, 0.35); // rachas: a poça se lê pelo desenho, e não só pela cor
        for (const [a, b, u, v, w] of [[-34, -16, -4, -22, 5], [8, -30, 34, -20, 5], [-20, 6, 18, 2, 6], [-38, 20, -10, 26, 5], [10, 26, 34, 18, 5]]) n.fill(new Path2D(goiva(a, b, u, v, w)));
      });
      k.drawImage(c, Math.round(x - r - 10), Math.round(y - r - 10));
    },
    // Prêmio é redondo: roda de raios para dentro, sem fundo vermelho nem ponta para fora
    roda({ k, pal }, x, y, R, s) {
      const c = M.carimbo(`roda3|${pal.papel}`, 2 * R + 12, 2 * R + 12, (n) => {
        n.translate(R + 6, R + 6); n.fillStyle = C.mistura(pal.papel, J, 0.72); n.beginPath(); n.arc(0, 0, R, 0, 7); n.fill();
        n.fillStyle = C.mistura(pal.papel, I, 0.5); for (let i = 0; i < 40; i += 1) { const a = (i * 2 * Math.PI) / 40, g = i % 2 ? 16 : 28; n.fill(new Path2D(goiva(Math.cos(a) * (R - 6), Math.sin(a) * (R - 6), Math.cos(a) * (R - 6 - g), Math.sin(a) * (R - 6 - g), 5))); }
        n.strokeStyle = I; n.lineWidth = 2.2; n.setLineDash([9, 6]); n.beginPath(); n.arc(0, 0, R - 1, 0, 7); n.stroke();
      });
      k.drawImage(c, Math.round(x - R - 6), Math.round(y - R - 6));
      if (s.progress > 0) for (const [cor, l] of [[I, 11], [J, 7], [C.folha, 5]]) { k.strokeStyle = cor; k.lineWidth = l; k.beginPath(); k.arc(x, y, R - 5, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * s.progress); k.stroke(); }
      M.figura(k, 'toco3', [{ d: 'M22 58 L98 58 L104 100 L118 116 L84 112 L60 118 L36 112 L2 116 L16 100 Z', c: '#7b5230' }, { d: circulo(60, 56, 40, 15), c: J, dentro: false }, traco(circulo(60, 56, 24, 8), 4), traco(goiva(34, 78, 34, 106, 7)), traco(goiva(62, 78, 62, 108, 7)), traco(goiva(88, 78, 88, 104, 7))], x, y + 14, 56, JEITO);
    },
    premio(E, x, y, tipo) {
      const { k } = E, b = y - 26;
      k.fillStyle = I; k.beginPath(); k.arc(x, b, 21, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, b, 18, 0, 7); k.fill();
      const jeito = { tinta: 5, beira: 0, forca: 0.6 };
      if (tipo === 'cura') M.figura(k, 'cura3', [{ d: M.FORMAS.CORACAO, c: C.folha }, corte(M.FORMAS.CRUZ)], x, b + 1, 27, jeito);
      else M.figura(k, 'bencao3', [{ d: 'M46 62 L26 116 L46 106 L56 116 L62 66 Z', c: C.anil }, { d: 'M74 62 L94 116 L74 106 L64 116 L58 66 Z', c: C.anil }, { d: 'M60 2 L74 28 L104 32 L82 54 L88 84 L60 70 L32 84 L38 54 L16 32 L46 28 Z', c: J }], x, b + 1, 29, jeito);
    },
    luzDaBotija({ k, pal }, x, y) { k.fillStyle = C.mistura(pal.papel, J, 0.4); for (let i = 0; i < 14; i += 1) { const a = (i * 2 * Math.PI) / 14; k.fill(new Path2D(goiva(x + 20 * Math.cos(a), y + 20 * Math.sin(a), x + (i % 2 ? 62 : 82) * Math.cos(a), y + (i % 2 ? 62 : 82) * Math.sin(a), 15))); } },
    botija({ k }, x, y) { k.fillStyle = I; k.beginPath(); k.arc(x, y, 31, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, y, 28, 0, 7); k.fill();
      M.figura(k, 'pote3', [{ d: 'M38 30 L82 30 L78 42 C104 54 106 96 76 112 L44 112 C14 96 16 54 42 42 Z', c: '#b5662f' }, { d: 'M36 14 L84 14 L86 32 L34 32 Z', c: C.boitata }, traco(goiva(30, 62, 90, 62, 7)), traco(goiva(30, 84, 88, 86, 7)), traco(circulo(60, 23, 6))], x, y + 1, 42, { tinta: 5, beira: 0 }); },
    // Perigo: fita riscada. O risco engrossa até fechar, então se lê sem cor. Dentes para fora
    faixa({ k }, f) {
      k.save(); M.traçaFaixa(k, f, 7); k.fillStyle = J; k.fill(); M.traçaFaixa(k, f, 5); k.fillStyle = I; k.fill();
      M.traçaFaixa(k, f, 0); k.fillStyle = M.trama(k, C.urucum, 13, 22, J); k.fill();
      const cheia = f.corre ? f : M.parteCheia(f); M.traçaFaixa(k, cheia, 0); k.fillStyle = M.trama(k, I, 2.4, 22, C.urucum); k.fill();
      M.traçaFaixa(k, f, 0); k.clip();
      if (!f.corre) M.setas(f, (x, y, ang, meia) => { M.chevron(k, x, y, ang, meia, 17); k.lineJoin = 'miter'; k.strokeStyle = I; k.lineWidth = 8; k.stroke(); k.fillStyle = J; k.fill(); });
      k.restore();
    },
    pegada({ k }, x, y, p) {
      if (p.isBond) M.figura(k, 'laco3', [{ d: M.FORMAS.LACO, c: C.anil }, corte(circulo(60, 58, 9))], x, y, 36, { tinta: 5, beira: 4 });
      else M.figura(k, 'pe3', [{ d: M.FORMAS.PE, c: J }, ...M.FORMAS.DEDOS.map(([a, b, r]) => ({ d: circulo(a, b, r), c: J }))], x, y, 32, { tinta: 6, beira: 0, forca: 0.5 });
      M.rotulo(k, p.isBond ? 'Laço' : `Pegada: ${p.name}`, x, y - 24, p.isBond ? { cor: J, fundo: C.anil } : {});
    },
    // Alvo com dentes: o miolo cresce até fechar o disco, e o aro de fora encosta nele
    marca({ k }, x, y, p) {
      const R = 27, fora = R + 29 * (1 - p);
      for (const [cor, l] of [[J, 9], [I, 6]]) { k.strokeStyle = cor; k.lineWidth = l; k.beginPath(); k.arc(x, y, fora, 0, 7); k.stroke(); }
      k.strokeStyle = J; k.lineWidth = 2; k.beginPath(); k.arc(x, y, fora, 0, 7); k.stroke();
      M.estrela(k, x, y, R + 8, R - 1, 14); k.fillStyle = I; k.fill(); k.fillStyle = C.urucum; k.beginPath(); k.arc(x, y, R - 2.5, 0, 7); k.fill();
      const vazio = (R - 7) * (1 - p); if (vazio > 1) { k.strokeStyle = J; k.lineWidth = 4; k.beginPath(); k.arc(x, y, 5 + vazio, 0, 7); k.stroke(); }
      M.figura(k, 'neblina-marca', figuras['visagem-da-neblina'], x, y, Math.max(16, Math.round(38 * p)), { ...JEITO, beira: 0 });
    },
    visagem(E, e, x, y, tam, vira) {
      const { k } = E, fig = figuras[e.enemyId] ?? figuras['vulto-da-capoeira'];
      if (e.isFading) { this.sumindo(E, e.enemyId, fig, x, y, tam, vira); return; }
      if (!e.isBoss) { k.fillStyle = C.mistura(E.pal.papel, I, 0.62); k.beginPath(); k.ellipse(x, y + tam / 2 - 2, tam * 0.42, 5, 0, 0, 7); k.fill(); }
      M.figura(k, `3|${e.enemyId}`, fig, x + (e.isWarning ? 1.5 : 0), y, tam, { ...JEITO, vira, ...(e.isBoss ? { tinta: 3.4, beira: 4 } : {}) });
      if (e.isSlowed) this.lenta(E, x, y + tam / 2, tam);
      if (e.isBurning) this.brasa(E, x, y + tam / 2);
    },
    // Neblina que some: só um contorno pontilhado. Quem manda é a marca
    sumindo({ k }, id, fig, x, y, tam, vira) {
      const s = tam / 120, p = M.entalha(fig[0].d, 7, 1); k.save(); k.translate(x - (tam / 2) * vira, y - tam / 2); k.scale(s * vira, s);
      k.strokeStyle = J; k.lineWidth = 9; k.stroke(p); k.strokeStyle = I; k.lineWidth = 5; k.setLineDash([10, 8]); k.stroke(p); k.restore();
    },
    // Lenta: água enrolada nos pés, em duas ondas. O corpo e o contorno não mudam
    lenta({ k }, x, y, tam) { k.lineCap = 'round'; k.lineJoin = 'round'; const m2 = tam * 0.52; for (const dy of [-9, -2]) { k.beginPath(); k.moveTo(x - m2, y + dy); for (let i = 0; i < 4; i += 1) k.quadraticCurveTo(x - m2 + (i + 0.5) * (m2 / 2), y + dy + (i % 2 ? 6 : -6), x - m2 + (i + 1) * (m2 / 2), y + dy); for (const [cor, l] of [[I, 7], ['#8fc1dd', 3.6]]) { k.strokeStyle = cor; k.lineWidth = l; k.stroke(); } } },
    brasa({ k }, x, y) { M.figura(k, 'brasa3', [{ d: 'M10 110 L18 70 L34 90 L44 44 L60 84 L76 36 L86 88 L104 66 L110 110 Z', c: C.boitata }], x, y - 6, 34, { tinta: 6, beira: 0 }); },
    golpe({ k }, x, y, g) { const px = g.isSpecial ? 40 : g.isExtra ? 24 : 34; M.figura(k, `g3|${g.isSpecial ? 'especial' : g.ownerId}`, g.isSpecial ? golpes.especial : golpes[g.ownerId] ?? golpes.saci, x, y, px, { tinta: 8, beira: 0, forca: 0.8 }); },
    // "Este sou eu": prato e recorte de papel de outra cor, com fio de tinta em volta, iguais para os cinco e só dela
    pe({ k, pal }, x, y) { for (const [cor, a, b] of [[J, 37, 15.8], [I, 35, 14.3], [pal.eu, 32, 11.8], [I, 26, 8.4], [pal.eu, 23.6, 6.8]]) { k.fillStyle = cor; k.beginPath(); k.ellipse(x, y - 1, a, b, 0, 0, 7); k.fill(); } },
    personagem({ k, pal }, id, x, y, tam) { const fig = figuras[id] ?? figuras.saci; M.figura(k, `3r|${id}`, fig, x, y, tam, { ...JEITO, tinta: 14, beira: 5, corBeira: I, corTinta: pal.eu }); M.figura(k, `3|${id}`, fig, x, y, tam, { ...JEITO, beira: 0 }); },
    mula(E, x, y, tam, mu) { M.figura(E.k, '3|mula', figuras.mula, x, y, tam, { ...JEITO, tinta: 3, beira: 3.4, passo: 5, vira: mu.isHorizontal ? mu.direction : 1, gira: mu.isHorizontal ? 0 : 38 * mu.direction }); },
    // Faixas de papel jornal, como os painéis da clareira
    painel({ k, q }) {
      const n = (v) => String(Math.round(v)), tira = (y, cima) => { k.fillStyle = J; k.fillRect(0, y, W, FAIXA); k.fillStyle = I; k.fillRect(0, cima ? y + FAIXA - 3 : y, W, 3); };
      const min = Math.ceil(q.secondsLeft), tempo = min >= 60 ? `${Math.floor(min / 60)}min ${String(min % 60).padStart(2, '0')}s` : `${min}s`;
      const t = (s, x, y, alinha = 'left', fonte = F.texto(14)) => M.texto(k, s, x, y, { fonte, alinha, larg: 0 });
      tira(0, true); M.figura(k, 'vida3', [{ d: M.FORMAS.CORACAO, c: C.urucum }], 24, 21, 27, { tinta: 7, beira: 0 });
      t(`Vida ${n(q.hp)} / ${n(q.maxHp)}`, 44, 17); M.barra(k, 46, 24, 186, 10, q.hpFraction, C.urucum);
      t(q.specialReadiness >= 1 ? 'Espaço: golpe especial pronto' : 'Golpe especial', 260, 17); M.barra(k, 262, 24, 196, 10, q.specialReadiness, C.anil);
      t(`Falta ${tempo}`, 640, 28, 'center', F.titulo(16)); t(`Bolsa: ${q.lootCount} · Rastros: ${q.trailCount}`, W - 12, 27, 'right');
      if (q.team.length > 1) this.comitiva({ k, q }, tira, t);
    },
    comitiva({ k, q }, tira, t) {
      const y = H - FAIXA; tira(y, false);
      q.team.forEach((c, i) => {
        const x = 12 + i * 236; k.globalAlpha = c.isDown ? 0.45 : 1;
        if (c.isActive) { k.strokeStyle = I; k.lineWidth = 3; k.strokeRect(x - 5, y + 7, 230, FAIXA - 11); }
        k.fillStyle = I; k.fillRect(x, y + 12, 20, 26); M.texto(k, c.key, x + 10, y + 31, { fonte: F.titulo(15), cor: J, larg: 0 });
        this.retrato({ k }, c.encantadoId, x + 40, y + 24);
        t(c.isDown ? `${c.name} (caiu)` : c.name, x + 60, y + 21); M.barra(k, x + 62, y + 26, 158, 5, c.hpFraction, C.urucum, { borda: 1.5 }); M.barra(k, x + 62, y + 35, 158, 2.5, c.specialReadiness, C.anil, { borda: 1 }); k.globalAlpha = 1;
      });
      const x = 12 + q.team.length * 236; t(q.swapReadiness >= 1 ? 'Troca pronta' : 'Troca', x, y + 21); M.barra(k, x + 2, y + 27, Math.min(260, W - x - 16), 7, q.swapReadiness, I);
    },
    retrato({ k }, id, x, y) { M.figura(k, `3|${id}`, figuras[id], x, y, 32, { ...JEITO, beira: 0 }); },
    desenhaFigura(k, id, x, y, px, vira = 1) { M.figura(k, `3|${id}`, figuras[id], x, y, px, { ...JEITO, vira, ...(id === 'mula' || id === 'corpo-seco' ? { tinta: 3.2, beira: 4 } : {}) }); },
  };
  M.registra(3, estilo);
})();
