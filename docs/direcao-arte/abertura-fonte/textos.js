/* TEXTOS da abertura. As frases são do designer-jogo, em ../01c-abertura.md. Só mude junto com ele. */
window.TEXTOS = {
  capa: 'A mata está secando, e as lendas, sumindo.', fora: 'Enquanto você esteve fora: +4,35M\u00a0Patacas.',
  escolha: 'Quem começa com você?',
  quem: {
    saci: ['Saci', 'Rápido. O golpe atravessa.', 'Num pé só, de vento e riso,\nroda, some e dá um nó.\nQuem persegue perde o siso,\nquem faz graça não anda só.', 'Redemoinho'],
    curupira: ['Curupira', 'Forte. Bate também para trás.', 'Pé virado engana o rastro\nde quem entra pra ferir.\nQuem respeita acha o lastro\ndo caminho pra sair.', 'Pés virados'],
    iara: ['Iara', 'Cura e segura o bando.', 'Canta a Iara, o rio escuta,\nprata fina vem do fundo.\nQuem não teme a água bruta\ncarrega o brilho do mundo.', 'Canto'],
    caipora: ['Caipora', 'Pula de uma visagem para outra.', 'Montada em porco-do-mato,\nconta os bichos, um a um.\nDeixe mel no pé do mato\ne não falta amparo algum.', 'Assobio'],
    boitata: ['Boitatá', 'Bate pesado e deixa queimando.', 'Cobra de fogo na campina,\nolho aceso noite afora.\nQueima só quem desatina\ne põe fogo fora de hora.', 'Rastro de fogo'],
  },
  guia: {
    luta: (n) => `${n} já está lutando. Visagem que cai deixa Patacas.`, venda: 'Já dá para comprar. Abra a Venda.', reza: (n) => `Reza forte: ${n} bate mais.`, comprou: 'Boa! Volte e veja a luta.',
    chefe: 'É o Corpo-Seco. Vença antes que ele escape.', porteira: 'A porteira abriu. A mata espera por você.', partir: 'Leve a bolsa. Ela sempre volta inteira.',
    andar: 'Ande com as setas ou W, A, S, D.', perto: 'Chegue perto. O golpe sai sozinho.', tres: 'Encostou, tira vida. Não pare de andar.', bencao: 'Escolha uma bênção. Ela vale até você voltar.',
    especial: (g) => `Aperte espaço: ${g}.`, marca: 'Ela volta em cima da marca. Saia daí.', investida: 'Risco no chão: ele vem por ali. Ande de lado sem parar.', galo: 'O galo avisa que vem coisa. Corra atrás da luz.', acordou: 'A mata acordou. Agora encostar dói mais.', volta: 'Volte quando quiser, ou aguente até o fim.', fim: 'Gaste na Venda e saia de novo.',
  },
  sabe: 'Já sabe jogar?', // pergunta uma vez, antes de sair do guia
  chama: { bau: 'Um amuleto! Vista em alguém, na Fogueira.', fogueira: 'Tem Rastro de alguém. Veja quem é.', juazeiro: 'Dá para recomeçar, com raiz mais funda.' },
};
