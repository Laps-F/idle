/* PÁGINA do Duelo: toca o roteiro, junta as camadas e monta as comparações. Nada é gravado. */
document.fonts.ready.then(() => {
  const M = window.MOTOR, R = window.ROTEIRO, P = window.PALCO, DC = window.DUELO_CHAO, V = window.VERSOES, { W, H, FAIXA } = M, $ = (i) => document.getElementById(i), copia = (o) => JSON.parse(JSON.stringify(o));
  const est = { t: R.INI, fim: 'vence', luz: 'dia', calmo: matchMedia('(prefers-reduced-motion: reduce)').matches, vel: 1, toca: true }, sobra = document.createElement('canvas');
  est.toca = !est.calmo;
  const cinza = (k, w = W, h = H) => { const im = k.getImageData(0, 0, w, h), a = im.data; for (let i = 0; i < a.length; i += 4) { const l = [a[i], a[i + 1], a[i + 2]].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), y = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2], g = 255 * (y <= 0.0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - 0.055); a[i] = a[i + 1] = a[i + 2] = g; } k.putImageData(im, 0, 0); };
  const frase = (t) => { const m = [...R.MOMENTOS].reverse().find((x) => t >= x[0] && !['vai', 'dez'].includes(x[1])); if (!m || !m[5]) return null; const dura = { galo: 4.6, investida: 3, varrida: 2.6, raizes: 2.6, tonto: 4.2 }[m[1]] ?? 3; return t - m[0] < dura && !(m[1] === 'galo' && t < -4) ? m[5] : null; /* só diz que a mata fugiu depois que ela foge */ };
  // Um instante inteiro, num canvas
  function pinta(c, t, op = {}) {
    const o = { ...est, ...op }, { q, d, efeitos } = R.quadro(t, o), noite = o.luz === 'noite', dia = { hora: noite ? 'noite' : 'dia' }, sombrio = { hora: noite ? 'duelo-noite' : 'duelo' };
    if (t >= -6 && t < -3) q.forest.phase = 'breath';
    const u = d.luzDuelo;
    if (u <= 0) V.A.desenha(c, q, efeitos, dia); else if (u >= 1) V.D.desenha(c, q, efeitos, sombrio);
    else { V.A.desenha(c, { ...q, forest: { ...q.forest, phase: 'none' } }, efeitos, dia); V.D.desenha(sobra, q, efeitos, sombrio); const k = c.getContext('2d'); k.save(); P.serrada(k, u); k.clip(); k.drawImage(sobra, 0, 0); k.restore(); }
    const k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0);
    if (t >= -8.2 && t < 0) P.faixaDaContagem(k, Math.ceil(-t)); else if (o.calmo && t >= -10 && t < 0) P.faixaDaContagem(k, Math.ceil(-t));
    if (t >= 0 && t < 22.3) P.faixaDele(k, d); P.cartaz(k, t + 10, o.calmo);
    if (o.fim === 'vence') { if (t >= 22.6 && t < 26) P.carimboTexto(k, 712, 200, ['Vencido', 'Promessa cumprida'], t - 22.6, o.calmo); if (t >= 24.1 && t < 25.9) { P.varal(k, (t - 24.1) / 1.4, R.FUGIRAM, o.calmo); if (t > 24.3) P.papelDoGuia(k, '+12% na bolsa'); } } else if (t >= 22.6 && t < 26) P.papelDoGuia(k, 'Ele voltou para a terra. Fica para a próxima.');
    if (d.fala) P.falaEmCima(k, (q.playerX * 48) - Math.max(0, Math.min(q.playerX * 48 - W / 2, 32 * 48 - W)), (q.playerY * 48) - Math.max(0, Math.min(q.playerY * 48 - H / 2, 20 * 48 - H)), 'Ele vai embora em 10 s.', d.x < q.playerX ? 1 : -1);
    const f = o.semGuia ? null : t >= -9.9 && t < -8.2 ? null : t < 21 ? frase(t) : null; if (f) { const l = q.threats.charges[0], cx = Math.max(0, Math.min(q.playerX * 48 - W / 2, 32 * 48 - W)); P.papelDoGuia(k, f, l && Math.max(l.fromY, l.toY) > q.playerY + 2.4 ? ((l.toX * 48 - cx) > W / 2 ? -1 : 1) : d.roda && d.roda.y > q.playerY + 1 ? (d.roda.x > q.playerX ? -1 : 1) : 0); }
    if (o.luz === 'cinza') cinza(k); return { q, d };
  }

  // ---------------------------------------------------------------- o palco
  const grupo = (id, itens, valor, muda) => { for (const [v, n] of itens) { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', String(v === valor)); b.onclick = () => { for (const x of $(id).children) x.setAttribute('aria-pressed', String(x === b)); muda(v); mostra(); }; $(id).append(b); } };
  const botoes = R.MOMENTOS.map((m) => { const b = document.createElement('button'); b.textContent = m[2]; b.onclick = () => vai(m); $('momentos').append(b); return b; });
  const agora = () => { let i = 0; R.MOMENTOS.forEach((m, j) => { if (est.t >= m[0] - 0.001 && !(['vai', 'dez'].includes(m[1]) && est.fim !== 'vai') && !(m[1] === 'vencido' && est.fim === 'vai')) i = j; }); return i; };
  let ultimo = -1;
  function mostra() {
    pinta($('tela'), est.t); $('tempo').value = est.t; const i = agora(), m = R.MOMENTOS[i], pulou = est.t >= 19.5 && est.t < (est.fim === 'vai' ? 19.9 : 21.4);
    $('quando').textContent = est.t < 0 ? `faltam ${(-est.t).toFixed(1).replace('.', ',')} s` : `${est.t.toFixed(1).replace('.', ',')} s da amostra`;
    if (i !== ultimo || pulou) { $('m-num').textContent = pulou ? 'A amostra pula uns golpes aqui' : `${i + 1} de ${R.MOMENTOS.length}`; $('m-titulo').textContent = m[3]; $('m-texto').textContent = m[4]; botoes.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); ultimo = pulou ? -1 : i; }
  }
  const tocando = (v) => { est.toca = v; $('toca').textContent = v ? 'Pausar' : 'Tocar'; };
  function vai(m) { if (['vai', 'dez'].includes(m[1])) est.fim = 'vai'; else if (m[1] === 'vencido' || m[0] < 20) est.fim = 'vence'; est.t = m[0]; ultimo = -1; mostra(); }
  $('toca').onclick = () => { if (est.t >= R.FIM - 0.05) est.t = R.INI; tocando(!est.toca); }; $('tempo').oninput = (e) => { est.t = Number(e.target.value); tocando(false); mostra(); };
  grupo('luz', [['dia', 'Dia'], ['noite', 'Noite'], ['cinza', 'Cinza']], 'dia', (v) => { est.luz = v; }); grupo('mov', [[false, 'Com movimento'], [true, 'Reduzido']], est.calmo, (v) => { est.calmo = v; }); grupo('vel', [[1, 'Tempo real'], [0.33, '3 vezes mais lento']], 1, (v) => { est.vel = v; });
  let antes = null; (function roda(a) { const dt = Math.min(0.05, (a - (antes ?? a)) / 1000); antes = a; if (est.toca && dt > 0) { est.t += dt * est.vel; if (est.t >= R.FIM) { est.t = R.FIM; tocando(false); } mostra(); } requestAnimationFrame(roda); })(performance.now());

  // ---------------------------------------------------------------- os três juntos
  const figura = (caixa, nome) => { const f = document.createElement('figure'), c = document.createElement('canvas'), l = document.createElement('figcaption'); c.width = W; c.height = H; c.setAttribute('role', 'img'); c.setAttribute('aria-label', nome); l.textContent = nome; f.append(c, l); $(caixa).append(f); return c; };
  // A cena parada: linha para baixo, roda em volta dele, raízes em fila
  function juntos(c, p, luz, op = {}) {
    const { q, d } = R.quadro(7, { fim: 'vence' }); q.playerX = 13.2; q.playerY = 7.9; const b = { x: 19.6, y: 9.4 }, chefe = q.enemies[0]; Object.assign(chefe, b, { isWarning: true }); Object.assign(d, b, { inclina: 0, vira: -1, talhos: 0 });
    q.threats.charges = [{ uid: 99, isBoss: true, fromX: b.x, fromY: b.y, toX: 13.2, toY: 7.9, isDashing: false, progress: p }]; d.roda = { ...b, p }; d.raizes = [[12.8, 11.2, 1], [14.7, 11.7, 2], [16.6, 12.3, 3]].map(([x, y, s]) => ({ x, y, s, p })); q.projectiles = []; q.attackRange = 0;
    V.D.desenha(c, q, [], { hora: luz === 'noite' ? 'duelo-noite' : 'duelo', ...op }); const k = c.getContext('2d'); P.faixaDele(k, d); if (luz === 'cinza') cinza(k);
  }
  const lz = [['dia', 'Dia'], ['noite', 'Noite'], ['cinza', 'Tons de cinza']].map(([v, n]) => [v, figura('t-tres', n)]); const todos = (p) => lz.forEach(([v, c]) => juntos(c, p, v));
  for (const [p, n] of [[0.05, 'Começo'], [0.45, 'Ainda mira'], [0.95, 'Já vem']]) { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', String(p === 0.95)); b.onclick = () => { for (const x of $('t-passo').children) x.setAttribute('aria-pressed', String(x === b)); todos(p); }; $('t-passo').append(b); } todos(0.95);
  { const k = $('t-neblina').getContext('2d'), pal = V.D.estilo.paleta('mata-atlantica', 'duelo'), A = { k, pal, q: {} }; k.fillStyle = pal.papel; k.fillRect(0, 0, 620, 250); DC.roda(A, 190, 125, 0.95); window.CHAO.marca(A, 470, 125, 0.95); }
  // Osso ou tinta: o mesmo instante, com o Saci do lado
  for (const [preto, luz, n] of [[true, 'dia', 'Tinta, de dia: a versão que saiu'], [false, 'dia', 'Osso, de dia: a que fica'], [true, 'noite', 'Tinta, à noite'], [false, 'noite', 'Osso, à noite']]) {
    const { q, d } = R.quadro(5.4, { fim: 'vence' }), g = document.createElement('canvas'), c = figura('o-quatro', n), b = q.enemies[0]; b.x = q.playerX + 2.2; b.y = q.playerY - 0.3; Object.assign(d, { x: b.x, y: b.y, vira: -1, preto, inclina: 0 }); q.projectiles = []; q.attackRange = 0;
    V.D.desenha(g, q, [], { hora: luz === 'noite' ? 'duelo-noite' : 'duelo' }); c.width = 300; c.height = 200; const cx = Math.max(0, Math.min(q.playerX * 48 - W / 2, 32 * 48 - W)), cy = Math.max(0, Math.min(q.playerY * 48 - H / 2, 20 * 48 - H)); c.getContext('2d').drawImage(g, q.playerX * 48 - cx - 90, q.playerY * 48 - cy - 120, 300, 200, 0, 0, 300, 200);
  }
  for (const [t, n, fim] of [[4.8, 'Começo: a barra cheia e as seis marcas de 10 s', 'vence'], [18.8, 'Passou do talho do meio: ele tem mais pressa', 'vence'], [21.75, 'Depois dos 10 s, só o alto avisa', 'vai']]) { const c = figura('b-tres', n); const g = document.createElement('canvas'); pinta(g, t, { luz: 'dia', fim, calmo: true, semGuia: true }); c.width = 490; c.height = 190; c.getContext('2d').drawImage(g, -470, 0); }
  mostra(); tocando(est.toca);
  window.DUELO = { tons: (h) => { const p = V.D.estilo.paleta('mata-atlantica', h), l = window.CHAO.leves(p), c = window.CORES, s = c.rala(p.papel, p.noite ? 1.3 : 1.36); return Object.fromEntries([['papel', p.papel], ...['raso', 'fundo', 'brasa'].map((n) => [n, [l[n], c.contraste(l[n], p.papel).toFixed(1), c.contraste(l[n], s).toFixed(1)]]), ['sombra', [s, c.contraste(s, p.papel).toFixed(2)]], ['osso', c.contraste(c.corpoSeco, p.papel).toFixed(1)], ['tinta', c.contraste('#1b1612', p.papel).toFixed(1)], ['rosto osso', c.contraste(c.corpoSeco, '#1b1612').toFixed(1)], ['arvore', c.contraste(p.beiraMata, p.papel).toFixed(1)]]); }, pinta, est, vai: (id) => vai(R.MOMENTOS.find((m) => m[1] === id)), em: (t, op = {}) => { tocando(false); Object.assign(est, op); est.t = t; ultimo = -1; mostra(); }, juntos, todos, tocando };
});
