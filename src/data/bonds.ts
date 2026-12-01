/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/bonds.ts
 * O que faz: os números e os textos dos laços. Rastros juntados depois do pacto
 * apertam o laço com o encantado, sem teto. Desenhado em 27/11/2026 e
 * implementado em 01/12/2026 (claude/design-lacos.md, no projeto).
 *
 * Como ler:
 *   - BOND.costPerLevel: o próximo nível custa costPerLevel × nível que se quer
 *     alcançar. Total para o nível n = costPerLevel × n × (n + 1) ÷ 2
 *     (5, 15, 30, 50, 75...).
 *   - BOND.damagePerLevel: bônus pessoal, dano do próprio encantado por nível
 *     (0,05 = +5%). Vale na clareira e na expedição.
 *   - BOND_MILESTONES: os marcos. Cada um dá um título, uma quadra nova no
 *     Almanaque e um bônus de origem para toda a clareira, mesmo com o encantado
 *     fora da comitiva. O bônus de origem não soma entre marcos: vale o do último
 *     alcançado. O atributo é o da sinergia da origem (src/data/synergies.ts):
 *     vento velocidade, mata chance de achado, água Patacas, fogo dano em chefes,
 *     noite crítico.
 *   - BOND_FEMININE: encantados que usam os títulos no feminino.
 *   - BOND_VERSES: uma quadra por marco, na ordem de BOND_MILESTONES.
 *
 * Quem aplica: src/domain/bonds.ts. tests/bonds.test.ts confere que todo
 * encantado tem uma quadra por marco.
 *
 * Mapa:
 *   1. Números
 *   2. Marcos
 *   3. Quadras
 */

import type { BondMilestoneDef } from '../domain/types';

// =============================================================================
// =============================================================================
// N Ú M E R O S

export const BOND = {
  costPerLevel: 5,
  damagePerLevel: 0.05,
};


// =============================================================================
// =============================================================================
// M A R C O S

export const BOND_MILESTONES: BondMilestoneDef[] = [
  { level: 1, title: 'Conhecido', titleFeminine: 'Conhecida', originBonus: 0 },
  { level: 5, title: 'Compadre', titleFeminine: 'Comadre', originBonus: 0.03 },
  { level: 10, title: 'Parente', titleFeminine: 'Parente', originBonus: 0.06 },
  { level: 20, title: 'De casa', titleFeminine: 'De casa', originBonus: 0.1 },
];

export const BOND_FEMININE: string[] = ['iara', 'caipora'];


// =============================================================================
// =============================================================================
// Q U A D R A S

// Uma quadra por marco, na ordem de BOND_MILESTONES (Conhecido, Compadre, Parente, De casa)
export const BOND_VERSES: Record<string, string[]> = {
  saci: [
    [
      'Deixou fumo no meu banco,',
      'deu um nó no meu cordão.',
      'Quando o vento vem de flanco,',
      'já sei: é visita, irmão.',
    ].join('\n'),
    [
      'Batizou meu redemoinho',
      'com gorro e com gargalhada.',
      'Compadre de pé sozinho',
      'não me deixa na estrada.',
    ].join('\n'),
    [
      'Hoje o vento é da família,',
      'senta à mesa, rouba o pão.',
      'Quem tem Saci na mobília',
      'nunca fica em solidão.',
    ].join('\n'),
    [
      'Já não some, já não foge,',
      'tem cadeira e tem cachimbo.',
      'Se o Estio vier hoje,',
      'leva um sopro e vai pro limbo.',
    ].join('\n'),
  ],
  curupira: [
    [
      'Vi pegada ao contrário,',
      'segui firme e fui dar volta.',
      'Ele riu do meu fadário',
      'e me deu a trilha solta.',
    ].join('\n'),
    [
      'Compadre da mata escura,',
      'me ensinou a pisar leve.',
      'Quem respeita a criatura',
      'acha o rumo, e o rumo é breve.',
    ].join('\n'),
    [
      'Cabelo de fogo aceso',
      'vem sentar junto à fogueira.',
      'Já não sou caçador preso,',
      'sou parente da touceira.',
    ].join('\n'),
    [
      'Mora agora na soleira,',
      'pés pra trás, olhar pra frente.',
      'Quem guardar a mata inteira',
      'tem o Curupira rente.',
    ].join('\n'),
  ],
  iara: [
    [
      'Cantou baixo na lagoa,',
      'não me puxou para o fundo.',
      'Disse: "tua voz é boa,',
      'leva o rio pelo mundo."',
    ].join('\n'),
    [
      'Comadre das águas claras,',
      'me ensinou a esperar.',
      'Peixe vem, e as horas raras',
      'viram ouro devagar.',
    ].join('\n'),
    [
      'Penteia o cabelo verde',
      'na beira da minha pia.',
      'Parente nunca se perde:',
      'a corrente é companhia.',
    ].join('\n'),
    [
      'De casa, a moça do rio',
      'canta a seca para fora.',
      'Não há poço tão vazio',
      'que não encha na demora.',
    ].join('\n'),
  ],
  caipora: [
    [
      'Montada no caititu,',
      'cobrou fumo na porteira.',
      'Disse: "não caça o tatu',
      'e te deixo a capoeira."',
    ].join('\n'),
    [
      'Comadre dos bichos todos,',
      'assobia e a mata escuta.',
      'Me ensinou os seus modos:',
      'quem respeita não disputa.',
    ].join('\n'),
    [
      'Já divide a rede e o fumo,',
      'conta causo de onça e anta.',
      'Parente que dá o rumo',
      'e na volta ainda canta.',
    ].join('\n'),
    [
      'Mora agora no terreiro,',
      'com seus porcos e seu pito.',
      'Caçador que é desordeiro',
      'some longe com um grito.',
    ].join('\n'),
  ],
  boitata: [
    [
      'Vi a cobra de fogo à noite',
      'correr baixo no capim.',
      'Não me deu nenhum açoite,',
      'só piscou olhando pra mim.',
    ].join('\n'),
    [
      'Compadre de olhos de brasa',
      'guarda o campo da queimada.',
      'Quem põe fogo e não se atrasa',
      'acha a cobra enrolada.',
    ].join('\n'),
    [
      'Parente da lamparina,',
      'acende a noite comprida.',
      'Quando a treva se avizinha,',
      'ele vira a nossa guarida.',
    ].join('\n'),
    [
      'De casa, dorme no fogão,',
      'enrolado em cinza quente.',
      'Guarda a brasa e o coração',
      'da clareira e de toda a gente.',
    ].join('\n'),
  ],
};
