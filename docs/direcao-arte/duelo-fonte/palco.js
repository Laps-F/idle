/*
 * PALCO: o mapa sem a segunda tinta. Registra VERSOES.D, que é a assinatura com o chão vazio e a luz baixa.
 *   1. Paleta   2. Sombra comprida   3. Ele   4. Chão   5. Faixa de cima   6. Cartaz, carimbo, varal e a folha de sombra
 * Tudo lê q.duelo, montado em roteiro.js. Nada aqui é regra do jogo.
 */
(() => {
const M = window.MOTOR, C = window.CORES, E = window.ENTALHE, V = window.VISAGENS, N = window.CENA, DC = window.DUELO_CHAO, { T, W, H, FAIXA, F } = M, I = C.tinta, J = C.jornal, base = N.estilo, ELE = 104;

// ---------------------------------------------------------------- 1. paleta: o mesmo papel, um passo rumo ao anil
function paleta(bioma, hora) {
  const noite = hora.includes('noite'), p = base.paleta(bioma, noite ? 'noite' : 'dia'), papel = C.mistura(p.papel, C.anil, noite ? 0.86 : 0.82), mata = C.mistura(papel, I, 0.86);
  return { ...p, papel, noite, trilha: C.mistura(papel, J, 0.93), mata, copa: C.mistura(papel, I, 0.74), beiraMata: C.escurece(mata, papel, noite ? 4.6 : 7), agua: C.mistura(papel, C.anil, 0.72), onda: C.mistura(papel, C.anil, 0.88), fundo: C.escurece(C.anil, papel, noite ? 4 : 5) };
}
// O chão perde o capim riscado: fica papel, a trilha quase apagada e mais nada
function chao(k, mapa, pal, larg, alt) { k.fillStyle = pal.papel; k.fillRect(0, 0, larg, alt); M.fibra(k, larg, alt, pal.papel); k.fillStyle = pal.trilha; for (const c of M.regiao(mapa, ':', 5).casas) { M.poligono(k, c.pontos); k.fill(); } }

// ---------------------------------------------------------------- 2. sombra: a luz é a pessoa. A dele cai sempre para trás, do lado oposto ao de quem joga (06-05)
const carimboSombra = (chave, faz, cor, vira) => M.carimbo(`somb|${chave}|${cor}|${vira}`, 200, 200, (n) => { n.translate(100, 100); n.scale(vira, 1); n.translate(-60, -60); N.pintaSvg(n, faz()); n.setTransform(1, 0, 0, 1, 0, 0); n.globalCompositeOperation = 'source-in'; n.fillStyle = cor; n.fillRect(0, 0, n.canvas.width, n.canvas.height); });
function sombra(A, chave, faz, x, pe, tam, comp, vira, ang) {
  const { k, pal } = A, cor = C.rala(pal.papel, pal.noite ? 1.3 : 1.36), c = carimboSombra(chave, faz, cor, vira), s = tam / 120;
  const u = Math.cos(ang), v = Math.sin(ang);
  k.save(); k.transform(-v * s * 0.85, u * s * 0.6, -u * s * comp, -v * s * comp * 0.72, x, pe); k.drawImage(c, -100, -160); k.restore(); // recorte deitado no chão: pé no lugar, cabeça no rumo de ang
}

// ---------------------------------------------------------------- 3. ele
// Cor de osso, igual à mata, o Duelo todo. Em preto chapado, com olho e boca claros, ele caía ao lado do Saci na mesma imagem que
// tiramos do jogo. Tonto é outra pose, e não outra cor. d.preto existe só para a comparação da página
const poseDele = (d) => (d.tonto ? 'corpo-seco-tonto' : 'corpo-seco'), figuraDele = (d, papel) => (d.preto ? V.capa('corpo-seco', { papel, vida: d.talhos }) : V.mapa(poseDele(d), { papel, vida: d.tonto ? 5 : d.talhos }));
function ele(A, e, x, y, vira) {
  const { k, pal } = A, d = A.q.duelo, pe = y + M.TAM.CHEFE / 2, cy = pe - ELE / 2 + 2, gira = (d.inclina ?? 0) * vira;
  k.save();
  if (d.fora < 1) { k.beginPath(); k.rect(0, 0, W, pe + 2); k.clip(); }
  N.carimba(k, `ele|${d.preto ? 2 : d.tonto ? 1 : 0}|${d.talhos}|${pal.papel}`, () => figuraDele(d, pal.papel), x + (d.empurra ?? 0) * vira, cy + (1 - d.fora) * ELE * 1.12, ELE, vira, gira);
  k.restore();
}

// ---------------------------------------------------------------- 4. chão
const livres = {}, livre = (id) => (livres[id] ??= (() => { const p = new Path2D(), m = M.MAPAS[id]; m.linhas.forEach((l, y) => [...l].forEach((c, x) => { if (!'T~'.includes(c)) p.rect(x * T, y * T, T, T); })); return p; })());
const folhas = [[-30, 40, 20], [-46, 14, -35], [-14, 58, 60], [22, 62, 10], [-58, 44, 80], [48, 52, -20], [-34, -26, 30]];
function noChao(A, linhas) {
  const { k, pal, q, px, py } = A, d = q.duelo, pe = (y) => py(y) + M.TAM.CHEFE / 2;
  if (d.titulo) { // o nome dele, talhado no chão vazio. Tom do papel: fica por baixo de tudo
    k.save(); k.font = F.titulo(118); k.textAlign = 'center'; k.textBaseline = 'alphabetic'; k.fillStyle = C.rala(pal.papel, 1.36); k.fillText('Corpo-Seco', W / 2 + 6, 352); k.restore();
  }
  if (d.racha) DC.rachada(A, px(d.racha.x), pe(d.racha.y) - 4, d.racha.u);
  if (d.arvore) { const x = px(d.arvore.x), y = py(d.arvore.y); k.fillStyle = C.escurece(pal.mata, pal.papel, 2.6); for (const [a, b, g] of folhas) k.fill(new Path2D(M.folha(x + a - 26, y + b, g, 22, 6))); }
  // Sombras: nunca entre ele e quem joga, porque no chão só aponta para a pessoa o que machuca. Só caem no chão livre: água e árvore continuam inteiras
  k.save(); k.translate(-A.cam.x, -A.cam.y); k.clip(livre(q.mapId)); k.translate(A.cam.x, A.cam.y);
  if (d.sombra > 0) sombra(A, `ele${d.tonto ? 1 : 0}`, () => V.capa(poseDele(d), { papel: I }), px(d.x), pe(d.y) - 3, ELE, 1.9 * d.sombra, d.vira, Math.atan2(d.y - q.playerY, d.x - q.playerX));
  if (d.luz) sombra(A, q.activeId, () => N.doMapa(q.activeId, I), A.eu.x, A.eu.y + M.TAM.FIGURA / 2, M.TAM.FIGURA, 1, 1, d.fora > 0 ? Math.atan2(q.playerY - d.y, q.playerX - d.x) : 2.4);
  k.restore();
  window.CHAO.linhas(A, linhas);
  if (d.roda) { const x = px(d.roda.x), y = py(d.roda.y); if (d.roda.golpe === undefined) DC.roda(A, x, y, d.roda.p); else DC.foice(A, x, y, d.roda.golpe); }
  for (const r of d.raizes ?? []) if (r.golpe === undefined) DC.raiz(A, px(r.x), py(r.y), r.p, r.s); else DC.garras(A, px(r.x), py(r.y), r.golpe, r.s);
  if (d.cascas) { k.fillStyle = I; for (const [a, b, g, c] of [[-52, 4, 0.4, 24], [38, 10, -0.6, 20], [-22, 18, 1.2, 17], [58, -6, 0.2, 15], [8, 22, -0.2, 19]]) k.fill(new Path2D(E.talho(px(d.cascas.x) + a, pe(d.cascas.y) + b, px(d.cascas.x) + a + Math.cos(g) * c, pe(d.cascas.y) + b + Math.sin(g) * c * 0.5, 9))); }
  if (d.broto) broto(A, px(d.broto.x), pe(d.broto.y) - 2, d.broto.u);
}
// O broto da capa, sem beira de papel: é desenho do chão, e não prêmio (06-05). Nasce onde ele caiu, em três quadros
function broto({ k }, x, y, u) {
  const n = u < 0.34 ? 0.35 : u < 0.67 ? 0.7 : 1, h = 46 * n, verde = '#2f7d3c', p = (d, c) => { const f = new Path2D(d); k.lineJoin = 'miter'; k.miterLimit = 2; k.strokeStyle = I; k.lineWidth = 3; k.stroke(f); k.fillStyle = c; k.fill(f); };
  p(E.risco([[x, y + 3, 6], [x + 2, y - h * 0.5, 5], [x, y - h, 3]]), I); if (n > 0.5) for (const [g, c] of [[-150, 34 * n], [-28, 38 * n]]) p(M.folha(x, y - h, g, c, 9 * n), verde); p(M.folha(x, y - h + 2, -86, 24 * n, 6 * n), verde);
}

// ---------------------------------------------------------------- 5. faixa de cima: a barra dele e os 60 segundos
const cabeca = (k, x, y, px, papel = J) => { k.save(); k.beginPath(); k.rect(x, y, px, px); k.clip(); k.translate(x, y); k.scale(px / 60, px / 60); k.translate(-54, 16); N.pintaSvg(k, V.mapa('corpo-seco', { papel, sobraCor: papel })); k.restore(); };
function faixaDele(k, d) {
  const x0 = 484, t = (s, x, y, fonte, alinha = 'left') => M.texto(k, s, x, y, { fonte, alinha, larg: 0 });
  k.fillStyle = J; k.fillRect(x0 - 10, 0, W - x0 + 10, FAIXA - 3); k.fillStyle = I; k.fillRect(x0 - 10, 7, 2.5, FAIXA - 17);
  cabeca(k, x0, 2, 38); t(d.frase ?? 'Corpo-Seco', x0 + 46, 18, d.frase ? F.texto(14) : F.titulo(14));
  const bx = x0 + 47, larg = 286; M.barra(k, bx, 24, larg, 11, d.vida, I);
  k.fillStyle = d.vida > 0.5 ? J : I; k.fillRect(bx + larg / 2 - 1, 22, 2, 15); // o talho do meio: dali em diante ele tem mais pressa
  t(`${Math.ceil(d.relogio)} s`, W - 62, 21, F.titulo(18), 'center');
  for (let i = 0; i < 6; i += 1) { const x = W - 112 + i * 17, cheio = d.relogio > (5 - i) * 10; k.fillStyle = I; k.fillRect(x, 28, 12, 8); if (!cheio) { k.fillStyle = J; k.fillRect(x + 2, 30, 8, 4); } } // seis marcas de 10 s
}
function faixaDaContagem(k, s) { k.fillStyle = J; k.fillRect(712, 0, W - 712, FAIXA - 3); cabeca(k, 722, 3, 36); M.texto(k, `Corpo-Seco em ${s} s`, W - 14, 28, { fonte: F.titulo(15), alinha: 'right', larg: 0 }); }

const estilo = { ...base, id: 'duelo', titulo: 'Duelo', paleta, chao, noChao,
  luzDoRespiro() {}, // a luz já é a do papel
  visagem(A, e, x, y, tam, vira) { if (e.isBoss) ele(A, e, x, y, vira); else base.visagem.call(this, A, e, x, y, tam, vira); },
  barra(A, x, y, larg, parte) { if (larg <= 40) base.barra.call(this, A, x, y, larg, parte); }, // a dele mora na faixa de cima
  nome(A, t, x, y) {
    const d = A.q.duelo; if (t !== 'Corpo-Seco') { base.nome.call(this, A, t, x, y); return; } if (!d.tonto) return;
    const { k } = A, yy = y - 130; // ajoelhado, a cabeça fica a 50 px do chão: sobra um palmo de vazio até o carimbo
    k.save(); k.translate(x - 8, yy); k.rotate(-4 * Math.PI / 180); k.fillStyle = I; k.fillRect(-54, -19, 108, 30); M.texto(k, 'Tonto!', 0, 4, { fonte: F.titulo(20), cor: J, larg: 0 }); k.restore();
    for (let i = 0; i < 5; i += 1) { k.fillStyle = I; k.fillRect(x - 49 + i * 17, yy + 18, 13, 7); if (d.tonto <= i * 0.5) { k.fillStyle = J; k.fillRect(x - 47 + i * 17, yy + 20, 9, 3); } }
  },
  sinal(A, x, y, t, grande) { base.sinal.call(this, A, x, y - 6, t, grande); },
};
M.registra('D', estilo); M.registra('A', base);

// ---------------------------------------------------------------- 6. por cima do quadro
function cartaz(k, u, calmo) { // o que a T7 pediu: cabeça e nome. Bate, fica e encolhe para a faixa
  if (u < 0 || u > 1.86 || calmo) return; const some = Math.max(0, (u - 1.62) / 0.24), passo = Math.floor(some * 3) / 3, s = u < 0.06 ? 1.06 : 1 - passo * 0.5, x = W / 2 + passo * 330, y = 124 - passo * 90;
  k.save(); k.translate(x, y); k.scale(s, s); k.fillStyle = I; k.fillRect(-190, -47, 380, 94); k.fillStyle = J; k.fillRect(-186, -43, 372, 86); cabeca(k, -176, -39, 76); M.texto(k, 'Corpo-Seco', 46, 13, { fonte: F.titulo(35), larg: 0 }); k.restore();
}
function carimboTexto(k, x, y, linhas, u, calmo) {
  k.save(); k.translate(x, y); k.rotate(-4 * Math.PI / 180); if (u < 0.12 && !calmo) k.scale(1.08, 1.08); k.font = F.titulo(46); const l = k.measureText(linhas[0]).width + 44, a = linhas[1] ? 104 : 76;
  k.fillStyle = J; k.fillRect(-l / 2 - 6, -44, l + 12, a + 6); k.fillStyle = I; k.fillRect(-l / 2, -38, l, a - 6); k.fillStyle = J; k.fillRect(-l / 2 + 4, -34, l - 8, a - 14); k.fillStyle = I; k.fillRect(-l / 2 + 7, -31, l - 14, a - 20);
  M.texto(k, linhas[0], 0, 15, { fonte: F.titulo(46), cor: J, larg: 0 }); if (linhas[1]) M.texto(k, linhas[1], 0, 44, { fonte: F.texto(17), cor: J, larg: 0 }); k.restore();
}
// Varal de cordel: cada visagem que fugiu é um folheto. O varal corre para dentro da bolsa, numa peça só
const IDS = ['visagem-da-neblina', 'vulto-da-capoeira', 'assombro-do-brejo'];
// Uma vez só, em cima de quem joga, por 1,5 s: o relógio dele mora longe do olho (06-10 e 06-15)
function falaEmCima(k, x, y, t, lado = 1) { /* o balão abre para o lado em que ele não está */ k.font = F.texto(17); const l = k.measureText(t).width + 26, a = Math.max(8, Math.min(W - l - 8, lado > 0 ? x - 18 : x - l + 18)), b = y - 86; k.fillStyle = I; k.fillRect(a - 3, b - 3, l + 6, 38); k.fillStyle = J; k.fillRect(a, b, l, 32); k.fillStyle = I; k.beginPath(); k.moveTo(x - 9, b + 34); k.lineTo(x + 7, b + 34); k.lineTo(x - 2, b + 46); k.fill(); M.texto(k, t, a + l / 2, b + 22, { fonte: F.texto(17), larg: 0 }); }
function varal(k, u, quantas, calmo) {
  const y0 = FAIXA + 15, corda = (x) => y0 + 7 * Math.sin((x / W) * Math.PI) - (x > W - 70 ? (x - W + 70) * 0.9 : 0), anda = calmo ? 0 : u * (W + quantas * 40);
  k.save(); k.beginPath(); k.rect(0, FAIXA, W, 120); k.clip(); for (const [c, l] of [[J, 5], [I, 2]]) { k.strokeStyle = c; k.lineWidth = l; k.beginPath(); for (let x = 0; x <= W; x += 20) (x ? k.lineTo(x, corda(x)) : k.moveTo(x, corda(x))); k.stroke(); }
  for (let i = 0; i < quantas; i += 1) { const x = calmo ? 20 + i * 38 : anda - i * 40 - 20; if (x < -30 || x > W + 10) continue; const y = corda(x); k.save(); k.translate(x, y); k.rotate(((i % 3) - 1) * 0.06); k.fillStyle = I; k.fillRect(-16, 0, 32, 41); k.fillStyle = [C.papel.pampa, C.papel.caatinga, C.papel.cerrado, J][i % 4]; k.fillRect(-14, 2, 28, 37); N.carimba(k, `folheto|${IDS[i % 3]}`, () => V.capa(IDS[i % 3], { papel: J, sobraCor: J }), 0, 21, 24); k.fillStyle = I; k.fillRect(-3, -5, 6, 11); k.restore(); }
  k.restore();
}
// Folha de sombra: beira serrada que atravessa o mapa, como página virada. u: 0 nada, 1 tudo
function serrada(k, u) { const x = W * (1 - u * 1.08) + 24; k.beginPath(); k.moveTo(W, FAIXA); k.lineTo(x, FAIXA); for (let i = 0, y = FAIXA; y < H - FAIXA; i += 1, y += 24) { k.lineTo(x + (i % 2 ? 30 : 13) + (i % 5) * 3, y + 4); k.lineTo(x - 26 - (i % 3) * 9, y + 14); } k.lineTo(x, H - FAIXA); k.lineTo(W, H - FAIXA); k.closePath(); }
function papelDoGuia(k, t, lado = 0) { k.font = F.texto(17); const l = k.measureText(t).width + 40, x = lado ? (lado < 0 ? 22 : W - l - 18) : (W - l) / 2, // o papel foge para o lado em que não há risco no chão
    y = H - FAIXA - 54; k.fillStyle = I; k.fillRect(x - 6, y + 5, l + 3, 40); k.fillRect(x - 3, y - 3, l + 6, 44); k.fillStyle = J; k.fillRect(x, y, l, 38); M.texto(k, t, x + l / 2, y + 25, { fonte: F.texto(17), larg: 0 }); }
window.PALCO = { ELE, faixaDele, faixaDaContagem, cartaz, carimboTexto, falaEmCima, varal, serrada, papelDoGuia, cabeca };
})();
