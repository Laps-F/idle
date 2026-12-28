/*
 * MATA de amostra: a primeira expedição, com as lições. É uma imitação simples, e não o motor do jogo.
 * Setas, W A S D ou clique no mapa andam. Espaço solta o golpe especial. O mundo só para nas lições 9, 14 e 15.
 */
window.MATA = (() => {
  const M = window.MOTOR, Q = window.QUADROS, V = window.VERSOES.A, X = window.TEXTOS, mapa = M.MAPAS['beira-da-mata'], cabe = (x, y) => !'T~'.includes(M.tipoEm(mapa, Math.floor(x), Math.floor(y))), livre = (x, y) => [-0.35, 0.35].every((d) => cabe(x + d, y + 0.35) && cabe(x + d, y - 0.2));
  const teclas = new Set(), SETA = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
  const molde = Q.leve.enemies.find((e) => !e.isBoss);
  function cria(canvas, quem, avisos) {
    const nome = X.quem[quem][0], es = [], voa = [], ef = []; let t = 0, passo = 0, desde = 0, andou = 0, caiu = 0, golpe = 0, alvo = null, parado = false, vida = 100, uid = 1, cargas = [], marca = null, botija = null, espec = 0.2, fimDe = false, cartas = false, pulou = false, levou = 0, contou = 0, pulo = 0, dor = 1.5; // até os 2 minutos, encostar tira a metade
    const eu = { x: 5, y: 11.5 };
    const nasce = (id, x, y) => { const e = { ...molde, uid: uid += 1, enemyId: id, x, y, hpFraction: 1, isBoss: false, isWarning: false, isFading: false, isSlowed: false, isBurning: false, isConfused: false }; es.push(e); return e; };
    const perto = (a, d) => { const g = [0.3, -0.5, 1.2, 2.4, -1.4, 3.1, 1.8, -2.2, 0.8, -0.9].map((k) => [eu.x + Math.cos(k) * d, eu.y + Math.sin(k) * d]).find(([x, y]) => livre(x, y) && x > 1.5 && y > 1.5) ?? [eu.x + d, eu.y]; return nasce(a, ...g); };
    // As lições, na ordem da seção 4 de 01c-abertura.md
    const LICOES = [
      { frase: X.guia.andar, pronto: () => andou > 3 },
      { frase: X.guia.perto, entra: () => perto('visagem-da-neblina', 5.5), pronto: () => caiu >= 1 },
      { frase: X.guia.tres, entra: () => { for (const [a, d] of [['visagem-da-neblina', 5], ['visagem-da-neblina', 6], ['visagem-da-neblina', 6.6]]) perto(a, d); }, pronto: () => caiu >= 3 },
      { frase: X.guia.bencao, entra: () => { cartas = true; avisos.cartas(true); }, pronto: () => !cartas },
      { frase: X.guia.especial(X.quem[quem][3]), entra: () => { espec = 1; perto('visagem-da-neblina', 4); perto('visagem-da-neblina', 4.6); }, pronto: () => espec < 0.9 || t - desde > 10 },
      { frase: X.guia.marca, para: true, entra: () => { es.length = 0; const e = perto('visagem-da-neblina', 2.6); e.isFading = true; marca = { e, x: eu.x + 1, y: eu.y + 0.35, p: 0.35 }; contou = andou; }, pronto: () => t - desde > 1.6 && andou - contou > 1, sai: () => { marca.e.x = marca.x; marca.e.y = marca.y; marca.e.isFading = false; marca = null; } },
      { frase: X.guia.investida, para: true, entra: () => { const e = perto('vulto-da-capoeira', 4.4); e.isWarning = true; cargas = [{ e, p: 0.5 }]; contou = andou; }, pronto: () => t - desde > 1.6 && andou - contou > 1, sai: () => { const c = cargas[0]; c.corre = [c.tx - c.e.x, c.ty - c.e.y]; c.n = Math.hypot(...c.corre) || 1; c.t = 0; c.e.isWarning = false; } },
      { frase: X.guia.galo, galo: true, entra: () => { const x = livre(eu.x + 5, eu.y) ? eu.x + 5 : eu.x - 5; botija = { x: Math.max(3, Math.min(29, x)), y: Math.max(3, Math.min(17, eu.y - 2)) }; }, pronto: () => !botija || t - desde > 14, sai: () => { botija = null; } },
      // Aos 2 minutos. O relógio da amostra pula para lá: o caminho até aqui é encurtado
      { frase: X.guia.acordou, entra: () => { pulo = Math.max(0, 120 - t); dor = 3; for (let i = 0; i < 4; i += 1) perto(['visagem-da-neblina', 'vulto-da-capoeira'][i % 2], 6 + i * 0.5); }, pronto: () => t - desde > 10 },
      { frase: X.guia.volta, entra: () => { for (let i = 0; i < 5; i += 1) perto(['visagem-da-neblina', 'vulto-da-capoeira'][i % 2], 6 + i * 0.5); avisos.sair(true); }, pronto: () => false },
      // Sem guia: a partida de sempre. Visagens desde o primeiro segundo, bênção no caminho e nenhuma frase
      { frase: null, entra: () => { dor = 3; for (let i = 0; i < 6; i += 1) perto(['visagem-da-neblina', 'vulto-da-capoeira'][i % 2], 5.6 + i * 0.4); avisos.sair(true); }, pronto: () => false },
    ];
    const SEMPRE = LICOES.length - 1; let nasceu = 0, avisou = 0, bento = false;
    // O que a partida faz sozinha, na última lição e sem guia
    function partida(dt) {
      if (t - nasceu > 1.8 && es.length < 12) { nasceu = t; perto(['visagem-da-neblina', 'vulto-da-capoeira'][Math.floor(t) % 2], 6.6); }
      if (t - avisou > 3.2 && !cargas.length) { const v = es.find((e) => e.enemyId === 'vulto-da-capoeira' && Math.hypot(e.x - eu.x, e.y - eu.y) > 1.6 && Math.hypot(e.x - eu.x, e.y - eu.y) < 5.5); if (v) { avisou = t; v.isWarning = true; cargas.push({ e: v, p: 0, tx: eu.x, ty: eu.y }); } }
      for (const c of cargas) if (!c.corre) { c.p += dt / 0.8; if (!es.includes(c.e)) c.t = 9; if (c.p >= 1) { c.corre = [c.tx - c.e.x, c.ty - c.e.y]; c.n = Math.hypot(...c.corre) || 1; c.t = 0; c.e.isWarning = false; } }
      cargas = cargas.filter((c) => es.includes(c.e)); if (!bento && passo === SEMPRE && caiu >= 4) { bento = true; cartas = true; avisos.cartas(true); }
    }
    function vai(n) { LICOES[passo].sai?.(); passo = n; desde = t; const l = LICOES[n]; l.entra?.(); parado = Boolean(l.para); if (parado) { teclas.clear(); alvo = null; ef.length = 0; voa.length = 0; } avisos.frase(l.frase, n); }
    const tecla = (e) => { const k = e.key.toLowerCase(); if (!canvas.isConnected) return; if (SETA[k]) { teclas.add(k); alvo = null; e.preventDefault(); } if (k === ' ' && document.activeElement?.tagName !== 'BUTTON') { especial(); e.preventDefault(); } if (cartas && '123'.includes(k)) avisos.escolhe(Number(k) - 1); };
    const solta = (e) => teclas.delete(e.key.toLowerCase());
    addEventListener('keydown', tecla); addEventListener('keyup', solta);
    canvas.onclick = (e) => { const r = canvas.getBoundingClientRect(), cam = camera(); alvo = [((e.clientX - r.left) / r.width * M.W + cam[0]) / M.T, ((e.clientY - r.top) / r.height * M.H + cam[1]) / M.T]; };
    const camera = () => [Math.max(0, Math.min(eu.x * M.T - M.W / 2, 32 * M.T - M.W)), Math.max(0, Math.min(eu.y * M.T - M.H / 2, 20 * M.T - M.H))];
    function especial() { if (espec < 1 || parado || cartas) return; espec = 0; for (const e of es) { const d = Math.hypot(e.x - eu.x, e.y - eu.y) || 1; if (d < 3.4) { bate(e, 0.7); e.x += ((e.x - eu.x) / d) * 1.4; e.y += ((e.y - eu.y) / d) * 1.4; } } }
    function bate(e, quanto) { e.hpFraction -= quanto; ef.push({ x: e.x, y: e.y - 0.6, ageSeconds: 0, look: { kind: 'text', text: String(Math.round(quanto * 40)), color: '#ffffff', isBig: false } }); if (e.hpFraction <= 0) { es.splice(es.indexOf(e), 1); caiu += 1; } }
    function anda(dt) {
      let dx = 0, dy = 0; for (const k of teclas) { dx += SETA[k][0]; dy += SETA[k][1]; } if (alvo) { dx = alvo[0] - eu.x; dy = alvo[1] - eu.y; if (Math.hypot(dx, dy) < 0.15) { alvo = null; return; } }
      const n = Math.hypot(dx, dy); if (!n || cartas) return; const a = 4 * dt, x = eu.x + (dx / n) * a, y = eu.y + (dy / n) * a, antes = { ...eu }; if (livre(x, eu.y)) eu.x = x; if (livre(eu.x, y)) eu.y = y; andou += Math.hypot(eu.x - antes.x, eu.y - antes.y);
    }
    function vive(dt) {
      t += dt; anda(dt); const l = LICOES[passo]; if (l.pronto() || pulou) { pulou = false; if (cartas) { cartas = false; avisos.cartas(false); } if (passo + 1 < SEMPRE) vai(passo + 1); } if (parado || cartas) return; if (passo >= SEMPRE - 2) partida(dt);
      espec = Math.min(1, espec + dt / 9); golpe += dt; levou = Math.max(0, levou - dt);
      const mira = es.filter((e) => !e.isFading).sort((a, b) => Math.hypot(a.x - eu.x, a.y - eu.y) - Math.hypot(b.x - eu.x, b.y - eu.y))[0];
      if (golpe > 0.9 && mira && Math.hypot(mira.x - eu.x, mira.y - eu.y) < 4) { golpe = 0; voa.push({ x: eu.x, y: eu.y, e: mira, ownerId: quem }); }
      for (const g of [...voa]) { const d = Math.hypot(g.e.x - g.x, g.e.y - g.y); if (d < 0.4 || !es.includes(g.e)) { voa.splice(voa.indexOf(g), 1); if (es.includes(g.e)) bate(g.e, 0.42); } else { g.x += ((g.e.x - g.x) / d) * 9 * dt; g.y += ((g.e.y - g.y) / d) * 9 * dt; } }
      for (const c of cargas) if (c.corre) { c.t += dt; c.e.x += (c.corre[0] / c.n) * 8 * dt; c.e.y += (c.corre[1] / c.n) * 8 * dt; } cargas = cargas.filter((c) => !c.corre || c.t < 0.7);
      for (const e of es) { if (cargas.some((c) => c.e === e) || e.isFading) continue; let dx = eu.x - e.x, dy = eu.y - e.y; const d = Math.hypot(dx, dy) || 1; for (const o of es) if (o !== e) { const u = e.x - o.x, v = e.y - o.y, k = Math.hypot(u, v); if (k < 0.9 && k > 0) { dx += (u / k) * 2; dy += (v / k) * 2; } } const n = Math.hypot(dx, dy) || 1; if (d > 0.6) { e.x += (dx / n) * 1.7 * dt; e.y += (dy / n) * 1.7 * dt; } else if (!levou) { vida = Math.max(20, vida - dor); levou = 1; } }
      if (botija && Math.hypot(botija.x - eu.x, botija.y - eu.y) < 0.9) botija = null; else if (botija) { const d = Math.hypot(botija.x - eu.x, botija.y - eu.y); if (d < 3) { const x = botija.x + ((botija.x - eu.x) / d) * 2.6 * dt, y = botija.y + ((botija.y - eu.y) / d) * 2.6 * dt; if (livre(x, y)) Object.assign(botija, { x, y }); } }
      for (const e of [...ef]) { e.ageSeconds += dt; if (e.ageSeconds > 0.8) ef.splice(ef.indexOf(e), 1); }
    }
    function pinta() {
      // Mundo parado: some tudo que não é a lição. Fica a pessoa, quem ameaça e a marca no chão
      const l = LICOES[passo], so = l.para ? es.filter((e) => e === marca?.e || cargas.some((c) => c.e === e)) : es;
      for (const c of cargas) if (!c.corre) { c.tx = eu.x; c.ty = eu.y; }
      const q = { ...Q.leve, mapId: 'beira-da-mata', activeId: quem, playerX: eu.x, playerY: eu.y, hpFraction: vida / 100, hp: vida, maxHp: 100, isHurt: levou > 0.85, isInvulnerable: false, attackProgress: Math.min(1, golpe / 0.9), specialReadiness: espec, secondsLeft: Math.max(0, 300 - t - pulo), lootCount: caiu, trailCount: 0, attackRange: l.para ? 0 : 4, enemies: so, projectiles: voa.map((g) => ({ x: g.x, y: g.y, ownerId: g.ownerId, isSpecial: false, isExtra: false })), footprints: [], mudPools: [], arte: { bando: 'nenhum', linha: window.AVISO_FORTE ? 'espinha' : 'leve' },
        team: [{ encantadoId: quem, key: '1', name: nome, hpFraction: vida / 100, specialReadiness: espec, isActive: true, isDown: false }],
        threats: { ...Q.leve.threats, bossArrivalSeconds: null, isBossArrivalSoon: false, boss: null, charges: cargas.map((c) => ({ uid: c.e.uid, isBoss: false, fromX: c.e.x, fromY: c.e.y, toX: c.tx, toY: c.ty, isDashing: Boolean(c.corre), progress: c.corre ? 1 : c.p })), reappearMarks: marca ? [{ uid: marca.e.uid, fromX: marca.e.x, fromY: marca.e.y, x: marca.x, y: marca.y, progress: marca.p }] : [] },
        forest: { ...Q.leve.forest, phase: l.galo && t - desde < 3 ? 'breath' : 'none', turnName: 'Botija', botija } };
      V.desenha(canvas, q, ef, { hora: avisos.hora?.() ?? 'dia' });
    }
    let antes = null, vivo = true; (function roda(a) { if (!vivo || !canvas.isConnected) { removeEventListener('keydown', tecla); removeEventListener('keyup', solta); return; } const dt = Math.min(0.05, (a - (antes ?? a)) / 1000); antes = a; if (!avisos.pausa?.()) { vive(dt); pinta(); } requestAnimationFrame(roda); })(performance.now());
    vai(avisos.guiada?.() === false ? SEMPRE : 0); return { solta: () => { cargas = []; marca = null; for (const e of es) { e.isFading = false; e.isWarning = false; } cartas = false; avisos.cartas(false); vai(SEMPRE); }, pula: () => { pulou = true; }, licao: (n) => vai(n), escolheu: () => { cartas = false; avisos.cartas(false); }, para: () => { vivo = false; }, passo: () => passo, total: SEMPRE };
  }
  return { cria };
})();
