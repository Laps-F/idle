/*
 * FORA DO PLANO desde 27/12: com o empurrão de 0,8, só 6 de 790 visagens entrariam na chapa. Fica só para quem mede.
 * ENXAME: o bando de 38 a 44 visagens. Duas propostas, sobre as mesmas posições. Precisa de cena.js.
 *   'fusao'   quem é do mesmo tipo e se encosta divide a mesma chapa de cor, sem tinta entre elas. É a recomendada
 *   'tinta'   o bando vira uma prova só, em tinta rala, com os olhos de cada uma no lugar
 * Nas duas:
 *   posição, tamanho e batida não mudam. O corpo do grupo é a soma dos corpos, e nunca uma forma inventada em volta
 *   quem avisa investida e o Corpo-Seco nunca entram no grupo. Saem inteiras, por cima
 *   quem está a menos de 2 ladrilhos da pessoa também sai, no mesmo quadro: é quem vai encostar (02-06)
 *   golpe levado, lenta e queimando continuam aparecendo em cada uma
 *   nenhum número no mapa: número perto de visagem é dano (02-06)
 * 1. Quem está no bando   2. Entrar e sair sem piscar   3. Pintar   4. Conta de rostos
 */
(() => {
const M = window.MOTOR, C = window.CORES, E = window.ENTALHE, V = window.VISAGENS, { T } = M, J = C.jornal, I = C.tinta;
// Medidas em ladrilhos (1 = 48 px). A visagem tem 1,1
const REGRA = { junta: 0.62, solta: 0.95, vizinhas: 2, perto: 2, longe: 2.5, batida: 125, espera: 1200, rosto: 13 };
const foraDoBando = (e) => e.isBoss || e.isWarning || e.isFading;

// ---------------------------------------------------------------- 1. quem está no bando
// Vizinhas que cobrem mais de meio corpo. dentro: quem já está no bando sai mais tarde do que entrou
function medeBando(q, dentro = () => false) {
  const livres = q.enemies.filter((e) => !foraDoBando(e)), res = new Map(), ate = (e) => Math.hypot(e.x - q.playerX, e.y - q.playerY);
  for (const e of livres) {
    const r = dentro(e.uid) ? REGRA.solta : REGRA.junta;
    const viz = livres.filter((o) => o !== e && Math.hypot(o.x - e.x, o.y - e.y) < r).length;
    res.set(e.uid, viz >= REGRA.vizinhas && ate(e) > (dentro(e.uid) ? REGRA.perto : REGRA.longe));
  }
  return res;
}
// Grupos: quem se encosta em cadeia
function grupos(lista) {
  const falta = new Set(lista), saida = [];
  while (falta.size) { const [a] = falta; falta.delete(a); const g = [a]; for (let i = 0; i < g.length; i += 1) for (const o of [...falta]) if (Math.hypot(o.x - g[i].x, o.y - g[i].y) < REGRA.solta) { falta.delete(o); g.push(o); } saida.push(g); }
  return saida;
}

// ---------------------------------------------------------------- 2. entrar e sair sem piscar
/*
 * Cada visagem guarda a própria fase: 0 em cor, 1 e 2 a tinta subindo, 3 em tinta. Uma batida por fase, 375 ms ao todo.
 * Ninguém troca de lado antes de 1,2 s. Aviso e distância são exceção: quem avisa, ou chega a 2 ladrilhos, sai no mesmo quadro.
 */
function memoria() {
  const m = new Map();
  return (q, agora) => {
    const quer = medeBando(q, (id) => (m.get(id)?.alvo ?? 0) === 3), fases = new Map();
    for (const e of q.enemies) {
      let s = m.get(e.uid); if (!s) { s = { fase: 0, alvo: 0, desde: -1e9, bateu: agora }; m.set(e.uid, s); }
      if (foraDoBando(e) || Math.hypot(e.x - q.playerX, e.y - q.playerY) < REGRA.perto) Object.assign(s, { fase: 0, alvo: 0, desde: agora });
      else { const alvo = quer.get(e.uid) ? 3 : 0; if (alvo !== s.alvo && agora - s.desde > REGRA.espera) { s.alvo = alvo; s.desde = agora; } if (s.fase !== s.alvo && agora - s.bateu >= REGRA.batida) { s.fase += Math.sign(s.alvo - s.fase); s.bateu = agora; } }
      fases.set(e.uid, s.fase);
    }
    return fases;
  };
}
function prepara(A) {
  if (A.bando) return A.bando;
  const { q } = A, jeito = q.arte?.bando ?? 'nenhum';
  if (jeito === 'nenhum') return (A.bando = { jeito, fases: new Map(), feito: true });
  const fases = q.fases ?? new Map([...medeBando(q)].map(([id, d]) => [id, d ? 3 : 0]));
  return (A.bando = { jeito, fases, feito: false });
}
const faseDe = (A, e) => prepara(A).fases.get(e.uid) ?? 0;

// ---------------------------------------------------------------- 3. pintar
const corpoSvg = (id, cor, mais, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy})">${V.BICHOS[id].corpo.map((l) => `<path d="${E.faceta(l.d)}" fill="${cor}" stroke="${cor}" stroke-width="${mais}"/>`).join('')}</g>`;
const rostoSvg = (id, claro, escuro) => V.BICHOS[id].rosto.map((l) => `<path d="${l.d}" fill="${l.c === 'tinta' ? escuro : claro}"/>`).join('');
function pinta(A, estilo = window.CENA.estilo) {
  const B = prepara(A); if (B.feito) return; B.feito = true;
  const { k, q, px, py } = A, { carimba } = window.CENA, tam = M.TAM.FIGURA;
  const todas = q.enemies.filter((e) => (B.fases.get(e.uid) ?? 0) > 0).sort((a, b) => a.y - b.y || a.uid - b.uid).map((e) => ({ e, x: px(e.x), y: py(e.y), id: V.BICHOS[e.enemyId] ? e.enemyId : 'vulto-da-capoeira', vira: e.x <= q.playerX ? 1 : -1, fase: B.fases.get(e.uid) }));
  const passa = (nome, faz) => { for (const v of todas) carimba(k, `bando|${nome}|${v.id}`, () => faz(v.id), v.x, v.y, tam, v.vira); };
  for (const v of todas) if (v.e.isSlowed) estilo.lenta(A, v.x, v.y + tam / 2, tam); // poças por baixo do bando todo
  passa('sobra', (id) => corpoSvg(id, J, 13) + corpoSvg(id, J, 9, -7, 3)); // uma sobra só, em volta da soma dos corpos
  // Tinta rala: a mesma do folheto, aguada. A tinta cheia fica para a pessoa, o aviso e o Corpo-Seco
  const rala = B.jeito === 'tinta' ? C.mistura(A.pal.papel, I, q.arte?.rala ?? 0.2) : I;
  passa(`tinta|${rala}`, (id) => corpoSvg(id, rala, 8));
  // Cada mancha de um tipo que se encosta é uma chapa. A tinta fica só na beira dela. A da frente é impressa por último
  if (B.jeito === 'fusao') {
    const falta = new Set(todas), chapas = [];
    while (falta.size) { const [a] = falta; falta.delete(a); const g = [a]; for (let i = 0; i < g.length; i += 1) for (const o of [...falta]) if (o.id === g[i].id && Math.hypot(o.x - g[i].x, o.y - g[i].y) < 0.7 * T) { falta.delete(o); g.push(o); } chapas.push(g); }
    // A ordem de impressão é fixa, da mais escura para a mais clara: uma chapa nunca pula para a frente da outra ao andar
    const ORDEM = ['vulto-da-capoeira', 'assombro-do-brejo', 'visagem-da-neblina'];
    chapas.sort((a, b) => ORDEM.indexOf(a[0].id) - ORDEM.indexOf(b[0].id));
    for (const g of chapas) {
      for (const v of g) carimba(k, `bando|borda|${v.id}`, () => corpoSvg(v.id, I, 7, -1.5, 1.5), v.x, v.y, tam, v.vira);
      // Costas: cada corpo deixa um fio no tom da própria chapa, só no alto. Conta sem voltar a tinta entre elas (03-06)
      for (const v of g) carimba(k, `bando|chapa|${v.id}`, () => { const cor = V.BICHOS[v.id].cor, fio = v.id === 'visagem-da-neblina' ? C.mistura(cor, C.anil, 0.62) : C.mistura(cor, J, 0.45); return corpoSvg(v.id, fio, 0, 1, -1) + corpoSvg(v.id, cor, 0, 1.6, 4.4); }, v.x, v.y, tam, v.vira);
    }
  }
  // Tinta subindo: a cor recua em dentes, da barra para a cabeça
  if (B.jeito === 'tinta') for (const v of todas.filter((o) => o.fase < 3)) carimba(k, `bando|sobe|${v.id}|${v.fase}`, () => { const y = v.fase === 1 ? 74 : 42; return `<clipPath id="s${v.fase}"><path d="M-20 -30 L140 -30 L140 ${y} L124 ${y + 9} L110 ${y - 5} L92 ${y + 10} L74 ${y - 4} L56 ${y + 9} L38 ${y - 5} L20 ${y + 10} L4 ${y - 4} L-20 ${y + 8} Z"/></clipPath><g clip-path="url(#s${v.fase})">${corpoSvg(v.id, V.BICHOS[v.id].cor, 0, 1.5, -1.5)}</g>`; }, v.x, v.y, tam, v.vira);
  // Os olhos ficam no lugar de cada uma. De duas coladas, aparece a da frente
  const postos = [];
  for (const v of [...todas].reverse()) {
    const oy = v.y - 8; if (postos.some((p) => Math.hypot(p.x - v.x, p.y - oy) < REGRA.rosto)) continue; postos.push({ x: v.x, y: oy });
    const claro = B.jeito === 'tinta' && v.fase === 3 ? J : null, ferida = v.e.hpFraction <= 0.4 && !postos.some((p) => p.x !== v.x && Math.hypot(p.x - v.x, p.y - oy) < 24);
    carimba(k, `bando|rosto|${v.id}|${claro ?? 'cor'}`, () => (claro ? rostoSvg(v.id, J, I) : V.BICHOS[v.id].rosto.map((l) => `<path d="${l.d}" fill="${l.c === 'claro' ? J : I}"/>`).join('')), v.x, v.y, tam, v.vira);
    if (ferida) carimba(k, `bando|ferida|${v.id}|${A.pal.papel}`, () => V.BICHOS[v.id].abre.slice(0, 4).map((a) => `<path d="${E.talho(a[0], a[1], a[2], a[3], a[4] + 4, 1.5)}" fill="${I}"/><path d="${E.talho(...a, 1.5)}" fill="${A.pal.papel}"/>`).join(''), v.x, v.y, tam, v.vira);
  }
  // Estados: valem para cada uma, e saem por cima do bando
  for (const v of todas) {
    if (v.e.isHurt) carimba(k, `bando|clarao|${v.id}`, () => corpoSvg(v.id, J, 0) + V.BICHOS[v.id].rosto.map((l) => `<path d="${l.d}" fill="${I}"/>`).join(''), v.x, v.y, tam, v.vira);
    if (v.e.isBurning) estilo.brasa(A, v.x, v.y + tam / 2);
  }
  A.rostos = postos.length;
}
// Por cima do grupo: quem avisa, de novo e inteira
function porCima(A, estilo) {
  const B = prepara(A); if (B.jeito === 'nenhum') return;
  const { q, px, py } = A;
  const avisam = q.enemies.filter((e) => e.isWarning && !e.isBoss && !e.isFading).sort((a, b) => a.y - b.y);
  // Avisos colados: uma figura só, a da frente. As setas saem todas, porque cada uma machuca num lugar
  const naFrente = avisam.filter((e, i) => !avisam.slice(i + 1).some((o) => Math.hypot(o.x - e.x, o.y - e.y) < 0.3));
  for (const e of naFrente) estilo.solta(A, e, px(e.x), py(e.y), M.TAM.FIGURA, e.x <= q.playerX ? 1 : -1);
}
// ---------------------------------------------------------------- 4. conta: quantos rostos aparecem
// Um rosto aparece se ao menos 60% do círculo dele não foi coberto por quem é pintada depois
function rostosVistos(q, jeito) {
  const A = { q: { ...q, arte: { bando: jeito }, fases: undefined }, px: (v) => v * T, py: (v) => v * T, k: null }, B = prepara(A), s = M.TAM.FIGURA / 120;
  const vivas = q.enemies.filter((e) => !e.isFading), noBando = (e) => (B.fases.get(e.uid) ?? 0) > 0, r = 11;
  const camada = (e) => (e.isBoss ? 3 : jeito !== 'nenhum' && e.isWarning ? 2 : noBando(e) ? 0 : 1), pontos = [];
  for (let a = 0; a < 12; a += 1) for (const f of [0.35, 0.7, 1]) pontos.push([Math.cos(a * 0.524) * r * f, Math.sin(a * 0.524) * r * f]);
  const cobre = (o, x, y) => { const g = (o.isBoss ? M.TAM.CHEFE : M.TAM.FIGURA) / 120; return V.BICHOS[o.enemyId]?.corpo.some((l) => { l.p ??= new Path2D(l.d); return tela.isPointInPath(l.p, (x - o.x * T) / g + 60, (y - o.y * T) / g + 60); }); };
  const tela = document.createElement('canvas').getContext('2d'), postos = []; let n = 0;
  const ordem = [...vivas].sort((a, b) => camada(a) - camada(b) || a.y - b.y || a.uid - b.uid);
  ordem.forEach((e, i) => { const x = e.x * T, y = e.y * T - 8 * s * 2;
    const depois = ordem.slice(i + 1).filter((o) => Math.hypot(o.x - e.x, o.y - e.y) < 1.8 && !(noBando(e) && noBando(o)));
    if (pontos.filter(([u, v]) => depois.some((o) => cobre(o, x + u, y + v))).length > 0.4 * pontos.length) return;
    if (noBando(e)) { const f = ordem.filter((o) => noBando(o) && o.y >= e.y && o !== e); if (f.some((o) => Math.hypot(o.x - e.x, o.y - e.y) * T < REGRA.rosto)) return; }
    n += 1; });
  return { vistos: n, total: vivas.length };
}
window.ENXAME = { rostosVistos, REGRA, faseDe, pinta, porCima, memoria, medeBando, grupos };
})();
