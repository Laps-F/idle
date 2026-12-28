/*
 * PERIGO NO CHÃO: a investida e a faixa, riscadas na terra. Precisa de cena.js.
 * Tudo aqui é pintado antes de qualquer figura (motor.js, estilo.noChao). Sem contorno de papel e sem ponta de seta.
 *   'leve'     talhos em 45 graus, finos e afastados, em cor de terra. No meio do aviso os talhos fecham o corredor, e a ponta fica vermelha
 *   'espinha'  a primeira tentativa: os mesmos talhos, grossos e juntos, em vermelho escuro. Fica para "Avisos fortes"
 *   'sulco'    três riscos compridos, como quem arrastou a unha na terra
 *   'capim'    o capim deita no rumo da corrida
 * Em todas: raso é "ainda mira", fundo é "já vem". O fundo sai da visagem e anda até quem joga.
 * A largura é a verdade: 0,6 ladrilho para cada lado, a distância em que a visagem encosta (balance.ts, enemyContactRange).
 *   1. Tons   2. Golpes de goiva   3. Investida   4. Faixa do Estouro e da Mula
 */
(() => {
const M = window.MOTOR, C = window.CORES, E = window.ENTALHE, { T, W, H, FAIXA } = M, I = C.tinta, U = C.urucum;
const MEIA = 0.6 * T;

// ---------------------------------------------------------------- 1. tons: a própria terra, mais escura
const tons = (pal) => (pal[window.AVISO_FORTE ? 'sulcosFortes' : 'sulcos'] ??= window.AVISO_FORTE // Configurações, "Avisos fortes"
  ? { raso: C.escurece(C.mistura(pal.papel, C.lama, 0.4), pal.papel, 5), fundo: C.escurece(U, pal.papel, pal.noite ? 6 : 8.5), beira: I }
  : { raso: C.escurece(C.mistura(pal.papel, C.lama, 0.55), pal.papel, 3.3), fundo: C.escurece(U, pal.papel, pal.noite ? 4.4 : 6), beira: I });
// Os tons do jeito leve: terra rasa, terra funda e a brasa da ponta
const leves = (pal) => (pal.leves ??= { raso: C.escurece(C.mistura(pal.papel, C.lama, 0.5), pal.papel, 3), fundo: C.escurece(C.mistura(pal.papel, C.lama, 0.25), pal.papel, pal.noite ? 4.2 : 5), brasa: C.escurece(U, pal.papel, pal.noite ? 3.8 : 5) });
const POR = 28, PONTA = 0.5, TRAVA = 0.68; // um par de talhos a cada 28 px. O sinal de "já vem" sai aos 50% do aviso. No chefe, quando a mira trava: 0,75 de 1,1 s

// ---------------------------------------------------------------- 2. golpes: poucas formas, repetidas com giro e escala
const forma = {}, golpe = (nome, d) => (forma[nome] ??= new Path2D(d));
const G = {
  talho: (i) => golpe(`t${i % 4}`, E.talho(0, 0, 100, 0, [26, 23, 29, 25][i % 4], [3, -2, 1, 4][i % 4])),
  capim: (i) => golpe(`c${i % 3}`, [[0, 0], [7, 12], [-5, 23]].map(([x, y], n) => E.talho(x, y, x + 62 - n * 6 + (i % 3) * 5, y - 16 + n * 4, 11, -9)).join(' ')),
};
// Põe um golpe: x, y no rumo da corrida, giro em graus, comprimento em pixels
function poe(k, p, x, y, giro, comp, cor, vira = 1, fino = 1) { k.save(); k.translate(x, y); k.rotate((giro * Math.PI) / 180); k.scale(comp / 100, (comp / 100) * vira * fino); k.fillStyle = cor; k.fill(p); k.restore(); }
const acaso = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------------------------------------------------------- 3. um corredor, com a origem em (0,0) e o rumo em +x
function corredor(k, jeito, n, cheio, t, { chefe = false, corre = false, meia = MEIA, fim = true } = {}) {
  const fundoAte = corre ? n : n * cheio, forte = chefe ? 1.25 : 1;
  if (jeito === 'leve') {
    // Aberto mira, fechado já vem: na hora certa os talhos curtos das beiras viram compridos e se encontram no meio
    const quente = corre || cheio >= (chefe ? TRAVA : PONTA), por = quente ? POR * 2 : POR, pares = Math.max(2, Math.round((n - 8) / por)), brasas = quente ? 1 : 0;
    for (let i = 0; i < pares; i += 1) for (const lado of [-1, 1]) {
      const u = n - 14 - (pares - i) * por + (quente ? 14 : 10); // o último par, o vermelho, para antes dos pés de quem joga
      poe(k, G.talho(i), u + acaso(i, lado + 9) * 4, lado * (meia - 1 - acaso(i, lado + 5) * 3), -lado * 45, (quente ? 45 : 25) * forte ** (quente ? 0.5 : 1) + acaso(i, lado) * 4, i >= pares - brasas ? t.brasa : quente || u < fundoAte ? t.fundo : t.raso, lado, quente ? 0.56 * forte : 0.86);
    }
    // Sem leque na chegada: em volta da pessoa, talho vermelho parecia brilho dela (revisao-2c.md, 18)
    return;
  }
  if (jeito === 'espinha') for (let i = 0, u = 4; u < n - 14; i += 1, u += 18) for (const lado of [-1, 1]) {
    const fundo = u < fundoAte, comp = (fundo ? 34 : 26) * forte + acaso(i, lado) * 5, y = lado * (meia - 1 - acaso(i, lado + 5) * 4);
    poe(k, G.talho(i), u + acaso(i, lado + 9) * 5, y, -lado * 45, comp, fundo ? t.fundo : t.raso, lado);
  }
  if (jeito === 'sulco') for (const [f, y0] of [[0, -0.62], [1, 0], [2, 0.6]]) for (let i = 0, u = 3 + f * 9; u < n - 12; i += 1, u += 46) {
    const fundo = u < fundoAte, comp = Math.min(n - u, 42 + acaso(i, f) * 14), y = y0 * meia + (acaso(i, f + 3) - 0.5) * 6;
    poe(k, G.talho(i + f), u, y, 0, comp * 1.05, fundo ? t.fundo : t.raso, f % 2 ? 1 : -1);
  }
  if (jeito === 'capim') for (let i = 0, u = 2; u < n - 14; i += 1, u += 21) for (const lado of [-1, 0, 1]) {
    if (lado === 0 && i % 2) continue; const fundo = u < fundoAte, comp = (fundo ? 27 : 21) * forte;
    poe(k, G.capim(i + lado + 1), u + acaso(i, lado) * 6, lado * (meia - 7) + (acaso(i, lado + 4) - 0.5) * 6, 0, comp, fundo ? t.fundo : t.raso);
  }
  // Onde ela para: terra empurrada, em meia-lua. Fica em volta dos pés de quem joga, e não debaixo deles
  if (fim) for (let i = -3; i <= 3; i += 1) { const a = i * 24 + (acaso(i + 9, 2) - 0.5) * 6, r = Math.PI / 180, R = 43; poe(k, G.talho(i + 4), n + Math.cos(a * r) * R, Math.sin(a * r) * R * 0.86, a, (corre || cheio > 0.9 ? 21 : 15) * forte, corre || cheio > 0.9 ? t.fundo : t.raso); }
}
// Avisos quase iguais viram um corredor só: vinte riscos no mesmo lugar são lama, e não aviso
function junta(lista) {
  const fica = [];
  for (const l of [...lista].sort((a, b) => b.corre - a.corre || b.cheio - a.cheio)) {
    const a = Math.atan2(l.y1 - l.y0, l.x1 - l.x0);
    if (fica.some((f) => Math.hypot(f.x0 - l.x0, f.y0 - l.y0) < 0.75 * T && Math.abs(Math.atan2(Math.sin(f.a - a), Math.cos(f.a - a))) < 0.24 && f.n >= l.n - 0.6 * T)) continue;
    fica.push({ ...l, a });
  }
  return fica;
}
function linhas(A, lista) {
  const { k, pal, q } = A, jeito = q.arte?.linha ?? 'leve';
  for (const l of junta(lista).reverse()) { k.save(); k.translate(l.x0, l.y0); k.rotate(l.a); corredor(k, jeito, Math.hypot(l.x1 - l.x0, l.y1 - l.y0), l.cheio, jeito === 'leve' ? leves(pal) : tons(pal), l); k.restore(); }
}

// ---------------------------------------------------------------- 4. faixas
function faixa(A, f) {
  const { k, pal, q } = A, t = tons(pal), jeito = q.arte?.linha ?? 'leve';
  if (!f.mula) { // Estouro: um corredor por Vulto da fila, sem moldura
    for (const [a, b, c, d] of f.trechos) { const n = f.deitada ? c - a : d - b; k.save(); k.translate(f.deitada ? (f.sentido > 0 ? a : c) : (a + c) / 2, f.deitada ? (b + d) / 2 : f.sentido > 0 ? b : d); k.rotate(f.deitada ? (f.sentido > 0 ? 0 : Math.PI) : (f.sentido * Math.PI) / 2); corredor(k, jeito, n, f.cheio, jeito === 'leve' ? leves(pal) : t, { corre: f.corre, fim: false }); k.restore(); }
    return;
  }
  if (jeito === 'leve') { mulaLeve(A, f); return; }
  // Mula: a mesma terra riscada, com beira de brasa dos dois lados. É a única com beira, porque é a que mais machuca
  const cheia = f.corre ? f : M.parteCheia(f);
  k.save(); M.traçaFaixa(k, f, 0); k.fillStyle = C.mistura(pal.papel, C.lama, pal.noite ? 0.6 : 0.66); k.fill();
  M.traçaFaixa(k, cheia, 0); k.fillStyle = C.mistura(U, pal.papel, 0.86); k.fill(); k.restore();
  for (const [a, b, c, d] of f.trechos) {
    const n = f.deitada ? c - a : d - b, larg = f.deitada ? d - b : c - a, m = larg / 2;
    k.save(); k.translate(f.deitada ? (f.sentido > 0 ? a : c) : (a + c) / 2, f.deitada ? (b + d) / 2 : f.sentido > 0 ? b : d); k.rotate(f.deitada ? (f.sentido > 0 ? 0 : Math.PI) : (f.sentido * Math.PI) / 2);
    const ate = f.corre ? n : n * f.cheio;
    for (let i = 0, u = -20; u < n; i += 1, u += 48) for (const lado of [-1, 1]) for (const [y0, comp] of [[0.96, 62], [0.5, 46]]) poe(k, G.talho(i), u + (y0 < 0.9 ? 34 : 0), lado * m * y0, -lado * 45, comp, u < ate ? t.beira : t.raso, lado);
    for (let i = 0, u = 0; u < n; i += 1, u += 15) for (const lado of [-1, 1]) poe(k, G.talho(i), u + acaso(i, lado) * 4, lado * (m - 2), lado * 62, 17 + acaso(i, lado + 2) * 5, t.beira); // dentes para fora
    for (const lado of [-1, 1]) { k.fillStyle = t.beira; k.beginPath(); k.moveTo(0, lado * (m - 2.5)); for (let u = 0; u <= n; u += 24) k.lineTo(u, lado * (m + 1 + acaso(u, lado) * 1.6)); for (let u = n; u >= 0; u -= 24) k.lineTo(u, lado * (m - 3 - acaso(u, lado + 3) * 1.6)); k.fill(); }
    k.restore();
  }
}
// A Mula aliviada: chão só um tom mais escuro, beira dentada e poucos talhos largos. Continua a mais pesada, porque tira 12% da vida
function mulaLeve({ k, pal }, f) {
  const l = leves(pal), quente = f.corre || f.cheio >= PONTA;
  k.save(); M.traçaFaixa(k, f, 0); k.fillStyle = C.mistura(pal.papel, C.lama, pal.noite ? 0.8 : 0.85); k.fill(); M.traçaFaixa(k, f.corre ? f : M.parteCheia(f), 0); k.fillStyle = C.mistura(pal.papel, C.lama, pal.noite ? 0.58 : 0.68); k.fill(); k.restore();
  for (const [a, b, c, d] of f.trechos) {
    const n = f.deitada ? c - a : d - b, m = (f.deitada ? d - b : c - a) / 2, ate = f.corre ? n : n * f.cheio;
    k.save(); k.translate(f.deitada ? (f.sentido > 0 ? a : c) : (a + c) / 2, f.deitada ? (b + d) / 2 : f.sentido > 0 ? b : d); k.rotate(f.deitada ? (f.sentido > 0 ? 0 : Math.PI) : (f.sentido * Math.PI) / 2);
    const passo = quente ? 96 : 58; // já vem: os talhos atravessam meia faixa e se encontram, e os dentes crescem
    for (let i = 0, u = -10; u < n; i += 1, u += passo) for (const lado of [-1, 1]) poe(k, G.talho(i), u + acaso(i, lado) * 6, lado * m * 0.9, -lado * 45, quente ? 96 : 60, quente ? (i % 2 ? l.brasa : l.fundo) : u < ate ? l.fundo : l.raso, lado, quente ? 0.6 : 0.95);
    for (let i = 0, u = 0; u < n; i += 1, u += quente ? 30 : 20) for (const lado of [-1, 1]) poe(k, G.talho(i), u + acaso(i, lado) * 4, lado * (m - 2), lado * 62, (quente ? 38 : 23) + acaso(i, lado + 2) * 5, quente ? l.brasa : u < ate ? l.fundo : l.raso, 1, quente ? 0.85 : 1.15);
    for (const lado of [-1, 1]) { k.fillStyle = l.fundo; k.beginPath(); k.moveTo(0, lado * (m - 1.6)); for (let u = 0; u <= n; u += 24) k.lineTo(u, lado * (m + 1.8 + acaso(u, lado) * 1.4)); for (let u = n; u >= 0; u -= 24) k.lineTo(u, lado * (m - 1.8 - acaso(u, lado + 3) * 1.2)); k.fill(); }
    k.restore();
  }
}
// ---------------------------------------------------------------- 5. Neblina: cova redonda, com talhos que fecham nela
function marca(A, x, y, p) {
  const { k, pal } = A; if ((A.q?.arte?.linha ?? 'leve') === 'leve') { marcaLeve(k, pal, x, y, p); return; }
  const t = tons(pal), R = 27, volta = (r, s, n = 20) => { k.beginPath(); for (let i = 0; i < n; i += 1) { const a = (i * 2 * Math.PI) / n, z = r * (0.95 + acaso(i, s) * 0.1); k.lineTo(x + z * Math.cos(a), y + z * Math.sin(a) * 0.68); } k.closePath(); };
  // O aro não é um círculo: são talhos que apontam para o centro e chegam junto com ela
  const fora = R + 6 + 24 * (1 - p), n = 16; for (let i = 0; i < n; i += 1) { const a = (i * 2 * Math.PI) / n + 0.1; poe(k, G.talho(i), x + Math.cos(a) * (fora + 15), y + Math.sin(a) * (fora + 15) * 0.74, (a * 180) / Math.PI + 180, 17, p > 0.66 ? t.fundo : t.raso); }
  volta(R + 3, 1); k.fillStyle = t.fundo; k.fill(); k.save(); volta(R + 0.6, 2); k.clip(); k.fillStyle = C.mistura(pal.papel, C.lama, 0.66); k.fillRect(x - 40, y - 40, 80, 80);
  volta(R * (0.3 + 0.72 * p), 3); k.fillStyle = U; k.fill(); for (let i = 0; i < 7; i += 1) poe(k, G.talho(i), x - 62 + i * 14, y + 24, -45, 74, t.fundo, 0.42); k.restore(); // o risco do perigo, sempre à vista
  // Dois olhos deitados na terra: é a Neblina que sai dali
  k.fillStyle = C.jornal; for (const a of [-7, 6]) { k.beginPath(); k.ellipse(x + a, y - 1, 4, 5, 0, 0, 7); k.fill(); }
}
// Aliviada: a cova é terra, e não brasa. O vermelho entra no fim, na ponta dos talhos e na beira. Os dois olhos ficam
function marcaLeve(k, pal, x, y, p) {
  const l = leves(pal), R = 27, quente = p >= PONTA, volta = (r, s, n = 20) => { k.beginPath(); for (let i = 0; i < n; i += 1) { const a = (i * 2 * Math.PI) / n, z = r * (0.95 + acaso(i, s) * 0.1); k.lineTo(x + z * Math.cos(a), y + z * Math.sin(a) * 0.68); } k.closePath(); };
  // Já vem: os talhos encostam na cova e dobram de comprimento, e os olhos dela abrem
  const fora = R + 5 + 20 * (1 - p), n = quente ? 8 : 11; for (let i = 0; i < n; i += 1) { const a = (i * 2 * Math.PI) / n + 0.1, d = quente ? R + 27 : fora + 14; poe(k, G.talho(i), x + Math.cos(a) * d, y + Math.sin(a) * d * 0.74, (a * 180) / Math.PI + 180, quente ? 24 : 15, quente ? l.brasa : l.raso, 1, quente ? 0.55 : 0.9); }
  volta(R + (quente ? 0.8 : 1.6), 1); k.fillStyle = quente ? l.brasa : l.fundo; k.fill(); volta(R - 0.8, 2); k.fillStyle = C.mistura(pal.papel, C.lama, 0.92); k.fill();
  k.save(); volta(R * (quente ? 0.7 : 0.3 + 0.8 * p) - 0.8, 3); k.clip(); k.fillStyle = l.fundo; k.fillRect(x - 40, y - 40, 80, 80); k.restore();
  k.fillStyle = C.jornal; for (const a of [-8, 7]) { k.beginPath(); k.ellipse(x + a, y - 1, quente ? 4.6 : 4.6, quente ? 6.4 : 1.5, 0, 0, 7); k.fill(); }
}
window.CHAO = { marca, linhas, faixa, corredor, junta, tons, leves, PONTA, TRAVA, JEITOS: ['leve', 'espinha', 'sulco', 'capim'] };
})();
