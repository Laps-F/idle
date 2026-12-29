/*
 * PÁGINA: monta o palco no tamanho da janela, toca a partida ou o Duelo e troca as folhas. Nada é gravado.
 *   1. Estado   2. Palco e tamanho   3. Quadro   4. Sinais   5. Teclas da primeira vez   6. Folhas   7. Clareira
 *   8. Teclado e cliques   9. Aba da amostra e contagem
 */
document.fonts.ready.then(() => {
  const M = window.MOTOR, V = window.VERSOES, S = window.SINAIS, F = window.FOLHAS, P = window.PARTIDA, R = window.ROTEIRO, PL = window.PALCO, LP = window.LIMPA, $ = (i) => document.getElementById(i), { W, H } = M, palco = $('palco'), mapa = $('mapa'), sinais = $('sinais'), folha = $('folha'), teclas = $('teclas');

  // ---------------------------------------------------------------- 1. estado
  const TRIO = ['saci', 'caipora', 'boitata'], est = { tela: 'mata', gente: 3, luz: 'dia', cinza: false, janela: 'esta', calmo: matchMedia('(prefers-reduced-motion: reduce)').matches, jeito: 'papel', caso: 'uma', primeira: true, hoje: false };
  const calmo = () => est.calmo; let p, foco = null, quem = 0, tDuelo = -12, aviso = null, mostrado = {}, ultimoMinuto = 5, ultimaBolsa = 0, parada = false, z = 1, tres = [];
  const TRES = [['mao-benta', 'corpo-fechado', 'gorro-encantado'], ['vento-a-favor', 'agua-benta', 'chamado-do-rastro'], ['dois-caminhos', 'montada-no-caititu', 'olho-comprido'], ['pe-ligeiro', 'paciencia-de-santo', 'olhos-de-brasa']].map((l) => l.map((id) => F.bencao(id)));
  function nova() { p = P.cria(est.gente === 1 ? ['saci'] : TRIO.slice(0, est.gente)); if (!est.primeira) { p.s.t = 108; p.s.caiu = 12; p.s.rastros = 1; p.s.falta = 3; for (const id of ['mao-benta', 'mao-benta', 'corpo-fechado', 'agua-benta', 'gorro-encantado']) p.escolheu(F.bencao(id)); } mostrado = {}; aviso = null; ultimoMinuto = Math.ceil((300 - p.s.t) / 60); ultimaBolsa = Math.floor(p.s.caiu / 10); quem = 0; foco = null; }

  // ---------------------------------------------------------------- 2. palco: o mapa cresce até encostar, e a sobra vira mato. Nitidez até 1,5: acima disso o quadro custa 20 vezes mais e quase não se vê
  const TAM = { 1366: [1366, 768], 1920: [1920, 1080], 390: [390, 844] };
  function mede() {
    const [l, a] = TAM[est.janela] ?? [innerWidth, innerHeight], cabe = Math.min(1, innerWidth / l, innerHeight / a), e = Math.min(l / W, a / H);
    Object.assign(palco.style, { width: `${l}px`, height: `${a}px`, transform: cabe < 1 ? `scale(${cabe})` : '', marginLeft: `${Math.max(0, (innerWidth - l * cabe) / 2)}px`, marginTop: `${Math.max(0, (innerHeight - a * cabe) / 2)}px`, fontSize: `${Math.max(11, Math.min(a / 48, l / 64)).toFixed(2)}px` });
    z = Math.min(1.5, Math.round(e * Math.min(1.25, devicePixelRatio || 1) * 100) / 100); window.NITIDEZ = z;
    Object.assign(mapa.style, { width: `${W * e}px`, height: `${H * e}px`, left: `${(l - W * e) / 2}px`, top: `${(a - H * e) / 2}px` }); palco.dataset.escala = e.toFixed(3); palco.dataset.sobra = ((l - W * e) / 2).toFixed(0); palco.classList.toggle('em-pe', a > l);
    LP.beira($('beira'), l / e, a / e, z, hora()); beiraDe = hora();
  }
  let beiraDe = ''; const noDuelo = () => est.tela === 'duelo', hora = () => (noDuelo() && R.quadro(tDuelo, { fim: 'vence' }).d.luzDuelo >= 1 ? (est.luz === 'noite' ? 'duelo-noite' : 'duelo') : est.luz);

  // ---------------------------------------------------------------- 3. quadro
  const sobra = document.createElement('canvas');
  function pintaMata() { window.NITIDEZ = z; const { q, efeitos } = p.quadro(); if (est.baixa) q.hpFraction = 0.24; V.L.desenha(mapa, q, efeitos, { hora: est.luz, ocultar: ['painel'] }); }
  function pintaDuelo() {
    window.NITIDEZ = z; const { q, d, efeitos } = R.quadro(tDuelo, { fim: 'vence', calmo: calmo() }), u = d.luzDuelo, dia = est.luz, escuro = est.luz === 'noite' ? 'duelo-noite' : 'duelo', op = (h) => ({ hora: h, ocultar: ['painel'] });
    if (tDuelo >= -6 && tDuelo < -3) q.forest.phase = 'breath';
    if (u >= 1) V.DL.desenha(mapa, q, efeitos, op(escuro)); else V.L.desenha(mapa, u > 0 ? { ...q, forest: { ...q.forest, phase: 'none' } } : q, efeitos, op(dia));
    const k = mapa.getContext('2d'); if (u > 0 && u < 1) { V.DL.desenha(sobra, q, efeitos, op(escuro)); k.save(); PL.serrada(k, u); k.clip(); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(sobra, 0, 0); k.restore(); }
    k.setTransform(z, 0, 0, z, 0, 0); if (tDuelo >= 22.6 && tDuelo < 26) PL.carimboTexto(k, 712, 200, ['Vencido', 'Promessa cumprida'], tDuelo - 22.6, calmo()); if (tDuelo >= 24.1 && tDuelo < 25.9) PL.varal(k, (tDuelo - 24.1) / 1.4, R.FUGIRAM, calmo());
    if (d.fala) PL.falaEmCima(k, W / 2, H / 2, 'Ele vai embora em 10 s.'); return { q, d };
  }

  // ---------------------------------------------------------------- 4. sinais. A estrutura só é refeita quando muda quem está em campo
  let chave = ''; const larg = (n, v) => { const t = `${Math.round(Math.max(0, v) * 1000) / 10}%`; if (n && n.style.width !== t) n.style.width = t; };
  function bate(gente, ativo, tempo, duelo) {
    const nova = `${gente.map((g) => g.id).join()}|${ativo}|${est.luz}|${duelo ? 1 : 0}`;
    if (nova !== chave) { chave = nova; $('corpo').innerHTML = S.corpo(gente, ativo); $('alto').innerHTML = duelo ? S.chefe() : S.cordel(est.luz === 'noite'); }
    const g = gente[ativo], c = $('corpo'), vida = est.baixa ? 0.24 : g.vida, baixa = vida <= 0.3; larg(c.querySelector('.minha i'), vida); c.querySelector('.nivel')?.setAttribute('y', String(88 - 76 * Math.min(1, g.espec)));
    const m = c.querySelector('.medalha'); if (m.classList.contains('pronta') !== g.espec >= 1) m.classList.toggle('pronta', g.espec >= 1);
    if (c.classList.contains('baixa') !== baixa) { c.classList.toggle('baixa', baixa); c.querySelector('.coracao').outerHTML = S.coracao(baixa); } c.querySelector('.quanto').textContent = baixa ? String(Math.round(vida * 120)) : '';
    c.querySelectorAll('.vez:not(.campo)').forEach((n) => { const o = gente[n.dataset.i]; larg(n.querySelector('i'), o.vida); n.classList.toggle('pronta', o.espec >= 1); n.classList.toggle('espera-troca', p.s.troca < 1 && !duelo); });
    if (!duelo) S.sol($('alto'), tempo / 300);
  }
  function diz(html, seg, cls = '') { const n = $('alto').querySelector('.agora'); if (!n) return; n.className = `agora vem ${cls}`; n.innerHTML = html; aviso = seg; }
  // No cordel, um de cada vez: Corpo-Seco e depois o tempo. A bolsa aparece embaixo da pausa (07-03)
  function novidades(dt) {
    const falta = 300 - p.s.t, chefe = 240 - p.s.t; $('alto').querySelector('.cordel')?.classList.toggle('perto', chefe <= 10 && chefe > 0);
    if (chefe <= 10 && chefe > 0) { diz(`<b>${Math.ceil(chefe)}</b>`, 0.3, 'dele-vem'); return; } if (falta <= 30) { diz(`<b>${Math.ceil(falta)} s</b>`, 0.3); return; }
    if (aviso !== null) { aviso -= dt; if (aviso <= 0) { aviso = null; $('alto').querySelector('.agora')?.classList.remove('vem'); } }
    const min = Math.ceil(falta / 60); if (min < ultimoMinuto) { ultimoMinuto = min; diz(`<b>${min}min</b>`, 3); return; } const dez = Math.floor(p.s.caiu / 10); if (dez > ultimaBolsa) { ultimaBolsa = dez; const n = $('ganhou'); n.innerHTML = S.saco(dez * 10); n.className = 'vem'; setTimeout(() => { n.className = ''; }, 1500); }
  }

  // ---------------------------------------------------------------- 5. teclas da primeira vez. Três lugares fixos
  let vagas = [null, null, null];
  const poe = (id) => { if (mostrado[id] || !est.primeira) return; const i = vagas.indexOf(null); if (i < 0) return; mostrado[id] = p.s.t; vagas[i] = id; teclas.children[i].innerHTML = S.tira(id, p.s.gente.length); };
  const tira = (id) => { const i = vagas.indexOf(id); if (i < 0) return; const n = teclas.children[i].firstElementChild; n?.classList.add('usada'); vagas[i] = 'saindo'; setTimeout(() => { teclas.children[i].innerHTML = ''; vagas[i] = null; }, calmo() ? 0 : 420); };
  function ensina(pertoDeAlguem) {
    if (!est.primeira) return; const u = p.s.usou, ha = (id) => p.s.t - (mostrado[id] ?? p.s.t); poe('anda'); if (p.s.gente.length > 1) poe('troca'); if (p.s.gente[p.s.ativo].espec >= 1 && pertoDeAlguem) poe('especial'); if (u.anda) { tira('anda'); if (!vagas.includes('anda')) poe('detalhes'); }
    if (u.especial || ha('especial') > 20) tira('especial'); if (u.troca || ha('troca') > 15) tira('troca'); if (u.detalhes || ha('detalhes') > 10) tira('detalhes');
  }
  const limpaTeclas = () => { vagas = [null, null, null]; teclas.innerHTML = '<div></div><div></div><div></div>'; };

  // ---------------------------------------------------------------- 6. folhas
  let abriu = 0;
  function abre(qual) { if (qual && !palco.dataset.folha) abriu = performance.now(); palco.dataset.folha = qual ?? ''; if (!qual) { folha.innerHTML = ''; conta(); return; } folha.innerHTML = qual === 'detalhes' ? F.detalhes(p.s, foco, quem) : qual === 'como' ? F.como() : F.cartas(tres, p.s); if (qual === 'como') F.pintaCenas(folha, Math.max(1.5, z)); (folha.querySelector('.cheio') ?? folha.querySelector('.carta'))?.focus({ preventScroll: true }); conta(); }
  const pausa = () => { if (est.tela !== 'mata') return; p.s.usou.detalhes = true; p.s.dir = [0, 0]; quem = p.s.ativo; est.tela = 'detalhes'; abre('detalhes'); marca(); }, segue = () => { est.tela = 'mata'; abre(null); marca(); };
  function escolhe() { tres = TRES[p.s.bencaos.reduce((n, b) => n + b.vezes, 0) % 4].filter((b) => !b.dono || p.s.gente.some((g) => g.id === b.dono)); est.tela = 'bencao'; abre('bencao'); marca(); }
  const carta = (i) => { if (!tres[i]) return; p.escolheu(tres[i]); segue(); };

  // ---------------------------------------------------------------- 7. clareira e medidas
  function troca(tela) {
    if (tela !== 'mata' && tela !== 'detalhes' && tela !== 'bencao') p.s.dir = [0, 0]; est.tela = tela; est.hoje = false; palco.dataset.tela = tela; chave = ''; $('clareira').innerHTML = tela === 'clareira' ? window.PORTAS.cena(est.jeito, est.luz, est.caso) : ''; $('medidas').hidden = tela !== 'medidas'; abre(null);
    if (tela === 'detalhes') { quem = p.s.ativo; abre('detalhes'); } if (tela === 'bencao') { p.s.escolhe = true; escolhe(); } else if (tela !== 'bencao') p.s.escolhe = false; if (tela === 'duelo') tDuelo = -12; limpaTeclas(); if (tela === 'mata') mostrado = {}; pinta(); marca(); conta();
  }
  function pinta() {
    if (['clareira', 'medidas'].includes(est.tela)) return; if (noDuelo()) { const { q, d } = pintaDuelo(), emLuta = tDuelo >= 0 && tDuelo < 22.3; bate(q.team.map((m) => ({ id: m.encantadoId, nome: m.name, vida: m.hpFraction, espec: m.isActive ? q.specialReadiness : 0.3 })), 0, 240 + tDuelo, emLuta);
      if (emLuta) { const a = $('alto'); larg(a.querySelector('.ossos i'), d.vida); a.querySelector('.ossos').classList.toggle('metade', d.vida <= 0.5); a.querySelectorAll('.dez i').forEach((n, i) => n.classList.toggle('ok', d.relogio > i * 10)); a.querySelector('.dez b').textContent = d.relogio <= 10 ? String(Math.ceil(d.relogio)) : ''; } else if (tDuelo < 0 && tDuelo > -10) { $('alto').querySelector('.cordel').classList.add('perto'); diz(`<b>${Math.ceil(-tDuelo)}</b>`, 0.3, 'dele-vem'); } else { $('alto').querySelector('.cordel')?.classList.remove('perto'); $('alto').querySelector('.cordel')?.classList.toggle('foi', tDuelo >= 22.3); $('alto').querySelector('.agora')?.classList.remove('vem'); }
    } else { pintaMata(); bate(p.s.gente, p.s.ativo, p.s.t, false); }
    if (hora() !== beiraDe) mede();
  }
  let antes = null, contou = 0;
  (function roda(a) { const dt = Math.min(0.05, (a - (antes ?? a)) / 1000); antes = a; if (dt > 0 && !parada && !document.hidden) { if (est.tela === 'mata') { p.passo(dt); if (p.s.t >= 299) nova(); const q = p.quadro().q; ensina(q.enemies.some((e) => Math.hypot(e.x - q.playerX, e.y - q.playerY) < 4)); pinta(); novidades(dt); if (p.s.escolhe) escolhe(); } else if (noDuelo()) { tDuelo += dt; if (tDuelo > 29) tDuelo = -12; pinta(); } } if (a - contou > 400) { contou = a; conta(); } requestAnimationFrame(roda); })(performance.now());

  // ---------------------------------------------------------------- 8. teclado e cliques
  const DIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }, aperta = new Set(), anda = () => { p.s.dir = [...aperta].reduce(([x, y], c) => [x + DIR[c][0], y + DIR[c][1]], [0, 0]); };
  addEventListener('keydown', (e) => {
    const n = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (e.code === 'KeyP' || e.key === 'Escape') { if (est.tela === 'mata') pausa(); else if (palco.dataset.folha === 'como') abre('detalhes'); else if (est.tela === 'detalhes') segue(); return; }
    if (est.tela === 'bencao' && n !== undefined) { carta(n); return; } if (est.tela === 'detalhes' && n !== undefined && p.s.gente[n]) { quem = n; abre('detalhes'); return; }
    if (est.tela !== 'mata') return; if (DIR[e.code]) { aperta.add(e.code); anda(); e.preventDefault(); } if (e.code === 'Space') { p.especial(); e.preventDefault(); } if (n !== undefined) p.troca(n);
  });
  // Quem vinha batendo com o espaço não fecha os Detalhes nem escolhe carta sem querer: ele só aperta botão depois de solto e de 0,6 s da folha aberta (07-04)
  let vale = false; addEventListener('keydown', (e) => { if (e.code !== 'Space' || !palco.dataset.folha) return; if (!e.repeat) vale = performance.now() - abriu > 600; if (!vale) e.preventDefault(); }, true);
  addEventListener('keyup', (e) => { if (e.code !== 'Space' || !palco.dataset.folha) return; if (!vale) e.preventDefault(); vale = false; }, true);
  addEventListener('keyup', (e) => { if (aperta.delete(e.code)) anda(); }); addEventListener('blur', () => { aperta.clear(); anda(); });
  const faz = (a) => { const [v, x] = a.split(':'); if (v === 'continua' || v === 'sair') segue(); else if (v === 'pausa') pausa(); else if (v === 'como') abre('como'); else if (v === 'detalhes') abre('detalhes'); else if (v === 'foco') { foco = x; abre('detalhes'); folha.querySelector(`[data-a="${a}"]`)?.focus(); } else if (v === 'carta') carta(Number(x)); };
  palco.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) faz(b.dataset.a); });
  palco.addEventListener('mouseover', (e) => { const b = e.target.closest('.pend[data-a]'); if (b && !b.classList.contains('foco')) faz(b.dataset.a); });

  // ---------------------------------------------------------------- 9. aba da amostra. Não faz parte do jogo
  const GRUPOS = [['Tela', 'tela', [['mata', 'Mata'], ['detalhes', 'Detalhes (P)'], ['bencao', 'Bênção'], ['duelo', 'Duelo'], ['clareira', 'Clareira'], ['medidas', 'Medidas']]], ['Comitiva', 'gente', [[1, 'Uma pessoa'], [3, 'Três']]], ['Partida', 'primeira', [[true, 'Primeira vez'], [false, 'Já jogou']]], ['Vida', 'baixa', [[false, 'Boa'], [true, 'Quase caindo']]], ['Luz', 'luz', [['dia', 'Dia'], ['noite', 'Noite']]], ['Cor', 'cinza', [[false, 'Normal'], [true, 'Cinza']]], ['Portas', 'jeito', [['hoje', 'Hoje'], ['papel', 'Papel'], ['tinta', 'Tinta'], ['folheto', 'Folheto']]], ['Novidades', 'caso', [['uma', 'Uma'], ['nenhuma', 'Nenhuma'], ['tres', 'Três'], ['novo', 'Jogo novo']]], ['Janela', 'janela', [['esta', 'Esta'], [1366, '1366 x 768'], [1920, '1920 x 1080']]], ['Movimento', 'calmo', [[false, 'Normal'], [true, 'Reduzido']]], ['Mata de hoje', 'hoje', [[false, 'Nova'], [true, 'Captura de hoje']]]];
  const SO = { jeito: ['clareira'], caso: ['clareira'], gente: ['mata', 'detalhes', 'bencao'], primeira: ['mata', 'detalhes', 'bencao'], baixa: ['mata'], hoje: ['mata'] };
  est.baixa = false; const botoes = [];
  for (const [nome, campo, itens] of GRUPOS) { const f = document.createElement('fieldset'), l = document.createElement('legend'); l.textContent = nome; f.append(l); f.dataset.campo = campo; for (const [v, t] of itens) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => muda(campo, v); botoes.push([b, campo, v]); f.append(b); } $('grupos').append(f); }
  function marca() { for (const [b, c, v] of botoes) b.setAttribute('aria-pressed', String(est[c] === v)); for (const f of $('grupos').children) f.hidden = Boolean(SO[f.dataset.campo]) && !SO[f.dataset.campo].includes(est.tela); palco.classList.toggle('cinza', est.cinza); palco.classList.toggle('calmo', calmo()); $('hoje').hidden = !est.hoje; }
  function muda(campo, v) { est[campo] = v; if (campo === 'tela') troca(v); else { if (campo === 'gente' || campo === 'primeira') { nova(); troca(est.tela); } if (campo === 'janela' || campo === 'luz') { mede(); chave = ''; } if (campo === 'hoje') { marca(); conta(); return; } if (est.tela === 'clareira') troca('clareira'); else pinta(); } marca(); conta(); }
  function conta() {
    const cr = palco.getBoundingClientRect(), visto = (n) => { const r = n.getBoundingClientRect(), s = getComputedStyle(n); return r.width > 0 && s.visibility !== 'hidden' && Number(s.opacity) > 0.05 && r.bottom > cr.top && r.top < cr.bottom; }, w = document.createTreeWalker(palco, NodeFilter.SHOW_TEXT); let t = '';
    while (w.nextNode()) { const n = w.currentNode.parentElement; if (n.closest('svg, #hoje, #medidas') || !visto(n) || n.closest('.agora:not(.vem), #ganhou:not(.vem)')) continue; t += ` ${w.currentNode.data}`; }
    const pal = (t.match(/[A-Za-zÀ-ÿ]{2,}[A-Za-zÀ-ÿ-]*/g) ?? []).length, num = (t.match(/\d[\d.,]*/g) ?? []).length, h = { mata: '239 palavras', detalhes: '239 palavras' }[est.tela]; window.CONTA = { palavras: pal, numeros: num }; $('conta').textContent = est.tela === 'medidas' ? '' : `À vista: ${pal} palavras e ${num} números.${h ? ` Hoje: ${h}.` : ''}`;
  }
  $('aba').onclick = () => { const a = $('amostra').classList.toggle('fechada'); $('aba').setAttribute('aria-expanded', String(!a)); };
  addEventListener('resize', () => { mede(); pinta(); });
  nova(); limpaTeclas(); mede(); troca('mata');
  window.MATA2 = { est, muda, troca, faz, conta, get p() { return p; }, para: (v) => { parada = v; }, duelo: (t) => { parada = true; tDuelo = t; pinta(); conta(); }, anda: (s) => { for (let i = 0; i < s * 60; i += 1) if (!p.s.escolhe) p.passo(1 / 60); pinta(); } };
});
