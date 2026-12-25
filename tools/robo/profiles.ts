/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/profiles.ts
 * O que faz: os perfis do robô de testes. Cada perfil joga de um jeito, para
 * a calibragem não ficar presa a um estilo só:
 *
 *   cauteloso: fica longe das visagens, troca cedo, só busca pegada com o
 *     caminho limpo e sai pela passagem quando sobra um só, quase caindo.
 *   agressivo: fica perto para bater mais, gasta os golpes especiais assim que
 *     há alvo, troca tarde e nunca sai antes do fim.
 *   objetivos: prioriza as pegadas (Rastros e laços), aceita mais risco por
 *     elas e troca para quem tem menos laço antes de pegar pegada de laço. Da
 *     Promessa 1 em diante, larga as pegadas e vai atrás do Corpo-Seco quando ele
 *     chega, porque vencer o chefe é o que cumpre a Promessa (decidido em
 *     04/12/2026, claude/design-promessas.md, Etapa 3). Desde a Fatia 5
 *     (07/12/2026), nessas Promessas também gasta no chefe os golpes que tiram
 *     vida, chega mais perto dele e prefere bênçãos de dano (mantendo as de
 *     defesa e o Chamado do rastro logo depois), porque sem dano não o derruba.
 *
 * Só dados: as regras ficam em tools/robo/brain.ts.
 *
 * Mapa:
 *   1. Tipos
 *   2. Perfis
 */

import type { SteeringWeights } from './steering';

// =============================================================================
// =============================================================================
// T I P O S

export type ProfileId = 'cauteloso' | 'agressivo' | 'objetivos';

// Ir atrás do Corpo-Seco quando ele está no mapa
export interface BossChase {
  fromPromise: number; // a partir de qual Promessa o perfil caça o chefe
  overFootprints: boolean; // com o chefe no mapa, deixa as pegadas para depois
  // Com o chefe no mapa, solta os golpes que tiram vida sempre que prontos e com alvo, como
  // spendSpecialsFreely (Fatia 5, para o objetivos vencer o chefe sem ser o agressivo)
  spendSpecials: boolean;
  huntDistance: number | null; // distância que quer do chefe; null: a huntDistance do perfil
  // Bênçãos preferidas nas Promessas em que caça o chefe (null: as de sempre). O chefe pede
  // dano: sem isso, o objetivos chega ao fim de pé e não derruba o Corpo-Seco (Fatia 5).
  blessingPreference: string[] | null;
}

export interface BotProfile {
  id: ProfileId;
  description: string;
  steering: SteeringWeights;
  huntDistance: number; // distância que quer da visagem mais perto ao caçar (alcance: 4)
  huntWeight: number; // vontade de ir atrás das visagens
  footprintWeight: number; // vontade de ir até a pegada
  footprintMaxCrowd: number; // visagens perto da pegada (até 2,5 ladrilhos) que ainda aceita
  footprintMinHp: number; // vida mínima (0 a 1) de quem está em campo para buscar pegada
  prizeWeight: number; // vontade de ir ao toco e à Botija da virada da mata
  prizeMaxCrowd: number; // visagens perto do prêmio (até 2,5 ladrilhos) que ainda aceita
  prizeMinHp: number; // abaixo desta vida larga o prêmio, menos o toco de cura
  stumpHealHp: number; // abaixo desta vida vai ao toco de cura; acima, ao de bênção
  swapHp: number; // troca quem está em campo abaixo desta vida (0 a 1)
  crowdForSpecial: number; // visagens a até 2,5 ladrilhos que já valem o golpe defensivo
  spendSpecialsFreely: boolean; // solta golpe que tira vida sempre que pronto e com alvo
  healBelow: number; // golpe de cura abaixo desta vida (0 a 1)
  leaveHp: number | null; // sai quando só sobra um de pé com vida abaixo disto; null: nunca
  bondSwap: boolean; // troca para quem tem menos laço antes de pegar pegada de laço
  bossChase: BossChase | null; // quando caça o Corpo-Seco; null: trata como outra visagem
  blessingPreference: string[]; // ordem de preferência das bênçãos (as de fora vão para o fim)
}


// =============================================================================
// =============================================================================
// P E R F I S

export const BOT_PROFILES: Record<ProfileId, BotProfile> = {
  cauteloso: {
    id: 'cauteloso',
    description: 'Sobrevivência: distância, troca cedo e sai se for cair.',
    steering: { danger: 14, hurtCaution: 2, openness: 0.25 },
    huntDistance: 3.4,
    huntWeight: 0.6,
    footprintWeight: 0.8,
    footprintMaxCrowd: 1,
    footprintMinHp: 0.5,
    prizeWeight: 1,
    prizeMaxCrowd: 2,
    prizeMinHp: 0.35,
    stumpHealHp: 0.75,
    swapHp: 0.5,
    crowdForSpecial: 2,
    spendSpecialsFreely: false,
    healBelow: 0.7,
    leaveHp: 0.25,
    bondSwap: false,
    bossChase: null,
    blessingPreference: [
      'corpo-fechado',
      'agua-benta',
      'paciencia-de-santo',
      'voz-do-rio',
      'pes-bem-virados',
      'gorro-encantado',
      'montada-no-caititu',
      'pe-ligeiro',
      'mao-benta',
      'vento-a-favor',
      'dois-caminhos',
      'olho-comprido',
      'olhos-de-brasa',
      'chamado-do-rastro',
    ],
  },
  agressivo: {
    id: 'agressivo',
    description: 'Dano: perto das visagens, golpes no talo, troca tarde, nunca sai.',
    steering: { danger: 7, hurtCaution: 1, openness: 0.15 },
    huntDistance: 2.3,
    huntWeight: 1,
    footprintWeight: 0.5,
    footprintMaxCrowd: 2,
    footprintMinHp: 0.4,
    prizeWeight: 1.2,
    prizeMaxCrowd: 4,
    prizeMinHp: 0.25,
    stumpHealHp: 0.5,
    swapHp: 0.3,
    crowdForSpecial: 3,
    spendSpecialsFreely: true,
    healBelow: 0.6,
    leaveHp: null,
    bondSwap: false,
    bossChase: {
      fromPromise: 0,
      overFootprints: false,
      spendSpecials: true,
      huntDistance: null,
      blessingPreference: null,
    },
    blessingPreference: [
      'dois-caminhos',
      'mao-benta',
      'vento-a-favor',
      'olho-comprido',
      'olhos-de-brasa',
      'gorro-encantado',
      'paciencia-de-santo',
      'agua-benta',
      'corpo-fechado',
      'pes-bem-virados',
      'montada-no-caititu',
      'voz-do-rio',
      'pe-ligeiro',
      'chamado-do-rastro',
    ],
  },
  objetivos: {
    id: 'objetivos',
    description: 'Pegadas: busca Rastros e laços primeiro, aceita mais risco por eles.',
    steering: { danger: 10, hurtCaution: 1.5, openness: 0.2 },
    huntDistance: 3,
    huntWeight: 0.5,
    footprintWeight: 1.3,
    footprintMaxCrowd: 3,
    footprintMinHp: 0.3,
    prizeWeight: 1.2,
    prizeMaxCrowd: 3,
    prizeMinHp: 0.3,
    stumpHealHp: 0.65,
    swapHp: 0.4,
    crowdForSpecial: 2,
    spendSpecialsFreely: false,
    healBelow: 0.65,
    leaveHp: null,
    bondSwap: true,
    bossChase: {
      fromPromise: 1,
      overFootprints: true,
      spendSpecials: true,
      huntDistance: 2.3,
      blessingPreference: [
        'mao-benta',
        'dois-caminhos',
        'vento-a-favor',
        'corpo-fechado',
        'agua-benta',
        'chamado-do-rastro',
        'gorro-encantado',
        'olho-comprido',
        'paciencia-de-santo',
        'pe-ligeiro',
        'montada-no-caititu',
        'pes-bem-virados',
        'voz-do-rio',
        'olhos-de-brasa',
      ],
    },
    blessingPreference: [
      'chamado-do-rastro',
      'pe-ligeiro',
      'montada-no-caititu',
      'corpo-fechado',
      'agua-benta',
      'dois-caminhos',
      'mao-benta',
      'vento-a-favor',
      'paciencia-de-santo',
      'pes-bem-virados',
      'gorro-encantado',
      'voz-do-rio',
      'olho-comprido',
      'olhos-de-brasa',
    ],
  },
};

export const PROFILE_IDS = Object.keys(BOT_PROFILES) as ProfileId[];

// O perfil com este id, ou null se não existir
export function findProfile(id: string): BotProfile | null {
  return PROFILE_IDS.includes(id as ProfileId) ? BOT_PROFILES[id as ProfileId] : null;
}
