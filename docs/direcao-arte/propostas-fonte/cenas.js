/*
 * CENAS das propostas. As de robô são quadros de partidas medidas (../partes/metodo-leitura/cenas.json). A de 44 é a de 38
 * no Brejo com 6 visagens a mais, postas à mão: o teto da partida passa de 38. A viva é uma simulação simples, e não o jogo.
 */
(() => {
const c = window.CENAS_TODAS, copia = (o) => JSON.parse(JSON.stringify(o));
const c44 = () => { const q = copia(c['robo-38-brejo'].quadro), vivas = q.enemies.filter((e) => !e.isBoss && !e.isWarning).slice(0, 6); vivas.forEach((e, i) => q.enemies.push({ ...e, uid: 9000 + i, enemyId: ['visagem-da-neblina', 'assombro-do-brejo', 'vulto-da-capoeira'][i % 3], x: q.playerX - 5.4 + i * 0.42, y: q.playerY - 3.4 + (i % 2) * 0.5, isWarning: false, isBoss: false })); return q; };
// O empurrão aprovado, imitado: 0,8 ladrilho entre uma e outra, 1 em volta do Corpo-Seco, no máximo a 4 ladrilhos por segundo.
// Quem está mais perto da pessoa cede 30%, e quem vem atrás, 70%. Quem avisa ou corre não sai do lugar (../partes/empurrao.md)
function separa(es, avisos, q, dt) {
  const fixa = new Set(avisos.map((a) => a.e)), longe = (e) => Math.hypot(e.x - q.playerX, e.y - q.playerY), antes = es.map((e) => [e.x, e.y]);
  for (let v = 0; v < 6; v += 1) for (let i = 0; i < es.length; i += 1) for (let j = i + 1; j < es.length; j += 1) {
    const a = es[i], b = es[j], falta = (a.isBoss || b.isBoss ? 1 : 0.8) - Math.hypot(a.x - b.x, a.y - b.y); if (falta <= 0) continue;
    const n = Math.hypot(a.x - b.x, a.y - b.y), g = i * 2.4 + j, u = n > 0.01 ? [(a.x - b.x) / n, (a.y - b.y) / n] : [Math.cos(g), Math.sin(g)], pa = a.isBoss || fixa.has(a) ? 0 : b.isBoss || fixa.has(b) ? 1 : longe(a) < longe(b) ? 0.3 : 0.7, pb = b.isBoss || fixa.has(b) ? 0 : 1 - pa;
    a.x += u[0] * falta * pa; a.y += u[1] * falta * pa; b.x -= u[0] * falta * pb; b.y -= u[1] * falta * pb;
  }
  es.forEach((e, i) => { const [x, y] = antes[i], n = Math.hypot(e.x - x, e.y - y), c = Math.min(1, (4 * dt) / (n || 1)); e.x = x + (e.x - x) * c; e.y = y + (e.y - y) * c; });
}
/*
 * Bando vivo: perseguem de 1,3 a 2,3 ladrilhos por segundo, sem se empurrar. Cada uma mira um ponto em volta da pessoa.
 * De 4 em 4 segundos, dois Vultos avisam por 0,8 s e investem. O Corpo-Seco anda no meio, a 1,54.
 */
function viva(quantas, empurra = false) {
  const r = window.ENTALHE.sorteio(`viva${quantas}`), base = copia(c['montada-31-chefe'].quadro), ids = ['visagem-da-neblina', 'vulto-da-capoeira', 'assombro-do-brejo'], molde = base.enemies.find((e) => !e.isBoss), chefe = base.enemies.find((e) => e.isBoss);
  const es = Array.from({ length: quantas - 1 }, (_, i) => ({ ...molde, uid: i + 1, enemyId: ids[Math.floor(r() * 3)], isBoss: false, isWarning: false, isFading: false, isSlowed: false, isBurning: false, isConfused: false, hpFraction: r() < 0.2 ? 0.3 : 1, x: 9 + r() * 14, y: 5 + r() * 10, v: 1.3 + r() * 1, giro: r() * 6.3, ox: Math.cos(i * 2.4) * (0.5 + r() * 2.1), oy: Math.sin(i * 2.4) * (0.4 + r() * 1.5) }));
  es.push({ ...chefe, uid: 999, isWarning: false, isBoss: true, x: 10, y: 6, v: 1.54, giro: 0, hpFraction: 0.7 });
  let t = 0, avisos = [];
  const q = { ...base, enemies: es, projectiles: [], footprints: [], hpFraction: 0.62 };
  return (dt) => {
    t += dt; q.playerX = 16 + Math.cos(t * 0.52) * 4.6; q.playerY = 11 + Math.sin(t * 0.78) * 2.8;
    const ciclo = t % 4;
    if (ciclo < dt) avisos = es.filter((e) => e.enemyId === 'vulto-da-capoeira' && !e.isBoss && Math.hypot(e.x - q.playerX, e.y - q.playerY) > 1.2).slice(0, 2).map((e) => ({ e, t: 0, corre: null }));
    for (const a of avisos) { a.t += dt; a.e.isWarning = a.t < 0.8; if (a.t < 0.8 || !a.corre) { const d = Math.hypot(q.playerX - a.e.x, q.playerY - a.e.y) || 1; a.corre = [(q.playerX - a.e.x) / d, (q.playerY - a.e.y) / d]; } else if (a.t < 1.35) { a.e.x += a.corre[0] * 8 * dt; a.e.y += a.corre[1] * 8 * dt; } }
    avisos = avisos.filter((a) => a.t < 1.4);
    for (const e of es) { if (avisos.some((a) => a.e === e)) continue; const dx = q.playerX + (e.ox ?? 1.4) - e.x, dy = q.playerY + (e.oy ?? -0.9) - e.y, d = Math.hypot(dx, dy); if (d < 0.25) continue; const s = Math.sin(t * 0.7 + e.giro) * 0.5; e.x += ((dx / d) + (-dy / d) * s) * e.v * dt; e.y += ((dy / d) + (dx / d) * s) * e.v * dt; }
    if (empurra) separa(es, avisos, q, dt);
    q.threats = { ...base.threats, charges: avisos.map(({ e, t: k, corre }) => ({ uid: e.uid, isBoss: false, fromX: e.x, fromY: e.y, toX: e.x + corre[0] * 5, toY: e.y + corre[1] * 5, isDashing: k >= 0.8, progress: Math.min(1, k / 0.8) })), reappearMarks: [], boss: { ...base.threats.boss, x: es.at(-1).x, y: es.at(-1).y } };
    q.agora = t * 1000; return q;
  };
}
window.QUADROS = { b38: c['robo-38-brejo'].quadro, m38: c['robo-38-beira'].quadro, b44: c44(), l35: c['robo-35-linhas'].quadro, estouro: c['robo-estouro']?.quadro, c30: c['montada-30'].quadro, chefe: c['montada-31-chefe'].quadro, leve: c['robo-10-leve'].quadro, efeitos: c['montada-30'].efeitos, pares: window.CENAS_PARES ?? {}, viva };
})();
