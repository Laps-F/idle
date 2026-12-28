/*
 * CENA: o mapa na assinatura. Precisa de cores.js, motor.js, pecas-base.js, estilo-3.js, estilo-4.js, combinada.js,
 * entalhe.js, rostos.js, figuras.js e visagens.js. As peças são as mesmas em SVG, pintadas uma vez num carimbo.
 *   1. Tinteiro: pinta no canvas o SVG simples que o entalhe produz, sem esperar imagem carregar
 *   2. Carimbos: figura pronta, com lado, estado e aviso
 *   3. Chão, mato e água: plano 1, em tom do papel
 *   4. Estilo: o mesmo contrato da comparação. As opções vêm de quadro.arte
 *        bando: 'nenhum' | 'tinta' | 'fusao'     recorte: 'amarelo' | 'papel' | 'duplo' | 'halo'
 */
(() => {
const M = window.MOTOR, C = window.CORES, E = window.ENTALHE, V = window.VISAGENS, F = window.FIGURAS, R = window.ROSTOS, { T, W, H, FAIXA } = M, J = C.jornal, I = C.tinta;
const base = window.VERSOES['3+4'].estilo;

// ---------------------------------------------------------------- 1. tinteiro
const atributo = (t, n) => (t.match(new RegExp(`(?:^|\\s)${n}="([^"]*)"`)) ?? [])[1];
function pintaSvg(k, s) {
  const cortes = {}, pilha = []; let dentro = null;
  for (const [, fecha, nome, resto] of s.matchAll(/<(\/?)([a-zA-Z]+)([^>]*)>/g)) {
    if (nome === 'clipPath') { dentro = fecha ? null : atributo(resto, 'id'); continue; }
    if (nome === 'g' && fecha) { k.restore(); pilha.pop(); continue; }
    if (dentro) { if (nome === 'path') cortes[dentro] = new Path2D(atributo(resto, 'd')); continue; }
    if (nome !== 'g' && nome !== 'path') continue;
    const so = nome === 'path'; k.save(); if (!so) pilha.push(1);
    const clip = (atributo(resto, 'clip-path') ?? '').match(/#(\w+)/); if (clip) k.clip(cortes[clip[1]]);
    for (const [, f, a] of (atributo(resto, 'transform') ?? '').matchAll(/(\w+)\(([^)]*)\)/g)) {
      const v = a.trim().split(/[ ,]+/).map(Number);
      if (f === 'translate') k.translate(v[0], v[1] ?? 0); else if (f === 'scale') k.scale(v[0], v[1] ?? v[0]); else if (f === 'rotate') { k.translate(v[1] ?? 0, v[2] ?? 0); k.rotate((v[0] * Math.PI) / 180); k.translate(-(v[1] ?? 0), -(v[2] ?? 0)); }
    }
    if (!so) { const w = atributo(resto, 'stroke-width'), c = atributo(resto, 'stroke'); if (w) k.lineWidth = +w; if (c) k.strokeStyle = c; continue; }
    const p = new Path2D(atributo(resto, 'd')), fundo = atributo(resto, 'fill'), traco = atributo(resto, 'stroke');
    if (fundo) { k.fillStyle = fundo; k.fill(p); }
    if (traco) { k.strokeStyle = traco; k.lineWidth = +atributo(resto, 'stroke-width'); k.lineJoin = 'miter'; k.miterLimit = 2; k.stroke(p); }
    k.restore();
  }
}

// ---------------------------------------------------------------- 2. carimbos
const FOLGA = 40;
// Pinta uma vez e copia. faz(): o SVG da peça, na prancha de 120
function carimba(k, chave, faz, x, y, px, vira = 1, gira = 0) {
  const lado = Math.ceil((px * (120 + 2 * FOLGA)) / 120);
  const c = M.carimbo(`a|${chave}|${px}|${vira}|${gira}`, lado, lado, (n) => { n.translate(lado / 2, lado / 2); n.rotate((gira * Math.PI) / 180); n.scale((px / 120) * vira, px / 120); n.translate(-60, -60); pintaSvg(n, faz()); });
  k.drawImage(c, Math.round(x - lado / 2), Math.round(y - lado / 2));
}
// Roupa em tinta também no mapa: camisa clara derrubava a pessoa em destaque, em cinza (de 5º para 27º na pior cena)
const CRU = { camisa: I, corda: J, corte: J };
const CORDE = { saci: { gorro: C.saci, barra: J, calca: C.saci, ...CRU }, curupira: { cabelo: C.curupira, ...CRU }, iara: { cabelo: '#1f5a48', roupa: C.iara }, caipora: { cabelo: C.caipora, calca: C.caipora, ...CRU }, boitata: {} };
const eGente = (id) => id !== 'boitata';
const doMapa = (id, papel) => (eGente(id) ? F.inteira(id, { papel, cores: CORDE[id], mapa: true }) : V.capa(id, { papel }));
const retratoSvg = (id, papel = J) => (eGente(id) ? R.busto(id, 'B', { papel, cores: CORDE[id] }) : `<g transform="translate(-68 26) scale(1.36)">${V.capa(id, { papel, busto: true })}</g>`);
// Recorte de quem está em campo: sempre em volta toda, e sempre mais largo atrás. Muda a cor e o número de traços
function recorteSvg(id, jeito, eu) {
  const s = doMapa(id, J), ds = [...s.matchAll(/<(g|\/g|path)([^>]*)>/g)], so = (cor, w, dx = 0, dy = 0) => {
    let r = `<g transform="translate(${dx} ${dy})">`;
    for (const [, n, a] of ds) { if (n === '/g') r += '</g>'; else if (n === 'g') r += `<g${/transform/.test(a) ? ` transform="${atributo(a, 'transform')}"` : ''}>`; else if (!/data-corte|clip-path/.test(a) && !/stroke-width="2.4"/.test(a)) r += `<path d="${atributo(a, 'd')}" fill="${cor}" stroke="${cor}" stroke-width="${w}"/>`; }
    return `${r}</g>`; };
  const limpa = (t) => t.replace(/<g data-camada="[^"]*">/g, '<g>');
  // Tinta larga por fora e papel fino por dentro: em cinza, quem está em campo é a massa mais escura da tela (03)
  const camadas = { amarelo: [[I, 46], [eu, 22], [I, 9]], papel: [[I, 46], [J, 22], [I, 9]], duplo: [[J, 54], [I, 46], [J, 22], [I, 9]], halo: [] }[jeito];
  // Halo: um disco de papel talhado, com raios de tinta. Não é contorno: é um claro aberto na mata
  if (jeito === 'halo') { const raios = Array.from({ length: 26 }, (_, i) => { const a = (i * Math.PI) / 13 + 0.1, u = Math.cos(a), v = Math.sin(a), f = 84 + (i % 3) * 5 + (u < 0 ? 5 : 0); return `<path d="${E.talho(60 + u * 68, 62 + v * 68, 60 + u * f, 62 + v * f, 11)}" fill="${J}"/>`; }).join(''); return `<path d="${E.faceta(E.oval(60, 62, 73, 73), { passo: 12 })}" fill="${I}"/><path d="${E.faceta(E.oval(61, 61, 67, 67), { passo: 12 })}" fill="${J}"/>${raios}`; }
  return limpa(camadas.map(([c, w]) => so(c, w) + so(c, w - 4, -5, 2)).join(''));
}

// ---------------------------------------------------------------- 3. chão, mato e água
function chao(k, mapa, pal, larg, alt) {
  k.fillStyle = pal.papel; k.fillRect(0, 0, larg, alt); M.fibra(k, larg, alt, pal.papel);
  const { casas, beiras } = M.regiao(mapa, ':', 5), r = M.sorteio('talhos do chao'), risco = C.rala(pal.papel, pal.noite ? 1.4 : 1.35);
  k.fillStyle = pal.trilha; for (const c of casas) { M.poligono(k, c.pontos); k.fill(); }
  k.fillStyle = risco;
  // Hachura neutra: talhos retos e deitados, em moitas de 3. Nunca em 45 graus, nunca em tinta
  mapa.linhas.forEach((l, y) => [...l].forEach((q, x) => { if (q !== '.' || r() > 0.125) return; const a = x * T + 6 + r() * 14, b = y * T + 12 + r() * 20; for (let i = 0; i < 3; i += 1) k.fill(new Path2D(E.talho(a + i * 3, b + i * 6, a + 20 + r() * 12, b + i * 6 + 0.6, 2.6))); }));
  for (const b of beiras) if (r() < 0.6) { const [p, q] = [b.pontos[1], b.pontos[4]]; k.fill(new Path2D(E.talho(p[0], p[1], q[0], q[1], 3))); }
}
function cenario(k, mapa, pal) {
  const agua = M.regiao(mapa, '~', 4), mata = M.regiao(mapa, 'T', 3), r = M.sorteio('mato novo');
  k.fillStyle = pal.agua; for (const c of agua.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px + 5, c.py + 5, T - 10, T - 10); }
  k.fillStyle = pal.onda; for (const c of agua.casas) for (const v of [14, 33]) k.fill(new Path2D(E.ORIGEM.agua(c.px + 24 + (r() - 0.5) * 12, c.py + v + r() * 4, 26 + r() * 8, 3.4)));
  k.fillStyle = pal.mata; for (const c of mata.casas) { M.poligono(k, c.pontos); k.fill(); k.fillRect(c.px, c.py, T, T); }
  // Mato: folhagem em leque, talhada no próprio tom. O quadrado inteiro que barra continua cheio
  k.fillStyle = pal.copa; for (const c of mata.casas) for (const [u, v, n] of [[14, 24, 5], [35, 22, 5], [24, 44, 7]]) for (let i = 0; i < n; i += 1) { const a = -Math.PI * (0.12 + (0.76 * i) / (n - 1)) + (r() - 0.5) * 0.1, g = 14 + r() * 5, x = c.px + u, y = c.py + v; k.fill(new Path2D(E.talho(x + Math.cos(a) * g, y + Math.sin(a) * g, x, y, 4.6))); }
  // Beira de parede: linha inteira, mais grossa embaixo e atrás. É o único traço forte do plano 1
  const linha = (lista, cor) => { k.fillStyle = cor; k.strokeStyle = cor; k.lineJoin = 'miter'; k.lineCap = 'square'; for (const b of lista) { k.lineWidth = b.lado === 2 || b.lado === 3 ? 4.6 : 2.6; k.beginPath(); b.pontos.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.stroke(); } };
  linha(agua.beiras, pal.fundo); linha(mata.beiras, pal.beiraMata);
}

// ---------------------------------------------------------------- 4. estilo
function trama(k, cor, fundo, larg = 13) { // risco de 45 graus que entra largo e sai em ponta, num ladrilho que se repete
  const L = 72, c = M.carimbo(`trama-a|${cor}|${fundo}|${larg}`, L, L, (t) => {
    t.fillStyle = fundo; t.fillRect(0, 0, L, L); t.fillStyle = cor;
    for (const dx of [-L, 0, L]) for (const dy of [-L, 0, L]) for (let i = 0; i < 6; i += 1) { const x = dx + i * 24 - (i % 2) * 12, y = dy + L - (i % 2) * 36; if (i < 3) for (const m2 of [0, 36]) t.fill(new Path2D(E.talho(x + m2 / 3, y - m2, x + m2 / 3 + 50, y - m2 - 50, larg + (i % 3)))); }
  });
  return k.createPattern(c, 'repeat');
}
const semDano = (e) => e.hpFraction > 0.4;
const estilo = { ...base, id: 'assinatura', titulo: 'Assinatura', chao, cenario,
  visagem(A, e, x, y, tam, vira) {
    const { k, pal, q } = A;
    if (e.isFading) { this.sumindo(A, e.enemyId, x, y, tam, vira); return; }
    const fase = window.ENXAME?.faseDe(A, e) ?? 0;
    if (fase >= 1) { window.ENXAME.pinta(A, this); return; } // o bando todo sai junto, na primeira chamada
    this.solta(A, e, x, y, tam, vira);
  },
  // Uma visagem fora do bando, com a cor dela
  solta(A, e, x, y, tam, vira) {
    const { k, pal, q } = A, linha = e.isWarning ? q.threats.charges.find((l) => l.uid === e.uid) : null;
    if (e.isSlowed) this.lenta(A, x, y + tam / 2, tam);
    if (!e.isBoss && !e.isSlowed) { k.fillStyle = C.mistura(pal.papel, I, 0.68); k.beginPath(); k.ellipse(x - 1, y + tam / 2 - 1, tam * 0.4, 4, 0, 0, 7); k.fill(); }
    // No aviso a cor recua, sempre para trás: é o impulso antes do pulo. O rumo quem diz é a linha (02-03)
    const foge = linha ? (e.isBoss ? [-4.6, 0.6] : [-9.5, 0.6]) : null, // no osso fino, 9,5 comia metade da figura
      recua = linha && !linha.isDashing ? -9 * vira : linha ? 8 * vira : 0, // deita para trás antes do pulo, e para a frente no pulo
      vida = semDano(e) ? 0 : 5;
    const id = V.BICHOS[e.enemyId] ? e.enemyId : 'vulto-da-capoeira';
    carimba(k, `${id}|${vida}|${foge ?? ''}|${pal.papel}`, () => V.mapa(id, { papel: pal.papel, vida, foge }), x - Math.sign(recua) * (recua ? (linha.isDashing ? -2 : 3) : 0), y, tam, vira, recua);
    if (e.isBurning) this.brasa(A, x, y + tam / 2);
  },
  sumindo({ k }, id, x, y, tam, vira) {
    const b = V.BICHOS[id] ?? V.BICHOS['visagem-da-neblina'], s = tam / 120; k.save(); k.translate(x, y); k.scale(s * vira, s); k.translate(-60, -60);
    const p = new Path2D(E.faceta(b.corpo.at(-1).d)); k.strokeStyle = J; k.lineWidth = 8; k.stroke(p); k.strokeStyle = I; k.lineWidth = 4.6; k.setLineDash([9, 9]); k.stroke(p); k.restore();
  },
  // Investida: o mesmo risco da faixa, a 45 graus do rumo dela. O que já encheu fica cheio, com risco de tinta. Travou, enche tudo
  linhas(A, lista) {
    window.ENXAME?.porCima(A, this); if ((A.q.arte?.linha ?? 'leve') !== 'antes') return; // a de agora está em chao-perigo.js
    const { k } = A, meia = (l) => (l.chefe ? 5.4 : 3.8);
    for (const [cor, folga] of [[J, 4], [I, 2.3], [C.urucum, 0]]) { k.fillStyle = cor; k.save(); if (cor === I) k.translate(-0.7, 0.9); for (const l of lista) { k.beginPath(); M.caminhoDaSeta(k, l, meia(l), folga); k.fill(); } k.restore(); }
    for (const l of lista) {
      const n = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), m = meia(l), fim = n - Math.min(n * 0.7, m * 5.2) - 1, cheio = l.corre ? fim : fim * l.cheio;
      k.save(); k.translate(l.x0, l.y0); k.rotate(Math.atan2(l.y1 - l.y0, l.x1 - l.x0)); k.beginPath(); k.rect(0, -m, fim, 2 * m); k.clip();
      // Entra largo embaixo e sai em ponta em cima
      for (let u = -4; u < fim; u += 12) { const papel = u > cheio; k.fillStyle = papel ? J : I; const w = papel ? 7 : 3; k.beginPath(); k.moveTo(u, m); k.lineTo(u + w, m); k.lineTo(u + 2 * m + w * 0.45, -m); k.lineTo(u + 2 * m, -m); k.closePath(); k.fill(); }
      k.restore();
    }
  },
  // Alvo da Neblina: disco dentado e torto, com o risco do perigo. O miolo enche do centro para fora, e o aro de fora fecha nele
  noChao(A, lista, marcas) { if ((A.q.arte?.linha ?? 'leve') === 'antes') return; window.CHAO.linhas(A, lista); for (const m of marcas) window.CHAO.marca(A, A.px(m.x), A.py(m.y), m.progress); },
  marca(A, x, y, p) {
    if ((A.q.arte?.linha ?? 'leve') !== 'antes') return; // a de agora está em chao-perigo.js
    const { k, pal } = A;
    const R = 27, fora = R + 29 * (1 - p), volta = (r, dx, dy, s, n = 26, treme = 0.05) => { const q = M.sorteio(`volta${s}`); k.moveTo(x + dx + r, y + dy); for (let i = 1; i < n; i += 1) { const a = (i * 2 * Math.PI) / n, z = r * (1 + (q() - 0.5) * treme); k.lineTo(x + dx + z * Math.cos(a), y + dy + z * Math.sin(a)); } k.closePath(); };
    // Aro cortado à mão: grosso atrás e embaixo, fino na frente
    k.fillStyle = J; k.beginPath(); volta(fora + 4.6, -0.6, 0.6, 1); volta(fora - 3.6, 0.8, -0.8, 2); k.fill('evenodd');
    k.fillStyle = I; k.beginPath(); volta(fora + 3.4, -0.8, 0.8, 1); volta(fora - 2.6, 1, -1, 2); k.fill('evenodd');
    const s = M.sorteio('dentes da marca'); k.beginPath(); for (let i = 0; i < 28; i += 1) { const a = (i * Math.PI) / 14 + (s() - 0.5) * 0.08, r = i % 2 ? R - 1 : R + 7 + s() * 4; k.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } k.closePath(); k.fillStyle = I; k.fill(); k.beginPath(); volta(R + 3, -1.8, 1.8, 5); k.fill();
    k.save(); k.beginPath(); volta(R - 2, 0.6, -0.6, 3); k.clip(); k.translate(x % 72, y % 72); k.fillStyle = trama(k, C.urucum, J, 18); k.fillRect(-100, -100, W + 200, H + 200); k.restore();
    k.save(); k.beginPath(); volta((R - 2) * (0.74 + 0.26 * p), 0.6, -0.6, 4); k.clip(); k.fillStyle = C.urucum; k.fillRect(x - R, y - R, 2 * R, 2 * R); k.strokeStyle = I; k.lineWidth = 2.2; for (let u = -2 * R; u < 2 * R; u += 13) { k.beginPath(); k.moveTo(x + u - R, y + R); k.lineTo(x + u + R, y - R); k.stroke(); } k.restore();
    carimba(k, `marca|${pal.papel}`, () => V.mapa('visagem-da-neblina', { papel: J, sobra: null }), x, y, 24);
  },
  // O "!" do Corpo-Seco sobe: a cabeça dele passa do alto da prancha
  sinal(A, x, y, t, grande) { const c = A.q.enemies.find((e) => e.isBoss); base.sinal.call(this, A, x, grande && c && Math.abs(A.px(c.x) - x) < 1 ? y - 21 : y, t, grande); },
  // Visagem comum não tem barra: decisão T8 do CEO, de 27/12. Só o chefe tem
  barra(A, x, y, larg, parte) { if (larg > 40) base.barra(A, x, larg > 40 ? y - 11 : y, larg, parte); },
  pe({ k, pal, q }, x, y) { const amarelo = (q.arte?.recorte ?? 'amarelo') === 'amarelo'; for (const [cor, a, b] of [[J, 36, 14], [I, 34, 12.4], [amarelo ? pal.eu : J, 30, 9.6]]) { k.fillStyle = cor; k.beginPath(); k.ellipse(x - 1, y, a, b, 0, 0, 7); k.fill(); } },
  personagem(A, id, x, y, tam) {
    const { k, pal, q } = A, jeito = q.arte?.recorte ?? 'amarelo';
    // Vida acabando: o papel em volta rasga. O corpo não muda, nada cresce e nada fica vermelho em volta dela (02-14)
    if (q.hpFraction <= 0.3 && q.hpFraction > 0) this.rasgado(A, id, jeito, x, y, tam); else
    carimba(k, `rec|${jeito}|${id}|${pal.eu}`, () => recorteSvg(id, jeito, pal.eu), x, y, tam);
    carimba(k, `eu|${id}|${jeito}`, () => doMapa(id, jeito === 'amarelo' ? pal.eu : J), x, y, tam);
  },
  // Tampa em barro escuro e brilho em jornal: o amarelo dela era o ouro do lendário (02-09)
  botija({ k }, x, y) {
    k.fillStyle = I; k.beginPath(); k.arc(x, y, 31, 0, 7); k.fill(); k.fillStyle = J; k.beginPath(); k.arc(x, y, 28, 0, 7); k.fill();
    const peca = (d, c, nivel) => ({ d, c, nivel }), cor = '#a8713f';
    carimba(k, 'botija', () => E.prova([peca('M38 34 L82 34 L78 44 C104 56 106 96 76 112 L44 112 C14 96 16 56 42 44 Z', cor), peca('M36 14 L84 16 L87 33 L33 32 Z', '#6d4527'), peca(E.talho(28, 64, 88, 60, 7), I, 'corte'), peca(E.talho(30, 86, 90, 82, 7), I, 'corte'), peca(E.talho(36, 96, 34, 62, 7, 3), J, 'corte')], { jeito: { sobra: null } }), x, y + 1, 42);
  },
  // Quem está em campo tem o mesmo amarelo no mapa e na faixa de baixo (02-15)
  moldura({ k, q, pal }) {
    if (q.team.length < 2) return; const i = q.team.findIndex((m) => m.isActive); if (i < 0) return;
    const x = 12 + i * 236 - 5, y = H - FAIXA + 7, cor = (q.arte?.recorte ?? 'amarelo') === 'amarelo' ? pal.eu : J;
    k.strokeStyle = I; k.lineWidth = 7; k.strokeRect(x + 1, y + 1, 228, FAIXA - 13); k.strokeStyle = cor; k.lineWidth = 4; k.strokeRect(x + 1, y + 1, 228, FAIXA - 13);
  },
  painel(A) { base.painel.call(this, A); this.moldura(A); },
  rasgado({ k, pal }, id, jeito, x, y, px) {
    const lado = Math.ceil((px * (120 + 2 * FOLGA)) / 120), c = M.carimbo(`rasgo|${id}|${jeito}|${pal.eu}|${px}`, lado, lado, (n) => {
      n.translate(lado / 2, lado / 2); n.scale(px / 120, px / 120); n.translate(-60, -60); pintaSvg(n, recorteSvg(id, jeito, pal.eu));
      // Seis rasgos, de fora para dentro. Primeiro a beira de tinta, só onde há papel, e depois o buraco
      const rasgos = [[-34, 1.5], [22, 1.15], [71, 1.6], [128, 1.2], [196, 1.5], [262, 1.25]].map(([g, l]) => { const a = (g * Math.PI) / 180, u = Math.cos(a), v = Math.sin(a); return (w, f) => new Path2D(`M${60 + u * 104 - v * w} ${60 + v * 104 + u * w} L${60 + u * 74 - v * w * 0.8} ${60 + v * 74 + u * w * 0.5} L${60 + u * f - v * 5} ${60 + v * f + u * 5} L${60 + u * (f + 14) + v * w * 0.7} ${60 + v * (f + 14) - u * w * 0.7} L${60 + u * 104 + v * w * l} ${60 + v * 104 - u * w * l} Z`); });
      n.globalCompositeOperation = 'source-atop'; n.fillStyle = I; for (const r of rasgos) n.fill(r(19, 30));
      n.globalCompositeOperation = 'destination-out'; for (const r of rasgos) n.fill(r(13, 38));
    });
    k.drawImage(c, Math.round(x - lado / 2), Math.round(y - lado / 2));
  },
  vidaBaixa({ k }, x, y) { M.figura(k, 'partido-a', [{ d: M.FORMAS.CORACAO, c: C.urucum }, { d: M.FORMAS.RAIO, c: J, dentro: true }], x - 26, y + 2, 21, { tinta: 11, beira: 10 }); },
  // Cura à noite: mais uma volta de tinta por fora, porque papel sobre papel escuro dá 1,8 (03-09)
  numero(A, look, x, y, alfa) { if (A.hora === 'noite' && look.color === '#7be08a') { A.k.globalAlpha = alfa; M.texto(A.k, look.text, x, y, { fonte: M.F.titulo(20), larg: 10, beira: I, cor: I }); A.k.globalAlpha = 1; } base.numero.call(this, A, look, x, y, alfa); },
  // Lenta: poça deitada, por trás dos pés. É pintada antes da figura, e nunca cruza o corpo (04-11)
  lenta({ k }, x, y, tam) {
    const a = tam * 0.7, volta = (u, v, dy) => new Path2D(E.faceta(E.oval(x - 1, y + dy, u, v), { passo: 9, treme: 0.8, semente: 'poca' }));
    k.fillStyle = J; k.fill(volta(a + 3, 11, 3)); k.fillStyle = I; k.fill(volta(a + 1, 9.4, 3)); k.fillStyle = C.papel.pantanal; k.fill(volta(a - 1, 7, 2));
    k.fillStyle = J; k.fill(new Path2D(E.ORIGEM.agua(x - a * 0.78, y + 3, 12, 3))); k.fill(new Path2D(E.ORIGEM.agua(x + a * 0.76, y + 4, 12, 3)));
  },
  mula(A, x, y, tam, mu) { carimba(A.k, `mula|${A.pal.papel}`, () => V.mapa('mula', { papel: A.pal.papel }), x, y, tam, mu.isHorizontal ? mu.direction : 1, mu.isHorizontal ? 0 : 38 * mu.direction); },
  retrato({ k }, id, x, y) { carimba(k, `ret|${id}`, () => retratoSvg(id), x, y - 1, 34); },
  faixa(A, f) {
    if ((A.q.arte?.linha ?? 'leve') !== 'antes') { window.CHAO.faixa(A, f); return; }
    const { k } = A;
    k.save(); M.traçaFaixa(k, f, 8); k.fillStyle = J; k.fill(); M.traçaFaixa(k, f, 6); k.fillStyle = I; k.fill();
    // Dentes para fora: a beira do perigo nunca é lisa
    for (const [a, b, c, d] of f.trechos) { k.fillStyle = I; const n = Math.round((f.deitada ? c - a : d - b) / 15); for (let i = 0; i < n; i += 1) { const p = (i + 0.2 + (i % 3) * 0.12) * 15; k.beginPath(); if (f.deitada) { k.moveTo(a + p, b - 5); k.lineTo(a + p + 5, b - 13 - (i % 2) * 2); k.lineTo(a + p + 10, b - 5); } else { k.moveTo(a - 5, b + p); k.lineTo(a - 13 - (i % 2) * 2, b + p + 5); k.lineTo(a - 5, b + p + 10); } k.fill(); } }
    M.traçaFaixa(k, f, 0); k.fillStyle = trama(k, C.urucum, J); k.fill();
    M.traçaFaixa(k, f.corre ? f : M.parteCheia(f), 0); k.fillStyle = C.urucum; k.fill(); k.save(); M.traçaFaixa(k, f.corre ? f : M.parteCheia(f), 0); k.clip(); k.strokeStyle = I; k.lineWidth = 2.4; for (let u = -H; u < W + H; u += 22) { k.beginPath(); k.moveTo(u, H); k.lineTo(u + H, 0); k.stroke(); } k.restore();
    M.traçaFaixa(k, f, 0); k.clip();
    M.setas(f, (x, y, ang, meia) => { M.chevron(k, x, y, ang, meia, 17); k.lineJoin = 'miter'; k.strokeStyle = I; k.lineWidth = 8; k.stroke(); k.fillStyle = J; k.fill(); });
    k.restore();
  },
};
M.registra('A', estilo);
// A mesma cena sem o plano 1, para mostrar e medir os planos separados
M.registra('A2', { ...estilo, id: 'assinatura-sem-chao', chao(k, mapa, pal, l, a) { k.fillStyle = pal.papel; k.fillRect(0, 0, l, a); }, cenario() {}, lama() {} });
M.registra('A', estilo);
window.CENA = { pintaSvg, carimba, doMapa, retratoSvg, recorteSvg, CORDE, estilo };
})();
