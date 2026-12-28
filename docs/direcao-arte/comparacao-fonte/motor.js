/*
 * MOTOR da comparação: o que é igual nas versões 2, 3 e 4. Não é código do jogo.
 *   1. Medidas, mapas e câmera (as mesmas de src/components/expedition)
 *   2. Entalhe: borda quebrada no próprio caminho, sem filtro
 *   3. Figura: beira de papel, contorno de tinta, cor e cortes, num carimbo guardado
 *   4. Terreno: beiras quebradas de mata e água
 *   5. A cena: a ordem das camadas e os consertos de leitura
 * Cada estilo (estilo-2, 3 e 4) desenha as próprias peças. O chão e as figuras são pintados uma vez e copiados.
 */
window.MOTOR = (() => {
  const C = window.CORES;
  // ------------------------------------------------------------------ 1. medidas, mapas e câmera
  const T = 48, W = 960, H = 576, FAIXA = 44, PRANCHA = 120, FIGURA = 53, CHEFE = 86, MULA = 130;
  const MAPAS = {
    'beira-da-mata': { saida: [1, 10], linhas: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', 'T.....T..............T.........T', 'T..TT..........TT..........TT..T',
      'T..TT..........TT..........TT..T', 'T.......~~~~...................T', 'T......~~~~~~.........T........T',
      'T.......~~~~.........TTT.......T', 'T.....................T........T', 'T....TT........................T',
      'T....TT.......::::::::::.......T', 'T.::::::::::::::......::::::::.T', 'T..............................T',
      'T.........TT...........TT......T', 'T.........TT...........TT......T', 'T..............~~~.............T',
      'T...TT........~~~~~.......TT...T', 'T...TT.........~~~........TT...T', 'T..............................T',
      'T........T..........T..........T', 'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'] },
    'brejo-escuro': { saida: [1, 10], linhas: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', 'T~~~...........T......~~~~~~~~~T', 'T~~.....~~~...........~~~~~~~~~T',
      'T......~~~~~......TT....~~~~~~~T', 'T.......~~~.......TT......~~~~~T', 'T...................~~.......~~T',
      'T...TT.............~~~~.......~T', 'T...TT..............~~........~T', 'T.............................~T',
      'T..::::::.....................~T', 'T.:::..::::::::...............~T', 'T..............:::::..........~T',
      'T.......~~~~.......:::........~T', 'T......~~~~~~.................~T', 'T.......~~~~.......TT........~~T',
      'T..TT..............TT.......~~~T', 'T..TT......................~~~~T', 'T~~.......T........~~~....~~~~~T',
      'T~~~~...........~~~~~~~..~~~~~~T', 'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'] },
  };
  const tipoEm = (mapa, x, y) => mapa.linhas[y]?.[x] ?? 'T';
  function camera(q, mapa) {
    const eixo = (v, t, j) => Math.round(Math.max(0, Math.min(v * T - j / 2, t * T - j)));
    return { x: eixo(q.playerX, mapa.linhas[0].length, W), y: eixo(q.playerY, mapa.linhas.length, H) };
  }

  // ------------------------------------------------------------------ 2. entalhe
  // Sorteio com semente: mesma entrada, mesmo desenho
  function sorteio(semente) {
    let s = 2166136261;
    for (const l of String(semente)) s = Math.imul(s ^ l.charCodeAt(0), 16777619);
    return () => { s = Math.imul(s ^ (s >>> 15), 2246822507); s = Math.imul(s ^ (s >>> 13), 3266489909); s ^= s >>> 16; return (s >>> 0) / 4294967296; };
  }
  const caminhos = new Map();
  // Troca a curva por facetas curtas e um pouco tortas, como goiva em madeira. forca 0: caminho liso
  function entalha(d, passo = 6, forca = 0.9) {
    const chave = `${d}|${passo}|${forca}`;
    if (caminhos.has(chave)) return caminhos.get(chave);
    let saida;
    if (forca === 0) saida = new Path2D(d);
    else {
      saida = new Path2D();
      const r = sorteio(d);
      for (const pedaco of d.match(/M[^M]*/g)) {
        const linha = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        linha.setAttribute('d', pedaco);
        const fecha = /z\s*$/i.test(pedaco), total = linha.getTotalLength(), n = Math.max(2, Math.round(total / passo));
        const cantos = [...pedaco.matchAll(/[ML]\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
        for (let i = 0; i < n + (fecha ? 0 : 1); i += 1) {
          const p = linha.getPointAtLength((total * i) / n);
          const canto = cantos.find(([x, y]) => Math.hypot(x - p.x, y - p.y) < passo * 0.52);
          const [x, y] = canto ?? [p.x + (r() - 0.5) * 2 * forca, p.y + (r() - 0.5) * 2 * forca];
          if (i === 0) saida.moveTo(x, y); else saida.lineTo(x, y);
        }
        if (fecha) saida.closePath();
      }
    }
    caminhos.set(chave, saida);
    return saida;
  }
  // Formas prontas, em texto de caminho
  const circulo = (x, y, r, ry = r) => `M${x - r} ${y} A${r} ${ry} 0 1 0 ${x + r} ${y} A${r} ${ry} 0 1 0 ${x - r} ${y} Z`;
  // Corte de goiva: largo no começo, em ponta no fim
  function goiva(x0, y0, x1, y1, larg) {
    const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, u = (Math.cos(a) * larg) / 2, v = (Math.sin(a) * larg) / 2;
    return `M${x0 - u} ${y0 - v} L${x0 + u} ${y0 + v} L${x1} ${y1} Z`;
  }
  // Folha: ponta nos dois lados, barriga no meio
  function folha(x, y, graus, comp, larg) {
    const a = (graus * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), p = (u, v) => `${(x + u * c - v * s).toFixed(1)} ${(y + u * s + v * c).toFixed(1)}`;
    return `M${p(0, 0)} Q${p(comp * 0.45, -larg)} ${p(comp, 0)} Q${p(comp * 0.45, larg)} ${p(0, 0)} Z`;
  }

  // ------------------------------------------------------------------ 3. figura
  const carimbos = new Map(), chaos = [], MAXIMO_DE_CHAOS = 8; // cada chão guardado pesa uns 6 MB
  // Nitidez: quantas vezes maior o desenho sai (window.NITIDEZ, padrão 1). O mundo à vista não muda: só o número de pontos
  const nitidez = () => window.NITIDEZ ?? 1;
  const copia = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function desenha(img, ...p) { if (img?.nitidez && p.length === 2) copia.call(this, img, p[0], p[1], img.width / img.nitidez, img.height / img.nitidez); else copia.call(this, img, ...p); };
  function carimbo(nome, larg, alt, pinta) {
    const z = nitidez(), chave = z === 1 ? nome : `${nome}|z${z}`;
    if (!carimbos.has(chave)) {
      const c = document.createElement('canvas');
      c.width = Math.ceil(larg * z); c.height = Math.ceil(alt * z); const k = c.getContext('2d'); if (z !== 1) { c.nitidez = z; k.scale(z, z); }
      pinta(k);
      carimbos.set(chave, c);
      if (/^(chao|mata)\|/.test(chave)) { chaos.push(chave); if (chaos.length > MAXIMO_DE_CHAOS) carimbos.delete(chaos.shift()); }
    }
    return carimbos.get(chave);
  }
  /*
   * Figura: lista de camadas { d, c (cor), w (traço), dentro } na prancha de 120 por 120.
   * "dentro" fica por cima e não aumenta a silhueta. Opções: tinta e beira em unidades da prancha.
   */
  function pintaFigura(k, camadas, { tinta = 4, beira = 5, corBeira = C.jornal, corTinta = C.tinta, passo = 6, forca = 0.9, junta = 'miter', papel = C.jornal } = {}) {
    const cor_ = (c) => (c === 'papel' ? papel : c); // 'papel': o corte deixa ver o papel do bioma
    k.lineJoin = junta; k.miterLimit = 2.2; k.lineCap = junta === 'round' ? 'round' : 'butt';
    const corpo = camadas.filter((l) => !l.dentro);
    const passa = (lista, cor, mais) => { for (const l of lista) {
      const p = entalha(l.d, l.passo ?? passo, l.forca ?? forca);
      const larg = (l.w ?? 0) + 2 * mais;
      if (larg > 0) { k.strokeStyle = cor ?? cor_(l.c); k.lineWidth = larg; k.lineCap = l.w ? (l.ponta ?? 'round') : 'butt'; k.stroke(p); }
      if (!l.w) { k.fillStyle = cor ?? cor_(l.c); k.fill(p); }
    } };
    if (beira > 0) passa(corpo, corBeira, tinta + beira);
    passa(corpo, corTinta, tinta);
    passa(camadas, null, 0);
  }
  // Desenha a figura com o centro em (x, y), num carimbo guardado. vira: 1 olha para a direita, -1 para a esquerda
  function figura(ctx, chave, camadas, x, y, px, { vira = 1, gira = 0, ...jeito } = {}) {
    const folga = 36, lado = Math.ceil((px * (PRANCHA + 2 * folga)) / PRANCHA);
    const nome = `f|${chave}|${px}|${vira}|${gira}|${JSON.stringify(jeito)}`;
    const c = carimbo(nome, lado, lado, (k) => {
      k.translate(lado / 2, lado / 2); k.rotate((gira * Math.PI) / 180); k.scale((px / PRANCHA) * vira, px / PRANCHA); k.translate(-60, -60);
      pintaFigura(k, camadas, jeito);
    });
    ctx.drawImage(c, Math.round(x - lado / 2), Math.round(y - lado / 2));
  }

  // ------------------------------------------------------------------ 4. terreno
  // Uma beira de ladrilho em facetas. As pontas ficam no lugar, para as vizinhas se encontrarem
  function beira(x0, y0, x1, y1, forca, partes = 6) {
    const r = sorteio(`${x0},${y0},${x1},${y1}`), pontos = [];
    for (let i = 0; i <= partes; i += 1) {
      const t = i / partes, j = i === 0 || i === partes ? 0 : (r() - 0.5) * 2 * forca;
      pontos.push([x0 + (x1 - x0) * t + (y0 === y1 ? 0 : j), y0 + (y1 - y0) * t + (y0 === y1 ? j : 0)]);
    }
    return pontos;
  }
  // Os ladrilhos de um tipo e as beiras de fora deles
  function regiao(mapa, letra, forca = 2) {
    const casas = [], beiras = [], igual = (x, y) => tipoEm(mapa, x, y) === letra;
    mapa.linhas.forEach((linha, y) => [...linha].forEach((l, x) => {
      if (l !== letra) return;
      const a = x * T, b = y * T, lados = [
        [igual(x, y - 1), [a, b, a + T, b]], [igual(x + 1, y), [a + T, b, a + T, b + T]],
        [igual(x, y + 1), [a, b + T, a + T, b + T]], [igual(x - 1, y), [a, b, a, b + T]]];
      const pts = lados.map(([junto, l4], i) => {
        const p = beira(...l4, junto ? 0 : forca); if (!junto) beiras.push({ pontos: p, lado: i, x, y }); return i > 1 ? [...p].reverse() : p;
      });
      casas.push({ x, y, px: a, py: b, pontos: pts.flat(), igual });
    }));
    return { casas, beiras };
  }
  const poligono = (k, pontos) => { k.beginPath(); pontos.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); };
  // Fibra do papel: riscos curtos e fracos, para o papel não ficar liso de tela
  function fibra(k, larg, alt, papel, quantos = 2600) {
    const r = sorteio(papel);
    for (let i = 0; i < quantos; i += 1) {
      k.fillStyle = r() < 0.5 ? C.mistura(papel, C.jornal, 0.86) : C.mistura(papel, C.tinta, 0.95);
      k.fillRect(Math.floor(r() * larg), Math.floor(r() * alt), 1 + Math.floor(r() * 5), 1);
    }
  }

  // ------------------------------------------------------------------ 5. peças comuns
  const texto = (k, t, x, y, { fonte, cor = C.tinta, beira = C.jornal, larg = 4, alinha = 'center' }) => {
    k.font = fonte; k.textAlign = alinha; k.textBaseline = 'alphabetic'; k.lineJoin = 'round';
    if (larg > 0) { k.strokeStyle = beira; k.lineWidth = larg; k.strokeText(t, x, y); }
    k.fillStyle = cor; k.fillText(t, x, y);
  };
  // Estrela de n pontas, para sinais e golpes fortes
  function estrela(k, x, y, fora, dentro, n, giro = 0) {
    k.beginPath();
    for (let i = 0; i < 2 * n; i += 1) { const a = giro + (i * Math.PI) / n, r = i % 2 ? dentro : fora; k.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
    k.closePath();
  }
  // A faixa da Mula ou da fila do Estouro, em trechos de pixel (a mesma conta de dangerLanes.ts)
  function faixas(q, cam) {
    const m = q.forest.mule, lista = [];
    if (m) {
      const a = m.laneX * T - cam.x, b = m.laneY * T - cam.y, c = a + m.laneWidth * T, d = b + m.laneHeight * T;
      const lim = (v, t) => Math.max(-60, Math.min(t + 60, v));
      lista.push({ mula: true, deitada: m.isHorizontal, sentido: m.direction, cheio: m.isCrossing ? 1 : m.warnProgress, corre: m.isCrossing,
        trechos: [m.isHorizontal ? [lim(a, W), b, lim(c, W), d] : [a, lim(b, H), c, lim(d, H)]] });
    }
    const fila = filaDoEstouro(q);
    if (fila.length) {
      const deitada = Math.abs(fila[0].toX - fila[0].fromX) > 1e-6, sentido = Math.sign(deitada ? fila[0].toX - fila[0].fromX : fila[0].toY - fila[0].fromY);
      lista.push({ deitada, sentido, cheio: Math.max(...fila.map((l) => l.progress)), corre: fila.every((l) => l.isDashing), trechos: fila.map((l) => {
        const [x0, x1] = [l.fromX, l.toX].map((v) => v * T - cam.x).sort((u, v) => u - v), [y0, y1] = [l.fromY, l.toY].map((v) => v * T - cam.y).sort((u, v) => u - v), r = 0.6 * T;
        return deitada ? [x0, y0 - r, x1, y1 + r] : [x0 - r, y0, x1 + r, y1];
      }) });
    }
    return lista;
  }
  function filaDoEstouro(q) {
    if (q.forest.phase !== 'turn' || q.forest.turnId !== 'estouro') return [];
    const grupos = new Map();
    for (const l of q.threats.charges) {
      const dx = l.toX - l.fromX, dy = l.toY - l.fromY;
      if (l.isBoss || (Math.abs(dx) > 1e-6 && Math.abs(dy) > 1e-6)) continue;
      const g = Math.abs(dy) <= 1e-6 ? `h${Math.sign(dx)}` : `v${Math.sign(dy)}`;
      grupos.set(g, [...(grupos.get(g) ?? []), l]);
    }
    return [...grupos.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  }
  // Une os trechos da faixa num caminho só, com folga em volta
  const traçaFaixa = (k, f, folga = 0) => { k.beginPath(); for (const [a, b, c, d] of f.trechos) k.rect(a - folga, b - folga, c - a + 2 * folga, d - b + 2 * folga); };
  // A parte da faixa que já encheu
  const parteCheia = (f) => ({ ...f, trechos: f.trechos.map(([a, b, c, d]) => {
    const p = f.cheio;
    if (f.deitada) return f.sentido > 0 ? [a, b, a + (c - a) * p, d] : [c - (c - a) * p, b, c, d];
    return f.sentido > 0 ? [a, b, c, b + (d - b) * p] : [a, d - (d - b) * p, c, d];
  }) });
  // Onde vão as setas da faixa: de 120 em 120 px, no rumo dela
  function setas(f, desenha, passo = 120) {
    for (const [a, b, c, d] of f.trechos) {
      const [ini, fim, meio, meia] = f.deitada ? [a, c, (b + d) / 2, (d - b) / 2] : [b, d, (a + c) / 2, (c - a) / 2];
      for (let p = ini + 60; p < fim - 20; p += passo) desenha(f.deitada ? p : meio, f.deitada ? meio : p, f.deitada ? (f.sentido > 0 ? 0 : Math.PI) : (f.sentido * Math.PI) / 2, Math.min(meia, 72));
    }
  }
  function chevron(k, x, y, ang, meia, esp) {
    const c = Math.cos(ang), s = Math.sin(ang), p = (u, v) => [x + u * c - v * s, y + u * s + v * c], a = meia * 0.55, h = a * 0.62;
    k.beginPath(); [p(h, 0), p(-h * 0.35, -a), p(-h * 0.35 - esp, -a), p(h - esp, 0), p(-h * 0.35 - esp, a), p(-h * 0.35, a)].forEach(([u, v], i) => (i ? k.lineTo(u, v) : k.moveTo(u, v))); k.closePath();
  }
  // Trama de riscos inclinados, pintada uma vez e repetida
  function trama(k, cor, larg, passo, fundo = null) {
    const c = carimbo(`trama|${cor}|${larg}|${passo}|${fundo}`, passo, passo, (t) => {
      if (fundo) { t.fillStyle = fundo; t.fillRect(0, 0, passo, passo); }
      t.strokeStyle = cor; t.lineWidth = larg * Math.SQRT1_2 * 1.02; t.beginPath();
      for (const d of [-passo, 0, passo]) { t.moveTo(d - 2, passo + 2); t.lineTo(d + passo + 2, -2); }
      t.stroke();
    });
    return k.createPattern(c, 'repeat');
  }

  // ------------------------------------------------------------------ 6. a cena
  const TAM = { FIGURA, CHEFE, MULA };
  /*
   * Desenha um quadro. Ordem do jogo, com os consertos do diagnóstico, iguais nas três versões:
   *   beira de papel nas figuras; quem está mais embaixo passa na frente; o Corpo-Seco por último entre as visagens;
   *   linha de investida com contorno e por cima do bando; "!" juntos viram um; vida da visagem em tinta e só depois
   *   do primeiro golpe; vida baixa avisada junto da personagem; sem aro vermelho onde a Neblina sumiu.
   */
  function cria(estilo) {
    return (canvas, q, efeitos = [], { ocultar = [], hora = 'dia', bioma = 'mata-atlantica' } = {}) => {
      const z = nitidez(), larguraReal = Math.round(W * z), alturaReal = Math.round(H * z);
      if (canvas.width !== larguraReal || canvas.height !== alturaReal) { canvas.width = larguraReal; canvas.height = alturaReal; }
      const k = canvas.getContext('2d', z === 1 ? { willReadFrequently: true } : undefined);
      k.setTransform(z, 0, 0, z, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over'; k.setLineDash([]);
      const mostra = (p) => !ocultar.includes(p), mapa = MAPAS[q.mapId], cam = camera(q, mapa), pal = estilo.paleta(bioma, hora);
      const larg = mapa.linhas[0].length * T, alt = mapa.linhas.length * T, id = `${estilo.id}|${q.mapId}|${bioma}|${hora}`;
      const px = (v) => v * T - cam.x, py = (v) => v * T - cam.y, eu = { x: px(q.playerX), y: py(q.playerY) };
      const E = { k, q, pal, px, py, eu, hora, bioma, cam };

      k.drawImage(carimbo(`chao|${id}`, larg, alt, (c) => estilo.chao(c, mapa, pal, larg, alt)), -cam.x, -cam.y);
      for (const p of q.mudPools) estilo.lama(E, px(p.x), py(p.y), p.radius * T, p.uid);
      k.drawImage(carimbo(`mata|${id}`, larg, alt, (c) => estilo.cenario(c, mapa, pal, larg, alt)), -cam.x, -cam.y);
      if (q.forest.phase === 'breath') estilo.luzDoRespiro(E);
      estilo.passagem(E, px(mapa.saida[0] + 0.5), py(mapa.saida[1] + 0.5));
      for (const s of q.forest.stumps) estilo.roda(E, px(s.x), py(s.y), s.reach * T, s);
      if (q.forest.botija) estilo.luzDaBotija(E, px(q.forest.botija.x), py(q.forest.botija.y));
      if (mostra('faixa')) for (const f of faixas(q, cam)) estilo.faixa(E, f);
      if (q.attackRange > 0) estilo.alcance(E, eu.x, eu.y, q.attackRange * T);
      for (const p of q.footprints) estilo.pegada(E, px(p.x), py(p.y), p);
      const cerracao = q.forest.turnId === 'cerracao' && q.forest.phase === 'turn';
      if (mostra('marca') && !cerracao) for (const m of q.threats.reappearMarks) estilo.fio(E, px(m.fromX), py(m.fromY), px(m.x), py(m.y));

      const fila = new Set(filaDoEstouro(q).map((l) => l.uid));
      const linhas = q.threats.charges.filter((l) => !fila.has(l.uid)).map((l) => {
        // A seta sai da beira do corpo, e não do meio do rosto de quem avisa
        const [x0, y0, x1, y1] = [px(l.fromX), py(l.fromY), px(l.toX), py(l.toY)], n = Math.hypot(x1 - x0, y1 - y0), p = n > 0 ? Math.min(0.5, (l.isBoss ? 38 : 25) / n) : 0;
        return { x0: x0 + (x1 - x0) * p, y0: y0 + (y1 - y0) * p, x1, y1, n, cheio: l.progress, corre: l.isDashing, chefe: l.isBoss };
      }).filter((l) => l.n > 6);
      if (estilo.noChao) estilo.noChao(E, mostra('linha') ? linhas : [], mostra('marca') ? q.threats.reappearMarks : []); // marcas por baixo de todas as figuras. Só a assinatura usa

      const ordem = [...q.enemies].sort((a, b) => a.y - b.y || a.uid - b.uid);
      // Na pilha, só quem está na frente mostra a vida: trinta barras juntas não informam nada
      const tapada = (e) => { const i = ordem.indexOf(e); return ordem.some((f, j) => j > i && !f.isFading && Math.abs(f.x - e.x) < 0.55 && f.y - e.y < 0.75); };
      const olha = (e) => (e.x <= q.playerX ? 1 : -1);
      const umaVisagem = (e) => {
        const x = px(e.x), y = py(e.y), tam = e.isBoss ? CHEFE : FIGURA;
        if (x < -80 || x > W + 80 || y < -80 || y > H + 80) return;
        estilo.visagem(E, e, x, y, tam, olha(e));
        if (mostra('barras') && !e.isFading && e.hpFraction < 1 && (e.isBoss || !tapada(e))) estilo.barra(E, x, y - tam / 2 - 5, e.isBoss ? 60 : 28, e.hpFraction);
      };
      ordem.filter((e) => e.isFading).forEach(umaVisagem);
      ordem.filter((e) => !e.isFading && !e.isBoss).forEach(umaVisagem);
      if (q.forest.fog > 0) estilo.nevoa(E, q.forest.fog);
      if (mostra('linha')) estilo.linhas(E, linhas);
      ordem.filter((e) => e.isBoss).forEach(umaVisagem);
      for (const s of q.forest.stumps) estilo.premio(E, px(s.x), py(s.y), s.prize, s);
      if (q.forest.botija) estilo.botija(E, px(q.forest.botija.x), py(q.forest.botija.y));
      if (mostra('marca')) for (const m of q.threats.reappearMarks) estilo.marca(E, px(m.x), py(m.y), m.progress);
      if (mostra('sinais')) {
        const feitos = [];
        for (const e of [...ordem].reverse()) {
          const x = px(e.x), y = py(e.y) - (e.isBoss ? CHEFE : FIGURA) / 2 - 12;
          if (e.isBoss) estilo.nome(E, 'Corpo-Seco', x, py(e.y) + CHEFE / 2 + 18);
          const sinal = e.isWarning ? '!' : e.isConfused ? '?' : null;
          if (!sinal || feitos.some((f) => f.sinal === sinal && Math.hypot(f.x - x, f.y - y) < 26)) continue;
          feitos.push({ sinal, x, y }); estilo.sinal(E, x, y, sinal, e.isBoss);
        }
      }
      for (const g of q.projectiles) estilo.golpe(E, px(g.x), py(g.y), g);
      if (mostra('personagem')) {
        estilo.pe(E, eu.x, eu.y + FIGURA / 2);
        if (q.isHurt) estilo.golpeLevado(E, eu.x, eu.y);
        estilo.personagem(E, q.activeId, eu.x, eu.y, FIGURA);
        if (q.isInvulnerable) estilo.vento(E, eu.x, eu.y);
        estilo.barraDoGolpe(E, eu.x, eu.y + FIGURA / 2 + 8, q.attackProgress);
        const nome = q.team.find((m) => m.isActive)?.name; if (nome) estilo.nome(E, nome, eu.x, eu.y + FIGURA / 2 + 34);
        if (q.hpFraction <= 0.3 && q.hpFraction > 0) estilo.vidaBaixa(E, eu.x, eu.y - FIGURA / 2, q.hpFraction);
      }
      if (q.forest.mule && mostra('mula')) {
        const m = q.forest.mule, d = m.direction;
        const x = m.isCrossing ? px(m.x) : m.isHorizontal ? (d > 0 ? MULA / 2 : W - MULA / 2) : px(m.x);
        const y = m.isCrossing ? py(m.y) : m.isHorizontal ? py(m.y) : d > 0 ? FAIXA + MULA * 0.6 : H - FAIXA - MULA / 2;
        estilo.mula(E, x, y, MULA, m);
        if (!m.isCrossing) estilo.sinal(E, m.isHorizontal ? x + d * 74 : x + 74, m.isHorizontal ? y - 50 : y - 30, '!', true);
      }
      for (const e of efeitos) {
        const { look } = e, x = px(e.x), sobe = e.ageSeconds / 0.8;
        if (look.kind === 'text') { if (sobe < 1) estilo.numero(E, look, x, py(e.y - sobe), sobe > 0.75 ? 0.6 : 1); }
        else if (look.kind === 'ring' && look.color !== '#ff5a3c') estilo.aro(E, x, py(e.y), look.radius * T * Math.min(1, 0.4 + sobe), 1 - sobe);
        else if (look.kind === 'splash') estilo.respingo(E, x, py(e.y), e.ageSeconds / 0.4);
      }
      if (mostra('painel')) {
        estilo.painel(E);
        if (q.forest.phase === 'breath') estilo.galo(E, W / 2, FAIXA + 34);
        if (q.threats.isBossArrivalSoon && q.threats.bossArrivalSeconds !== null) estilo.chegada(E, Math.ceil(q.threats.bossArrivalSeconds));
        const seta = (alvo) => {
          if (alvo.x > 0 && alvo.x < W && alvo.y > FAIXA && alvo.y < H - FAIXA) return null;
          const cx = [40, W - 40], cy = [FAIXA + 36, H - FAIXA - 36], dx = alvo.x - eu.x, dy = alvo.y - eu.y;
          const t = Math.max(0, Math.min(1, dx > 0 ? (cx[1] - eu.x) / dx : dx < 0 ? (cx[0] - eu.x) / dx : 9, dy > 0 ? (cy[1] - eu.y) / dy : dy < 0 ? (cy[0] - eu.y) / dy : 9));
          return { x: Math.max(cx[0], Math.min(cx[1], eu.x + dx * t)), y: Math.max(cy[0], Math.min(cy[1], eu.y + dy * t)), ang: Math.atan2(dy, dx) };
        };
        for (const s of q.forest.stumps) { const a = seta({ x: px(s.x), y: py(s.y) }); if (a) estilo.medalha(E, a, s.prize); }
        if (q.threats.boss) { const a = seta({ x: px(q.threats.boss.x), y: py(q.threats.boss.y) }); if (a) estilo.setaDoChefe(E, a, q.threats.boss.distance); }
      }
    };
  }
  // Põe a versão na página e atende ao contrato do método de leitura
  function registra(numero, estilo) {
    const desenha = cria(estilo);
    window.desenharLeitura = desenha;
    window.TAMANHO_DO_MAPA = { w: 32, h: 20 };
    (window.VERSOES ??= {})[numero] = { desenha, estilo };
  }
  return { T, W, H, FAIXA, TAM, MAPAS, C, sorteio, entalha, circulo, goiva, folha, carimbo, pintaFigura, figura, beira, regiao, poligono, fibra, texto, estrela, faixas, traçaFaixa, parteCheia, setas, chevron, trama, cria, registra, tipoEm };
})();
