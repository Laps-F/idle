/*
 * CORES da comparação. Toda cor tem código e função. Quem desenha lê daqui.
 *
 * Do GDD (src/index.css:28-38 e src/components/theme.ts:34-44), sem mudar o código:
 *   tinta   #1b1612  contorno, corte escuro, texto, barra de vida das visagens
 *   jornal  #f1ead8  beira de papel em volta das figuras, calço, texto claro, o que voa é meu
 *   pardo   #c9b48c  página
 *   urucum  #b3301a  SÓ o que machuca e a vida da comitiva
 *   anil    #2c3e6b  noite, laço e barra de recarga
 *   papel   uma cor por bioma. À noite: 62% dela e 38% de anil
 *
 * Propostas desta comparação (uma por criatura, versões 3 e 4). Nenhuma sai da pele:
 *   saci      #a3284e  carmim do gorro         curupira  #e2741c  laranja do cabelo
 *   iara      #1d8a8c  verde-água da cauda     caipora   #4c8a2c  verde das folhas
 *   boitata   #f3c53c  amarelo do fogo         neblina   #e4ecf0  branco de névoa
 *   vulto     #7a5cb4  roxo                    assombro  #e2ad68  barro claro (18 de claridade acima do Vulto)
 *   pelo      #7b5230  corpo da Mula           caititu   #6d5341  o porco-do-mato da Caipora, só na versão 4
 *   corpoSeco #ead9ab  palha de osso seco      mula      #b3301a  o fogo dela é urucum: ela machuca
 *   agua      #3f7196  água, de dia            aguaNoite #2f5078  água, à noite
 *   lama      #5d4a30  poça                    folha     #3f7a3a  cura
 *   eu        #f0cf6a  o recorte e o prato de quem está em campo: o papel do Cerrado. No Cerrado ele sumiria:
 *             vira rosa da Caatinga #f2a98e na 3, azul do Pantanal #9fcbe2 na 2 e verde #3f7a3a na 4
 * Tons de pele das versões 3 e 4: os mesmos do jogo de hoje (creatureShapes.ts), sem clarear.
 * REGRA: figura humana nunca vai em preto chapado com boca clara. Na versão 2, de uma tinta só, o rosto é de perfil, com
 * olho pequeno e sem boca.
 */
window.CORES = (() => {
  const c = {
    tinta: '#1b1612', jornal: '#f1ead8', pardo: '#c9b48c', urucum: '#b3301a', anil: '#2c3e6b',
    papel: {
      'mata-atlantica': '#a9d3a0', cerrado: '#f0cf6a', caatinga: '#f2a98e',
      pantanal: '#9fcbe2', amazonia: '#7fbf92', pampa: '#cdbbe3',
    },
    saci: '#a3284e', curupira: '#e2741c', iara: '#1d8a8c', caipora: '#4c8a2c', boitata: '#f3c53c',
    neblina: '#e4ecf0', vulto: '#7a5cb4', assombro: '#e2ad68', corpoSeco: '#ead9ab',
    pelo: '#7b5230', agua: '#3f7196', aguaNoite: '#2f5078', lama: '#5d4a30', folha: '#3f7a3a',
    pele: { saci: '#7a4c2c', curupira: '#b87443', iara: '#a9693d', caipora: '#a3622f' },
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (v) => '#' + v.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
  // Mistura a com b. parte: quanto fica de a, de 0 a 1
  const mistura = (a, b, parte) => { const [u, v] = [rgb(a), rgb(b)]; return hex(u.map((n, i) => n * parte + v[i] * (1 - parte))); };
  const luz = (h) => { const [r, g, b] = rgb(h).map((n) => { const x = n / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  // Contraste da WCAG 2, de 1 a 21
  const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // O mesmo matiz do papel, em outra claridade (de 0 a 1) e com mais ou menos cor. A cor tem teto: sem ele, a mata da
  // Caatinga vira laranja aceso e briga com o urucum do perigo
  function tom(h, claridade, cor = 1) {
    const [r, g, b] = rgb(h).map((n) => n / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    const s = Math.min(0.4, (d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))) * cor);
    const m = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const f = (n) => { const k = (n + m * 2) % 12; return claridade - s * Math.min(claridade, 1 - claridade) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return hex([f(0) * 255, f(8) * 255, f(4) * 255]);
  }
  const papel = (bioma = 'mata-atlantica', hora = 'dia') => (hora === 'noite' ? mistura(c.papel[bioma], c.anil, 0.62) : c.papel[bioma]);
  // Tinta rala: a mesma tinta sobre o papel, mais fraca, só para o miolo do cenário. Contraste de 1,85 com o papel
  function rala(papelBase, alvo = 1.85) { let parte = 1; while (parte > 0 && contraste(mistura(papelBase, c.tinta, parte), papelBase) < alvo) parte -= 0.01; return mistura(papelBase, c.tinta, parte); }
  // Escurece uma cor com tinta até ela contrastar com o papel. Se já contrasta, não muda
  function escurece(cor, papelBase, alvo) { let parte = 1; while (parte > 0 && contraste(mistura(cor, c.tinta, parte), papelBase) < alvo) parte -= 0.01; return mistura(cor, c.tinta, parte); }
  const eu = (bioma) => c.papel[bioma === 'cerrado' ? 'caatinga' : 'cerrado'];
  return { ...c, papelDe: papel, euDe: eu, rala, escurece, mistura, contraste, tom, luz };
})();
