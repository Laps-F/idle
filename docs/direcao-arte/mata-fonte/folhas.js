/*
 * FOLHAS por cima da mata: Detalhes (a pausa), Como jogar e as três cartas de bênção.
 * Textos: ../01d-mata.md, seção 3. Os golpes são os de src/data, encurtados.
 */
window.FOLHAS = (() => {
  const E = window.ENTALHE, T = window.TELAS, L = window.LUGARES, S = window.SINAIS, B = window.BENCAOS, J = E.COR.jornal, I = E.COR.tinta;
  const GOLPES = { saci: ['Pé de vento', 'Atravessa e acerta mais uma.', 'Redemoinho', 'Some e empurra quem está perto.'], curupira: ['Passo ao contrário', 'Bate também para trás.', 'Pés virados', 'Quem está perto perde a pista.'], iara: ['Respingo', 'Molha quem está junto do alvo.', 'Canto da Iara', 'Recupera um quarto da vida.'], caipora: ['Salto do caititu', 'Pula para outra visagem.', 'Assobio', 'Deixa lenta quem está perto.'], boitata: ['Fogo que fica', 'O alvo continua queimando.', 'Rastro de fogo', 'Atravessa e queima todas.'] };
  const FRASE = {
    'mao-benta': 'O golpe comum bate 20% mais forte.',
    'vento-a-favor': 'O golpe comum sai 15% mais rápido.',
    'olho-comprido': 'O golpe comum vai 20% mais longe.',
    'dois-caminhos': 'O golpe comum acerta mais uma visagem.',
    'corpo-fechado': 'Encostada tira 15% menos vida.',
    'agua-benta': 'Cada visagem vencida cura 2% da vida.',
    'pe-ligeiro': 'Quem está em campo anda 10% mais rápido.',
    'paciencia-de-santo': 'Todo especial volta 15% mais rápido.',
    'chamado-do-rastro': 'A pegada vem de 3 vezes mais longe.',
    'gorro-encantado': 'Redemoinho 40% maior. Volta 15% mais rápido.',
    'pes-bem-virados': 'Pés virados 40% maiores. Voltam 15% mais rápido.',
    'voz-do-rio': 'O Canto cura 40% a mais. Volta 15% mais rápido.',
    'montada-no-caititu': 'Assobio 40% maior. Volta 15% mais rápido.',
    'olhos-de-brasa': 'Rastro de fogo 40% mais forte. Volta 15% mais rápido.',
  };
  const marcas = (n, de = 3) => `<span class="vezes" role="img" aria-label="${n} de ${de}">${Array.from({ length: de }, (_, i) => `<i class="${i < n ? 'ok' : ''}"></i>`).join('')}</span>`;
  const minutos = (s) => { const v = Math.ceil(s), m = Math.floor(v / 60); return m ? `${m}min ${String(v % 60).padStart(2, '0')}s` : `${v}s`; };
  // Pregador de roupa, para o folheto pendurado
  const prego = `<svg class="prego" viewBox="0 0 20 34" aria-hidden="true"><path d="M4 1 L16 0 L15 33 L6 34 Z" fill="${I}" stroke="${J}" stroke-width="2.4"/><path d="M9 14 L12 14 L11 32 L9.4 32 Z" fill="${J}"/></svg>`;
  function detalhes(p, foco, quem) {
    const g = p.gente[quem], [golpe, faz, especial, faz2] = GOLPES[g.id], lista = p.bencaos, em = lista.find((b) => b.id === foco) ?? lista[0];
    return `<section class="folheto" role="dialog" aria-label="Detalhes da partida"><div class="pagina quem"><div class="cena">${E.svg(L.encantado(g.id, '#a9d3a0'), { px: 300, folga: 10 })}</div><h2>${g.nome}</h2>
      <p class="golpe"><svg viewBox="0 0 100 100" aria-hidden="true">${S.medalha(g.id).match(/<path d="M[^>]*fill="#1b1612"\/>/g)?.slice(0, 3).join('') ?? ''}</svg><span><b>${golpe}.</b> ${faz}</span></p><p class="golpe forte">${S.medalha(g.id).replaceAll('cheio', 'cheio2').replace('y="100"', 'y="0"')}<span><b>${especial}.</b> ${faz2}</span></p></div>
    <div class="pagina conta"><header><h1>Beira da Mata</h1><p>faltam <b>${minutos(300 - p.t)}</b></p></header>
      <div class="varal"><svg class="fio" viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q300 30 600 5" fill="none" stroke="${I}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${lista.map((b, i) => `<button class="pend${b === em ? ' foco' : ''}" data-a="foco:${b.id}" style="--g:${[-2, 1.4, -1, 2, -1.6][i % 5]}deg" aria-label="${b.nome}">${prego}${T.icone(b.icone, 80)}${marcas(b.vezes, b.dono ? 2 : 3)}</button>`).join('')}<span class="pend falta" style="--g:1deg" role="img" aria-label="Faltam ${p.falta} visagens">${prego}<b>${p.falta}</b></span></div>
      <p class="frase">${em ? `<b>${em.nome}.</b> ${FRASE[em.id]}` : `<b>Faltam ${p.falta} visagens</b> para uma bênção.`}</p>
      <ul class="bolsa"><li>${T.icone('saco', 52)}<b>${p.caiu}</b><span>visagens</span></li><li>${T.icone('rastro', 52)}<b>${p.rastros}</b><span>Rastro${p.rastros === 1 ? '' : 's'}</span></li><li>${S.cabeca(48)}<b>${minutos(Math.max(0, 240 - p.t))}</b><span>Corpo-Seco</span></li></ul><p class="frase"><b>Promessa 2.</b> Vencer o Corpo-Seco guarda 1 Raiz.</p>
      <div class="chaves" aria-label="Teclas">${(p.gente.length > 1 ? ['anda', 'especial', 'troca'] : ['anda', 'especial']).map((id) => { const [n, k] = typeof S.TECLAS[id] === 'function' ? S.TECLAS[id](p.gente.length) : S.TECLAS[id]; return `<span>${n} ${k}</span>`; }).join('')}</div></div>
    <footer><button class="cheio" data-a="continua">Continuar</button><button class="vazado" data-a="sair">Voltar com a bolsa</button><button class="vazado" data-a="nada">Configurações</button><button class="texto" data-a="como">Como jogar</button></footer></section>`;
  }
  // Como jogar: seis cenas pequenas, com as peças de verdade do mapa. A figura ensina, e a frase só dá o verbo
  const CENAS = [['risco', 'Risco no chão? Saia.'], ['cova', 'Olho no chão: afaste-se.'], ['roda', 'Fique na roda até encher.'], ['pote', 'Corra atrás do pote.'], ['pegada', 'Siga a pegada.'], ['porteira', 'Saia quando quiser.']];
  const como = () => `<section class="folheto uma" role="dialog" aria-label="Como jogar"><div class="pagina"><header><h1>Como jogar</h1></header><div class="seis">${CENAS.map(([id, t]) => `<figure><canvas data-cena="${id}" role="img" aria-label="${t}"></canvas><figcaption>${t}</figcaption></figure>`).join('')}</div></div><footer><button class="cheio" data-a="detalhes">Voltar</button></footer></section>`;
  function pintaCenas(raiz, z) {
    const M = window.MOTOR, est = window.CENA.estilo, pal = est.paleta('mata-atlantica', 'dia'), CH = window.CHAO;
    raiz.querySelectorAll('[data-cena]').forEach((c) => {
      const l = 210, h = 132, k = c.getContext('2d'); c.width = l * z; c.height = h * z; k.setTransform(z, 0, 0, z, 0, 0); k.fillStyle = pal.papel; k.fillRect(0, 0, l, h);
      const eu = { x: 160, y: 78 }, molde = { ...window.QUADROS.leve.enemies[0], uid: 5, x: 0, y: 0, hpFraction: 1, isWarning: true, isFading: false, isSlowed: false, isBurning: false, isBoss: false }, A = { k, pal, eu, hora: 'dia', px: (v) => v, py: (v) => v, q: { ...window.QUADROS.leve, arte: { bando: 'nenhum', linha: 'leve' }, playerX: 160, playerY: 60, hpFraction: 1, threats: { charges: [{ uid: 5, isDashing: false }] } } };
      const pessoa = (x, y, id = 'saci') => { est.pe(A, x, y + 26); est.personagem(A, id, x, y, 53); };
      const id = c.dataset.cena;
      if (id === 'risco') { CH.linhas(A, [{ x0: 58, y0: 74, x1: 200, y1: 74, cheio: 1 }]); est.solta(A, { ...molde, enemyId: 'vulto-da-capoeira' }, 34, 66, 53, 1); est.sinal(A, 34, 26, '!'); pessoa(150, 32); }
      if (id === 'cova') { CH.marca(A, 70, 74, 1); pessoa(160, 58); }
      if (id === 'roda') { est.roda(A, 105, 70, 56, { ...{ uid: 1, x: 0, y: 0, reach: 1.2, progress: 0.6, prize: 'cura', isInside: true } }); est.premio(A, 105, 62, 'cura', { progress: 0.6 }); pessoa(72, 74); }
      if (id === 'pote') { est.luzDaBotija(A, 146, 62); est.botija(A, 146, 62); pessoa(56, 66); }
      if (id === 'pegada') { est.pegada(A, 76, 78, { isBond: false, name: 'Boitatá' }); pessoa(150, 66); }
      if (id === 'porteira') { est.passagem(A, 104, 78); pessoa(160, 72); }
    });
  }
  // Cartas: três folhetos no mesmo varal. A figura diz o que é, e o número diz quanto
  const cartas = (tres, p) => `<section class="escolha" role="dialog" aria-label="Escolha uma bênção"><svg class="fio" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q500 46 1000 8" fill="none" stroke="${J}" stroke-width="8" vector-effect="non-scaling-stroke"/><path d="M0 6 Q500 46 1000 8" fill="none" stroke="${I}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${tres.map((b, i) => `<button class="carta" data-a="carta:${i}" style="--g:${[-1.6, 0.8, 1.8][i]}deg">${prego}<kbd>${i + 1}</kbd>${T.icone(b.icone, 150)}<b class="nome">${b.nome}</b><span class="faz">${b.curto}${b.num ? ` <b class="num">${b.num}</b>` : ''}</span><span class="pe">${b.dono ? S.rosto(b.dono, J).replace('<svg', '<svg class="dono"') : ''}${marcas((p.bencaos.find((x) => x.id === b.id)?.vezes ?? 0) + 1, b.dono ? 2 : 3)}</span></button>`).join('')}</section>`;
  const bencao = (id) => { const [icone, nome, curto, num, dono] = B[id]; return { id, icone, nome, curto, num, dono }; };
  return { detalhes, como, pintaCenas, cartas, bencao, minutos };
})();
