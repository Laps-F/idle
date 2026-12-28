/*
 * ROTEIRO do Duelo: uma partida de mentira, sempre igual. Dado um instante t, devolve o quadro inteiro. Não é o motor do jogo.
 * t em segundos. 0 é quando ele chega. Os tempos vêm de ../partes/duelo.md, e os números ainda estão em medida.
 *   1. Caminhos   2. O bando, simulado uma vez   3. Os golpes dele   4. O quadro   5. Os momentos
 */
(() => {
const M = window.MOTOR, E = window.ENTALHE, copia = (o) => JSON.parse(JSON.stringify(o)), base = copia(window.CENAS_TODAS['montada-31-chefe'].quadro);
const INI = -12, FIM = 32, FUGIRAM = 24;

// ---------------------------------------------------------------- 1. caminhos: [t, x, y]
const EU = [[-12, 14.6, 10.8], [-9.6, 16.4, 9.4], [-7.4, 15.2, 10.9], [-5, 16.3, 10.7], [-2.5, 15.4, 10.2], [0.4, 15.4, 10.2], [1.25, 14.6, 12.1], [2.55, 19.6, 12.1], [3.3, 17, 12.4], [5.2, 19.5, 12.7], [6.4, 19.7, 12.5], [7.1, 17.7, 12.6], [7.5, 17.4, 12.6], [9.1, 13.9, 10.7], [9.75, 11.6, 10.4], [10.5, 14.2, 9.2], [12.1, 17.2, 12.7], [13.1, 13.7, 12.9], [13.9, 14.7, 13.3], [15.2, 14.4, 12.8], [18, 15, 12.4], [21.4, 16.6, 11.2], [32, 16.6, 11.2]];
const ELE = [[0, 21.5, 9.2], [0.85, 21.5, 9.2], [1.5, 20.6, 9.4], [2.6, 20.6, 9.4], [3.49, 0, 0], [3.9, 0, 0], [6, 20.8, 14.3], [7.4, 20.8, 14.3], [9, 19.2, 12.6], [10.2, 18.9, 12.2], [12.3, 18.2, 10], [13.4, 18.2, 10], [14, 0, 0], [16.5, 0, 0], [18, 13.6, 11.8], [19.6, 14.6, 11.4], [32, 14.6, 11.4]];
const onde = (p, t) => { let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i += 1; const [a, b] = [p[i], p[i + 1]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u }; };
const eu = (t) => onde(EU, t);
/*
 * A investida mira onde a pessoa vai estar quando ele chegar, até 7 ladrilhos à frente. Trava aos 0,75 de 1,1 s. Corre a 9 por
 * segundo, até 11 ladrilhos (06-18), ou até bater em árvore ou água. A linha desenhada é o caminho inteiro: não mente.
 */
const LINHAS = [{ t: 1.5, i: 4 }, { t: 12.3, i: 12 }].map((l) => ({ ...l, trava: l.t + 0.75, corre: l.t + 1.1, de: { x: ELE[l.i - 1][1], y: ELE[l.i - 1][2] } }));
const mapa = M.MAPAS[base.mapId], para = (x, y) => 'T~'.includes(M.tipoEm(mapa, Math.floor(x), Math.floor(y)));
function alvo(l, t) {
  const s = Math.min(t, l.trava), p = eu(s), a = eu(s - 0.12), v = { x: (p.x - a.x) / 0.12, y: (p.y - a.y) / 0.12 }, falta = l.corre - s + Math.hypot(p.x - l.de.x, p.y - l.de.y) / 9, n = Math.hypot(v.x, v.y) * falta, c = n > 7 ? 7 / n : 1;
  const x = p.x + v.x * falta * c, y = p.y + v.y * falta * c, d = Math.hypot(x - l.de.x, y - l.de.y), u = [(x - l.de.x) / d, (y - l.de.y) / d]; let g = 0; while (g < 11 && !para(l.de.x + u[0] * (g + 0.6), l.de.y + u[1] * (g + 0.6))) g += 0.1;
  return { x: l.de.x + u[0] * g, y: l.de.y + u[1] * g, g };
}
for (const l of LINHAS) { const f = alvo(l, 99); l.fim = l.corre + f.g / 9; for (const k of [0, 1]) ELE[l.i + k] = [k ? ELE[l.i + 1][0] : l.fim, f.x, f.y]; }
const ele = (t) => onde(ELE, t);

// ---------------------------------------------------------------- 2. o bando: 60 quadros por segundo, guardado a cada 2
const bando = (() => {
  const r = E.sorteio('duelo-bando'), ids = ['visagem-da-neblina', 'vulto-da-capoeira', 'assombro-do-brejo'], molde = { ...base.enemies.find((e) => !e.isBoss), isBoss: false, isWarning: false, isFading: false, isSlowed: false, isBurning: false, isConfused: false };
  const nova = (i, x, y) => ({ ...molde, uid: i + 1, enemyId: ids[i % 5 < 3 ? i % 2 : 2], hpFraction: r() < 0.2 ? 0.3 : 1, x, y, v: 1.4 + r() * 0.8 }), quadros = [];
  let es = Array.from({ length: FUGIRAM }, (_, i) => { const a = i * 2.4, d = 2.4 + (i % 6) * 0.95; return nova(i, 14.6 + Math.cos(a) * d, 10.8 + Math.sin(a) * d * 0.72); });
  for (let t = INI; t < FIM; t += 1 / 60) {
    const p = eu(t), dt = 1 / 60;
    if (t >= 0 && t < 27) es = [];
    if (t >= 27 && es.length < 10 && Math.floor((t - 27) * 2.4) >= es.length) { const i = es.length, a = i * 2.1; es.push(nova(100 + i, Math.max(2, Math.min(29, p.x + Math.cos(a) * 10.4)), Math.max(2, Math.min(17.5, p.y + Math.sin(a) * 6.2)))); }
    for (const e of es) {
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, foge = t > -6 && t < 0, atraso = -5.6 + (e.uid % 7) * 0.12;
      let u = dx / d, w = dy / d, v = e.v; if (foge) { if (t < atraso) v = 0; else { u = -u; w = -w; v = 2.5 + (e.uid % 5) * 0.22; } } else if (d < 1.5) v = 0;
      for (const o of es) if (o !== e) { const a = e.x - o.x, b = e.y - o.y, n = Math.hypot(a, b); if (n < 0.95 && n > 0) { u += (a / n) * 1.5; w += (b / n) * 1.5; if (v === 0 && !foge) v = 0.6; } }
      const n = Math.hypot(u, w) || 1; e.x += (u / n) * v * dt; e.y += (w / n) * v * dt; e.isFading = foge && t > -0.7;
    }
    quadros.push(es.map((e) => ({ ...e })));
  }
  return (t) => quadros[Math.max(0, Math.min(quadros.length - 1, Math.round((t - INI) * 60)))];
})();

// ---------------------------------------------------------------- 3. os golpes dele
const RAIZES = [0, 1, 2].map((i) => ({ t: 8.9 + i * 0.35, dura: 1.2, ...[{ x: 13.9, y: 10.9 }, { x: 11.9, y: 10.4 }, { x: 10, y: 10.2 }][i], s: i + 1 }));
// Varrida com três raízes por fora, da Promessa 1 em diante: num arco a 45 graus, onde a pessoa estaria se fugisse reto
const RODA = { t: 6, x: 20.8, y: 14.3 }, FORA = [-45, 0, 45].map((g, i) => { const a = (-120 + g) * Math.PI / 180; return { t: 6, dura: 1.3, x: RODA.x + Math.cos(a) * 5.1, y: RODA.y + Math.sin(a) * 5.1, s: i + 4 }; });
const aos = (pts, t) => { let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i += 1; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); };
const VIDA = [[0, 1], [4, 1], [6, 0.93], [8.9, 0.87], [12.3, 0.8], [14, 0.78], [16.5, 0.57], [17.5, 0.49], [19.6, 0.44]], RELOGIO = [[0, 60], [19.6, 40.4]];

// ---------------------------------------------------------------- 4. o quadro
// op: { fim: 'vence' | 'vai', calmo, primeira }
function quadro(t, op) {
  const p = eu(t), b = ele(t), vence = op.fim !== 'vai', duelo = t >= 0 && t < 22, q = { ...base, playerX: p.x, playerY: p.y, projectiles: [], footprints: [], mudPools: [], hpFraction: 0.74, hp: 141, maxHp: 190, isHurt: false, lootCount: 58, trailCount: 1, secondsLeft: 60 - Math.max(-12, t), arte: { bando: 'nenhum' }, attackRange: 4, attackProgress: 0, specialReadiness: aos([[-12, 0.2], [-2, 1], [32, 1]], t),
    team: base.team.map((m, i) => ({ ...m, hpFraction: i ? 0.35 : 0.74 })), forest: { ...base.forest, phase: 'none', turnId: null, mule: null, fog: 0, stumps: [], botija: null }, enemies: copia(bando(t)), threats: { ...base.threats, charges: [], reappearMarks: [], boss: null, isBossArrivalSoon: false, bossArrivalSeconds: null } };
  const d = { x: b.x, y: b.y, vira: b.x <= p.x ? 1 : -1, fora: 0, sombra: 0, luz: t > -4.4 && t < 26.6, talhos: 0, inclina: 0, raizes: [] }, efeitos = []; q.duelo = d;
  // vida e relógio. Depois de 19,6 a amostra pula uns golpes, e diz que pulou
  d.vida = t < 19.6 ? aos(VIDA, t) : vence ? aos([[19.6, 0.44], [19.7, 0.12], [22, 0]], t) : aos([[19.6, 0.44], [19.7, 0.28], [21.8, 0.24], [21.9, 0.2], [22, 0.2]], t);
  d.relogio = t < 19.6 ? aos(RELOGIO, Math.max(0, t)) : vence ? aos([[19.6, 40.4], [19.7, 14.4], [22, 12]], t) : aos([[19.6, 40.4], [19.7, 10.5], [21.8, 8.4], [21.9, 0.1], [22, 0]], t); if (!vence && t > 20.2) d.frase = 'Ele vai embora'; d.fala = !vence && t >= 20.2 && t < 21.7;
  d.talhos = d.vida > 0.85 ? 0 : d.vida > 0.7 ? 1 : d.vida > 0.5 ? 3 : 5; if (op.calmo) d.calmo = true;
  const degrau = (u, n) => (op.calmo ? (u > 0 ? 1 : 0) : Math.max(0, Math.min(1, Math.ceil(u * n) / n)));
  // chega: a terra racha no segundo zero, e ele sobe em cinco quadros secos
  d.sombra = t < 0.25 ? 0 : t < 0.85 ? degrau((t - 0.25) / 0.6, 5) : t < 22.4 ? 1 : 1 - degrau((t - 22.4) / 1.4, 5); d.fora = t < 0.25 ? 0 : t < 0.85 ? degrau((t - 0.25) / 0.6, 5) : t < 22.4 ? 1 : 1 - degrau((t - 22.4) / 1.5, 6);
  if (t >= 0 && t < 1.5) { d.racha = { x: ELE[0][1], y: ELE[0][2], u: degrau((t + 0.1) / 0.3, 3) }; d.titulo = true; } if (t >= 22.3 && t < (vence ? 26.8 : 24.6)) d.racha = { x: b.x, y: b.y, u: t > 23.9 && !vence ? 0.5 : 1 };
  if (duelo || (t >= 0 && t < 23.9)) {
    const chefe = { ...base.enemies.find((e) => e.isBoss), uid: 99, x: b.x, y: b.y, hpFraction: Math.max(0.01, d.vida), isWarning: false, isBoss: true, isFading: false }; q.enemies.push(chefe);
    for (const l of LINHAS) if (t >= l.t && t < l.fim) { const corre = t >= l.corre, f = alvo(l, t), o = corre ? b : l.de; chefe.isWarning = !corre; d.inclina = corre ? 9 : t > l.t + 0.1 ? -9 : 0; d.vira = f.x >= l.de.x ? 1 : -1; q.threats.charges.push({ uid: 99, isBoss: true, fromX: o.x, fromY: o.y, toX: f.x, toY: f.y, isDashing: corre, progress: Math.min(1, (t - l.t) / 1.1) }); }
    if (t >= RODA.t && t < RODA.t + 1.4) { const g = t - RODA.t; d.roda = { x: RODA.x, y: RODA.y, p: Math.min(1, g / 1.1) }; chefe.isWarning = g < 1.1; d.inclina = g < 1.1 ? -13 : 6; if (g >= 1.1) d.roda.golpe = (g - 1.1) / 0.3; }
    if (t >= 8.9 && t < 11) { d.inclina = 12; chefe.isWarning = t < 9.6; } for (const r of [...FORA, ...RAIZES]) if (t >= r.t && t < r.t + r.dura + 0.3) d.raizes.push({ ...r, p: Math.min(1, (t - r.t) / r.dura), golpe: t >= r.t + r.dura ? (t - r.t - r.dura) / 0.3 : undefined });
    if (t >= LINHAS[1].fim && t < 16.5) d.tonto = 16.5 - t; if (t >= LINHAS[1].fim && t < 22) { d.arvore = { x: 11.2, y: 13 }; d.cascas = { x: ele(15).x, y: ele(15).y }; }
    if (t >= 17.5 && t < 18.4) { d.inclina = 10; d.racha = { x: b.x, y: b.y, u: 0.8 }; }
    if (t >= 21.9) d.inclina = 14;
    // os golpes de quem joga: um a cada 0,9 s, quando ele está a até 4 ladrilhos
    if (duelo && t > 3.9 && Math.hypot(b.x - p.x, b.y - p.y) < 4.2) { const n = t % 0.9; q.attackProgress = n / 0.9; if (n < 0.28) q.projectiles.push({ uid: 1, isSpecial: false, ownerId: 'saci', isExtra: false, x: p.x + (b.x - p.x) * (n / 0.28), y: p.y + (b.y - p.y) * (n / 0.28) }); else efeitos.push({ x: b.x + (d.tonto ? 1.4 : 0.5), y: b.y - (d.tonto ? 0.2 : 1.2), ageSeconds: n - 0.28, look: { kind: 'text', text: d.tonto ? '62' : '41', color: d.tonto ? '#ffd166' : '#ffffff', isBig: Boolean(d.tonto) } }); }
  }
  if (vence && t >= 23.9) d.broto = { x: b.x, y: b.y, u: degrau((t - 23.8) / 0.6, 3) };
  if (t >= 21.9) { q.lootCount = 58 + (vence ? Math.round(FUGIRAM * (op.calmo ? Number(t >= 24.1) : Math.max(0, Math.min(1, (t - 24.1) / 1.4)))) : 0); if (vence && t >= 22) q.lootCount += 1; }
  d.luzDuelo = t < -6 ? 0 : t < -4.8 ? degrau((t + 6) / 1.2, 12) : t < 26 ? 1 : t < 27.2 ? 1 - degrau((t - 26) / 1.2, 12) : 0;
  return { q, d, efeitos };
}

// ---------------------------------------------------------------- 5. os momentos. Texto de tela: ../partes/duelo.md, seção 8
const MOMENTOS = [
  [-12, 'antes', 'Antes', 'Mata cheia', 'A partida de sempre. O bando está vivo, e o chão tem capim riscado.', ''],
  [-10, 'anuncio', 'O anúncio', 'Faltam 10 segundos', 'O cartaz que a T7 pediu. O CEO ainda não viu este desenho. A cabeça e o nome batem por 1,6 s e encolhem para a faixa de cima, que passa a contar.', ''],
  [-6, 'galo', 'O galo', 'A mata foge', 'Uma folha de sombra, de beira serrada, atravessa o mapa como página virada. Atrás dela o chão perde o capim. O bando larga você e vai embora.', 'A mata fugiu. Agora é você quem caça.'],
  [-1.6, 'chega', 'Ele chega', 'O vazio, e depois ele', 'Um segundo e meio de mapa vazio, só com você. A terra racha e ele sobe em cinco quadros secos. O nome fica talhado no chão até o primeiro aviso.', ''],
  [1.5, 'investida', 'Investida', 'Ele mira à sua frente', 'A linha aponta para onde você vai estar, e não para onde está. Aos 0,75 s ela trava: os talhos se fecham no meio e a ponta fica vermelha. É a hora de mudar de rumo. A corrida vai até 11 ladrilhos, ou até a primeira árvore ou água.', 'Ele mira à sua frente. Mude de rumo.'],
  [6, 'varrida', 'Varrida e raízes', 'Não fuja reto', 'A roda gira em volta dele. Da Promessa 1 em diante, três raízes acendem junto, por fora, bem onde você cairia fugindo reto. Entre a roda e as raízes sobra uma faixa livre.', 'Risco em volta dele. Saia de perto.'],
  [8.9, 'raizes', 'Raízes secas', 'Os galhos fecham', 'De longe, três galhos no chão, um a cada 0,35 s. Quando o golpe vem, cada galho dobra e busca o vizinho: a cerca fecha. A beira não sai do lugar.', 'As raízes vão atrás de você. Mude de rumo.'],
  [12.3, 'tonto', 'Tonto', 'A sua vez', 'Ele investe e bate na árvore. Cai de joelhos, mãos no chão, cabeça pendurada, casca rachada. É outra silhueta, e não outra cor. As cinco marcas contam 2,5 s.', 'Faça ele bater numa árvore: ele fica tonto.'],
  [17.4, 'metade', 'Metade da vida', 'A casca racha', 'Cinco talhos abertos, que ficam até o fim. A barra passa do talho do meio. Dali em diante ele tem mais pressa.', ''],
  [19.9, 'dez', 'Últimos 10 s', 'O aviso vem até você', 'O relógio dele fica no alto, longe do olho. Quando faltam 10 s, a frase aparece uma vez em cima de quem joga, por 1,5 s. Nunca no chão.', ''],
  [21.4, 'vencido', 'Vencido', 'Ele desce, e nasce o broto', 'Ele se curva e volta para a terra. No lugar nasce o broto da capa, que é desenho, e não prêmio. Quem vence leva 12% a mais na bolsa: as visagens que fugiram entram num varal de cordel.', ''],
  [21.4, 'vai', 'Acabou o tempo', 'Ele volta para a terra', 'O mesmo gesto, com a vida que sobrou na barra. A terra fecha. Não há broto, varal nem castigo.', ''],
  [26, 'volta', 'A mata volta', 'A luz volta', 'A folha de sombra sai por onde entrou. O capim riscado reaparece. Depois do silêncio, as visagens entram pela beira.', ''],
];
window.ROTEIRO = { quadro, MOMENTOS, INI, FIM, FUGIRAM, base, eu, ele };
})();
