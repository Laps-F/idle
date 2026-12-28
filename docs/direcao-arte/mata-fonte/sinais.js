/*
 * SINAIS da mata: o que fica à vista, sem palavra. São peças soltas de papel e tinta, sem faixa por trás.
 *   1. Corpo: retrato, coração, barra e medalha do especial, embaixo à esquerda. Com duas ou três pessoas, os rostos ficam em cima, na ordem das teclas
 *   2. Cordel do tempo: o sol anda até a porteira, e a caveira marca a hora do Corpo-Seco. O número só vem quando muda
 *   3. Vida dele, no Duelo: no mesmo lugar do cordel
 *   4. Teclas: tiras translúcidas, uma por ação. Some a que foi usada, e as outras não saem do lugar
 */
window.SINAIS = (() => {
  const E = window.ENTALHE, T = window.TELAS, V = window.VISAGENS, L = window.LUGARES, O = E.ORIGEM, I = E.COR.tinta, J = E.COR.jornal, EU = '#f0cf6a', U = E.COR.urucum;
  const CORACAO = 'M60 104 C24 78 12 56 16 36 C20 16 46 12 60 34 C74 12 100 16 104 36 C108 56 96 78 60 104 Z', PARTE = 'M66 14 L46 50 L66 62 L48 116 L62 116 L80 58 L60 48 L78 14 Z';
  const coracao = (partido) => `<svg class="coracao" viewBox="0 0 120 120" aria-hidden="true"><path d="${CORACAO}" fill="${J}" stroke="${J}" stroke-width="30" stroke-linejoin="round"/><path d="${CORACAO}" fill="${I}" stroke="${I}" stroke-width="14"/><path d="${CORACAO}" fill="${U}"/>${partido ? `<path d="${PARTE}" fill="${J}"/>` : ''}</svg>`;
  // O corte de origem de cada pessoa, o mesmo do golpe dela no mapa
  const ORIGEM = { saci: [O.vento(50, 36, 50, 11, -12), O.vento(50, 54, 58, 13, -12), O.vento(52, 71, 40, 10, -12)], iara: [O.agua(50, 34, 54, 11), O.agua(50, 52, 62, 13), O.agua(50, 70, 48, 11)], caipora: [O.mata(50, 82, 62, 15, 0)], curupira: [O.mata(40, 80, 54, 12, -14), O.mata(62, 80, 54, 12, 14)], boitata: [O.fogo(50, 52, 62, 22)] };
  const DISCO = E.faceta(E.oval(50, 50, 38, 38), { passo: 10, treme: 0.8, semente: 'medalha' }), DENTES = (() => { const r = E.sorteio('dentes'), p = []; for (let i = 0; i < 28; i += 1) { const a = (i * Math.PI) / 14, z = i % 2 ? 40 : 50 + r() * 3; p.push(`${(50 + Math.cos(a) * z).toFixed(1)} ${(50 + Math.sin(a) * z).toFixed(1)}`); } return `M${p.join(' L')} Z`; })();
  // Enche de tinta de baixo para cima. Pronta: a beira ganha dentes, e o corte vira papel. Forma, e não só cor
  function medalha(id) {
    const corte = (cor) => (ORIGEM[id] ?? ORIGEM.saci).map((d) => `<path d="${d}" fill="${cor}"/>`).join('');
    return `<svg class="medalha" viewBox="-6 -6 112 112" role="img" aria-label="Golpe especial"><path class="dentes" d="${DENTES}" fill="${I}" stroke="${J}" stroke-width="5"/><path d="${DISCO}" fill="${J}" stroke="${J}" stroke-width="15"/><path d="${DISCO}" fill="${J}" stroke="${I}" stroke-width="7" transform="translate(-1 1)"/>${corte(I)}<clipPath id="cheio"><rect class="nivel" x="0" y="100" width="100" height="100"/></clipPath><g clip-path="url(#cheio)"><path d="${DISCO}" fill="${I}"/>${corte(J)}</g></svg>`;
  }
  const barra = (cls) => `<span class="vida ${cls}"><i></i></span>`, rosto = (id, papel) => T.retrato(id, 100, papel).replace(/width="100" height="100"/, '');

  // ---------------------------------------------------------------- 1. corpo
  // Os rostos nunca trocam de lugar: a ordem é a das teclas. Quem está em campo cresce ali mesmo (07-03)
  function corpo(gente, ativo) {
    const g = gente[ativo], so = gente.length === 1, vez = (p, i) => `<span class="vez${i === ativo ? ' campo' : ''}" data-i="${i}" aria-label="${p.nome}, tecla ${i + 1}"><span class="cara">${rosto(p.id, i === ativo ? EU : J)}</span><kbd>${i + 1}</kbd>${i === ativo ? '' : barra('pouca')}</span>`;
    const saude = `<div class="saude">${coracao(false)}${barra('minha')}<b class="quanto"></b></div>`;
    return `${so ? `<div class="eu" aria-label="${g.nome}"><span class="cara dela">${rosto(g.id, EU)}</span></div><div class="lado">${saude}</div>` : `<div class="lado"><div class="espera">${gente.map(vez).join('')}</div>${saude}</div>`}${medalha(g.id)}`;
  }

  // ---------------------------------------------------------------- 2. cordel do tempo. Cada marca é um minuto
  const X0 = 30, X1 = 372, em = (p) => X0 + (X1 - X0) * p, cai = (x) => 20 + 9 * Math.sin(((x - 10) / 400) * Math.PI), corda = `M6 18 ${Array.from({ length: 21 }, (_, i) => { const x = 10 + i * 20; return `L${x} ${cai(x).toFixed(1)}`; }).join(' ')}`;
  // Só a cabeça dele: o corpo sai no recorte
  let conta = 0; const cabeca = (px) => { const id = `so-cabeca-${conta += 1}`; return `<svg class="cabeca" width="${px}" height="${px}" viewBox="0 0 62 62" aria-hidden="true"><path d="M8 26 C6 10 20 2 34 4 C50 4 57 14 56 28 L58 38 L50 42 L48 54 L36 60 L26 54 L24 44 C14 42 9 36 8 26 Z" fill="${J}" stroke="${J}" stroke-width="7"/><clipPath id="${id}"><path d="M4 24 C4 6 18 -2 34 1 C54 1 60 14 59 28 L61 40 L53 44 L51 56 L36 63 L23 57 L21 46 C10 44 4 36 4 24 Z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(-53 16)">${V.mapa('corpo-seco', { papel: J, sobraCor: J })}</g></g></svg>`; };
  function cordel(noite, chefeEm = 0.8) {
    const nos = [0, 0.2, 0.4, 0.6].map((p) => `<path d="M${em(p) - 2.4} ${cai(em(p)) - 6} L${em(p) + 2.6} ${cai(em(p)) - 5} L${em(p) + 1.8} ${cai(em(p)) + 6} L${em(p) - 2} ${cai(em(p)) + 5} Z"/>`).join('');
    return `<svg class="cordel" viewBox="0 0 430 84" role="img" aria-label="Tempo da partida"><path d="${corda}" fill="none" stroke="${J}" stroke-width="7"/><path d="${corda}" fill="none" stroke="${I}" stroke-width="2.6"/><g fill="${I}" stroke="${J}" stroke-width="3" paint-order="stroke">${nos}</g>
      <svg x="384" y="0" width="44" height="38" viewBox="-8 -4 216 176" overflow="visible">${L.lugar('porteira', { estado: 'tinta', papel: '#a9d3a0' }).replace(/<\/?svg[^>]*>/g, '')}</svg>
      <g class="caveira" transform="translate(${em(chefeEm) - 17} ${cai(em(chefeEm)) - 1})">${cabeca(34)}</g>
      <g class="sol"><circle r="16.5" fill="${J}"/><svg x="-15" y="-15" width="30" height="30" viewBox="0 0 120 120">${E.prova(T.ICONES[noite ? 'lua' : 'sol'], { papel: J, jeito: { sobra: null } })}</svg></g></svg><p class="agora" role="status"></p>`;
  }
  const sol = (raiz, p) => { const x = em(Math.min(1, p)); raiz.querySelector('.sol')?.setAttribute('transform', `translate(${x.toFixed(1)} ${cai(x).toFixed(1)})`); };

  // ---------------------------------------------------------------- 3. vida dele
  const chefe = () => `<div class="dele">${cabeca(52)}<div><span class="vida ossos"><i></i><u></u></span><span class="dez">${'<i></i>'.repeat(6)}<b></b></span></div></div>`;

  // ---------------------------------------------------------------- 4. teclas
  const TECLAS = { anda: ['Andar', '<span class="cruz"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><svg class="setas" viewBox="0 0 60 60" role="img" aria-label="ou setas"><path d="M30 2 L41 17 L19 17 Z M30 58 L41 43 L19 43 Z M2 30 L17 19 L17 41 Z M58 30 L43 19 L43 41 Z"/></svg></span>'], especial: ['Golpe especial', '<kbd class="larga">Espaço</kbd>'], detalhes: ['Detalhes', '<kbd>P</kbd>'], troca: (n) => ['Trocar', Array.from({ length: n }, (_, i) => `<kbd>${i + 1}</kbd>`).join('')] };
  const tira = (id, n = 1) => { const [nome, k] = typeof TECLAS[id] === 'function' ? TECLAS[id](n) : TECLAS[id]; return `<div class="tira" data-tira="${id}"><span>${nome}</span><span class="ks">${k}</span></div>`; };
  const saco = (n) => `${T.icone('saco', 30)}<b>${n}</b>`;
  return { corpo, cordel, sol, chefe, cabeca, medalha, tira, saco, coracao, rosto, barra, TECLAS };
})();
