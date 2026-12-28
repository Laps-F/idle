/* F. INVESTIDA NO CHÃO */
document.fonts.ready.then(() => {
  const { $, el, escolhe, foto, calmo } = P, Q = window.QUADROS, V = window.VERSOES.A, C = window.CORES;
  const JS = {
    leve: ['1. Risco leve', 'Talhos finos e afastados, em cor de terra. Aberto mira, fechado já vem: aos 0,4 s os talhos curtos se juntam em compridos e se encontram no meio. O vermelho fica só no último par, dentro do corredor. Recomendo esta.', ['Com 4 avisos e o Corpo-Seco, pesa 21% da primeira tentativa.', 'Três ou quatro avisos não viram tapete.', 'O "já vem" se vê em cinza e com daltonismo, porque é forma.', 'Sobra 0,4 s depois do sinal, e não 0,24.', 'Perde: até o sinal, a terra enche devagar e quase não se nota.']],
    espinha: ['Primeira tentativa', 'Os mesmos talhos, grossos e juntos, em vermelho escuro. Fica guardada para a configuração "Avisos fortes".', ['É a que mais se vê.', 'Perde: com três ou quatro avisos, vira tapete e é a coisa mais pesada do mapa.']],
    sulco: ['2. Unha na terra', 'Três riscos compridos, como quem arrastou a unha.', ['É a mais forte de longe.', 'Perde: o risco reto não diz para que lado ela corre, e dois corredores cruzados viram grade.']],
    capim: ['3. Capim deitado', 'O capim deita no rumo da corrida.', ['É a mais leve e a mais bonita parada.', 'Perde: no começo do aviso só 22% da beira se lê de dia. Parece enfeite do chão, e ali cada décimo conta.']],
    antes: ['Antes: seta por cima', 'A que o CEO recusou.', ['Contorno claro e ponta boiando sobre as figuras.']],
  };
  const est = { j: 'leve', cena: 'chefe', luz: 'dia', para: calmo }, vivo = Q.viva(26, true); let quadro = null, ultimo = null, visto = false;
  const passo = (dt) => { quadro = vivo(dt); };
  const desenha = (c, q, j, hora = 'dia', op = {}) => V.desenha(c, { ...q, arte: { bando: 'nenhum', linha: j } }, [], { hora, ...op });
  const pinta = () => desenha($('f-visor'), est.cena === 'viva' ? quadro : Q[est.cena], est.j, est.luz);
  const texto = () => { const [n, i, r] = JS[est.j]; $('f-nome').textContent = n; $('f-ideia').textContent = i; $('f-regras').replaceChildren(...r.map((t) => el('li', { textContent: t }))); $('f-visor').setAttribute('aria-label', `${n}, ${est.luz}`); };
  const muda = (k) => (v) => { est[k] = v; texto(); pinta(); };
  escolhe('f-jeito', Object.entries(JS).map(([k, v]) => [k, v[0]]), est.j, muda('j'));
  escolhe('f-cena', [['chefe', 'Corpo-Seco'], ['viva', '26, andando'], ['c30', 'Mula e Neblina'], ['estouro', 'Estouro'], ['l35', '25 avisos'], ['b38', 'Bando colado']], est.cena, muda('cena'));
  escolhe('f-luz', [['dia', 'Dia'], ['noite', 'Noite']], 'dia', muda('luz'));
  $('f-pausa').onclick = (e) => { est.para = !est.para; e.currentTarget.setAttribute('aria-pressed', String(est.para)); }; $('f-pausa').setAttribute('aria-pressed', String(est.para));
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; }).observe($('f-visor'));
  for (let i = 0; i < 250; i += 1) passo(1 / 60);
  texto(); pinta();
  (function roda(t) { if (est.cena === 'viva' && !est.para && visto) { const dt = Math.min(0.05, (t - (ultimo ?? t)) / 1000); if (dt > 0) { passo(dt); pinta(); } } ultimo = t; requestAnimationFrame(roda); })(0);
  for (const [n, j] of [['Antes, a seta', 'antes'], ['Primeira tentativa', 'espinha'], ['Agora, risco leve', 'leve']]) foto('f-par', n, (c) => desenha(c, Q.chefe, j));
  // Quatro momentos, no mesmo lugar: em cima a primeira tentativa, embaixo a de agora
  const k = $('f-tempo').getContext('2d'), sobra = document.createElement('canvas'), vulto = Q.chefe.enemies.find((e) => e.isWarning && !e.isBoss);
  ['espinha', 'leve'].forEach((jeito, l) => [['0,0 s: mira', 0.02, false, 0], ['0,35 s: ainda mira', 0.44, false, 0], ['0,4 s: já vem', 0.52, false, 0], ['Corre', 1, true, 1.3]].forEach(([nome, p, corre, dx], i) => {
    const e = { ...vulto, uid: 1, x: 13 + dx, y: 13, isWarning: !corre, isSlowed: false, isBurning: false, hpFraction: 1 };
    const q = { ...Q.chefe, playerX: 16.9, playerY: 13, attackRange: 0, enemies: [e], projectiles: [], footprints: [], mudPools: [], threats: { ...Q.chefe.threats, boss: null, reappearMarks: [], charges: [{ uid: 1, isBoss: false, fromX: e.x, fromY: 13, toX: 16.9, toY: 13, progress: p, isDashing: corre }] } };
    desenha(sobra, q, jeito, 'dia', { ocultar: ['painel'] }); const cx = Math.max(0, Math.min(16.9 * 48 - 480, 32 * 48 - 960)), cy = Math.max(0, Math.min(13 * 48 - 288, 20 * 48 - 576)), y = l * 226;
    k.drawImage(sobra, 12.3 * 48 - cx, 13 * 48 - cy - 100, 310, 190, i * 310, y, 310, 190); k.fillStyle = C.jornal; k.fillRect(i * 310, y + 190, 310, 36); k.fillStyle = C.tinta; k.fillRect(i * 310 + 308, y, 3, 226); k.fillRect(0, y + 188, 1240, 2); MOTOR.texto(k, `${l ? 'Agora' : 'Primeira'}, ${nome}`, i * 310 + 154, y + 214, { fonte: MOTOR.F.texto(15), larg: 0 });
  }));
  // A família, no tamanho do jogo: em cima ainda mira, embaixo já vem
  for (const [luz, nome] of [['dia', 'Dia'], ['noite', 'Noite'], ['cinza', 'Tons de cinza']]) foto('f-familia', nome, (c) => {
    c.width = 640; c.height = 480; const k = c.getContext('2d'), pal = V.estilo.paleta('mata-atlantica', luz === 'noite' ? 'noite' : 'dia'), A = { k, pal, q: { arte: { linha: 'leve' } } }, X = window.CHAO; k.fillStyle = pal.papel; k.fillRect(0, 0, 640, 480);
    [0.44, 1].forEach((p, l) => { const y = l * 240; X.linhas(A, [{ x0: 26, y0: y + 70, x1: 266, y1: y + 70, cheio: p }]); X.linhas(A, [{ x0: 26, y0: y + 176, x1: 266, y1: y + 176, cheio: p, chefe: true }]); X.marca(A, 395, y + 120, p); k.save(); k.beginPath(); k.rect(470, y, 170, 239); k.clip(); X.faixa(A, { mula: true, deitada: false, sentido: 1, corre: false, cheio: p, trechos: [[486, y - 10, 624, y + 250]] }); k.restore(); });
    k.fillStyle = C.tinta; k.fillRect(0, 238, 640, 3);
    if (luz === 'cinza') { const im = k.getImageData(0, 0, 640, 480), a = im.data; for (let i = 0; i < a.length; i += 4) { const g = 255 * (0.2126 * (a[i] / 255) ** 2.2 + 0.7152 * (a[i + 1] / 255) ** 2.2 + 0.0722 * (a[i + 2] / 255) ** 2.2) ** (1 / 2.2); a[i] = a[i + 1] = a[i + 2] = g; } k.putImageData(im, 0, 0); }
  });
});
