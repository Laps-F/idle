/*
 * COMBINAÇÃO RECOMENDADA: as figuras, o perigo e o painel da versão 3 sobre o cenário da versão 4.
 * Troca chão, trilha, mata, água e lama. Precisa de estilo-3.js e estilo-4.js antes.
 *
 * Dois ajustes que a versão 4 não tem, para a parede ser mais firme que a lama:
 *   mata e água: beira no tom mais escuro da própria cor, com contraste de 7 contra o papel. À noite, a massa também
 *                escurece até 3,3, porque beira escura em mata escura não aparece. Nada disso é tinta preta.
 *   lama:        meio transparente e com a beira interrompida. Linha inteira é parede, linha aberta deixa passar.
 */
(() => {
  const M = window.MOTOR, C = window.CORES, tres = window.VERSOES[3].estilo, quatro = window.VERSOES[4].estilo;
  function paleta(bioma, hora) {
    const p = quatro.paleta(bioma, hora), massa = (cor, alvo) => (p.noite ? C.escurece(cor, p.papel, alvo) : cor);
    return { ...p, eu: C.euDe(bioma), mata: massa(p.mata, 4), copa: massa(p.copa, 3.3), veio: massa(p.veio, 2.2), agua: massa(p.agua, 3.3), onda: massa(p.onda, 2.2),
      beiraMata: C.escurece(p.mata, p.papel, p.noite ? 4.8 : 7.4), fundo: C.escurece(p.fundo, p.papel, p.noite ? 4.8 : 6.4), lama: C.mistura(C.lama, p.papel, 0.55) };
  }
  M.registra('3+4', { ...tres, id: '34', titulo: 'Cor chapada no cenário leve', paleta, chao: quatro.chao, cenario: quatro.cenario, lama: quatro.lama });
})();
