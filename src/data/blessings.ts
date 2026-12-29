/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/blessings.ts
 * O que faz: as bênçãos da expedição. A cada tantas visagens derrotadas, a
 * partida para e a pessoa escolhe 1 entre algumas bênçãos sorteadas. Valem até
 * o fim da partida. Decidido em 01/12/2026 (claude/design-bencaos.md, no
 * projeto).
 *
 * Dois tipos:
 *   - Da comitiva (encantadoId null): valem para quem estiver em campo, passam
 *     pela troca e pela queda.
 *   - De encantado: fortalecem o golpe especial do dono, que é sempre o mesmo.
 *     Só aparecem se o dono saiu e está de pé, e no máximo uma por escolha.
 *
 * Como ler:
 *   - weight: chance de aparecer no sorteio, perto das outras. 0 nunca aparece.
 *   - maxStacks: quantas vezes dá para pegar na mesma partida. Mão benta e Vento a favor param em
 *     3, e Dois caminhos, em 1 (24/12/2026): com o jeito do golpe de cada encantado
 *     (src/data/attacks.ts), mais que isso virava bola de neve.
 *   - modifiers: o que muda a cada vez, com os nomes de RunModifiers
 *     (src/domain/types.ts). Multiplicadores (1 é normal) multiplicam a cada vez:
 *       attackDamage     dano do golpe comum (1,2 = +20%)
 *       attackSpeed      velocidade do golpe comum (1,15 = 15% mais rápido)
 *       attackRange      alcance do golpe comum, mira e distância do projétil
 *       playerSpeed      velocidade da personagem
 *       damageTaken      dano de cada encostada (0,85 = 15% menos)
 *       specialCooldown  recarga dos golpes especiais (0,85 = 15% mais rápido)
 *       pickupRange      distância para pegar pegadas
 *     Somas (0 é normal) somam a cada vez:
 *       extraProjectiles projéteis a mais no golpe comum
 *       healOnKill       fração da vida máxima curada por visagem derrotada
 *   - specialPower e specialCooldown: só nas de encantado. A cada vez, o golpe do
 *     dono fica specialPower vezes mais forte (dano, alcance, duração e cura) e a
 *     recarga dele vira specialCooldown vezes a de antes.
 *   - cardText: a frase curta da carta. O número grande embaixo dela não se escreve: sai do efeito
 *     (src/store/blessingSelectors.ts), para nunca discordar da regra.
 *   - description: a frase dos detalhes. {n} é o mesmo número, e {volta}, quanto a recarga do dono
 *     encurta. Textos aprovados pelo CEO em 28/12/2026.
 *   - needsFootprints: só aparece se ainda houver pegada a pegar na partida.
 *
 * O ritmo (quantas visagens por bênção) e quantas opções aparecem ficam em
 * src/data/balance.ts, no bloco "Expedições: bênçãos". Quem aplica é
 * src/domain/expeditionBlessings.ts. Para criar uma bênção nova, basta
 * acrescentar aqui; tests/data.test.ts confere ids, donos e números.
 *
 * Mapa:
 *   1. Bênçãos da comitiva
 *   2. Bênçãos de encantado
 *   3. Lista completa
 */

import type { BlessingDef } from '../domain/types';

// =============================================================================
// =============================================================================
// B Ê N Ç Ã O S   D A   C O M I T I V A

// Valores comuns às bênçãos da comitiva: não mexem no golpe de ninguém em particular
const TEAM_DEFAULTS = {
  encantadoId: null,
  weight: 10,
  specialPower: 1,
  specialCooldown: 1,
  needsFootprints: false,
} as const;

const TEAM_BLESSINGS: BlessingDef[] = [
  {
    ...TEAM_DEFAULTS,
    id: 'mao-benta',
    name: 'Mão benta',
    cardText: 'Golpe mais forte',
    description: 'O golpe comum bate {n} mais forte.',
    maxStacks: 3,
    modifiers: { attackDamage: 1.2 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'vento-a-favor',
    name: 'Vento a favor',
    cardText: 'Golpe mais rápido',
    description: 'O golpe comum sai {n} mais rápido.',
    maxStacks: 3,
    modifiers: { attackSpeed: 1.15 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'olho-comprido',
    name: 'Olho comprido',
    cardText: 'Golpe mais longe',
    description: 'O golpe comum vai {n} mais longe.',
    maxStacks: 3,
    modifiers: { attackRange: 1.2 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'dois-caminhos',
    name: 'Dois caminhos',
    cardText: 'Acerta mais uma visagem',
    description: 'O golpe comum acerta mais uma visagem.',
    maxStacks: 1,
    modifiers: { extraProjectiles: 1 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'corpo-fechado',
    name: 'Corpo fechado',
    cardText: 'Encostada dói menos',
    description: 'Encostada tira {n} menos vida.',
    maxStacks: 3,
    modifiers: { damageTaken: 0.85 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'agua-benta',
    name: 'Água benta',
    cardText: 'Cura a cada visagem',
    description: 'Cada visagem vencida cura {n} da vida.',
    maxStacks: 3,
    modifiers: { healOnKill: 0.02 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'pe-ligeiro',
    name: 'Pé ligeiro',
    cardText: 'Anda mais rápido',
    description: 'Quem está em campo anda {n} mais rápido.',
    maxStacks: 3,
    modifiers: { playerSpeed: 1.1 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'paciencia-de-santo',
    name: 'Paciência de santo',
    cardText: 'Especial volta antes',
    description: 'Todo especial volta {n} mais rápido.',
    maxStacks: 3,
    modifiers: { specialCooldown: 0.85 },
  },
  {
    ...TEAM_DEFAULTS,
    id: 'chamado-do-rastro',
    name: 'Chamado do rastro',
    cardText: 'Pega pegada de longe',
    description: 'A pegada vem de {n} mais longe.',
    maxStacks: 1,
    modifiers: { pickupRange: 3 },
    needsFootprints: true,
  },
];


// =============================================================================
// =============================================================================
// B Ê N Ç Ã O S   D E   E N C A N T A D O

// Valores comuns às bênçãos de encantado: o golpe do dono 40% mais forte e 15% mais rápido
const PERSONAL_DEFAULTS = {
  weight: 6,
  maxStacks: 2,
  modifiers: {},
  specialPower: 1.4,
  specialCooldown: 0.85,
  needsFootprints: false,
} as const;

const PERSONAL_BLESSINGS: BlessingDef[] = [
  {
    ...PERSONAL_DEFAULTS,
    id: 'gorro-encantado',
    name: 'Gorro encantado',
    cardText: 'Redemoinho maior',
    description: 'Redemoinho {n} maior. Volta {volta} mais rápido.',
    encantadoId: 'saci',
  },
  {
    ...PERSONAL_DEFAULTS,
    id: 'pes-bem-virados',
    name: 'Pés bem virados',
    cardText: 'Pés virados duram mais',
    description: 'Pés virados {n} maiores. Voltam {volta} mais rápido.',
    encantadoId: 'curupira',
    // 25/12/2026: 2 -> 1. Com duas, o golpe durava mais que a recarga, e quase nenhuma visagem por
    // perto voltava a perseguir: o fim da partida perdia a pressão.
    maxStacks: 1,
  },
  {
    ...PERSONAL_DEFAULTS,
    id: 'voz-do-rio',
    name: 'Voz do rio',
    cardText: 'Canto cura mais',
    description: 'O Canto cura {n} a mais. Volta {volta} mais rápido.',
    encantadoId: 'iara',
  },
  {
    ...PERSONAL_DEFAULTS,
    id: 'montada-no-caititu',
    name: 'Montada no caititu',
    cardText: 'Assobio mais longe',
    description: 'Assobio {n} maior. Volta {volta} mais rápido.',
    encantadoId: 'caipora',
  },
  {
    ...PERSONAL_DEFAULTS,
    id: 'olhos-de-brasa',
    name: 'Olhos de brasa',
    cardText: 'Rastro de fogo mais forte',
    description: 'Rastro de fogo {n} mais forte. Volta {volta} mais rápido.',
    encantadoId: 'boitata',
  },
];


// =============================================================================
// =============================================================================
// L I S T A   C O M P L E T A

export const BLESSINGS: BlessingDef[] = [...TEAM_BLESSINGS, ...PERSONAL_BLESSINGS];
