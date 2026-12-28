/*
 * PARTIDA de amostra: uma imitação simples, e não o motor do jogo. Serve para andar pela tela limpa e ver os sinais mudarem.
 * Setas ou W A S D andam, espaço solta o especial, 1 2 3 trocam. As visagens se empurram, avisam no chão e nunca derrubam ninguém.
 */
window.PARTIDA = (() => {
  const M = window.MOTOR, Q = window.QUADROS, mapa = M.MAPAS['beira-da-mata'], cabe = (x, y) => !'T~'.includes(M.tipoEm(mapa, Math.floor(x), Math.floor(y)));
  const livre = (x, y) => [-0.3, 0.3].every((d) => cabe(x + d, y + 0.3) && cabe(x + d, y - 0.3)), molde = Q.leve.enemies.find((e) => !e.isBoss), IDS = ['visagem-da-neblina', 'vulto-da-capoeira', 'visagem-da-neblina', 'assombro-do-brejo'];
  const NOMES = { saci: 'Saci', curupira: 'Curupira', iara: 'Iara', caipora: 'Caipora', boitata: 'Boitatá' }, RECARGA = { saci: 6, curupira: 6, iara: 10, caipora: 8, boitata: 6 };
  function cria(equipe, { comeco = 0, vidas = [1, 0.62, 0.86], bando = 6 } = {}) {
    const s = { t: comeco, eu: { x: 7.5, y: 10.4 }, ativo: 0, gente: equipe.map((id, i) => ({ id, nome: NOMES[id], vida: vidas[i] ?? 1, espec: [0.55, 1, 0.3][i] })), troca: 1, caiu: 0, falta: 5, rastros: 0, bencaos: [], escolhe: false, dir: [0, 0], andou: 0, usou: {} };
    let es = [], voa = [], ef = [], cargas = [], covas = [], golpe = 0, levou = 0, uid = 1, nasceu = 0, avisou = 2, sumiu = 0, some = 0;
    const longe = (e) => Math.hypot(e.x - s.eu.x, e.y - s.eu.y);
    function nasce(d) { for (let i = 0; i < 14; i += 1) { const a = uid * 2.4 + i * 0.7, x = s.eu.x + Math.cos(a) * d, y = s.eu.y + Math.sin(a) * d * 0.7; if (x > 1.6 && x < 30 && y > 1.6 && y < 18 && livre(x, y)) { es.push({ ...molde, uid: uid += 1, enemyId: IDS[uid % 4], x, y, hpFraction: 1, isBoss: false, isWarning: false, isFading: false, isSlowed: false, isBurning: false, isConfused: false }); return; } } uid += 1; }
    for (let i = 0; i < bando; i += 1) nasce(3.4 + i * 0.7);
    const bate = (e, q) => { e.hpFraction -= q; ef.push({ x: e.x, y: e.y - 0.6, ageSeconds: 0, look: { kind: 'text', text: String(Math.round(q * 40)), color: '#ffffff', isBig: q > 0.6 } }); if (e.hpFraction <= 0) { es = es.filter((o) => o !== e); s.caiu += 1; s.falta -= 1; if (s.falta <= 0) { s.falta = 7; s.escolhe = true; } } };
    function especial() { const g = s.gente[s.ativo]; if (g.espec < 1 || s.escolhe) return false; g.espec = 0; some = 0.9; s.usou.especial = true; if (g.id === 'iara') g.vida = Math.min(1, g.vida + 0.25); for (const e of [...es]) if (longe(e) < 3.2) { const d = longe(e) || 1; e.x += ((e.x - s.eu.x) / d) * 1.3; e.y += ((e.y - s.eu.y) / d) * 1.3; bate(e, 0.65); } return true; }
    function troca(i) { if (!s.gente[i] || i === s.ativo || s.troca < 1 || s.escolhe) return false; s.ativo = i; s.troca = 0; s.usou.troca = true; return true; }
    function passo(dt) {
      if (s.escolhe) return; s.t += dt; s.troca = Math.min(1, s.troca + dt / 3); golpe += dt; levou = Math.max(0, levou - dt); some = Math.max(0, some - dt); s.gente.forEach((g) => { g.espec = Math.min(1, g.espec + dt / RECARGA[g.id]); });
      const g = s.gente[s.ativo], n = Math.hypot(...s.dir); if (n) { const x = s.eu.x + (s.dir[0] / n) * 4 * dt, y = s.eu.y + (s.dir[1] / n) * 4 * dt; if (livre(x, s.eu.y)) { s.andou += Math.abs(x - s.eu.x); s.eu.x = x; } if (livre(s.eu.x, y)) { s.andou += Math.abs(y - s.eu.y); s.eu.y = y; } if (s.andou > 2) s.usou.anda = true; }
      const mira = es.filter((e) => !e.isFading).sort((a, b) => longe(a) - longe(b))[0]; if (golpe > 0.9 && mira && longe(mira) < 4) { golpe = 0; voa.push({ x: s.eu.x, y: s.eu.y, e: mira, dono: g.id }); }
      for (const p of [...voa]) { const d = Math.hypot(p.e.x - p.x, p.e.y - p.y); if (d < 0.4 || !es.includes(p.e)) { voa = voa.filter((o) => o !== p); if (es.includes(p.e)) bate(p.e, 0.36); } else { p.x += ((p.e.x - p.x) / d) * 9 * dt; p.y += ((p.e.y - p.y) / d) * 9 * dt; } }
      if (s.t - nasceu > 1.6 && es.length < 12) { nasceu = s.t; nasce(6.4); }
      if (s.t - avisou > 2.6 && !cargas.length) { const v = es.find((e) => e.enemyId === 'vulto-da-capoeira' && longe(e) > 1.6 && longe(e) < 5.5); if (v) { avisou = s.t; v.isWarning = true; cargas.push({ e: v, p: 0, tx: s.eu.x, ty: s.eu.y }); } }
      for (const c of cargas) { if (!c.corre) { c.p += dt / 0.8; if (c.p < 0.98) { c.tx = s.eu.x; c.ty = s.eu.y; } else { const u = [c.tx - c.e.x, c.ty - c.e.y], m = Math.hypot(...u) || 1; c.corre = [u[0] / m, u[1] / m]; c.t = 0; c.e.isWarning = false; } } else { c.t += dt; c.e.x += c.corre[0] * 8 * dt; c.e.y += c.corre[1] * 8 * dt; } } cargas = cargas.filter((c) => es.includes(c.e) && !(c.t > 0.6));
      if (s.t - sumiu > 6 && !covas.length) { const v = es.find((e) => e.enemyId === 'visagem-da-neblina' && longe(e) < 5 && !e.isFading); if (v) { sumiu = s.t; v.isFading = true; covas.push({ e: v, p: 0, x: s.eu.x + 1.1, y: s.eu.y + 0.5, de: [v.x, v.y] }); } }
      for (const c of covas) { c.p += dt / 1.2; if (c.p >= 1) { c.e.x = c.x; c.e.y = c.y; c.e.isFading = false; } } covas = covas.filter((c) => c.p < 1 && es.includes(c.e));
      const presa = new Set([...cargas.map((c) => c.e), ...covas.map((c) => c.e)]);
      for (const e of es) { if (presa.has(e)) continue; const d = longe(e) || 1; if (d > 0.75) { e.x += ((s.eu.x - e.x) / d) * 1.7 * dt; e.y += ((s.eu.y - e.y) / d) * 1.7 * dt; } else if (!levou && !some) { g.vida = Math.max(0.18, g.vida - 0.04); levou = 0.9; } }
      for (let i = 0; i < es.length; i += 1) for (let j = i + 1; j < es.length; j += 1) { const a = es[i], b = es[j], d = Math.hypot(a.x - b.x, a.y - b.y) || 0.01, f = Math.min(0.8 - d, 4 * dt); if (f > 0) { const u = (a.x - b.x) / d, v = (a.y - b.y) / d; if (!presa.has(a)) { a.x += u * f * 0.5; a.y += v * f * 0.5; } if (!presa.has(b)) { b.x -= u * f * 0.5; b.y -= v * f * 0.5; } } }
      for (const e of ef) e.ageSeconds += dt; ef = ef.filter((e) => e.ageSeconds < 0.8);
    }
    function quadro() {
      const g = s.gente[s.ativo];
      return { q: { ...Q.leve, mapId: 'beira-da-mata', activeId: g.id, playerX: s.eu.x, playerY: s.eu.y, hpFraction: g.vida, hp: 1, maxHp: 1, isHurt: levou > 0.72, isInvulnerable: some > 0, attackProgress: Math.min(1, golpe / 0.9), specialReadiness: g.espec, secondsLeft: Math.max(0, 300 - s.t), attackRange: 4, enemies: es, projectiles: voa.map((p) => ({ x: p.x, y: p.y, ownerId: p.dono, isSpecial: false, isExtra: false })), footprints: [{ uid: 1, isBond: false, name: 'Boitatá', x: 13.5, y: 13.4 }], mudPools: [], arte: { bando: 'nenhum', linha: 'leve' }, team: [],
        threats: { ...Q.leve.threats, bossArrivalSeconds: null, isBossArrivalSoon: false, boss: null, charges: cargas.map((c) => ({ uid: c.e.uid, isBoss: false, fromX: c.e.x, fromY: c.e.y, toX: c.corre ? c.e.x + c.corre[0] * 2 : c.tx, toY: c.corre ? c.e.y + c.corre[1] * 2 : c.ty, isDashing: Boolean(c.corre), progress: c.corre ? 1 : c.p })), reappearMarks: covas.map((c) => ({ uid: c.e.uid, fromX: c.de[0], fromY: c.de[1], x: c.x, y: c.y, progress: c.p })) },
        forest: { ...Q.leve.forest, phase: 'none', turnId: null, mule: null, fog: 0, stumps: [], botija: null } }, efeitos: ef };
    }
    return { s, passo, quadro, especial, troca, escolheu(b) { s.escolhe = false; const ja = s.bencaos.find((x) => x.id === b.id); if (ja) ja.vezes += 1; else s.bencaos.push({ ...b, vezes: 1 }); } };
  }
  return { cria, NOMES };
})();
