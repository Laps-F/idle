/* C. TRANSIÇÕES. Só transform, em 4 quadros secos. Quem mede o tempo é a própria página */
document.fonts.ready.then(() => {
  const { $, escolhe, mapa, calmo, el } = P, T = window.TELAS, E = window.ENTALHE, F = window.FIGURAS, V = window.VISAGENS, Q = window.QUADROS, W = 1366, H = 768, VERDE = '#a9d3a0';
  const est = { prop: 2, qual: 'ida', mov: calmo ? 'reduzido' : 'normal', vel: 1 }, palco = $('c-palco');
  const ajusta = () => { const k = $('c-moldura').clientWidth / W; palco.style.transform = `scale(${k})`; $('c-moldura').style.height = `${H * k}px`; };
  const beira = (d) => `<path d="${E.faceta(d, { passo: 26, treme: 2.4 })}" fill="${VERDE}" stroke="${E.COR.tinta}" stroke-width="5"/>`;
  const folha = (larg, dentro) => `<svg viewBox="0 0 ${larg} ${H}" width="${larg}" height="${H}" style="overflow:visible">${dentro}</svg>`;
  const letra = (x, y, t, n, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Bowlby One" font-size="${n}" fill="${E.COR.tinta}">${t}</text>`;
  const gente = (id, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${id === 'boitata' ? V.capa(id, { papel: VERDE }) : F.inteira(id, { papel: VERDE })}</g>`;
  // Talhos neutros, reto e deitado: a hachura do chão já está impressa na folha
  const riscos = (x0, x1, s) => { const r = E.sorteio(s); return Array.from({ length: 26 }, () => { const x = x0 + r() * (x1 - x0 - 60), y = 40 + r() * (H - 90); return `<path d="${E.talho(x, y, x + 34 + r() * 24, y + 1, 5)}" fill="#8fbb88"/>`; }).join(''); };
  const FOLHAS = {
    1: () => [folha(W + 80, beira(`M4 -20 L${W + 70} -20 L${W + 70} ${H + 20} L4 ${H + 20} Z`) + riscos(30, W, 'f1') + letra(W / 2 + 30, 430, 'Beira da Mata', 84))],
    2: () => [folha(W / 2 + 12, beira(`M-60 -20 L${W / 2 + 6} -20 L${W / 2 + 6} ${H + 20} L-60 ${H + 20} Z`) + riscos(20, W / 2, 'f2') + letra(W / 2 - 30, 180, 'Beira da', 76, 'end') + gente('caipora', 360, 330, 2.5) + gente('boitata', 40, 330, 2.4)),
      folha(W / 2 + 12, beira(`M6 -20 L${W / 2 + 80} -20 L${W / 2 + 80} ${H + 20} L6 ${H + 20} Z`) + riscos(20, W / 2, 'f3') + letra(30, 180, 'Mata', 76, 'start') + gente('saci', 90, 330, 2.6))],
  };
  // As telas ficam montadas. A passagem só mostra e esconde, como no jogo
  const tela = (cls, html) => { const d = el('div', { className: `c-tela ${cls}` }); d.innerHTML = html; palco.append(d); return d; };
  const cl = tela('clareira', T.clareira()), ex = tela('expedicao', T.expedicao(false)), vo = tela('volta-tela', `${T.clareira()}<div class="c-janela">${T.volta('completa')}</div>`);
  const nomes = { saci: 'Saci', caipora: 'Caipora', boitata: 'Boitatá' }, saida = { ...Q.leve, activeId: 'saci', team: Q.leve.team.map((m, i) => ({ ...m, encantadoId: Object.keys(nomes)[i], name: Object.values(nomes)[i], isActive: i === 0 })) };
  mapa(ex.querySelector('canvas'), { bando: 'nenhum' }, saida, []);
  const oQueVem = ex.querySelector('.painel-exp h5 + p');
  const capaMapa = ex.querySelector('.mapa'), aviso = el('div', { className: 'c-aviso' }), medalha = el('div', { className: 'c-medalha' }), faixa = el('div', { className: 'c-faixa' });
  aviso.innerHTML = `${T.cabecaDoChefe(64)}<span class="bw">Corpo-Seco</span>`; faixa.innerHTML = `${T.cabecaDoChefe(30)}<span class="bw">Corpo-Seco em 8 s</span>`;
  medalha.innerHTML = `<svg width="76" height="76" viewBox="0 0 76 76">${(() => { const p = Array.from({ length: 28 }, (_, i) => { const a = (i * Math.PI) / 14, r = i % 2 ? 29 : 37; return `${38 + r * Math.cos(a)} ${38 + r * Math.sin(a)}`; }); return `<path d="M${p.join(' L')} Z" fill="${E.COR.tinta}"/><path d="${E.oval(38, 38, 26)}" fill="${E.COR.jornal}"/>`; })()}</svg><i>${T.cabecaDoChefe(46)}</i><b>Corpo-Seco</b>`;
  capaMapa.append(aviso, faixa, medalha);
  const mostra = (q) => { for (const [d, n] of [[cl, 'cl'], [ex, 'ex'], [vo, 'vo']]) d.style.visibility = n === q ? 'visible' : 'hidden'; };
  let vez = 0, abertas = [], relogio = 0;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms * est.vel)), anda = (n, quadros, ms, lado = 'end') => n.animate(quadros, { duration: ms * est.vel, easing: `steps(4, ${lado})`, fill: 'both' });
  const diz = (t) => { $('c-relogio').textContent = t; };
  function limpa() { cancelAnimationFrame(relogio); for (const f of abertas) f.remove(); abertas = []; for (const d of [aviso, faixa, medalha]) { d.getAnimations().forEach((a) => a.cancel()); d.style.visibility = 'hidden'; } }
  const monta = () => { abertas = FOLHAS[est.prop]().map((h, i) => { const d = el('div', { className: 'c-folha' }); d.innerHTML = h; d.style.left = est.prop === 2 ? `${i ? W / 2 - 6 : -6}px` : '-40px'; palco.append(d); return d; }); };
  const fora = (i, lado) => (est.prop === 2 ? `translateX(${i ? W * 0.56 : -W * 0.56}px)` : `translateX(${lado * W * 1.08}px)`);
  async function toca() {
    const eu = (vez += 1), vale = () => eu === vez; limpa(); oQueVem.textContent = 'Mata calma. Corpo-Seco em 1min 49s.'; const seca = est.mov === 'reduzido';
    if (est.qual === 'ida') {
      mostra('cl'); diz('0 ms: a pessoa clica em Partir.'); await espera(seca ? 500 : 700); if (!vale()) return;
      if (seca) { mostra('ex'); diz('Troca seca. A partida começa com o mapa já à vista.'); return; }
      monta(); abertas.forEach((f, i) => anda(f, [{ transform: fora(i, 1) }, { transform: 'none' }], 240)); diz('0 a 240 ms: a folha fecha. A partida ainda não existe.');
      await espera(250); if (!vale()) return; mostra('ex'); diz('240 ms: a partida nasce atrás da folha, com o mapa já pintado.'); await espera(40); if (!vale()) return;
      abertas.forEach((f, i) => anda(f, [{ transform: 'none' }, { transform: fora(i, -1) }], 160, 'start')); await espera(170); if (!vale()) return; diz('Pronto. A pessoa ficou uns 200 ms de partida sem ver o mapa. Em 45 partidas do robô, o primeiro golpe levou 2,8 s ou mais.'); return;
    }
    if (est.qual === 'chegada') {
      oQueVem.textContent = 'Corpo-Seco em 10 s. Vencer cumpre a Promessa.'; mostra('ex'); diz('Faltam 10 s. A partida continua o tempo todo.'); await espera(500); if (!vale()) return;
      if (!seca) { aviso.style.visibility = 'visible'; aviso.animate([{ transform: 'translateX(-50%) scale(1.06)' }, { transform: 'translateX(-50%)' }], { duration: 120 * est.vel, easing: 'steps(2, end)' }); diz('0 a 1.620 ms: quem vem. Cabeça e nome, sem tapar a pessoa.'); await espera(1620); if (!vale()) return;
        aviso.animate([{ transform: 'translateX(-50%)' }, { transform: 'translate(250px, -46px) scale(.5)' }], { duration: 240 * est.vel, easing: 'steps(3, end)' }); await espera(240); if (!vale()) return; aviso.style.visibility = 'hidden'; }
      faixa.style.visibility = 'visible'; oQueVem.textContent = 'Corpo-Seco em 8 s. Vencer cumpre a Promessa.'; diz('Até ele chegar: a contagem mora na faixa de cima, no lugar da bolsa. O tempo que falta continua à vista.'); await espera(1600); if (!vale()) return;
      faixa.style.visibility = 'hidden'; medalha.style.visibility = 'visible'; if (!seca) medalha.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 120 * est.vel, easing: 'steps(2, end)' }); oQueVem.textContent = 'Corpo-Seco está na mata.'; diz('Ele nasceu à direita. A medalha serrada fica 3 s. Depois ela vira a seta de hoje. Nunca as duas juntas.'); await espera(3000); if (vale()) { medalha.style.visibility = 'hidden'; diz('Fim. Nada do Duelo entrou aqui: isto é a chegada como ela é hoje, com outro desenho.'); } return;
    }
    mostra('ex'); diz('A partida acaba.'); await espera(500); if (!vale()) return;
    if (seca) { mostra('vo'); diz('Troca seca para a janela da volta.'); return; }
    monta(); mostra('vo'); await espera(30); abertas.forEach((f, i) => anda(f, [{ transform: 'none' }, { transform: fora(i, 1) }], 240, 'start')); diz('0 a 240 ms: a folha abre sobre a clareira. O botão da volta já vale desde o primeiro quadro.'); await espera(260); if (vale()) diz('Pronto: 240 ms ao todo.');
  }
  const muda = (k) => (v) => { est[k] = v; toca(); };
  escolhe('c-prop', [[1, '1. A folha passa'], [2, '2. O folheto dobra']], 2, muda('prop')); escolhe('c-qual', [['ida', 'Partir'], ['chegada', 'Corpo-Seco'], ['volta', 'Voltar']], 'ida', muda('qual'));
  escolhe('c-mov', [['normal', 'Com movimento'], ['reduzido', 'Reduzido']], est.mov, muda('mov')); escolhe('c-vel', [[1, 'Tempo real'], [5, '5 vezes mais lento']], 1, muda('vel')); $('c-repete').onclick = toca;
  ajusta(); addEventListener('resize', ajusta); mostra('cl'); diz('Aperte Repetir para ver.');
});
