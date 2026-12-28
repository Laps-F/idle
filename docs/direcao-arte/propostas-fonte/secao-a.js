/* A. O BANDO SE ABRE: o empurrão, pedido pelo CEO. 0,8 ladrilho é o que a equipe recomenda. Os pares vêm de ../partes/cenas-empurrao.json */
document.fonts.ready.then(() => {
  const { $, el, escolhe, foto, mapa, calmo } = P, Q = window.QUADROS;
  const VS = {
    hoje: ['Hoje', 'hoje', 0, 'O jogo como está: o desenho de hoje, com barra em cada visagem, e uma em cima da outra.', ['Metade do bando divide o mesmo ponto.', 'De cada dez quase caindo, três aparecem.']],
    solta: ['Só o desenho novo', { bando: 'nenhum' }, 0, 'As figuras novas, sem barra, nos mesmos lugares de hoje.', ['O traço melhora e a pilha continua. O desenho sozinho não resolvia.']],
    abre: ['Desenho novo e empurrão', { bando: 'nenhum' }, 1, 'As mesmas figuras, com 0,8 ladrilho entre uma e outra. É a que a equipe recomenda.', ['Cada visagem tem o seu chão, e o talho de quem está quase caindo aparece.', 'O Corpo-Seco abre caminho, e ninguém o tira do lugar.', 'Quem avisa não sai do lugar: a linha no chão não anda.', 'Perde: mais corpos passam por cima das marcas do chão.']],
  };
  const est = { v: 'abre', cena: calmo ? '15' : 'viva', luz: 'dia', para: calmo }, vivos = [Q.viva(38), Q.viva(38, true)], quadros = []; let ultimo = null, visto = true;
  const passo = (dt) => vivos.forEach((v, i) => { quadros[i] = v(dt); });
  const texto = () => { const [n, , , i, r] = VS[est.v]; $('a-nome').textContent = n; $('a-ideia').textContent = i; $('a-regras').replaceChildren(...r.map((t) => el('li', { textContent: t }))); $('a-visor').setAttribute('aria-label', `${n}, ${est.cena === 'viva' ? '38 visagens andando' : 'partida do robô, parada'}, ${est.luz}`); };
  const pinta = () => { const [, v, e] = VS[est.v]; mapa($('a-visor'), v, est.cena === 'viva' ? quadros[e] : Q.pares[est.cena][e], [], { hora: est.luz }); };
  const muda = (k) => (v) => { est[k] = v; texto(); pinta(); };
  escolhe('a-versao', Object.entries(VS).map(([k, v]) => [k, v[0]]), est.v, muda('v'));
  escolhe('a-cena', [['viva', '38, andando'], ['15', '36, Brejo'], ['23', '29, Brejo'], ['04', '36, Beira']], est.cena, muda('cena'));
  escolhe('a-luz', [['dia', 'Dia'], ['noite', 'Noite']], 'dia', muda('luz'));
  $('a-pausa').onclick = (e) => { est.para = !est.para; e.currentTarget.setAttribute('aria-pressed', String(est.para)); }; $('a-pausa').setAttribute('aria-pressed', String(est.para));
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; }).observe($('a-visor'));
  for (let i = 0; i < 300; i += 1) passo(1 / 60); // começa com o bando já formado
  texto(); pinta();
  (function roda(t) { if (est.cena === 'viva' && !est.para && visto) { const dt = Math.min(0.05, (t - (ultimo ?? t)) / 1000); if (dt > 0) { passo(dt); pinta(); } } ultimo = t; requestAnimationFrame(roda); })(0);
  // Recorte em tamanho real, centrado no bando, com a pessoa dentro
  for (const [k, n, sem, com] of [['15', 'Curupira, Brejo Escuro, 36 visagens', [360, 314], [360, 264]], ['23', 'Caipora, Brejo Escuro, 29 visagens', [400, 294], [340, 254]], ['04', 'Caipora, Beira da Mata, 36 visagens', [640, 244], [640, 244]]]) for (const [v, e, t, [x, y]] of [['hoje', 0, 'hoje', sem], ['solta', 1, 'com o empurrão', com]]) {
    const c = foto('a-pares', `${n}: ${t}`, () => {}), g = document.createElement('canvas'); mapa(g, VS[v][1], Q.pares[k][e], [], {}); c.width = 640; c.height = 400; c.getContext('2d').drawImage(g, -Math.max(0, Math.min(320, x - 320)), -Math.max(44, Math.min(132, y - 200)));
  }
});
