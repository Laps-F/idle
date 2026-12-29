/*
 * PORTAS da clareira: hoje e três saídas. A cena em volta é a do jogo, com a luta no meio.
 *   hoje      figura em tom do papel. A que chama fica em tinta
 *   papel     recorte de papel claro com contorno de tinta (ideia do designer-jogo, ../01d-mata.md, seção 5)
 *   tinta     as quatro em tinta, com papel em volta. A que chama ganha papel amarelo e placa cheia
 *   folheto   cada lugar é um folheto preso no chão, com a figura impressa
 * A placa com sombra dura vale nas três. Fechada continua sendo desenho do chão.
 */
window.PORTAS = (() => {
  const E = window.ENTALHE, L = window.LUGARES, V = window.VISAGENS, T = window.TELAS, I = E.COR.tinta, J = E.COR.jornal, AM = '#f0cf6a', NOMES = { venda: 'Venda', juazeiro: 'Juazeiro', fogueira: 'Fogueira', porteira: 'Porteira' };
  const LUGAR = { dia: '#3f7233', noite: '#36423a' }; // --lugar, de src/components/theme.ts
  const figura = (id, op) => L.lugar(id, op);
  // Papel claro: a massa vira jornal, os cortes viram tinta, e a sobra vira contorno
  // À noite o papel dela escurece: porta parada não pode brilhar mais que o inimigo (07-04)
  const PAPEL = { dia: J, noite: '#d6d3c1' };
  const claro = (id, hora) => L.lugar(id, { estado: 'tinta', hora, papel: '#C0C0C0' }).replaceAll(J, '#SOBRA').replaceAll(I, PAPEL[hora]).replaceAll('#C0C0C0', I).replaceAll('#SOBRA', I);
  // A que chama: a figura em tinta, num recorte largo de papel amarelo, com um fio de tinta por fora. É o mesmo "olhe aqui" de quem está em campo na mata
  const amarela = (id, hora) => { const s = L.lugar(id, { estado: 'tinta', hora }), sobra = [...s.matchAll(/<path d="([^"]+)" fill="#f1ead8" stroke="#f1ead8"[^>]*>/g)].map((x) => x[1]), volta = (cor, w) => sobra.map((d) => `<path d="${d}" fill="${cor}" stroke="${cor}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="2"/>`).join(''); return s.replace(/(<svg[^>]*>)/, `$1<g transform="translate(-3 2)">${volta(I, 27)}</g>${volta(AM, 19)}`).replaceAll(J, AM); };
  function porta(jeito, id, { hora, aberta = true, carimbo = null, tinta = false }) {
    if (!aberta) return id === 'venda' ? '' : `<div class="porta quieta ${id}">${figura(id, { fechado: true, hora }).replaceAll(L.tons(hora).lugar, LUGAR[hora])}</div>`;
    let f; if (jeito === 'hoje') f = tinta ? figura(id, { estado: 'tinta', hora }) : figura(id, { hora }).replaceAll(L.tons(hora).lugar, LUGAR[hora]);
    if (jeito === 'papel') f = tinta ? amarela(id, hora) : claro(id, hora);
    if (jeito === 'tinta') f = tinta ? amarela(id, hora) : figura(id, { estado: 'tinta', hora });
    if (jeito === 'folheto') f = `<span class="papel-f">${L.lugar(id, { estado: 'tinta', papel: tinta ? AM : J }).replaceAll(`fill="${J}" stroke="${J}"`, 'fill="none" stroke="none"')}</span>`;
    return `<button class="porta ${id}${tinta ? ' chama' : ''}" data-a="nada">${f}<b class="placa">${NOMES[id]}</b>${carimbo ? `<span class="carimbo">${carimbo}</span>` : ''}</button>`;
  }
  // Os quatro casos: uma chama, nenhuma chama, três com novidade e jogo novo
  const CASOS = { uma: { fogueira: ['Pacto', true] }, nenhuma: {}, tres: { fogueira: ['Pacto', true], venda: ['Gastar'], juazeiro: ['Fincar'] }, novo: { venda: ['Novo', true], so: ['venda'] } };
  function cena(jeito, hora, caso = 'uma') {
    const c = CASOS[caso], p = L.papelDe(hora), sobra = hora === 'noite' ? '#c3c4c0' : J, so = c.so, gente = caso === 'novo' ? ['saci'] : ['saci', 'caipora', 'iara'];
    return `<div class="clareira j-${jeito}" data-hora="${hora}">${L.paisagem(hora)}<div class="topo"><span class="moedas">${T.icone('pataca', 28)}<b>${caso === 'novo' ? '12' : '48,23K'}</b></span><span class="moedas menu">Menu</span></div>
      <div class="luta"><p>Mata Atlântica, estágio ${caso === 'novo' ? 1 : 14}</p><div class="bicho">${E.svg(V.capa('assombro-do-brejo', { papel: p, sobraCor: sobra, vida: 1 }), { px: 360, folga: 8 })}</div><h2>Assombro do Brejo</h2><span class="vida tintas"><i style="width:68%"></i></span><span class="passos">${Array.from({ length: 10 }, (_, i) => `<i class="${i < 6 ? 'ok' : ''}"></i>`).join('')}</span><div class="gente">${gente.map((g, i) => `<span>${T.retrato(g, 36)}<span class="vida tintas"><i style="width:${[70, 35, 88][i]}%"></i></span></span>`).join('')}</div></div>
      ${['venda', 'juazeiro', 'fogueira', 'porteira'].map((id) => porta(jeito, id, { hora, aberta: !so || so.includes(id), carimbo: c[id]?.[0], tinta: Boolean(c[id]?.[1]) })).join('')}</div>`;
  }
  return { cena, CASOS };
})();
