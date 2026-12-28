/*
 * Metodo de leitura do mapa (Encantados). Contas puras sobre pixels. Roda na pagina que tem
 * window.desenharLeitura(canvas, quadro, efeitos, { ocultar, hora }), igual para qualquer versao do mapa.
 *
 * Ideia central: desenhar a mesma cena COM e SEM uma peca. Os pixels que mudam sao o que se ve dela.
 *   pegada da peca (inteira) = (chao + peca) contra (so o chao)
 *   parte visivel            = (cena completa) contra (cena completa sem a peca), dentro da pegada
 * Muda = distancia de cor (Lab, CIE76) de 10 ou mais. Contraste = formula da WCAG 2.
 */
(() => {
  const W = 960, H = 576, PAINEL = 44, LADRILHO = 48, MUDA = 10;
  const LIN = Float32Array.from({ length: 256 }, (_, v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  // Machado, Oliveira e Fernandes (2009), severidade 1,0, aplicadas em RGB linear
  const DALTONISMO = {
    protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
    deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
    tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  };

  // ---------------------------------------------------------------- cor
  const luzDe = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
  const razao = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  function labLinear(r, g, b) {
    const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
    const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
    const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const lab = (r, g, b) => labLinear(LIN[r], LIN[g], LIN[b]);
  function ver([r, g, b], jeito) { // [r, g, b] de 0 a 255 -> Lab como a pessoa ve
    const l = [LIN[r | 0], LIN[g | 0], LIN[b | 0]];
    if (jeito === 'cinza') { const y = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; return labLinear(y, y, y); }
    const m = DALTONISMO[jeito];
    if (!m) return labLinear(...l);
    const s = [0, 1, 2].map((i) => Math.min(1, Math.max(0, m[3 * i] * l[0] + m[3 * i + 1] * l[1] + m[3 * i + 2] * l[2])));
    return labLinear(...s);
  }
  function de2000([L1, a1, b1], [L2, a2, b2]) {
    const rad = Math.PI / 180, c7 = 25 ** 7;
    const cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
    const g = 0.5 * (1 - Math.sqrt(cm ** 7 / (cm ** 7 + c7)));
    const [p1, p2] = [(1 + g) * a1, (1 + g) * a2];
    const [C1, C2] = [Math.hypot(p1, b1), Math.hypot(p2, b2)];
    const ang = (b, a) => (a === 0 && b === 0 ? 0 : (Math.atan2(b, a) / rad + 360) % 360);
    const [h1, h2] = [ang(b1, p1), ang(b2, p2)];
    let dh = h2 - h1;
    if (C1 * C2 === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
    const dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * rad);
    const Lm = (L1 + L2) / 2, Cm = (C1 + C2) / 2;
    let hm = h1 + h2;
    if (C1 * C2 !== 0) hm = Math.abs(h1 - h2) <= 180 ? hm / 2 : hm < 360 ? (hm + 360) / 2 : (hm - 360) / 2;
    const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) +
      0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
    const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
    const SC = 1 + 0.045 * Cm, SH = 1 + 0.015 * Cm * T;
    const RT = -Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad) * 2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + c7));
    return Math.sqrt(((L2 - L1) / SL) ** 2 + ((C2 - C1) / SC) ** 2 + (dH / SH) ** 2 + RT * ((C2 - C1) / SC) * (dH / SH));
  }

  // ---------------------------------------------------------------- fotos e mascaras
  const telas = {};
  function foto(quadro, efeitos = [], ocultar = [], hora = 'dia') {
    const c = (telas.a ??= document.createElement('canvas'));
    window.desenharLeitura(c, quadro, efeitos, { ocultar, hora, ...(window.BIOMA_LEITURA ? { bioma: window.BIOMA_LEITURA } : {}) });
    if (window.ESCALA_LEITURA) { // como o navegador mostra o mapa encolhido: 0.725 na tela de 1024 e 0.804 na de 800
      const b = (telas.b ??= document.createElement('canvas')); const k = b.getContext('2d', { willReadFrequently: true });
      b.width = Math.round(W * window.ESCALA_LEITURA); b.height = Math.round(H * window.ESCALA_LEITURA);
      k.drawImage(c, 0, 0, b.width, b.height);
      const d = c.getContext('2d'); d.imageSmoothingEnabled = false; d.drawImage(b, 0, 0, W, H);
    }
    return c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  }
  // Pixels que mudam de uma foto para a outra. caixa: [x0, y0, x1, y1]
  function mudou(a, b, caixa = [0, 0, W, H], limiar = MUDA) {
    const m = new Uint8Array(W * H);
    let n = 0;
    for (let y = caixa[1]; y < caixa[3]; y += 1) {
      for (let x = caixa[0], p = y * W + x, i = 4 * p; x < caixa[2]; x += 1, p += 1, i += 4) {
        if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) continue;
        const u = lab(a[i], a[i + 1], a[i + 2]), v = lab(b[i], b[i + 1], b[i + 2]);
        if (Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) >= limiar) { m[p] = 1; n += 1; }
      }
    }
    m.n = n;
    return m;
  }
  const conta = (m, caixa = [0, 0, W, H], e = null) => {
    let n = 0;
    for (let y = caixa[1]; y < caixa[3]; y += 1) for (let x = caixa[0]; x < caixa[2]; x += 1) {
      const p = y * W + x; if (m[p] && (!e || e[p])) n += 1;
    }
    return n;
  };
  const vazio = (q, mais = {}) => ({
    ...q, enemies: [], projectiles: [], footprints: [], mudPools: [],
    threats: { ...q.threats, charges: [], reappearMarks: [], boss: null, isBossArrivalSoon: false },
    forest: { ...q.forest, stumps: [], mule: null, botija: null }, ...mais,
  });
  const SO_CHAO = ['personagem', 'painel', 'barras', 'faixa', 'linha', 'marca', 'sinais', 'mula'];
  const menos = (...pecas) => SO_CHAO.filter((p) => !pecas.includes(p));
  function camera(q) { // a mesma conta do jogo; mapas de hoje: 32 x 20 ladrilhos
    const mapa = window.TAMANHO_DO_MAPA ?? { w: 32, h: 20 };
    const eixo = (v, t, j) => Math.round(Math.max(0, Math.min(v * LADRILHO - j / 2, t * LADRILHO - j)));
    return { left: eixo(q.playerX, mapa.w, W), top: eixo(q.playerY, mapa.h, H) };
  }
  const caixaEm = (x, y, r) => [Math.max(0, Math.floor(x - r)), Math.max(0, Math.floor(y - r)),
    Math.min(W, Math.ceil(x + r)), Math.min(H, Math.ceil(y + r))];
  const mediana = (v) => { if (!v.length) return NaN; const s = Float64Array.from(v).sort(); return s[s.length >> 1]; };

  // Cor media (RGB) e luz mediana dos pixels de uma mascara; "miolo" tira a beira (n pixels de contorno)
  function erode(m, n) {
    let a = m;
    for (let k = 0; k < n; k += 1) {
      const b = new Uint8Array(W * H);
      for (let p = W; p < W * (H - 1); p += 1) if (a[p] && a[p - 1] && a[p + 1] && a[p - W] && a[p + W]) b[p] = 1;
      a = b;
    }
    return a;
  }
  function resumo(img, m) {
    let r = 0, g = 0, b = 0, n = 0; const luz = [];
    for (let p = 0; p < W * H; p += 1) if (m[p]) {
      const i = 4 * p; r += img[i]; g += img[i + 1]; b += img[i + 2]; n += 1; luz.push(luzDe(img[i], img[i + 1], img[i + 2]));
    }
    return { rgb: n ? [r / n, g / n, b / n].map(Math.round) : null, luz: mediana(luz), n };
  }


  // Cor principal de uma peca: a cor chapada mais comum dentro dela, sem contar o contorno de tinta (luz abaixo de 0,02)
  function corPrincipal(img, m) {
    const caixas = new Map(); let maior = null;
    for (let p = 0; p < W * H; p += 1) if (m[p]) {
      const i = 4 * p; if (luzDe(img[i], img[i + 1], img[i + 2]) < 0.02) continue;
      const k = ((img[i] >> 4) << 8) | ((img[i + 1] >> 4) << 4) | (img[i + 2] >> 4);
      const c = caixas.get(k) ?? [0, 0, 0, 0]; c[0] += img[i]; c[1] += img[i + 1]; c[2] += img[i + 2]; c[3] += 1; caixas.set(k, c);
      if (!maior || c[3] > maior[3]) maior = c;
    }
    return maior ? maior.slice(0, 3).map((v) => Math.round(v / maior[3])) : null;
  }

  // Borda legivel: em cada ponto do contorno visivel, ou dentro e fora tem contraste de 3, ou ha uma linha
  // (escura ou clara) com contraste de 3 contra os dois lados. Devolve a parte do contorno que passa.
  function borda(img, pegada, visivel, caixa, raio = window.RAIO_BORDA ?? 6) {
    const alcance = window.ALCANCE_BORDA ?? 5; // ate onde procura a linha, em pixels
    let total = 0, boa = 0; const soma = [];
    for (let y = caixa[1] + raio; y < caixa[3] - raio; y += 1) for (let x = caixa[0] + raio; x < caixa[2] - raio; x += 1) {
      const p = y * W + x;
      if (!pegada[p] || (pegada[p - 1] && pegada[p + 1] && pegada[p - W] && pegada[p + W])) continue;
      total += 1;
      if (!visivel[p]) { continue; }
      const dentro = [], fora = []; let min = 9, max = 0;
      for (let v = -raio; v <= raio; v += 1) for (let u = -raio; u <= raio; u += 1) {
        const q = p + v * W + u, i = 4 * q, l = luzDe(img[i], img[i + 1], img[i + 2]);
        (pegada[q] ? dentro : fora).push(l);
        if (Math.abs(u) + Math.abs(v) <= alcance) { min = Math.min(min, l); max = Math.max(max, l); }
      }
      const a = mediana(dentro), b = mediana(fora);
      const c = Math.max(razao(a, b), Math.min(razao(a, min), razao(b, min)), Math.min(razao(a, max), razao(b, max)));
      soma.push(c); if (c >= 3) boa += 1;
    }
    return { legivel: total ? boa / total : 0, contraste: mediana(soma), total };
  }

  // ---------------------------------------------------------------- pecas
  // Uma peca: como desenha-la sozinha no chao, e como tira-la da cena completa
  function pecas(q) {
    const lista = [];
    const mais = (nome, sozinha, ocultaSo, sem, ocultaSem) => lista.push({ nome, sozinha, ocultaSo, sem, ocultaSem });
    const t = q.threats, fl = q.forest;
    if (t.charges.length || fl.mule) {
      const so = vazio(q, { threats: { ...vazio(q).threats, charges: t.charges }, forest: { ...vazio(q).forest, mule: fl.mule } });
      mais('faixa', so, menos('faixa'), q, ['faixa']);
      mais('linha', so, menos('linha'), q, ['linha']);
    }
    if (t.reappearMarks.length) {
      mais('marca', vazio(q, { threats: { ...vazio(q).threats, reappearMarks: t.reappearMarks } }), menos('marca'), q, ['marca']);
    }
    if (q.enemies.some((e) => e.isBoss)) {
      mais('chefe', vazio(q, { enemies: q.enemies.filter((e) => e.isBoss) }), menos(), { ...q, enemies: q.enemies.filter((e) => !e.isBoss) }, []);
    }
    if (q.mudPools.length) mais('lama', vazio(q, { mudPools: q.mudPools }), menos(), { ...q, mudPools: [] }, []);
    if (fl.stumps.length || fl.botija) {
      mais('premio', vazio(q, { forest: { ...fl, mule: null } }), menos(), { ...q, forest: { ...fl, stumps: [], botija: null } }, []);
    }
    if (q.enemies.some((e) => e.isWarning)) {
      const so = vazio(q, { enemies: q.enemies.filter((e) => e.isWarning) });
      mais('sinais', so, menos('sinais'), q, ['sinais']);
      lista.at(-1).fundo = [so, SO_CHAO];
    }
    if (q.footprints.length) mais('pegada', vazio(q, { footprints: q.footprints }), menos(), { ...q, footprints: [] }, []);
    if (q.projectiles.length) mais('golpe', vazio(q, { projectiles: q.projectiles }), menos(), { ...q, projectiles: [] }, []);
    mais('personagem', vazio(q), menos('personagem'), q, ['personagem']);
    return lista;
  }
  const COBRE = {
    visagens: (q, e, o) => [{ ...q, enemies: [] }, e, o],
    numeros: (q, e, o) => [q, e.filter((x) => x.look.kind !== 'text'), o],
    efeitos: (q, e, o) => [q, e.filter((x) => x.look.kind === 'text'), o],
    painel: (q, e, o) => [q, e, [...o, 'painel']],
    premio: (q, e, o) => [{ ...q, forest: { ...q.forest, stumps: [], botija: null } }, e, o],
    personagem: (q, e, o) => [q, e, [...o, 'personagem']],
    mula: (q, e, o) => [q, e, [...o, 'mula']],
  };
  // Quanto de uma peca se ve na cena, dentro de um raio da personagem, e o que a cobre
  function visivel(q, efeitos, nome, { raio = 99, cobre = false, hora = 'dia', uid = null } = {}) {
    const peca = pecas(q).find((p) => p.nome === nome);
    if (!peca) return null;
    const so = (quadro) => (uid === null ? quadro : { ...quadro, enemies: quadro.enemies.filter((e) => e.uid === uid),
      threats: { ...quadro.threats, charges: quadro.threats.charges.filter((e) => e.uid === uid), reappearMarks: quadro.threats.reappearMarks.filter((e) => e.uid === uid) } });
    const [fundo, ocultaFundo] = peca.fundo ?? [vazio(q), SO_CHAO];
    const pegada = mudou(foto(so(peca.sozinha), [], peca.ocultaSo, hora), foto(so(fundo), [], ocultaFundo, hora));
    if (raio < 99) {
      const c = camera(q), x = q.playerX * LADRILHO - c.left, y = q.playerY * LADRILHO - c.top;
      for (let p = 0; p < W * H; p += 1) if (pegada[p] && Math.hypot((p % W) - x, Math.floor(p / W) - y) > raio * LADRILHO) pegada[p] = 0;
    }
    const inteira = conta(pegada);
    if (inteira < 20) return null;
    const parte = (muda) => {
      const [a, ea, oa] = muda(q, efeitos, []), [b, eb, ob] = muda(peca.sem, efeitos, peca.ocultaSem);
      return conta(mudou(foto(a, ea, oa, hora), foto(b, eb, ob, hora)), undefined, pegada) / inteira;
    };
    const r = { inteira, visivel: parte((...x) => x) };
    if (cobre) r.cobre = Object.fromEntries(Object.entries(COBRE).filter(([k]) => k !== nome)
      .map(([k, muda]) => [k, parte(muda) - r.visivel]));
    return r;
  }

  // ---------------------------------------------------------------- bando
  function bando(q, efeitos, hora = 'dia', jeito = null) {
    const c = camera(q), completa = foto(q, efeitos, [], hora), chao = foto(vazio(q), [], SO_CHAO, hora);
    const lista = [];
    const figuras = q.enemies.map((e, i) => ({ e, i, x: e.x * LADRILHO - c.left, y: e.y * LADRILHO - c.top, r: e.isBoss ? 62 : 42 }))
      .filter(({ x, y }) => x > 0 && x < W && y > PAINEL && y < H - (q.team.length > 1 ? PAINEL : 0));
    for (const { e, i, x, y, r } of figuras) {
      const caixa = caixaEm(x, y, r);
      const pegada = mudou(foto(vazio(q, { enemies: [e] }), [], SO_CHAO, hora), chao, caixa);
      const v = mudou(completa, foto({ ...q, enemies: q.enemies.filter((_, k) => k !== i) }, efeitos, [], hora), caixa);
      const parte = conta(v, caixa, pegada) / Math.max(1, conta(pegada, caixa));
      const b = borda(completa, pegada, v, caixa);
      lista.push({ id: e.enemyId, some: e.isFading, chefe: e.isBoss, avisa: e.isWarning, visivel: parte, borda: b.legivel, contraste: b.contraste,
        longe: Math.hypot(e.x - q.playerX, e.y - q.playerY), cor: resumoCaixa(completa, x, y, jeito) });
    }
    const px = q.playerX * LADRILHO - c.left, py = q.playerY * LADRILHO - c.top;
    const caixaP = caixaEm(px, py, 60);
    const semP = foto(q, efeitos, ['personagem'], hora);
    const pegadaP = mudou(foto(vazio(q), [], menos('personagem'), hora), chao, caixaP), vP = mudou(completa, semP, caixaP);
    const bP = borda(completa, pegadaP, vP, caixaP);
    const eu = { visivel: conta(vP, caixaP, pegadaP) / Math.max(1, conta(pegadaP, caixaP)), borda: bP.legivel, contraste: bP.contraste, cor: resumoCaixa(completa, px, py, jeito) };
    // Fila de destaque: quao longe a mancha de cada figura esta da mancha tipica das outras
    const todos = [eu, ...lista.filter((v) => !v.some)];
    const fila = (usa) => {
      const tipo = usa.map((k) => mediana(todos.map((t) => t.cor[k])));
      const d = todos.map((t) => Math.hypot(...usa.map((k, j) => t.cor[k] - tipo[j])));
      return { lugar: 1 + d.filter((v) => v > d[0]).length, de: todos.length, distancia: d[0], tipica: mediana(d) };
    };
    // Chao livre, na tela e a ate 2 ladrilhos da personagem
    const ocupado = mudou(completa, foto(vazio(q), [], menos('painel'), hora));
    let livre = 0, area = 0, perto = 0, areaPerto = 0;
    for (let y = PAINEL; y < H - (q.team.length > 1 ? PAINEL : 0); y += 1) for (let x = 0; x < W; x += 1) {
      const o = !ocupado[y * W + x]; area += 1; livre += o;
      if (Math.hypot(x - px, y - py) <= 2 * LADRILHO) { areaPerto += 1; perto += o; }
    }
    const cont = lista.filter((v) => !v.some);
    const separa = (v) => v.visivel >= 0.5 && v.borda >= 0.4;
    return { visagens: lista.length, contam: cont.length, inteiras: cont.filter((v) => v.visivel >= 0.5).length,
      separadas: cont.filter(separa).length, perto: cont.filter((v) => v.longe <= 2.5).length,
      separadasPerto: cont.filter((v) => v.longe <= 2.5 && separa(v)).length, eu,
      filaCor: fila([0, 1, 2]), filaCinza: fila([0, 3]), chaoLivre: livre / area, chaoLivrePerto: perto / areaPerto, lista };
  }
  // Mancha de uma figura: Lab medio e variacao de luz num quadrado de 1 ladrilho
  function resumoCaixa(img, x, y, jeito = null) {
    const c = caixaEm(x, y, 24); let L = 0, a = 0, b = 0, n = 0, L2 = 0;
    for (let v = c[1]; v < c[3]; v += 1) for (let u = c[0]; u < c[2]; u += 1) {
      const i = 4 * (v * W + u), k = jeito ? ver([img[i], img[i + 1], img[i + 2]], jeito) : lab(img[i], img[i + 1], img[i + 2]); L += k[0]; a += k[1]; b += k[2]; L2 += k[0] ** 2; n += 1;
    }
    return [L / n, a / n, b / n, Math.sqrt(Math.max(0, L2 / n - (L / n) ** 2))];
  }

  // ---------------------------------------------------------------- vermelho
  // Quanto do vermelho e do laranja da tela e perigo. Vermelho: matiz de 10 a 65 graus e croma de 45 ou mais.
  function vermelho(q, efeitos, hora = 'dia') {
    const img = foto(q, efeitos, [], hora);
    const semPerigo = foto({ ...q, enemies: q.enemies.map((e) => ({ ...e, isWarning: false })) }, efeitos.filter((e) => e.look.color !== '#ff5a3c'),
      ['faixa', 'linha', 'marca', 'sinais', 'mula'], hora);
    const eh = (d, i) => { const k = lab(d[i], d[i + 1], d[i + 2]); const h = (Math.atan2(k[2], k[1]) * 180) / Math.PI; return Math.hypot(k[1], k[2]) >= 45 && h >= 10 && h <= 65; };
    let total = 0, perigo = 0;
    for (let i = 4 * W * PAINEL; i < 4 * W * (H - PAINEL); i += 4) if (eh(img, i)) { total += 1; if (!eh(semPerigo, i)) perigo += 1; }
    return { total, perigo, resto: total - perigo };
  }


  // ---------------------------------------------------------------- catalogo
  // Cada peca do jogo, sozinha, num ponto do mapa. Serve para medir contra o chao e uma contra a outra.
  const CHAOS = { grama: [18, 12.3], trilha: [15, 10], arvore: [11, 13], agua: [10, 5.5] };
  function catalogo([x, y], mapId = 'beira-da-mata') {
    const semMata = { phase: 'none', turnId: null, turnName: null, secondsLeft: 0, mule: null, fog: 0, stumps: [], botija: null };
    const base = { mapId, activeId: 'saci', playerX: x - 2, playerY: y, hpFraction: 1, hp: 190, maxHp: 190, isHurt: false, isInvulnerable: false,
      attackProgress: 0.5, specialReadiness: 1, team: [{ encantadoId: 'saci', key: '1', name: 'Saci', hpFraction: 1, specialReadiness: 1, isActive: true, isDown: false }],
      swapReadiness: 1, secondsLeft: 100, lootCount: 0, trailCount: 0, attackRange: 0, projectileRadius: 0.15, projectiles: [], footprints: [], enemies: [], mudPools: [],
      threats: { charges: [], reappearMarks: [], bossArrivalSeconds: null, isBossArrivalSoon: false, boss: null }, forest: semMata };
    const lista = [];
    const por = (nome, grupo, mais, efeitos = [], mostra = [], sem = null) =>
      lista.push({ nome, grupo, com: [{ ...base, ...mais }, efeitos, menos(...mostra)], sem: sem ?? [{ ...base, playerX: (mais.playerX ?? base.playerX) }, [], SO_CHAO] });
    const visagem = (enemyId, mais = {}) => ({ uid: 1, enemyId, name: enemyId, level: 5, x, y, hpFraction: 0.6, isSlowed: false, isConfused: false, isBurning: false, isBoss: false, isWarning: false, isFading: false, ...mais });
    for (const id of ['saci', 'curupira', 'iara', 'caipora', 'boitata']) por(id, 'personagem', { activeId: id, playerX: x, team: [] }, [], ['personagem']);
    for (const [nome, id] of [['neblina', 'visagem-da-neblina'], ['vulto', 'vulto-da-capoeira'], ['assombro', 'assombro-do-brejo']]) {
      por(nome, 'visagem', { enemies: [visagem(id)] });
      por(`${nome} lenta`, 'lenta', { enemies: [visagem(id, { isSlowed: true })] });
    }
    por('neblina sumindo', 'estado', { enemies: [visagem('visagem-da-neblina', { isFading: true })] });
    por('corpo-seco', 'visagem', { enemies: [visagem('corpo-seco', { isBoss: true })] });
    for (const id of ['saci', 'curupira', 'iara', 'caipora', 'boitata']) por(`golpe ${id}`, 'golpe', { projectiles: [{ uid: 1, isSpecial: false, ownerId: id, isExtra: false, x, y }] });
    por('golpe curupira de tras', 'golpe', { projectiles: [{ uid: 1, isSpecial: false, ownerId: 'curupira', isExtra: true, x, y }] });
    por('golpe especial', 'golpe', { projectiles: [{ uid: 1, isSpecial: true, ownerId: 'boitata', isExtra: false, x, y }] });
    const mata = (m) => ({ forest: { ...semMata, phase: 'turn', ...m } });
    const mula = { laneX: x - 1.5, laneY: 0, laneWidth: 3, laneHeight: 20, isCrossing: false, isHorizontal: false, direction: 1, x, y: -1, length: 2 };
    por('faixa da mula, comeco', 'perigo', mata({ turnId: 'mula', mule: { ...mula, warnProgress: 0.05 } }), [], ['faixa']);
    por('faixa da mula, cheia', 'perigo', mata({ turnId: 'mula', mule: { ...mula, warnProgress: 0.98 } }), [], ['faixa']);
    const fila = [-1.2, 0, 1.2].map((d, k) => ({ uid: k + 1, isBoss: false, fromX: x - 5, fromY: y + d, toX: x + 5, toY: y + d, isDashing: false, progress: 0.1 }));
    por('faixa do estouro', 'perigo', { ...mata({ turnId: 'estouro' }), threats: { ...base.threats, charges: fila } }, [], ['faixa']);
    const linha = { uid: 1, isBoss: false, fromX: x - 2.5, fromY: y - 0.2, toX: x + 2.5, toY: y + 0.2, isDashing: false, progress: 0 };
    por('linha, comeco do aviso', 'perigo', { threats: { ...base.threats, charges: [linha] } }, [], ['linha']);
    por('linha, fim do aviso', 'perigo', { threats: { ...base.threats, charges: [{ ...linha, progress: 1 }] } }, [], ['linha']);
    por('linha, correndo', 'perigo', { threats: { ...base.threats, charges: [{ ...linha, isDashing: true, progress: 1 }] } }, [], ['linha']);
    const marca = { uid: 1, enemyId: 'visagem-da-neblina', fromX: x + 4, fromY: y, x, y, progress: 0.1 };
    por('marca da neblina', 'perigo', { threats: { ...base.threats, reappearMarks: [marca] } }, [], ['marca']);
    const avisa = { enemies: [visagem('vulto-da-capoeira', { isWarning: true, y: y + 0.9 })] };
    por('sinal !', 'perigo', avisa, [], ['sinais'], [{ ...base, ...avisa }, [], SO_CHAO]);
    por('lama', 'lama', { mudPools: [{ uid: 1, x, y, radius: 1.1 }] });
    const toco = { x, y, prize: 'cura', progress: 0, reach: 2.6, isFilling: false };
    por('roda do toco', 'premio', mata({ turnId: 'estouro', stumps: [toco] }));
    por('botija', 'premio', mata({ turnId: 'botija', botija: { x, y } }));
    por('pegada de pacto', 'premio', { footprints: [{ uid: 1, isBond: false, name: 'Caipora', x, y }] });
    por('pegada de laco', 'premio', { footprints: [{ uid: 1, isBond: true, name: '', x, y }] });
    const texto = (t, color, isBig) => [{ x, y, ageSeconds: 0.16, look: { kind: 'text', text: t, color, isBig } }];
    por('numero do meu golpe', 'texto', {}, texto('14', '#f1ead8', false));
    por('numero critico', 'texto', {}, texto('31!', '#e8b93a', true));
    por('dano que levei', 'texto', {}, texto('-11', '#ff5a3c', true));
    const vv = { enemies: [visagem('vulto-da-capoeira', { y: y + 0.65 })] };
    por('barra da visagem', 'texto', vv, [], ['barras'], [{ ...base, ...vv }, [], SO_CHAO]);
    return lista;
  }
  // Mede uma peca: contraste do miolo, da beira e distancia de cor contra o chao que esta embaixo dela
  function medePeca({ nome, grupo, com, sem }, hora = 'dia', filtro = null) {
    let a = foto(...com, hora), b = foto(...sem, hora);
    if (filtro) { a = filtro(a); b = filtro(b); }
    const m = mudou(a, b), dentro = erode(m, 3);
    const beira = new Uint8Array(W * H), c2 = erode(m, 2);
    for (let p = 0; p < W * H; p += 1) if (m[p] && !c2[p]) beira[p] = 1;
    const grosso = conta(dentro) >= 30, corpo = resumo(a, grosso ? dentro : m), chao = resumo(b, m), traco = resumo(a, beira);
    const bd = borda(a, m, m, [0, 0, W, H]), principal = corPrincipal(a, m);
    return { nome, grupo, area: m.n, borda: bd.legivel, contorno: bd.contraste, principal, corpo: corpo.rgb, chao: chao.rgb, miolo: razao(corpo.luz, chao.luz), beira: razao(traco.luz, chao.luz),
      cor: principal && chao.rgb ? de2000(ver(principal), ver(chao.rgb)) : 0, mascara: m };
  }
  // Quanto duas silhuetas se parecem depois de centradas e postas no mesmo tamanho: 1 = iguais
  function forma(m) {
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let p = 0; p < W * H; p += 1) if (m[p]) { const x = p % W, y = (p / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const lado = Math.max(x1 - x0, y1 - y0, 1), n = 40, r = new Uint8Array(n * n);
    for (let v = 0; v < n; v += 1) for (let u = 0; u < n; u += 1) {
      const x = Math.round((x0 + x1) / 2 + (u / (n - 1) - 0.5) * lado), y = Math.round((y0 + y1) / 2 + (v / (n - 1) - 0.5) * lado);
      if (x >= 0 && x < W && y >= 0 && y < H) r[v * n + u] = m[y * W + x];
    }
    return r;
  }
  const parecidas = (r, s) => { let e = 0, o = 0; for (let k = 0; k < r.length; k += 1) { e += r[k] && s[k] ? 1 : 0; o += r[k] || s[k] ? 1 : 0; } return o ? e / o : 0; };
  // Escurecimento por cima de tudo (hipotese de noite): cor do veu e forca de 0 a 1
  const veu = ([r, g, b], forca) => (d) => { const s = new Uint8ClampedArray(d); for (let i = 0; i < s.length; i += 4) { s[i] = d[i] * (1 - forca) + r * forca; s[i + 1] = d[i + 1] * (1 - forca) + g * forca; s[i + 2] = d[i + 2] * (1 - forca) + b * forca; } return s; };


  // ---------------------------------------------------------------- criterios do metodo de nota
  const PERIGOS = ['faixa da mula, comeco', 'faixa da mula, cheia', 'faixa do estouro', 'linha, comeco do aviso', 'linha, fim do aviso', 'linha, correndo', 'marca da neblina', 'sinal !'];
  const VISAGENS = ['neblina', 'vulto', 'assombro', 'corpo-seco', 'neblina lenta', 'vulto lenta', 'assombro lenta'];
  const GOLPES = ['golpe saci', 'golpe curupira', 'golpe iara', 'golpe caipora', 'golpe boitata', 'golpe especial'];
  const PREMIO_PERIGO = [['roda do toco', 'faixa da mula, comeco'], ['roda do toco', 'faixa da mula, cheia'], ['roda do toco', 'marca da neblina'],
    ['botija', 'faixa da mula, cheia'], ['pegada de pacto', 'linha, fim do aviso'], ['pegada de pacto', 'pegada de laco']];
  const CORTE = { borda: 0.5, cor: 25, par: 10, golpe: 15 };
  const distancia = (a, b, jeito) => { const u = ver(a, jeito), v = ver(b, jeito); return jeito === 'cinza' ? Math.abs(u[0] - v[0]) : de2000(u, v); };
  // Pior caso de uma lista de jeitos de ver: ['normal'], ['cinza'] ou os tres daltonismos
  const pior = (a, b, jeitos) => Math.min(...jeitos.map((j) => distancia(a, b, j)));
  function medeCatalogo(hora) {
    return Object.fromEntries(['grama', 'trilha'].map((chao) => [chao, Object.fromEntries(catalogo(CHAOS[chao]).map((p) => {
      const r = medePeca(p, hora); delete r.mascara; return [p.nome, r];
    }))]));
  }
  // cat: o que medeCatalogo devolveu. cheias: cenas de tela cheia. perigos: cenas com aviso aceso.
  function criterios(cat, cheias, perigos, hora, jeitos) {
    const destaca = (nome) => ['grama', 'trilha'].every((c) => { const r = cat[c][nome]; return r.borda >= CORTE.borda || (r.principal && pior(r.principal, r.chao, jeitos) >= CORTE.cor); });
    const falham = (nomes) => nomes.filter((n) => !destaca(n));
    const cor = (n) => cat.grama[n].principal;
    // 1. achar a personagem e 4. separar visagens
    const b = cheias.flatMap(([q, e]) => jeitos.map((j) => bando(q, e, hora, j)));
    const porJeito = (f) => jeitos.map((_, k) => mediana(b.filter((x, i) => i % jeitos.length === k).map(f))); // mediana das cenas
    const lugar = Math.max(...porJeito((x) => (jeitos[0] === 'cinza' ? x.filaCinza : x.filaCor).lugar)), eu = Math.min(...porJeito((x) => x.eu.borda));
    const separadas = b.reduce((s, x) => s + x.separadas, 0) / Math.max(1, b.reduce((s, x) => s + x.contam, 0));
    // 2. ver o perigo: pecas que falham no chao e quanto se ve delas perto da personagem, na cena
    const vistos = perigos.flatMap(([q, e]) => ['faixa', 'linha', 'marca'].map((n) => visivel(q, e, n, { raio: 3, hora })?.visivel).filter((v) => v !== undefined));
    // 5. premio contra perigo e quanto do vermelho da tela e perigo
    const pares = PREMIO_PERIGO.filter(([x, y]) => pior(cor(x), cor(y), jeitos) < CORTE.par).map((x) => x.join(' x '));
    const v = perigos.map(([q, e]) => vermelho(q, e, hora)), soma = (k) => v.reduce((s, x) => s + x[k], 0);
    const pureza = soma('total') >= 2000 ? soma('perigo') / soma('total') : null; // null: quase nada na tela ainda parece vermelho
    // 6. ler vida: o que muda na tela quando a vida cai de 100% para 0 e para 15%
    const vida = (f) => { const [q] = cheias[0]; return foto({ ...q, enemies: [], hpFraction: f, hp: q.maxHp * f, team: q.team.map((m) => (m.isActive ? { ...m, hpFraction: f } : m)) }, [], [], hora); };
    const [cheia, zero, pouca] = [vida(1), vida(0), vida(0.15)], barra = mudou(cheia, zero), sinal = mudou(cheia, pouca);
    const c = camera(cheias[0][0]), [px, py] = [cheias[0][0].playerX * LADRILHO - c.left, cheias[0][0].playerY * LADRILHO - c.top];
    let perto = 0; for (let p = 0; p < W * H; p += 1) if (sinal[p] && Math.hypot((p % W) - px, ((p / W) | 0) - py) <= 2 * LADRILHO) perto += 1;
    const contrasteVida = razao(resumo(cheia, barra).luz, resumo(zero, barra).luz);
    // 7. golpe proprio
    const golpeSome = falham(GOLPES), golpePerigo = GOLPES.filter((g) => ['faixa da mula, cheia', 'linha, fim do aviso'].some((p) => pior(cor(g), cor(p), jeitos) < CORTE.golpe));
    return { lugar, borda: eu, perigoSome: falham(PERIGOS), perigoVisto: vistos.length ? vistos.filter((x) => x >= 0.5).length / vistos.length : null, visagemSome: falham(VISAGENS), separadas, pares, pureza,
      contrasteVida, sinalVidaBaixa: perto, golpeSome, golpePerigo, chaoLivrePerto: Math.min(...b.map((x) => x.chaoLivrePerto)) };
  }
  function notas(m) {
    const faixa = (n, um, dois) => (n <= dois ? 2 : n <= um ? 1 : 0);
    return {
      'achar a personagem': m.lugar === 1 && m.borda >= 0.7 ? 2 : m.lugar <= 3 && m.borda >= 0.5 ? 1 : 0,
      'ver o perigo': Math.max(0, faixa(m.perigoSome.length, 1, 0) - (m.perigoVisto !== null && m.perigoVisto < 0.75 ? 1 : 0)),
      'separar visagem de cenario': faixa(m.visagemSome.length, 1, 0),
      'separar visagens entre si': m.separadas >= 0.4 ? 2 : m.separadas >= 0.25 ? 1 : 0,
      'premio contra perigo': Math.max(0, faixa(m.pares.length, 1, 0) - (m.pureza === null || m.pureza < 0.5 ? 1 : 0)),
      'ler vida': m.contrasteVida < 3 ? 0 : m.sinalVidaBaixa >= 150 ? 2 : 1,
      'ver o golpe proprio': faixa(new Set([...m.golpeSome, ...m.golpePerigo]).size, 2, 0),
    };
  }

  window.Leitura = { CORTE, medeCatalogo, criterios, notas, corPrincipal, CHAOS, catalogo, medePeca, forma, parecidas, veu, W, H, LADRILHO, SO_CHAO, menos, luzDe, razao, lab, ver, de2000, foto, mudou, conta, vazio, camera, caixaEm, mediana,
    erode, resumo, borda, pecas, visivel, bando, vermelho };
})();
