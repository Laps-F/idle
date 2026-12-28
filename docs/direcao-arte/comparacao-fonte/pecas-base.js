/*
 * PEÇAS que as versões 2, 3 e 4 dividem: letras, barras, setas de investida, avisos e painel.
 * Cada estilo troca as que mudam o jeito de desenhar. Medidas em pixels do mapa (960 x 576).
 */
(() => {
  const M = window.MOTOR, { C, T, W, H, FAIXA } = M;
  const F = { titulo: (n) => `${n}px "Bowlby One", "Arial Black", sans-serif`, texto: (n) => `700 ${n}px Bitter, Georgia, serif` };
  M.F = F;

  // Coração, coração partido e fita, na prancha de 120. A forma diz o que é, sem depender da cor
  const CORACAO = 'M60 104 C24 78 12 56 16 36 C20 16 46 12 60 34 C74 12 100 16 104 36 C108 56 96 78 60 104 Z';
  const RAIO = 'M66 26 L48 52 L66 62 L50 100 L60 104 L78 58 L60 50 L74 30 Z';
  const CRUZ = 'M52 38 L68 38 L68 52 L82 52 L82 66 L68 66 L68 80 L52 80 L52 66 L38 66 L38 52 L52 52 Z';
  const PE = 'M44 112 C34 98 40 84 36 70 C32 52 40 38 56 38 C74 38 82 52 78 70 C74 86 78 100 66 112 C60 118 50 118 44 112 Z';
  const DEDOS = [[36, 28, 8], [50, 20, 7], [64, 20, 6.5], [76, 26, 6], [86, 36, 5]];
  const LACO = 'M60 56 C40 26 12 26 12 48 C12 68 40 70 60 60 C80 70 108 68 108 48 C108 26 80 26 60 56 Z M52 60 L30 108 L48 100 L56 112 L64 64 Z M68 60 L90 108 L72 100 L64 112 L56 64 Z';
  M.FORMAS = { CORACAO, RAIO, CRUZ, PE, DEDOS, LACO };

  // Rótulo de papel: letra escura sobre jornal, com borda de tinta
  function rotulo(k, t, x, y, { fonte = F.texto(12), cor = C.tinta, fundo = C.jornal } = {}) {
    k.font = fonte; const l = Math.ceil(k.measureText(t).width) + 10;
    const a = Math.round(Math.max(2, Math.min(W - l - 2, x - l / 2))), b = Math.round(y - 12);
    k.fillStyle = C.tinta; k.fillRect(a - 1.5, b - 1.5, l + 3, 19); k.fillStyle = fundo; k.fillRect(a, b, l, 16);
    M.texto(k, t, a + l / 2, b + 12, { fonte, cor, larg: 0 });
  }
  M.rotulo = rotulo;
  // Barra com borda de tinta. risca: a parte vazia tem riscos, para o vazio não depender só da cor
  function barra(k, x, y, larg, alt, parte, cor, { borda = 2, fundo = C.jornal } = {}) {
    k.fillStyle = C.tinta; k.fillRect(x - borda, y - borda, larg + 2 * borda, alt + 2 * borda);
    k.fillStyle = fundo; k.fillRect(x, y, larg, alt);
    k.fillStyle = cor; k.fillRect(x, y, Math.round(larg * Math.max(0, Math.min(1, parte))), alt);
  }
  M.barra = barra;

  // Seta de investida, em contorno: da visagem até onde ela para
  function caminhoDaSeta(k, l, meia, folga = 0) {
    const a = Math.atan2(l.y1 - l.y0, l.x1 - l.x0), c = Math.cos(a), s = Math.sin(a), n = Math.hypot(l.x1 - l.x0, l.y1 - l.y0);
    const m = meia + folga, ponta = Math.min(n * 0.7, meia * 5.2), asa = meia * 2.7;
    const p = (u, v) => [l.x0 + u * c - v * s, l.y0 + u * s + v * c];
    [p(-folga, -m), p(n - ponta, -m), p(n - ponta - folga * 1.6, -asa - folga * 1.4), p(n + folga * 1.9, 0), p(n - ponta - folga * 1.6, asa + folga * 1.4), p(n - ponta, m), p(-folga, m)]
      .forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y)));
    k.closePath();
  }
  M.caminhoDaSeta = caminhoDaSeta;

  const PORTEIRA = 'M10 20 L24 14 L26 118 L10 118 Z M96 14 L110 20 L110 118 L94 118 Z';
  M.base = {
    // A volta para a clareira: uma porteira, e não um quadrado de cor. A seta é desenhada: as letras do jogo não têm "←"
    passagem({ k }, x, y) {
      if (x < -60 || y < -60 || y > H + 60) return;
      M.figura(k, 'porteira', [{ d: 'M22 34 L98 30 L98 42 L22 46 Z M22 62 L98 58 L98 70 L22 74 Z M22 90 L98 86 L98 98 L22 102 Z', c: '#a57a4c' }, { d: PORTEIRA, c: '#7b5230' }], x, y, 46, { tinta: 5, beira: 4 });
      rotulo(k, '   Clareira', x + 14, y - 30); k.fillStyle = C.tinta; const a = Math.max(8, x - 20); k.beginPath(); k.moveTo(a - 5, y - 34); k.lineTo(a + 4, y - 40); k.lineTo(a + 4, y - 28); k.fill(); k.fillRect(a + 3, y - 35.5, 6, 3);
    },
    alcance({ k }, x, y, r) {
      k.save(); k.globalAlpha = 0.55; k.strokeStyle = C.tinta; k.lineWidth = 1.5; k.setLineDash([3, 9]);
      k.beginPath(); k.arc(x, y, r, 0, 2 * Math.PI); k.stroke(); k.restore();
    },
    nome({ k }, t, x, y) { rotulo(k, t, x, y); }, // numa etiqueta, abaixo do prato: nada corta a letra
    // Vida da visagem: tinta sobre papel. O vermelho fica para a comitiva e para o perigo
    barra({ k }, x, y, larg, parte) { M.barra(k, Math.round(x - larg / 2), Math.round(y), larg, 3, parte, C.tinta, { borda: 1 }); },
    barraDoGolpe({ k }, x, y, parte) { M.barra(k, Math.round(x - 18), Math.round(y), 36, 4, parte, C.anil, { borda: 1.5 }); },
    // Fio da Neblina que some até a marca dela
    fio({ k }, x0, y0, x1, y1) {
      const n = Math.hypot(x1 - x0, y1 - y0), p = n > 28 ? (n - 28) / n : 0, u = x0 + (x1 - x0) * p, v = y0 + (y1 - y0) * p;
      k.save(); k.lineCap = 'round';
      for (const [cor, l] of [[C.jornal, 5], [C.tinta, 2]]) { k.strokeStyle = cor; k.lineWidth = l; k.setLineDash(l === 2 ? [2, 7] : []); if (l === 5) k.globalAlpha = 0.75; else k.globalAlpha = 1; k.beginPath(); k.moveTo(x0, y0); k.lineTo(u, v); k.stroke(); }
      k.restore();
    },
    // Investidas. Mirando: seta de urucum listrada, e as listras fecham conforme o aviso acaba. Travou e corre: urucum inteiro.
    // Nunca nasce cor de papel: papel é o que voa da mão da comitiva.
    // Primeiro todos os contornos, depois os miolos: vinte setas juntas viram um feixe, e não uma teia.
    linhas({ k }, lista, { beira = 1.6, tinta = 2.2 } = {}) {
      const meia = (l) => (l.chefe ? 5 : 3.4), passa = (cor, folga, filtro = () => true) => { k.fillStyle = cor; for (const l of lista.filter(filtro)) { k.beginPath(); caminhoDaSeta(k, l, meia(l), folga); k.fill(); } };
      passa(C.jornal, tinta + beira); passa(C.tinta, tinta); passa(C.urucum, 0);
      for (const l of lista.filter((v) => !v.corre)) {
        const n = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), a = Math.atan2(l.y1 - l.y0, l.x1 - l.x0), m = meia(l), fim = n - Math.min(n * 0.7, m * 5.2) - 2;
        k.save(); k.translate(l.x0, l.y0); k.rotate(a); k.fillStyle = C.jornal;
        for (let u = Math.max(3, fim * l.cheio); u < fim - 3; u += 11) { k.beginPath(); k.moveTo(u, m); k.lineTo(u + 4, m); k.lineTo(u + 7, -m); k.lineTo(u + 3, -m); k.closePath(); k.fill(); }
        k.restore();
      }
    },
    // Névoa em riscos de papel, mais grossos longe da pessoa. O perigo é desenhado depois dela
    nevoa({ k, eu }, forca) {
      const c = M.carimbo('nevoa', 2 * W, 2 * H, (n) => {
        n.fillStyle = C.jornal;
        for (let y = 4; y < 2 * H; y += 9) for (let x = 0; x < 2 * W; x += 10) {
          const d = Math.hypot(x - W + Math.sin(y / 23) * 14, (y - H) * 1.15), g = Math.max(0, Math.min(6.4, (d - 150) / 26));
          if (g > 0.5) n.fillRect(x, y - g / 2 + Math.sin(x / 46 + y / 31) * 1.6, 11, g);
        }
      });
      k.globalAlpha = 0.9 * forca; k.drawImage(c, Math.round(eu.x - W), Math.round(eu.y - H)); k.globalAlpha = 1;
    },
    // Balão pontudo com "!" (vai investir) ou redondo com "?" (perdeu a pista)
    sinal({ k }, x, y, t, grande) {
      const r = grande ? 17 : 13;
      if (t === '?') { M.texto(k, '?', x, y + 7, { fonte: F.titulo(18), larg: 5 }); return; }
      k.lineJoin = 'miter';
      M.estrela(k, x, y, r + 4, r * 0.72 + 3, 8, 0.2); k.fillStyle = C.tinta; k.fill();
      M.estrela(k, x, y, r, r * 0.72, 8, 0.2); k.fillStyle = C.jornal; k.fill();
      M.texto(k, '!', x, y + r * 0.5, { fonte: F.titulo(grande ? 20 : 16), cor: C.urucum, larg: 0 });
    },
    // Golpe levado: um estalo de urucum atrás da figura. A forma avisa, e o rosto não é tapado
    golpeLevado({ k }, x, y) {
      k.lineJoin = 'miter'; for (const [cor, f, d] of [[C.jornal, 53, 37], [C.tinta, 50, 35], [C.urucum, 45, 32]]) { M.estrela(k, x, y, f, d, 11, 0.15); k.fillStyle = cor; k.fill(); }
    },
    // Protegida (Redemoinho ou logo depois de uma queda): três lâminas de vento em volta. A figura continua inteira
    vento({ k }, x, y) {
      k.lineJoin = 'round';
      for (let i = 0; i < 3; i += 1) {
        const a = -0.5 + (i * 2 * Math.PI) / 3; k.beginPath(); k.arc(x, y, 46, a, a + 1.55); k.arc(x + 5 * Math.cos(a + 0.4), y + 5 * Math.sin(a + 0.4), 36, a + 1.5, a, true); k.closePath();
        for (const [cor, l] of [[C.jornal, 9], [C.tinta, 5.5]]) { k.strokeStyle = cor; k.lineWidth = l; k.stroke(); } k.fillStyle = C.jornal; k.fill();
      }
    },
    // Respiro do galo: o papel baixa para o anil. Só o chão muda: figura e perigo ficam inteiros por cima
    luzDoRespiro({ k, pal }) { k.save(); k.globalAlpha = pal.noite ? 0.24 : 0.34; k.fillStyle = C.anil; k.fillRect(0, 0, W, H); k.restore(); },
    // E o galo aparece: o aviso não depende só da luz, que à noite quase não se nota
    galo({ k }, x, y) {
      k.fillStyle = C.tinta; k.beginPath(); k.arc(x, y, 27, 0, 7); k.fill(); k.fillStyle = C.jornal; k.beginPath(); k.arc(x, y, 24.5, 0, 7); k.fill();
      M.figura(k, 'galo', [{ d: 'M36 72 C10 70 0 50 6 28 C14 40 20 44 26 44 C18 32 20 16 31 8 C34 26 42 38 54 46 Z', c: C.tinta }, { d: 'M30 62 C40 54 54 52 62 44 C66 30 72 20 84 18 C96 18 100 28 98 40 C96 62 92 92 62 94 C42 95 30 80 30 62 Z', c: C.tinta }, { d: 'M74 22 L70 6 L80 13 L85 1 L92 12 L101 7 L97 25 Z', c: C.tinta }, { d: 'M95 26 L116 18 L103 31 L114 38 L95 38 Z', c: C.tinta }, { d: 'M57 90 L55 113 L45 115 M55 113 L65 115 M71 90 L72 113 L62 115 M72 113 L83 115', c: C.tinta, w: 4 },
        { d: M.goiva(42, 66, 70, 74, 7), c: C.jornal, dentro: true }, { d: M.goiva(46, 80, 68, 84, 5), c: C.jornal, dentro: true }, { d: M.circulo(86, 29, 3.4), c: C.jornal, dentro: true, forca: 0 }], x - 1, y, 38, { tinta: 1, beira: 0, forca: 0.7 });
    },
    // Cartaz de chegada: "Corpo-Seco chega em N s", com a cara dele e pontas de serra
    chegada({ k }, s) {
      const l = 300, x = W / 2 - l / 2, y = FAIXA + 8, a = 32, dente = (f) => { k.beginPath(); k.moveTo(x - f, y - f); k.lineTo(x + l + f, y - f); for (let i = 0; i < 4; i += 1) { k.lineTo(x + l + 9 + f * 1.4, y + i * 8 + 4); k.lineTo(x + l + f, y + (i + 1) * 8 + (i === 3 ? f : 0)); } k.lineTo(x - f, y + a + f); for (let i = 3; i >= 0; i -= 1) { k.lineTo(x - 9 - f * 1.4, y + i * 8 + 4); k.lineTo(x - f, y + i * 8 - (i === 0 ? f : 0)); } k.closePath(); };
      k.lineJoin = 'miter'; for (const [cor, f] of [[C.jornal, 5], [C.tinta, 3], [C.urucum, 0]]) { dente(f); k.fillStyle = cor; k.fill(); }
      k.fillStyle = C.jornal; k.fillRect(x + 6, y + 2, 34, a - 4); k.save(); k.beginPath(); k.rect(x + 6, y + 2, 34, a - 4); k.clip(); this.desenhaFigura(k, 'corpo-seco', x + 23, y + 26, 44, 1, { papel: C.jornal }); k.restore();
      M.texto(k, `Corpo-Seco chega em ${s} s`, x + 48 + (l - 54) / 2, y + 21, { fonte: F.titulo(15), cor: C.jornal, larg: 0 });
    },
    // Pouca vida: coração partido em cima da cabeça e o aro do pé com dentes
    vidaBaixa({ k }, x, y) {
      const p = y - 24;
      k.fillStyle = C.tinta; k.fillRect(x - 21, p - 15, 42, 32); k.fillStyle = C.jornal; k.fillRect(x - 18.5, p - 12.5, 37, 27);
      k.fillStyle = C.tinta; k.beginPath(); k.moveTo(x - 8, p + 16); k.lineTo(x + 8, p + 16); k.lineTo(x, p + 25); k.fill();
      M.figura(k, 'coracao-partido', [{ d: CORACAO, c: C.urucum }, { d: RAIO, c: C.jornal, dentro: true }], x, p + 1, 26, { tinta: 8, beira: 0 });
    },
    // Números. Meu golpe: tinta. Crítico: maior, num estouro de papel. Dano em mim: urucum. Cura: folha
    numero({ k }, look, x, y, alfa) {
      const cor = { '#e8b93a': 'critico', '#ff5a3c': 'dano', '#7be08a': 'cura' }[look.color];
      k.save(); k.globalAlpha = alfa;
      if (cor === 'critico') {
        k.font = F.titulo(21); const l = k.measureText(look.text).width / 2 + 13;
        k.save(); k.translate(x, y - 7); k.scale(l / 20, 1); M.estrela(k, 0, 0, 23, 15, 11, 0.1); k.restore(); k.lineJoin = 'miter'; k.strokeStyle = C.tinta; k.lineWidth = 4; k.stroke(); k.fillStyle = C.jornal; k.fill();
        M.texto(k, look.text, x, y, { fonte: F.titulo(20), larg: 0 });
      } else {
        const jeito = cor === 'dano' ? { fonte: F.titulo(20), cor: C.urucum, larg: 5 } : cor === 'cura' ? { fonte: F.titulo(20), cor: C.folha, larg: 5 } : { fonte: look.isBig ? F.titulo(15) : F.titulo(14), larg: 4 };
        M.texto(k, look.text, x, y, jeito);
      }
      k.restore();
    },
    aro({ k }, x, y, r, alfa) { k.save(); k.globalAlpha = alfa; for (const [cor, l] of [[C.tinta, 6], [C.jornal, 3]]) { k.strokeStyle = cor; k.lineWidth = l; k.beginPath(); k.arc(x, y, Math.max(1, r), 0, 2 * Math.PI); k.stroke(); } k.restore(); },
    respingo({ k }, x, y, t) { for (let i = 0; i < 7; i += 1) { const a = (i * 2 * Math.PI) / 7, r = 10 + 20 * t; k.fillStyle = C.tinta; k.beginPath(); k.arc(x + r * Math.cos(a), y + r * Math.sin(a), 4.5 * (1 - t * 0.6), 0, 7); k.fill(); k.fillStyle = C.jornal; k.beginPath(); k.arc(x + r * Math.cos(a), y + r * Math.sin(a), 2.6 * (1 - t * 0.6), 0, 7); k.fill(); } },
    // Ponta grande na beira da tela, com o nome: onde está o Corpo-Seco
    setaDoChefe(E, a, distancia) {
      const { k } = E; k.save(); k.translate(a.x, a.y); k.rotate(a.ang); k.lineJoin = 'miter';
      k.beginPath(); k.moveTo(30, 0); k.lineTo(-14, -22); k.lineTo(-4, 0); k.lineTo(-14, 22); k.closePath();
      k.strokeStyle = C.jornal; k.lineWidth = 11; k.stroke(); k.strokeStyle = C.tinta; k.lineWidth = 7; k.stroke(); k.fillStyle = C.urucum; k.fill(); k.restore();
      rotulo(k, `Corpo-Seco ${Math.round(distancia)}`, a.x, a.y + (a.y < H / 2 ? 42 : -30));
    },
    // Medalha redonda na beira da tela: prêmio para aquele lado
    medalha(E, a, tipo) {
      const { k } = E; k.save(); k.translate(a.x, a.y); k.rotate(a.ang); k.beginPath(); k.moveTo(33, 0); k.lineTo(17, -13); k.lineTo(17, 13); k.closePath(); k.fillStyle = C.tinta; k.fill(); k.restore();
      this.premio(E, a.x, a.y + 26, tipo, null);
    },
  };
})();
