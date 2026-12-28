/*
 * VERSÃO 4: cordel leve.
 * O cenário é entalhado no próprio tom do papel, sem tinta preta. A tinta fica só em quem se mexe e no que avisa.
 * As figuras são recortes de papel colado: cabeça grande, poucas peças, duas ou três cores chapadas e contorno redondo.
 * Aqui a pele aparece, com os mesmos tons do jogo de hoje.
 */
(() => {
  const M = window.MOTOR, { C, T, W, H, FAIXA, goiva, folha, circulo, F } = M;
  const J = C.jornal, I = C.tinta;
  const p = (d, c, w) => ({ d, c, w }), dentro = (d, c, w) => ({ d, c, w, dentro: true });
  // Olho de papel com pupila: a figura mostra para onde olha
  const olhos = (xa, xb, y, r = 5.6) => [xa, xb].flatMap((x) => [dentro(circulo(x, y, r), J), dentro(circulo(x + 1.8, y + 0.6, r * 0.52), I)].map((l) => ({ ...l, forca: 0 })));
  const { pele } = C;

  const figuras = {
    saci: [
      p('M16 108 C36 92 90 92 106 104 C112 114 84 122 34 119', J, 7),
      p('M54 84 L72 84 L71 104 L88 107 L88 118 L54 118 Z', pele.saci), p('M46 66 L26 82 L35 92 L54 80 Z', pele.saci), p('M78 66 L100 54 L107 65 L82 80 Z', pele.saci),
      p('M45 62 L81 62 L84 88 L42 88 Z', pele.saci), p('M43 78 L83 78 L82 96 L44 96 Z', C.saci),
      p(circulo(64, 42, 27, 25), pele.saci), p('M36 36 C26 36 16 44 10 56 C0 34 18 4 58 4 C84 4 96 20 92 36 C76 26 54 26 36 36 Z', C.saci),
      ...olhos(64, 82, 45), dentro('M64 58 Q73 64 82 57', I, 4),
    ],
    curupira: [
      p('M46 90 L61 90 L61 118 L22 118 Q14 104 34 104 L46 103 Z', pele.curupira), p('M75 90 L90 90 L91 118 L66 118 Q58 104 74 104 Z', pele.curupira),
      p('M48 68 L26 80 L33 91 L54 82 Z', pele.curupira), p('M84 68 L106 80 L99 91 L80 82 Z', pele.curupira),
      p('M46 66 L86 66 L88 88 L44 88 Z', pele.curupira), p('M42 80 L90 80 L92 98 L78 92 L67 102 L55 92 L40 98 Z', C.folha),
      p('M34 52 C10 50 10 36 26 32 C12 22 24 8 38 16 C40 -4 58 -6 64 8 C72 -8 90 -4 90 14 C106 6 116 22 102 32 C118 38 114 52 96 54 Z', C.curupira),
      p(circulo(66, 47, 25, 23), pele.curupira), ...olhos(66, 83, 47), dentro('M66 61 L81 59', I, 4),
    ],
    iara: [
      p('M10 116 Q22 106 34 115 T60 115 T86 115 T112 113', '#8fc1dd', 6),
      p('M36 44 C26 4 58 -4 70 0 C98 0 104 26 94 48 L90 78 L52 72 C50 86 40 96 22 98 C32 82 40 64 36 44 Z', '#22304a'),
      p('M52 64 L80 64 L82 84 L48 84 Z', pele.iara), p('M80 68 L102 60 L107 71 L84 82 Z', pele.iara), p('M52 68 L34 80 L41 90 L56 80 Z', pele.iara),
      p('M48 78 L83 78 C92 100 70 110 50 106 C42 104 36 100 32 95 L12 108 L12 78 L32 86 C42 92 50 90 48 78 Z', C.iara), p('M50 68 L82 68 L82 78 L49 78 Z', C.iara),
      p(circulo(68, 40, 24, 22), pele.iara), dentro('M44 40 C44 14 92 10 92 34 C74 22 60 26 54 42 C50 48 44 48 44 40 Z', '#22304a'), p(circulo(46, 22, 9), J), dentro(circulo(46, 22, 3.6), C.curupira),
      ...olhos(68, 84, 43), dentro('M69 54 Q76 59 83 53', I, 4),
    ],
    caipora: [
      p('M20 98 L34 98 L33 118 L19 118 Z M44 100 L57 100 L57 118 L44 118 Z M70 100 L83 100 L83 118 L70 118 Z M89 96 L101 96 L102 118 L89 118 Z', '#4c382b'),
      p('M10 90 C10 72 34 68 60 68 C86 66 98 70 104 80 L120 88 L118 99 L102 102 C90 108 22 110 12 102 Z', '#6d5341'), p('M88 73 L95 60 L104 78 Z', '#6d5341'),
      dentro('M80 69 C92 78 90 96 80 107 L67 107 C78 94 78 82 67 69 Z', J), dentro(circulo(104, 86, 4.6), J), dentro(circulo(105, 86, 2.6), I),
      p('M95 6 L98 74', '#8a5a2b', 7), p('M87 10 L95 -14 L105 10 Z', J),
      p('M40 54 L66 54 L70 78 Q52 86 34 78 Z', pele.caipora), p('M62 58 L92 46 L98 57 L68 72 Z', pele.caipora),
      p(circulo(54, 36, 24, 22), pele.caipora),
      ...[[40, 26, 150, 28], [40, 22, -170, 30], [46, 18, -125, 27], [60, 17, -62, 27], [66, 20, -14, 30], [68, 25, 24, 22]].map(([x, y, g, l]) => p(folha(x, y, g, l, 16), C.caipora)),
      ...olhos(55, 71, 40), dentro('M56 52 L69 51', I, 4),
    ],
    boitata: [
      p('M18 112 L-4 106 L8 92 L-2 78 L20 84 L30 66 L38 92 Z', C.curupira),
      p('M18 102 C26 78 44 80 50 94 C58 112 78 108 78 88 C78 74 66 68 68 54', C.boitata, 24),
      p('M66 48 L42 46 L56 32 L38 16 L62 16 L60 -4 L80 10 L94 -8 L104 16 Z', C.curupira),
      p('M60 40 C60 18 84 12 100 16 C120 20 126 40 114 52 C100 64 62 62 60 40 Z', C.boitata), ...olhos(82, 104, 36, 8.5), dentro('M76 52 Q92 60 112 50', I, 4.5),
    ],
    'visagem-da-neblina': [
      p('M60 8 C88 8 96 32 94 56 C93 82 98 98 104 110 Q94 118 84 108 Q74 118 62 108 Q50 118 40 108 Q30 118 18 110 C24 98 27 82 26 56 C24 32 34 8 60 8 Z', C.neblina),
      dentro(circulo(56, 48, 8, 12), I), dentro(circulo(80, 48, 7.5, 12), I), dentro(circulo(69, 76, 6.5, 8.5), I),
    ],
    // Uma labareda de sombra: ponta virada para trás, corpo em gota. Nada parecido com a Neblina
    'vulto-da-capoeira': [
      p('M14 26 C18 4 52 -2 74 12 C100 28 106 60 98 86 C94 104 82 116 62 117 C36 118 20 100 22 78 C24 58 42 50 40 38 C38 28 26 22 14 26 Z', C.vulto),
      p('M94 78 C108 82 116 94 116 108 C108 110 98 104 90 96 Z', C.vulto), p('M26 78 C14 86 10 98 12 110 C22 110 30 102 36 94 Z', C.vulto),
      dentro('M54 46 L78 58 L56 64 Z', I), dentro('M100 48 L86 58 L99 65 Z', I), dentro('M62 82 Q76 74 90 82', I, 5),
    ],
    'assombro-do-brejo': [
      p('M30 60 L24 22', C.caipora, 6), p(circulo(23, 14, 7, 13), '#7b5230'),
      p('M4 116 C2 96 14 92 20 78 C28 50 46 40 66 40 C92 40 108 60 108 84 C108 96 120 100 116 116 Z', C.assombro),
      ...olhos(62, 92, 70, 13), dentro('M60 98 Q70 89 79 97 T97 96', I, 5),
    ],
    'corpo-seco': [
      p('M54 92 L50 114 L38 118 M78 92 L82 114 L96 118', C.corpoSeco, 10), p('M50 66 L28 62 L18 40 M18 40 L6 32 M18 40 L20 24', C.corpoSeco, 8), p('M84 66 L104 74 L112 54 M112 54 L104 42 M112 54 L122 44', C.corpoSeco, 8),
      p('M48 58 L86 58 L82 98 L52 98 Z', C.corpoSeco), p('M34 28 C34 4 52 -4 68 -4 C86 -4 100 6 98 30 C98 42 92 48 86 50 L84 60 L50 60 L49 50 C40 48 34 40 34 28 Z', C.corpoSeco),
      dentro(circulo(56, 27, 9, 10), I), dentro(circulo(81, 27, 9, 10), I), dentro('M69 37 L64 45 L74 45 Z', I), dentro('M58 53 L78 53', I, 3.5), dentro('M52 72 L82 72 M53 85 L81 85', I, 5),
    ],
    mula: [
      p('M24 50 C12 54 6 50 -6 58 C-4 48 -8 42 -16 38 C-4 36 0 30 -2 20 C10 24 18 30 30 42 Z', C.urucum),
      p('M34 68 L28 88 L38 108 L49 103 L42 88 L52 76 Z M76 70 L90 88 L84 110 L73 107 L77 90 L62 78 Z', '#5a3a26'),
      p('M20 56 L8 76 L-8 92 L1 103 L18 89 L36 76 Z M90 62 L112 70 L129 88 L120 97 L106 85 L82 78 Z', '#7b5230'),
      p('M20 50 C28 38 48 40 62 42 C76 42 88 36 96 24 L116 34 C113 50 105 62 96 70 C84 78 66 74 54 74 C40 80 22 76 18 64 Z', '#7b5230'),
      p('M98 32 C84 26 90 16 78 6 C92 8 98 0 92 -14 C106 -8 110 0 111 8 C117 2 116 -8 127 -14 C125 0 134 8 130 20 C128 32 120 38 110 38 Z', C.urucum), dentro('M106 30 C98 24 102 16 99 8 C108 14 109 14 111 18 C115 12 117 8 122 4 C120 14 124 20 120 28 C116 34 110 34 106 30 Z', C.boitata),
    ],
  };
  const JEITO = { tinta: 5, beira: 5, passo: 5, forca: 0.35, junta: 'round' };
  const golpes = {
    saci: [p('M60 60 C48 36 66 12 96 20 C80 26 74 40 78 56 C104 50 118 74 104 100 C100 82 86 74 72 78 C62 104 34 106 20 84 C38 88 50 80 54 66 Z', J)],
    curupira: [p('M24 14 C82 10 116 52 98 110 C94 72 68 44 24 14 Z', '#f6dfb4')],
    iara: [p('M108 60 C84 24 18 24 14 60 C18 96 84 96 108 60 Z', '#bfe3ee')],
    caipora: [p('M14 62 C16 38 48 32 72 36 C88 38 96 48 98 54 L114 66 L110 78 L94 82 C76 92 24 90 14 62 Z', '#cdb091'), p('M28 84 L22 104 L34 104 L42 86 Z M74 86 L84 104 L96 102 L88 82 Z', '#a88a6b'), p('M72 40 L80 20 L90 42 Z', '#cdb091'), dentro('M66 36 C76 50 76 74 66 88 L52 89 C62 74 62 50 52 36 Z', J), dentro(circulo(94, 60, 5.5), J)],
    boitata: [p('M112 60 C104 92 66 96 48 82 L10 92 L30 70 L4 60 L30 50 L10 28 L48 38 C66 24 104 28 112 60 Z', '#fbe6a2')],
    especial: [p('M116 60 C104 98 74 94 60 84 L46 106 L42 82 L14 98 L24 74 L-4 62 L24 48 L12 24 L42 38 L48 12 L62 36 C78 26 106 26 116 60 Z', '#fbe6a2'), dentro('M96 60 C88 74 72 72 62 66 L44 62 L62 54 C72 48 88 48 96 60 Z', J)],
  };

  const estilo = {
    ...M.base, id: 4, titulo: 'Cordel leve', figuras,
    paleta(bioma, hora) {
      const papel = C.papelDe(bioma, hora), noite = hora === 'noite';
      return { papel, noite, eu: bioma === 'cerrado' ? C.folha : C.papel.cerrado, mata: C.tom(papel, noite ? 0.27 : 0.4, 0.75), copa: C.tom(papel, noite ? 0.36 : 0.53, 0.75), veio: C.tom(papel, noite ? 0.45 : 0.64, 0.8), trilha: C.mistura(papel, J, noite ? 0.72 : 0.6), agua: noite ? '#3d5f88' : '#6b9cba', onda: noite ? '#5b7fa8' : '#93bdd2', fundo: noite ? '#2b4770' : '#447795' };
    },
    chao(k, mapa, pal, larg, alt) {
      k.fillStyle = pal.papel; k.fillRect(0, 0, larg, alt); M.fibra(k, larg, alt, pal.papel, 2200);
      k.fillStyle = pal.trilha; for (const c of M.regiao(mapa, ':', 4).casas) { M.poligono(k, c.pontos); k.fill(); }
      const r = M.sorteio('folhas'); k.fillStyle = C.mistura(pal.papel, I, 0.88);
      mapa.linhas.forEach((linha, y) => [...linha].forEach((l, x) => { if (l !== '.' || r() > 0.14) return; const a = x * T + 24, b = y * T + 24, g = r() * 360; for (const d of [-32, 0, 32]) k.fill(new Path2D(folha(a, b, g + d, 17, 4))); }));
    },
    // Mata e água no tom do papel. A beira mais escura, embaixo e em volta, mostra o quadrado que barra
    cenario(k, mapa, pal) {
      const agua = M.regiao(mapa, '~', 2), mata = M.regiao(mapa, 'T', 1.6), linha = (b) => { k.beginPath(); b.pontos.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); };
      k.fillStyle = pal.agua; for (const c of agua.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px, c.py, T, T); }
      k.strokeStyle = pal.onda; k.lineWidth = 2.6; k.lineCap = 'round'; for (const c of agua.casas) for (const [u, v] of [[8, 14], [24, 30], [6, 42]]) { k.beginPath(); k.moveTo(c.px + u, c.py + v); k.quadraticCurveTo(c.px + u + 5, c.py + v - 5, c.px + u + 10, c.py + v); k.quadraticCurveTo(c.px + u + 15, c.py + v + 5, c.px + u + 20, c.py + v); k.stroke(); }
      k.lineJoin = 'round'; k.strokeStyle = pal.fundo; k.lineWidth = 4.5; agua.beiras.forEach(linha);
      k.fillStyle = pal.mata; for (const c of mata.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px, c.py, T, T); }
      const r = M.sorteio('copa4');
      for (const c of mata.casas) {
        const x = c.px + 24, y = c.py + 22, g = r() * 60;
        k.fillStyle = pal.copa; k.beginPath(); for (let i = 0; i < 6; i += 1) { const a = ((g + i * 60) * Math.PI) / 180; k.moveTo(x, y); k.arc(x + 10.5 * Math.cos(a), y + 10 * Math.sin(a), 10.5, 0, 7); } k.fill();
        k.fillStyle = pal.veio; for (let i = 0; i < 3; i += 1) k.fill(new Path2D(folha(x, y + 10, -90 + (i - 1) * 46, 21, 4.2)));
      }
      k.strokeStyle = pal.beiraMata ?? C.mistura(pal.mata, I, 0.62); k.lineWidth = pal.beiraMata ? 5 : 4; mata.beiras.forEach(linha); k.lineCap = 'butt';
    },
    lama({ k, pal }, x, y, r, uid) {
      const cor = pal.lama ?? C.lama, c = M.carimbo(`lama4|${uid % 4}|${Math.round(r)}|${cor}`, 2 * r + 20, 2 * r + 20, (n) => {
        n.translate(r + 10, r + 10); const s = M.sorteio(`lama4${uid % 4}`); n.beginPath();
        for (let i = 0; i <= 9; i += 1) { const a = (i * 2 * Math.PI) / 9, d = a - Math.PI / 9, q = r * (0.9 + 0.05 * s()); if (i === 0) n.moveTo(q * Math.cos(a), q * Math.sin(a)); else n.quadraticCurveTo(r * 1.13 * Math.cos(d), r * 1.13 * Math.sin(d), q * Math.cos(a), q * Math.sin(a)); }
        n.fillStyle = cor; n.fill(); n.strokeStyle = pal.lama ? C.lama : I; n.lineWidth = 3; if (pal.lama) n.setLineDash([13, 8]); n.stroke(); n.setLineDash([]); n.strokeStyle = pal.lama ? C.lama : C.mistura(C.lama, J, 0.5); n.lineWidth = 3.6; n.lineCap = 'round';
        for (const [u, v, t] of [[-16, -18, 15], [14, -4, 11], [-12, 20, 18]]) { n.beginPath(); n.ellipse(u, v, t, t * 0.42, 0, 0, 7); n.stroke(); }
      });
      k.drawImage(c, Math.round(x - r - 10), Math.round(y - r - 10));
    },
    // Prêmio: toalha de papel rendado
    roda({ k, pal }, x, y, R, s) {
      const c = M.carimbo(`roda4|${pal.papel}`, 2 * R + 12, 2 * R + 12, (n) => {
        n.translate(R + 6, R + 6); for (const [cor, mais] of [[I, 2.4], [C.mistura(pal.papel, J, 0.4), 0]]) { n.fillStyle = cor; n.beginPath(); for (let i = 0; i < 32; i += 1) { const a = (i * 2 * Math.PI) / 32; n.moveTo(0, 0); n.arc((R - 10) * Math.cos(a), (R - 10) * Math.sin(a), 11.5 + mais, 0, 7); } n.fill(); n.beginPath(); n.arc(0, 0, R - 8, 0, 7); n.fill(); } // renda com fio de tinta
        n.fillStyle = C.rala(pal.papel, pal.noite ? 2.1 : 1.6); for (let i = 0; i < 32; i += 1) { const a = (i * 2 * Math.PI) / 32; n.beginPath(); n.arc((R - 11) * Math.cos(a), (R - 11) * Math.sin(a), 4, 0, 7); n.fill(); if (i % 2) n.fill(new Path2D(folha((R - 24) * Math.cos(a), (R - 24) * Math.sin(a), (a * 180) / Math.PI + 180, 18, 5))); }
      });
      k.drawImage(c, Math.round(x - R - 6), Math.round(y - R - 6));
      if (s.progress > 0) for (const [cor, l] of [[I, 10], [C.folha, 6]]) { k.strokeStyle = cor; k.lineWidth = l; k.lineCap = 'round'; k.beginPath(); k.arc(x, y, R - 11, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * s.progress); k.stroke(); k.lineCap = 'butt'; }
      M.figura(k, 'toco4', [p('M24 58 L96 58 L102 98 Q116 108 112 114 L84 110 L60 118 L36 110 L8 114 Q4 108 18 98 Z', '#7b5230'), p(circulo(60, 56, 38, 15), '#e3c08a'), dentro(circulo(60, 56, 20, 7), '#7b5230', 5)], x, y + 14, 56, JEITO);
    },
    premio({ k }, x, y, tipo) {
      const b = y - 26; k.fillStyle = I; k.beginPath(); k.arc(x, b, 21, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, b, 18.5, 0, 7); k.fill();
      const jeito = { ...JEITO, beira: 0 };
      if (tipo === 'cura') M.figura(k, 'cura4', [p(M.FORMAS.CORACAO, C.folha), dentro(M.FORMAS.CRUZ, J)], x, b + 1, 27, jeito);
      else M.figura(k, 'bencao4', [p('M46 62 L30 112 L46 104 L56 114 L62 66 Z M74 62 L90 112 L74 104 L64 114 L58 66 Z', C.anil), p('M60 4 L74 30 L102 34 L82 54 L86 82 L60 68 L34 82 L38 54 L18 34 L46 30 Z', '#fbe6a2')], x, b + 1, 29, jeito);
    },
    luzDaBotija({ k, pal }, x, y) { k.fillStyle = C.mistura(pal.papel, J, 0.5); for (let i = 0; i < 12; i += 1) k.fill(new Path2D(folha(x, y, i * 30, i % 2 ? 66 : 82, 13))); },
    botija({ k }, x, y) { k.fillStyle = I; k.beginPath(); k.arc(x, y, 31, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, y, 28, 0, 7); k.fill(); M.figura(k, 'pote4', [p('M38 30 L82 30 L78 42 C104 54 106 96 76 112 L44 112 C14 96 16 54 42 42 Z', '#b5662f'), p('M34 14 L86 14 L86 32 L34 32 Z', C.boitata)], x, y + 1, 42, { ...JEITO, beira: 0 }); },
    // Perigo: urucum em toda a faixa, com serrote de tinta na beira. O que falta encher é papel picado: os furos fecham
    faixa({ k }, f) {
      k.save(); M.traçaFaixa(k, f, 6); k.fillStyle = J; k.fill(); M.traçaFaixa(k, f, 4); k.fillStyle = I; k.fill();
      M.traçaFaixa(k, f, 0); k.fillStyle = k.createPattern(M.carimbo('picado4', 16, 16, (n) => { n.fillStyle = C.urucum; n.fillRect(0, 0, 16, 16); n.fillStyle = J; for (const [u, v] of [[4, 4], [12, 12]]) { n.beginPath(); n.arc(u, v, 2.7, 0, 7); n.fill(); } }), 'repeat'); k.fill();
      M.traçaFaixa(k, f.corre ? f : M.parteCheia(f), 0); k.fillStyle = C.urucum; k.fill();
      M.traçaFaixa(k, f, 0); k.clip(); k.fillStyle = I; const passo = 20;
      const dentroDeOutro = (x, y) => f.trechos.some(([a, b, c, d]) => x > a && x < c && y > b && y < d); // sem dente entre filas coladas
      for (const [a, b, c, d] of f.trechos) {
        if (f.deitada) for (let x = a; x < c; x += passo) for (const [y, v] of [[b, 11], [d, -11]]) { if (dentroDeOutro(x + passo / 2, y - Math.sign(v) * 12)) continue; k.beginPath(); k.moveTo(x, y); k.lineTo(x + passo / 2, y + v); k.lineTo(x + passo, y); k.fill(); }
        else for (let y = b; y < d; y += passo) for (const [x, v] of [[a, 11], [c, -11]]) { if (dentroDeOutro(x - Math.sign(v) * 12, y + passo / 2)) continue; k.beginPath(); k.moveTo(x, y); k.lineTo(x + v, y + passo / 2); k.lineTo(x, y + passo); k.fill(); }
      }
      if (!f.corre) M.setas(f, (x, y, ang, meia) => { M.chevron(k, x, y, ang, meia * 0.72, 15); k.lineJoin = 'round'; k.strokeStyle = I; k.lineWidth = 7; k.stroke(); k.fillStyle = J; k.fill(); });
      k.restore();
    },
    linhas(E, lista) { M.base.linhas.call(this, E, lista, { beira: 2, tinta: 2.4 }); },
    pegada({ k }, x, y, q) {
      if (q.isBond) M.figura(k, 'laco4', [p(M.FORMAS.LACO, C.anil)], x, y, 36, { ...JEITO, beira: 4 });
      else M.figura(k, 'pe4', [p(M.FORMAS.PE, '#f6dfb4'), ...M.FORMAS.DEDOS.map(([a, b, r]) => p(circulo(a, b, r), '#f6dfb4'))], x, y, 32, { ...JEITO, tinta: 6, beira: 0 });
      M.rotulo(k, q.isBond ? 'Laço' : `Pegada: ${q.name}`, x, y - 24, q.isBond ? { cor: J, fundo: C.anil } : {});
    },
    marca({ k }, x, y, q) {
      const R = 27, fora = R + 29 * (1 - q);
      for (const [cor, l] of [[I, 7], [J, 3]]) { k.strokeStyle = cor; k.lineWidth = l; k.beginPath(); k.arc(x, y, fora, 0, 7); k.stroke(); }
      M.estrela(k, x, y, R + 7, R - 2, 12); k.fillStyle = I; k.fill(); k.fillStyle = C.urucum; k.beginPath(); k.arc(x, y, R - 3, 0, 7); k.fill();
      M.figura(k, 'neblina-marca4', figuras['visagem-da-neblina'], x, y, Math.max(18, Math.round(42 * q)), { ...JEITO, beira: 0 });
    },
    visagem(E, e, x, y, tam, vira) {
      const { k, pal } = E, fig = figuras[e.enemyId] ?? figuras['vulto-da-capoeira'];
      if (e.isFading) { const s = tam / 120, c = M.entalha(fig[0].d, 5, 0); k.save(); k.translate(x - tam / 2, y - tam / 2); k.scale(s, s); k.strokeStyle = I; k.lineWidth = 9; k.setLineDash([12, 9]); k.stroke(c); k.strokeStyle = J; k.lineWidth = 5; k.stroke(c); k.restore(); return; }
      k.fillStyle = C.mistura(pal.papel, I, 0.72); k.beginPath(); k.ellipse(x, y + tam / 2 - 1, tam * 0.4, 5, 0, 0, 7); k.fill();
      M.figura(k, `4|${e.enemyId}`, fig, x + (e.isWarning ? 1.5 : 0), y, tam, { ...JEITO, vira, ...(e.isBoss ? { tinta: 4, beira: 2.8 } : {}) });
      if (e.isSlowed) { const v = y + tam / 2 - 3; for (const [cor, m2] of [[I, 0], ['#8fc1dd', 2.4]]) { k.fillStyle = cor; k.beginPath(); for (const [u, w, r] of [[-20, 0, 9], [-7, 3, 10], [8, 3, 10], [21, 0, 9]]) { k.moveTo(x + u, v + w); k.arc(x + u, v + w, r - m2, 0, 7); } k.fill(); } }
      if (e.isBurning) M.figura(k, 'brasa4', [p('M10 110 L18 70 L34 90 L44 44 L60 84 L76 36 L86 88 L104 66 L110 110 Z', C.boitata)], x, y + tam / 2 - 6, 34, { ...JEITO, beira: 0 });
    },
    golpe({ k }, x, y, g) { const px = g.isSpecial ? 38 : g.isExtra ? 22 : 32; M.figura(k, `g4|${g.isSpecial ? 'especial' : g.ownerId}`, g.isSpecial ? golpes.especial : golpes[g.ownerId] ?? golpes.saci, x, y, px, { ...JEITO, tinta: 8, beira: 0 }); },
    pe({ k, pal }, x, y) { for (const [cor, a, b] of [[I, 35, 15], [pal.eu, 32, 12.6]]) { k.fillStyle = cor; k.beginPath(); k.ellipse(x, y - 1, a, b, 0, 0, 7); k.fill(); } },
    // Recorte com beira larga de papel, fio de tinta e bandeirinha em cima da cabeça: "este sou eu"
    personagem({ k, q, pal }, id, x, y, tam) {
      const fig = figuras[id] ?? figuras.saci;
      M.figura(k, `4r|${id}`, fig, x, y, tam, { ...JEITO, tinta: 15, beira: 5, corBeira: I, corTinta: pal.eu });
      M.figura(k, `4|${id}`, fig, x, y, tam, { ...JEITO, beira: 0 });
      if (q.hpFraction <= 0.3) return; const b = y - tam / 2 - 19;
      k.lineJoin = 'round'; k.beginPath(); k.moveTo(x - 9, b - 8); k.lineTo(x + 9, b - 8); k.lineTo(x + 9, b + 9); k.lineTo(x, b + 2); k.lineTo(x - 9, b + 9); k.closePath(); k.strokeStyle = J; k.lineWidth = 8; k.stroke(); k.strokeStyle = I; k.lineWidth = 5; k.stroke(); k.fillStyle = pal.eu; k.fill();
    },
    mula({ k }, x, y, tam, mu) { M.figura(k, '4|mula', figuras.mula, x, y, tam, { ...JEITO, tinta: 3, beira: 3, vira: mu.isHorizontal ? mu.direction : 1, gira: mu.isHorizontal ? 0 : 38 * mu.direction }); },
    // Etiquetas soltas: o mapa aparece entre elas
    painel({ k, q }) {
      const n = (v) => String(Math.round(v)), t = (s, x, y, alinha = 'left', fonte = F.texto(14)) => M.texto(k, s, x, y, { fonte, alinha, larg: 0 });
      const ficha = (x, y, l, a, forte) => { k.fillStyle = I; k.fillRect(x, y, l, a); k.fillStyle = J; const b = forte ? 4 : 2; k.fillRect(x + b, y + b, l - 2 * b, a - 2 * b); };
      const min = Math.ceil(q.secondsLeft), tempo = min >= 60 ? `${Math.floor(min / 60)}min ${String(min % 60).padStart(2, '0')}s` : `${min}s`;
      ficha(6, 4, 238, 38); M.figura(k, 'vida4', [p(M.FORMAS.CORACAO, C.urucum)], 26, 23, 26, { ...JEITO, tinta: 7, beira: 0 }); t(`Vida ${n(q.hp)} / ${n(q.maxHp)}`, 46, 20); M.barra(k, 48, 27, 184, 8, q.hpFraction, C.urucum);
      ficha(252, 4, 230, 38); t(q.specialReadiness >= 1 ? 'Espaço: golpe especial pronto' : 'Golpe especial', 262, 20); M.barra(k, 264, 27, 206, 8, q.specialReadiness, C.anil);
      ficha(560, 4, 160, 38); t(`Falta ${tempo}`, 640, 29, 'center', F.titulo(16)); ficha(W - 196, 4, 190, 38); t(`Bolsa: ${q.lootCount} · Rastros: ${q.trailCount}`, W - 101, 28, 'center');
      if (q.team.length < 2) return; const y = H - 42;
      q.team.forEach((c, i) => {
        const x = 6 + i * 236; ficha(x, y, 230, 38, c.isActive); k.globalAlpha = c.isDown ? 0.45 : 1; k.fillStyle = I; k.fillRect(x + 7, y + 8, 19, 22); M.texto(k, c.key, x + 16.5, y + 25, { fonte: F.titulo(14), cor: J, larg: 0 });
        M.figura(k, `4|${c.encantadoId}`, figuras[c.encantadoId], x + 44, y + 20, 29, { ...JEITO, beira: 0 }); t(c.isDown ? `${c.name} (caiu)` : c.name, x + 64, y + 18); M.barra(k, x + 66, y + 23, 154, 5, c.hpFraction, C.urucum, { borda: 1.5 }); M.barra(k, x + 66, y + 31, 154, 2, c.specialReadiness, C.anil, { borda: 1 }); k.globalAlpha = 1;
      });
      const x = 6 + q.team.length * 236; ficha(x, y, 200, 38); t(q.swapReadiness >= 1 ? 'Troca pronta' : 'Troca', x + 10, y + 17); M.barra(k, x + 12, y + 24, 176, 6, q.swapReadiness, I);
    },
    desenhaFigura(k, id, x, y, px, vira = 1) { M.figura(k, `4|${id}`, figuras[id], x, y, px, { ...JEITO, vira, ...(id === 'mula' ? { tinta: 3, beira: 3.5 } : {}) }); },
  };
  M.registra(4, estilo);
})();
