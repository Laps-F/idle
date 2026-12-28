/* B. PLANOS E DESTAQUE */
document.fonts.ready.then(() => {
  const { $, escolhe, foto } = P, Q = window.QUADROS, V = window.VERSOES, C = window.CORES, num = (n) => n.toFixed(1).replace('.', ','), arte = { bando: 'nenhum' };
  const vazio = (q) => ({ ...q, enemies: [], projectiles: [], footprints: [], mudPools: q.mudPools, attackRange: 0, threats: { ...q.threats, charges: [], reappearMarks: [], boss: null }, forest: { ...q.forest, phase: 'none', turnId: null, mule: null, stumps: [], botija: null } });
  const q = { ...Q.c30, arte }, tudo = ['personagem', 'sinais', 'mula', 'faixa', 'linha', 'marca', 'barras'];
  // Parte dos pontos que passa de cada contraste com o papel
  function mede(c, papel) {
    const d = c.getContext('2d').getImageData(0, 0, 960, 576).data, lin = Float32Array.from({ length: 256 }, (_, v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }), lp = C.luz(papel), n = { a: 0, b: 0, tinta: 0, muda: 0 };
    for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * lin[d[i]] + 0.7152 * lin[d[i + 1]] + 0.0722 * lin[d[i + 2]], r = (Math.max(l, lp) + 0.05) / (Math.min(l, lp) + 0.05); if (r > 1.05) n.muda += 1; if (r >= 1.5) n.a += 1; if (r >= 3) n.b += 1; if (l < 0.012) n.tinta += 1; }
    return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, (v / 552960) * 100]));
  }
  const planos = [['1. Chão', (c) => V.A.desenha(c, { ...vazio(q) }, [], { ocultar: [...tudo, 'painel'] })], ['2. Quem se mexe, e o perigo', (c) => V.A2.desenha(c, q, Q.efeitos, { ocultar: ['painel'] })], ['3. Interface e decisão', (c) => V.A2.desenha(c, { ...vazio(q) }, [], { ocultar: tudo })]];
  for (const [nome, faz] of planos) { const c = foto('b-planos', nome, faz), m = mede(c, C.papelDe()); c.parentElement.append(P.el('p', { className: 'leve', textContent: `Muda ${num(m.muda)}% da tela. Contraste de 3 ou mais em ${num(m.b)}%. Tinta cheia em ${num(m.tinta)}%.` })); }
  V.A.desenha($('b-junto'), q, Q.efeitos, {});
  const lab = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)), f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), [x, y, z] = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883].map(f); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  $('b-ouro').textContent = Math.round(Math.hypot(...lab('#f0cf6a').map((v, i) => v - lab('#e8b93a')[i])));
  const est = { luz: 'dia', quem: 'saci', vida: 0.62 }, telas = [];
  // Recorte de 620 x 330 em tamanho real, em volta da pessoa
  const sobra = document.createElement('canvas'), pinta = () => { for (const [c, r] of telas) { V.A.desenha(sobra, { ...Q.c30, activeId: est.quem, hpFraction: est.vida, arte: { ...arte, recorte: r } }, Q.efeitos, { hora: est.luz }); c.width = 620; c.height = 330; c.getContext('2d').drawImage(sobra, -230, -130); } };
  escolhe('b-luz', [['dia', 'Dia'], ['noite', 'Noite']], 'dia', (v) => { est.luz = v; pinta(); });
  escolhe('b-quem', [['saci', 'Saci'], ['curupira', 'Curupira'], ['iara', 'Iara'], ['caipora', 'Caipora'], ['boitata', 'Boitatá']], 'saci', (v) => { est.quem = v; pinta(); });
  escolhe('b-vida', [[0.62, 'Vida boa'], [0.2, 'Vida acabando']], 0.62, (v) => { est.vida = v; pinta(); });
  for (const [r, n] of [['amarelo', 'Amarelo em volta toda. Recomendo'], ['halo', 'Halo: um claro de papel, com raios'], ['duplo', 'Traço duplo: papel, tinta e papel'], ['papel', 'Papel jornal no lugar do amarelo']]) telas.push([foto('b-recorte', n, () => {}), r]);
  pinta();
});
