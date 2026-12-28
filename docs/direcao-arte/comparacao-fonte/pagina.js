/* PÁGINA da comparação: troca de caminho, luz e cena, e as grades. Tudo é desenhado aqui, na hora. */
(() => {
  const V = window.VERSOES, C = window.CORES, W = 960, H = 576, $ = (id) => document.getElementById(id);
  const el = (tag, mais = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), mais); e.append(...filhos); return e; };
  const CAMINHOS = {
    1: { nome: 'O mapa de hoje', ideia: 'O desenho que está no jogo, feito pelo próprio desenhista do mapa. Figuras com volume e brilho, chão de grama.',
      repare: ['A linha de investida quase some na grama.', 'Cada visagem leva uma barra vermelha.', 'As visagens azuis estão lentas, e o contorno delas some.'],
      ganha: ['Cenário se entende na hora: verde é mato, azul é água.', 'Figuras com rosto, volume e simpatia.', 'Não pede arte nova.'], perde: ['Parece outro jogo ao lado da clareira.', 'O vermelho diz perigo, vida, golpe e gorro.', 'Não muda à noite nem com o bioma.'] },
    2: { nome: 'Cordel fiel', ideia: 'Uma tinta só, como a capa da clareira. O urucum só imprime o que machuca. As visagens se separam pelo valor: a Neblina é papel, o Assombro é listrado e o Vulto é preto cheio.',
      repare: ['Preto cheio é só de quem se mexe. O miolo do mato vai em tinta rala.', 'O vermelho nunca foi tão forte: quase não há outra cor.', 'A única figura em papel de outra cor é quem está em campo.'],
      ganha: ['É o mais parecido com a clareira e com um folheto de verdade.', 'O perigo salta: é a única cor forte da tela.', 'Noite e bioma saem quase de graça.'], perde: ['Quem está em campo vira um cartão amarelo: acha-se fácil, mas custa ver qual encantado é.', 'Água e mata pedem que a pessoa aprenda o risco. Nada é azul nem verde.', 'Em cinza, quem está em campo se mistura ao bando.', 'Só há três valores, e os três já têm dono. Visagem nova é a mais cara de criar.'] },
    3: { nome: 'Cordel com cor chapada', ideia: 'Traço de tinta entalhado e uma cor por criatura, tirada do gorro, do cabelo, da água, da folha ou do fogo. O cenário usa o tom do papel, com beira de tinta.',
      repare: ['Roxo, claro e barro: dá para contar quem está no bando.', 'A faixa riscada fecha a trama conforme enche.', 'A pele tem o tom do jogo de hoje, com sombra em corte de madeira.'],
      ganha: ['Tem traço de cordel e cor para separar o bando.', 'Água azul e mata escura se entendem sem aprender nada.', 'O perigo se lê pela trama, mesmo em cinza.'], perde: ['É o mais carregado: a beira de tinta do cenário disputa com as figuras.', 'A Caipora é a figura mais difícil a 53 pixels: muita peça junta.', 'Pede uma cor livre para cada criatura nova. Depois de umas cinco, a cor acaba.'] },
    4: { nome: 'Cordel leve', ideia: 'O cenário é entalhado no próprio tom do papel, sem tinta. As figuras são recortes de papel colado: cabeça grande, poucas peças e contorno redondo.',
      repare: ['O chão descansa o olho: tinta só em quem se mexe e no que avisa.', 'O que falta encher na faixa é papel picado. Os furos fecham conforme o perigo chega.', 'O painel virou etiquetas, e o mapa aparece entre elas.'],
      ganha: ['As figuras têm rosto, olhar e humor no tamanho do jogo.', 'O cenário some quando o perigo aparece.', 'Criatura nova é a mais barata dos três cordéis.'], perde: ['É o menos xilogravura: o traço redondo lembra adesivo, e se afasta da capa da clareira.', 'Mais cores por figura, então mais escolhas a cada criatura nova.', 'A mata em tom sobre tom é parede e precisa ser óbvia. À noite, ela e a roda do toco ficam discretas.'] },
    5: { nome: 'Combinação recomendada', ideia: 'As figuras, o perigo e o painel do caminho 3 sobre o cenário do caminho 4. Nada foi redesenhado: é a mesma amostra, com o cenário trocado e uma beira mais escura no mato e na água.',
      repare: ['Tinta preta só em quem se mexe e no que avisa.', 'Você vê, em 1 segundo, por onde não dá para passar? Troque para a noite e olhe de novo.', 'A lama tem a beira interrompida. Parece um lugar por onde se passa?'] },
    '1b': { nome: 'O mapa de hoje, só com os consertos', ideia: 'Feito pela interface-jogo no desenhista de verdade do jogo: os mesmos consertos de leitura, sem mudar o estilo. É referência, e não um quinto caminho.',
      repare: ['A linha de investida agora se lê.', 'Vida da visagem em tinta, e só em quem está na frente.', 'As lentas têm contorno.'] },
  };
  const LUZES = { dia: 'Dia', noite: 'Noite', cinza: 'Cinza' }, CENA = { c30: '30 visagens', c38: '38, com o Corpo-Seco' };
  V[5] = V['3+4'];
  const estado = { versao: 1, luz: 'dia', cena: 'c30', bioma: 3 };

  // Cinza pela luz de verdade de cada cor (WCAG), e não pela média
  function cinza(tela) {
    const k = tela.getContext('2d', { willReadFrequently: true }), d = k.getImageData(0, 0, tela.width, tela.height), p = d.data;
    const lin = Float32Array.from({ length: 256 }, (_, v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
    for (let i = 0; i < p.length; i += 4) { const y = 0.2126 * lin[p[i]] + 0.7152 * lin[p[i + 1]] + 0.0722 * lin[p[i + 2]]; p[i] = p[i + 1] = p[i + 2] = 255 * (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055); }
    k.putImageData(d, 0, 0);
  }
  function pinta(tela, versao, luz, cena, mais = {}) {
    const { quadro, efeitos } = window.CENAS[cena];
    V[versao].desenha(tela, quadro, efeitos, { hora: luz === 'noite' ? 'noite' : 'dia', ...mais });
    if (luz === 'cinza') cinza(tela);
  }
  const rotuloDe = (v, luz, cena) => `Caminho ${v === 5 ? '3 mais 4' : v}, ${CAMINHOS[v].nome}. ${LUZES[luz]}. ${CENA[cena]}.`;

  // ------------------------------------------------------------------ um de cada vez e lado a lado
  const lado = {};
  function mostra() {
    const { versao: v, luz, cena } = estado, t = CAMINHOS[v];
    pinta($('visor'), v, luz, cena); $('visor').setAttribute('aria-label', rotuloDe(v, luz, cena));
    $('f-numero').textContent = v === 5 ? '3+4' : v; $('f-titulo').textContent = t.nome; $('f-ideia').textContent = t.ideia;
    $('f-repare').replaceChildren(...t.repare.map((s) => el('li', { textContent: s })));
    $('f-aviso').hidden = !((v === 1 || v === '1b') && luz === 'noite'); $('f-aviso').textContent = 'O mapa de hoje não tem noite. Esta imagem é igual à do dia.';
    for (const b of document.querySelectorAll('button[data-grupo]')) b.setAttribute('aria-pressed', String(estado[b.dataset.grupo] === (Number(b.dataset.valor) || b.dataset.valor)));
  }
  function mostraLado() { for (const v of [1, 2, 3, 4]) { pinta(lado[v], v, estado.luz, estado.cena); lado[v].setAttribute('aria-label', rotuloDe(v, estado.luz, estado.cena)); } }
  let espera = 0;
  function muda(grupo, valor) {
    estado[grupo] = valor;
    if (grupo === 'bioma') { biomas(); mostra(); return; }
    mostra(); if (grupo !== 'versao') { clearTimeout(espera); espera = setTimeout(mostraLado, 30); }
  }
  const botao = (grupo, valor, texto) => { const b = el('button', { type: 'button', textContent: texto, onclick: () => muda(grupo, valor) }); b.dataset.grupo = grupo; b.dataset.valor = valor; return b; };
  $('g-versao').append(...[1, 2, 3, 4].map((v) => botao('versao', v, `${v}. ${['Hoje', 'Fiel', 'Cor chapada', 'Leve'][v - 1]}`)));
  $('g-extra').append(botao('versao', 5, '3+4. Recomendada'), botao('versao', '1b', '1b. Hoje, consertado'));
  $('g-luz').append(...Object.entries(LUZES).map(([k, t]) => botao('luz', k, t)));
  $('g-cena').append(...Object.entries(CENA).map(([k, t]) => botao('cena', k, t)));
  $('g-bioma').append(...[2, 3, 4].map((v) => botao('bioma', v, `${v}. ${CAMINHOS[v].nome}`)));
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return; const t = e.key.toLowerCase();
    if ('12345'.includes(t)) muda('versao', Number(t)); else if (t === 'b') muda('versao', '1b'); else if (t === 'd') muda('luz', 'dia'); else if (t === 'n') muda('luz', 'noite'); else if (t === 'c') muda('luz', 'cinza'); else if (t === 's') muda('cena', estado.cena === 'c30' ? 'c38' : 'c30');
  });
  function foto(v, legenda, aoClicar) { const tela = el('canvas', { width: W, height: H }); tela.setAttribute('role', 'img'); return { tela, caixa: el('button', { type: 'button', className: 'foto', onclick: aoClicar }, tela, el('span', { textContent: legenda })) }; }
  const abre = (mais) => { Object.assign(estado, mais); mostra(); mostraLado(); $('um').scrollIntoView(); };
  for (const v of [1, 2, 3, 4]) { const f = foto(v, `${v}. ${CAMINHOS[v].nome}`, () => abre({ versao: v })); lado[v] = f.tela; $('lado').append(f.caixa); }

  // ------------------------------------------------------------------ as 12 imagens
  const doze = [];
  for (const v of [1, 2, 3, 4]) for (const luz of ['dia', 'noite', 'cinza']) {
    const f = foto(v, `${v}. ${CAMINHOS[v].nome}: ${LUZES[luz].toLowerCase()}${v === 1 && luz === 'noite' ? ' (igual ao dia: hoje não há noite)' : ''}`, () => abre({ versao: v, luz, cena: 'c30' }));
    f.tela.setAttribute('aria-label', rotuloDe(v, luz, 'c30')); $('grade12').append(f.caixa); doze.push(() => pinta(f.tela, v, luz, 'c30'));
  }

  // ------------------------------------------------------------------ biomas
  const NOMES = { 'mata-atlantica': 'Mata Atlântica', cerrado: 'Cerrado', caatinga: 'Caatinga', pantanal: 'Pantanal', amazonia: 'Amazônia', pampa: 'Pampa' };
  const base = window.CENAS.c30.quadro, bicho = (uid, enemyId, x, y, mais = {}) => ({ ...base.enemies[0], uid, enemyId, x, y, hpFraction: 1, isWarning: false, isFading: false, isSlowed: false, ...mais });
  const amostra = { ...base, playerX: 13.3, playerY: 13.3, attackRange: 0, hpFraction: 0.8, projectiles: [], footprints: [], mudPools: [],
    enemies: [bicho(1, 'vulto-da-capoeira', 15.6, 12.4, { isWarning: true }), bicho(2, 'visagem-da-neblina', 12.4, 15.3), bicho(3, 'assombro-do-brejo', 13.5, 15.6)],
    threats: { ...base.threats, charges: [{ uid: 1, isBoss: false, fromX: 15.6, fromY: 12.4, toX: 13.1, toY: 13.45, isDashing: false, progress: 0.5 }], reappearMarks: [], boss: null }, forest: { ...base.forest, phase: 'none', turnId: null, mule: null, stumps: [] } };
  const sobra = document.createElement('canvas'), num = (n) => n.toFixed(1).replace('.', ',');
  function pedaco(tela, versao, bioma, hora) { V[versao].desenha(sobra, amostra, [], { bioma, hora, ocultar: ['painel'] }); const x = 10 * 48 - (13.3 * 48 - 480), y = 11.7 * 48 - (13.3 * 48 - 288); tela.getContext('2d').drawImage(sobra, x, y, 312, 216, 0, 0, 312, 216); }
  const medidas = (papel) => el('table', {}, el('tbody', {}, ...[['Tinta', C.tinta], ['Urucum', C.urucum], ['Papel jornal', C.jornal]].map(([n, cor]) => { const c = C.contraste(cor, papel); return el('tr', {}, el('td', { textContent: n }), el('td', { innerHTML: `<b class="${c < 3 ? 'nao' : ''}">${num(c)}</b> ${c >= 4.5 ? 'texto' : c >= 3 ? 'só figura' : 'não basta'}` })); })));
  const telasDeBioma = [];
  for (const [id, nome] of Object.entries(NOMES)) {
    const par = el('div', { className: 'par' });
    for (const hora of ['dia', 'noite']) { const tela = el('canvas', { width: 312, height: 216 }), papel = C.papelDe(id, hora); tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', `Amostra do mapa no papel ${nome}, ${hora}`); telasDeBioma.push([tela, id, hora]); par.append(el('div', {}, tela, el('p', { className: 'legenda', textContent: `${hora === 'dia' ? 'Dia' : 'Noite'}, papel ${papel}` }), medidas(papel))); }
    $('biomas').append(el('div', { className: 'cartao bioma' }, el('h3', { textContent: nome }), par));
  }
  function biomas() { for (const [tela, id, hora] of telasDeBioma) pedaco(tela, estado.bioma, id, hora); }
  function caso(titulo, papel, cor, linhas) {
    const prova = el('div', { className: 'prova' }, ...linhas.map(([classe, t, calco]) => el('p', {}, el('span', { className: classe, textContent: t, style: `color:${cor};${calco ? `background:${C.jornal};border:2px solid ${C.tinta};padding:2px 8px` : ''}` })))); prova.style.background = papel;
    return (texto) => el('div', { className: 'cartao caso' }, prova, el('div', {}, el('h3', { textContent: titulo }), el('p', { textContent: texto })));
  }
  const rosa = C.papelDe('caatinga', 'dia'), noites = Object.keys(NOMES).map((b) => C.contraste(C.tinta, C.papelDe(b, 'noite'))), pior = C.papelDe('amazonia', 'noite'), un = Object.keys(NOMES).map((b) => C.contraste(C.urucum, C.papelDe(b, 'noite')));
  $('casos').append(
    caso('Urucum sobre o rosa da Caatinga', rosa, C.urucum, [['g', 'Mula sem cabeça'], ['m', 'Letra de 14 pixels: chefe do estágio'], ['m', 'A mesma letra sobre papel jornal', true]])(`Dá ${num(C.contraste(C.urucum, rosa))}. Serve para figura e título grande, e não para texto pequeno. Com calço de papel jornal, sobe para ${num(C.contraste(C.urucum, C.jornal))}. À noite, nesse papel, cai para ${num(C.contraste(C.urucum, C.papelDe('caatinga', 'noite')))}.`),
    caso('Tinta sobre o papel da noite', pior, C.tinta, [['g', 'Assombração à noite'], ['m', 'Letra de 14 pixels: não há perigo na trilha'], ['m', 'A mesma letra sobre papel jornal', true]])(`Passa em todos: de ${num(Math.min(...noites))} a ${num(Math.max(...noites))}. Aqui está o pior caso, a Amazônia. Quem falha à noite é o urucum, de ${num(Math.min(...un))} a ${num(Math.max(...un))}. Por isso o perigo leva beira de tinta e papel jornal.`));

  // ------------------------------------------------------------------ figuras
  const FIGURAS = [['saci', 'Saci'], ['curupira', 'Curupira'], ['iara', 'Iara'], ['caipora', 'Caipora'], ['boitata', 'Boitatá'], ['visagem-da-neblina', 'Visagem da Neblina'], ['vulto-da-capoeira', 'Vulto da Capoeira'], ['assombro-do-brejo', 'Assombro do Brejo'], ['corpo-seco', 'Corpo-Seco'], ['mula', 'Mula sem cabeça']];
  function figuras() {
    for (const [id, nome] of FIGURAS) {
      const real = id === 'mula' ? 130 : id === 'corpo-seco' ? 86 : 53, linha = el('div', { className: 'quatro' }), larg = id === 'mula' ? 224 : 142, grande = 112, alt = (id === 'mula' ? 0 : 150) + real + (id === 'mula' ? 40 : 26);
      for (const v of [1, 2, 3, 4]) {
        const tela = el('canvas', { width: larg * 2, height: alt * 2 }); tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', `${nome}, caminho ${v}`);
        const k = tela.getContext('2d'); k.scale(2, 2); k.fillStyle = v === 1 ? '#7f9f56' : C.papel['mata-atlantica']; k.fillRect(0, 0, larg, alt); tela.style.width = `${larg}px`;
        // Ampliada em dobro de resolução. A de tamanho real é o carimbo do jogo, ponto por ponto
        const mini = document.createElement('canvas'); mini.width = larg; mini.height = real + 40; const m = mini.getContext('2d');
        const maxi = document.createElement('canvas'); maxi.width = 284; maxi.height = 300; const g = maxi.getContext('2d');
        const faz = (c, x, y, px) => (v === 1 ? window.figuraDeHoje(c, id, x, y, px) : V[v].estilo.desenhaFigura(c, id, x, y, px));
        if (id !== 'mula') { faz(g, 142, 152, grande * 2); k.drawImage(maxi, 0, 0, 142, 150); } // a Mula já é grande: só o tamanho real
        faz(m, larg / 2, (real + 40) / 2, real); k.imageSmoothingEnabled = false; k.drawImage(mini, 0, id === 'mula' ? 0 : 142, larg, real + 40);
        linha.append(el('figure', {}, tela, el('figcaption', { textContent: `${v}. ${['Hoje', 'Fiel', 'Chapada', 'Leve'][v - 1]}` })));
      }
      $('folha').append(el('div', { className: `cartao figura${id === 'mula' ? ' larga' : ''}` }, el('h3', { textContent: nome }), linha));
    }
  }

  // ------------------------------------------------------------------ conserto e recomendação
  const paresDoConserto = [];
  for (const luz of ['dia', 'cinza']) for (const v of [1, '1b']) { const f = foto(v, `${v}. ${CAMINHOS[v].nome}: ${LUZES[luz].toLowerCase()}`, () => abre({ versao: v, luz, cena: 'c30' })); f.tela.setAttribute('aria-label', rotuloDe(v, luz, 'c30')); $('par-conserto').append(f.caixa); paresDoConserto.push(() => pinta(f.tela, v, luz, 'c30')); }
  paresDoConserto.push(() => pinta($('escolhida'), 5, 'dia', 'c30'), () => pinta($('escolhida-noite'), 5, 'noite', 'c30'), () => pinta($('escolhida-cinza'), 5, 'cinza', 'c30'), () => pinta($('escolhida-38'), 5, 'dia', 'c38'));
  // Momentos que as duas cenas não têm, na combinação recomendada
  const q30 = window.CENAS.c30.quadro, calma = { ...q30.forest, mule: null, stumps: [] };
  for (const [nome, mais, [x, y, l]] of [['Respiro do galo: o papel escurece', { forest: { ...calma, phase: 'breath', turnId: null } }, [180, 30, 600]], ['O Corpo-Seco está chegando', { forest: { ...calma, phase: 'none', turnId: null }, threats: { ...q30.threats, isBossArrivalSoon: true, bossArrivalSeconds: 6 } }, [180, 0, 600]], ['Golpe levado', { isHurt: true, activeId: 'iara', team: q30.team.map((m, i) => (i ? m : { ...m, encantadoId: 'iara', name: 'Iara' })) }, [330, 180, 300]], ['Protegida pelo Redemoinho', { isInvulnerable: true }, [330, 180, 300]]]) {
    const c = el('canvas', { width: 600, height: 360, className: 'moldura' }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', nome); $('momentos').append(el('figure', {}, c, el('figcaption', { textContent: nome })));
    paresDoConserto.push(() => { V[5].desenha(sobra, { ...q30, ...mais }, [], {}); const k = c.getContext('2d'); k.imageSmoothingEnabled = false; k.drawImage(sobra, x, y, l, l * 0.6, 0, 0, 600, 360); });
  }
  // As decisões que se resolvem olhando: as duas opções lado a lado, ampliadas
  function opcoes() {
    const M = window.MOTOR, fig = V[3].estilo.figuras, troca = (lista, de, para) => lista.map((l) => (l.c === de ? { ...l, c: para } : l)), jeito = { ...V[3].estilo.JEITO };
    const tela = (caixa, nome, desenha, fundo = C.papel['mata-atlantica']) => { const c = el('canvas', { width: 280, height: 260 }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', nome); const k = c.getContext('2d'); k.fillStyle = fundo; k.fillRect(0, 0, 280, 260); desenha(k); $(caixa).append(el('figure', {}, c, el('figcaption', { textContent: nome }))); };
    for (const [nome, cor] of [['A. Carmim', C.saci], ['B. Vermelho de hoje', '#d8321f']]) tela('op-gorro', nome, (k) => { M.figura(k, `gorro${cor}`, troca(fig.saci, C.saci, cor), 140, 130, 180, jeito); });
    for (const [nome, cor] of [['A. Papel amarelo', null], ['B. Papel jornal', C.jornal]]) tela('op-recorte', nome, (k) => { const antes = C.euDe; if (cor) C.euDe = () => cor; V[5].desenha(sobra, { ...window.CENAS.c30.quadro }, [], { ocultar: ['painel'] }); C.euDe = antes; k.imageSmoothingEnabled = false; k.drawImage(sobra, 410, 225, 140, 130, 0, 0, 280, 260); });
    for (const [nome, cor] of [['A. Verde-escuro, como na quadra', '#1f5a4a'], ['B. Escuro, como hoje', null]]) tela('op-cabelo', nome, (k) => { M.figura(k, `cabelo${cor}`, cor ? fig.iara.map((l, i) => (i === 0 ? { ...l, c: cor } : l)) : fig.iara, 140, 130, 180, jeito); });
    const hoje = [['M36 32 Q52 2 82 22 L100 46 L80 38 Q60 26 36 32 Z'], [M.circulo(60, 40, 16)], ['M45 57 L75 57 L82 92 L38 92 Z'], ['M46 60 L24 74 L28 82 L50 71 Z'], ['M74 60 L98 50 L100 58 L77 71 Z'], ['M52 90 L68 90 L67 108 L80 112 L80 117 L50 117 Z'], ['M14 106 Q28 96 40 104 M86 104 Q98 96 108 106 M22 116 Q34 110 44 116', 4]].map(([d, w]) => ({ d, c: C.tinta, w }))
      .concat([[M.circulo(54, 39, 2.6)], [M.circulo(66, 39, 2.6)], ['M53 47 Q60 53 67 47', 2.6], ['M48 24 Q62 14 78 24', 2.6], ['M50 66 L70 66 M48 76 L72 76', 2.6]].map(([d, w]) => ({ d, c: C.jornal, w, dentro: true }))); // cópia de src/components/art/figures.tsx:53-71
    tela('op-rosto', 'A. De perfil', (k) => { M.figura(k, 'perfil-clareira', V[2].estilo.figuras.saci, 140, 130, 200, { tinta: 0, beira: 0, papel: C.jornal, forca: 1 }); }, C.jornal);
    tela('op-rosto', 'B. Como está hoje', (k) => { M.figura(k, 'clareira-hoje', hoje, 140, 130, 200, { tinta: 0, beira: 0, forca: 0.6 }); }, C.jornal);
  }

  // ------------------------------------------------------------------ ganha e perde
  // Leitura: nota final do testador-gameplay (partes/nota-leitura.md), sem a pilha. Custo: partes/custo-caminhos.md
  const RESUMO = { 1: ['7 de dia, 1 em cinza.', 'nenhum.'], 2: ['11 de dia, 10 em cinza.', 'grande, risco alto. 4 ms por quadro.'], 3: ['12 de dia, 11 em cinza.', 'grande, risco médio. 4 ms por quadro.'], 4: ['11 de dia, 10 em cinza.', 'grande, o menor dos três, risco médio. 4 ms por quadro.'] };
  for (const v of [1, 2, 3, 4]) {
    const t = CAMINHOS[v], lista = (nome, itens) => el('div', {}, el('h4', { textContent: nome }), el('ul', {}, ...itens.map((s) => el('li', { textContent: s }))));
    $('balanco').append(el('div', { className: 'cartao' }, el('h3', { textContent: `${v}. ${t.nome}` }), el('div', { className: 'lista' }, lista('Ganha', t.ganha), lista('Perde', t.perde)),
      el('div', { className: 'falta' }, el('p', { innerHTML: `<b>Leitura</b>, de 12: ${RESUMO[v][0]}` }), el('p', { innerHTML: `<b>Custo</b>: ${RESUMO[v][1]}` }))));
  }

  // Primeiro o que se vê ao abrir. O resto entra aos poucos, para a página responder logo
  mostra(); mostraLado();
  const fila = [...doze, biomas, figuras, ...paresDoConserto, opcoes], anda = () => { const f = fila.shift(); if (!f) { document.documentElement.dataset.pronto = 'sim'; return; } f(); setTimeout(anda, 0); };
  setTimeout(anda, 30);
})();
