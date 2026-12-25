/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/data/attacks.ts
 * O que faz: o jeito do golpe comum de cada encantado na expedição (docs/expedicao-variada.md,
 * parte 4). O golpe continua automático. Quem aplica é src/domain/expeditionAttacks.ts. A
 * clareira não usa nada daqui.
 *
 * Como ler:
 *   - O alvo leva sempre o golpe inteiro. extraShare é quanto de um golpe vale o que o jeito
 *     acerta a mais: cada visagem atravessada, espirrada ou alcançada pelo pulo, o projétil de
 *     trás e a queimadura inteira.
 *   - Distâncias em ladrilhos, a partir do alvo; tempos em segundos.
 *   - name e description aparecem na tela (aba Comitiva e painel do mapa).
 *
 * Calibrado em 24/12/2026 (docs/calibragem-v8.md): o extra foi de 0,4 para 0,6, porque quem bate
 * devagar (Curupira) derrubava de 3 a 5 vezes menos que o Saci. Acima de 0,6 ele deixa de ser
 * extra. O Saci, que já derrubava mais que todos, passou de 2 atravessadas para 1.
 *
 * Encantado sem entrada aqui bate com o golpe simples. Todo encantado do jogo tem a sua
 * (tests/attacks.test.ts).
 *
 * Mapa:
 *   1. Jeitos do golpe
 */

import type { AttacksConfig } from '../domain/types';

// =============================================================================
// =============================================================================
// J E I T O S   D O   G O L P E

export const ATTACKS: AttacksConfig = {
  extraShare: 0.6,

  styles: [
    {
      encantadoId: 'saci',
      name: 'Pé de vento',
      description: 'Atravessa a primeira visagem e acerta mais uma atrás dela, mais fraco.',
      effect: { kind: 'pierce', extraTargets: 1 },
    },
    {
      encantadoId: 'curupira',
      name: 'Passo ao contrário',
      description: 'A cada golpe sai outro, mais fraco, para trás de quem anda.',
      effect: { kind: 'back' },
    },
    {
      encantadoId: 'iara',
      name: 'Respingo',
      description:
        'Espirra em quem está colado no alvo, mais fraco, e deixa todos lentos por um instante.',
      effect: { kind: 'splash', radius: 1.2, slowSeconds: 0.8, slowMultiplier: 0.7 },
    },
    {
      encantadoId: 'caipora',
      name: 'Salto do caititu',
      description: 'Depois do alvo, pula para a visagem mais perto dele, mais fraco.',
      effect: { kind: 'bounce', range: 3 },
    },
    {
      encantadoId: 'boitata',
      name: 'Fogo que fica',
      description: 'O alvo continua queimando por 2 segundos depois do golpe.',
      effect: { kind: 'burn', seconds: 2 },
    },
  ],
};
