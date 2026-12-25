/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/soundCues.ts
 * O que faz: decide qual som cada acontecimento do jogo pede. Só traduz eventos em
 * nomes de som; a receita e o toque ficam em src/components/audio.
 *
 * Regras:
 *   - Expedição: quase todo evento da cena tem som (golpe, derrota, encostada,
 *     pegada, golpe especial, aviso de visagem, chefe). As viradas da mata têm
 *     quatro: o galo (rooster), a virada que chega (forestTurn), a faixa da Mula
 *     que acende (muleWarn) e a Mula que atravessa (mulePass). Os prêmios têm
 *     cinco: tocos acesos (stumpLit), toco pago (stumpPaid), tocos apagados sem
 *     uso (stumpFaded), Botija pega (botijaCaught) e Botija perdida (botijaLost).
 *   - O jeito do golpe de cada encantado (splash, bounce, ignite) não tem som: o dano
 *     dele já toca o som de golpe.
 *   - Clareira: só momentos raros (subir de nível, amuleto épico ou lendário que
 *     fica, Rebrota). Golpes da clareira ficam em silêncio, porque ela roda sozinha
 *     o tempo todo e viraria barulho.
 *   - Num mesmo tick, cada som entra uma vez só.
 *
 * Mapa:
 *   1. Nomes dos sons
 *   2. Expedição
 *   3. Clareira
 */

import type { CombatEvent, SceneEvent } from '../domain/types';

// =============================================================================
// =============================================================================
// N O M E S   D O S   S O N S

export type SoundId =
  | 'hit'
  | 'crit'
  | 'defeat'
  | 'hurt'
  | 'trail'
  | 'bond'
  | 'special'
  | 'heal'
  | 'swap'
  | 'fall'
  | 'warn'
  | 'boss'
  | 'bossDefeated'
  | 'rooster'
  | 'forestTurn'
  | 'muleWarn'
  | 'mulePass'
  | 'stumpLit'
  | 'stumpPaid'
  | 'stumpFaded'
  | 'botijaCaught'
  | 'botijaLost'
  | 'blessing'
  | 'expeditionEnd'
  | 'levelUp'
  | 'rareAmulet'
  | 'rebrota';


// =============================================================================
// =============================================================================
// E X P E D I Ç Ã O

// Som de um evento da cena, ou null para os que ficam em silêncio
function getSceneSound(event: SceneEvent): SoundId | null {
  switch (event.type) {
    case 'hit':
      return event.isCrit ? 'crit' : 'hit';
    case 'defeat':
    case 'hurt':
    case 'trail':
    case 'bond':
    case 'special':
    case 'heal':
    case 'swap':
    case 'fall':
    case 'warn':
    case 'boss':
    case 'bossDefeated':
    case 'rooster':
    case 'forestTurn':
    case 'muleWarn':
    case 'mulePass':
    case 'stumpLit':
    case 'stumpPaid':
    case 'stumpFaded':
    case 'botijaCaught':
    case 'botijaLost':
      return event.type;
    case 'splash':
    case 'bounce':
    case 'ignite':
      return null;
  }
}

/**
 * Sons dos eventos de um tick da expedição, sem repetir.
 *
 * @param events Eventos da cena no último tick.
 * @returns Lista de sons na ordem em que apareceram.
 */
export function getSceneSounds(events: readonly SceneEvent[]): SoundId[] {
  return unique(events.flatMap((event) => getSceneSound(event) ?? []));
}


// =============================================================================
// =============================================================================
// C L A R E I R A

// Som de um evento da clareira, ou null para os que ficam em silêncio
function getCombatSound(event: CombatEvent): SoundId | null {
  switch (event.type) {
    case 'levelUp':
      return 'levelUp';
    case 'amulet':
      return isRareAmulet(event) ? 'rareAmulet' : null;
    case 'rebrota':
      return 'rebrota';
    default:
      return null;
  }
}

// Amuleto épico ou lendário que ficou na bolsa (não desmanchado)
function isRareAmulet(event: Extract<CombatEvent, { type: 'amulet' }>): boolean {
  return !event.wasSalvaged && (event.rarity === 'epico' || event.rarity === 'lendario');
}

/**
 * Sons dos eventos de um tick da clareira, sem repetir.
 *
 * @param events Eventos da clareira no último tick.
 * @returns Lista de sons (vazia na maior parte dos ticks).
 */
export function getCombatSounds(events: readonly CombatEvent[]): SoundId[] {
  return unique(events.flatMap((event) => getCombatSound(event) ?? []));
}

// Tira repetidos mantendo a ordem
function unique(sounds: SoundId[]): SoundId[] {
  return [...new Set(sounds)];
}
