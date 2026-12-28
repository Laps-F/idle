/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/Battle.tsx
 * O que faz: a luta, no meio da clareira: onde a comitiva está, a visagem, o nome e a vida dela, o
 * caminho até o chefe (ou o tempo que resta dele), a escolha de estágio e quem luta.
 *
 * Cada parte lê da store só o que mostra. A figura só redesenha quando entra outro inimigo. A vida
 * redesenha a cada golpe. O tranco do golpe e os números que sobem mexem direto no elemento.
 *
 * Mapa:
 *   1. Luta
 *   2. Visagem em campo
 *   3. Vida
 *   4. Caminho até o chefe e tempo dele
 */

import { useRef } from 'react';

import {
  readBossTimeFraction,
  selectBossSecondsLeft,
  selectEnemyHealth,
  selectEnemyIdentity,
  selectEnemySpawnKey,
  selectStageView,
} from '../../store/selectors';
import type { StageView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatNumber } from '../../utils/format';
import { getEnemyArtName } from '../art/placeArt';
import { useOpenDoors } from '../guide/guideProgress';
import { useCombatFeed } from '../hooks/useCombatFeed';
import { Drawing } from '../ui/Drawing';
import { Figure } from '../ui/Figure';
import { LiveMeter, Meter } from '../ui/Meter';
import { AttackBars } from './AttackBars';
import { FloatingTextLayer } from './FloatingTextLayer';
import { StageControls } from './StageControls';

// =============================================================================
// =============================================================================
// L U T A

const HIT_SHAKE_CLASS = 'hit-shake';

// Em tela larga, no meio da cena, e a figura ocupa a altura que sobrar
const BATTLE_CLASS =
  'relative z-[5] mx-auto flex w-full max-w-[29rem] flex-col items-center gap-1 px-3 text-center ' +
  'lg:absolute lg:bottom-[5.5rem] lg:left-1/2 lg:top-[9.5%] lg:w-[29rem] lg:-translate-x-1/2 ' +
  'lg:px-0 lg:[[data-texto=grande]_&]:w-[25rem]';

export function Battle() {
  const stage = useGameStore(selectStageView);
  const spawnKey = useGameStore(selectEnemySpawnKey);
  const { has } = useOpenDoors();

  return (
    <section className={BATTLE_CLASS} aria-label="Arena">
      <p className="font-bold">{describeStage(stage)}</p>

      {/* A chave muda a cada inimigo novo: a figura repete a entrada de carimbo e a barra
          de vida nasce cheia, em vez de deslizar a partir da vida do inimigo anterior */}
      <EnemyBlock key={spawnKey} />
      <BossRoad stage={stage} />
      {has('estagios') && <StageControls />}
      <AttackBars />

      <FloatingTextLayer />
    </section>
  );
}

// "Mata Atlântica, estágio 14", e o mais alto quando a pessoa voltou alguns
function describeStage({ zoneName, stage, maxStage }: StageView): string {
  const highest = maxStage > stage ? ` de ${maxStage}` : '';
  return `${zoneName}, estágio ${stage}${highest}`;
}


// =============================================================================
// =============================================================================
// V I S A G E M   E M   C A M P O

// Tudo que pertence ao inimigo em campo: figura, nome e vida
function EnemyBlock() {
  return (
    <>
      <EnemyFigure />
      <EnemyHealth />
    </>
  );
}

const FIGURE_CLASS =
  'stamp-in h-52 w-auto max-w-full overflow-visible lg:h-full lg:max-h-[21rem] ' +
  '[--papel:var(--cena)] [--sobra:var(--sobra-cena)]';

// Figura e nome. Leva um tranco a cada golpe, sem redesenhar. Os talhos abrem com a vida que falta.
function EnemyFigure() {
  const enemy = useGameStore(selectEnemyIdentity);
  const wounds = useGameStore((store) => countWounds(selectEnemyHealth(store).hpFraction));
  const shakeRef = useRef<HTMLDivElement | null>(null);
  const drawing = getEnemyArtName(enemy.enemyId);

  useCombatFeed((feed) => {
    if (feed.hits.length > 0) {
      restartAnimation(shakeRef.current, HIT_SHAKE_CLASS);
    }
  });

  return (
    <>
      <div
        ref={shakeRef}
        data-talhos={wounds}
        className="flex w-full items-end justify-center lg:min-h-0 lg:flex-1"
      >
        {drawing === null ? (
          <Figure
            figureId={enemy.enemyId}
            label={enemy.name}
            paper="var(--cena)"
            className={FIGURE_CLASS}
          />
        ) : (
          <Drawing name={drawing} label={enemy.name} className={FIGURE_CLASS} />
        )}
      </div>
      <h2 className="font-display text-2xl leading-tight lg:text-3xl">{enemy.name}</h2>
    </>
  );
}

// Quantos talhos aparecem com esta vida
function countWounds(hpFraction: number): 0 | 1 | 3 | 5 {
  if (hpFraction > 0.8) {
    return 0;
  }
  if (hpFraction > 0.5) {
    return 1;
  }
  return hpFraction > 0.25 ? 3 : 5;
}

// Tira e recoloca a classe, para a animação de CSS começar de novo
function restartAnimation(element: HTMLElement | null, className: string): void {
  if (element === null) {
    return;
  }

  element.classList.remove(className);
  // Ler a largura obriga o navegador a notar que a classe saiu antes de ela voltar
  void element.offsetWidth;
  element.classList.add(className);
}


// =============================================================================
// =============================================================================
// V I D A

const HEALTH_TEXT_CLASS =
  'absolute inset-0 pr-2 text-right text-sm font-bold leading-5 text-jornal mix-blend-difference';

// A barra, com os números dentro dela. No começo do jogo, só a barra.
function EnemyHealth() {
  const health = useGameStore(selectEnemyHealth);
  const current = formatNumber(Math.ceil(health.hp));
  const { has } = useOpenDoors();

  return (
    <div className="relative w-full max-w-96">
      <Meter fraction={health.hpFraction} label="Vida do inimigo" className="h-5" />
      {has('porteira') && (
        // Papel sobre tinta e tinta sobre papel: a cor se inverte com a barra embaixo
        <p className={HEALTH_TEXT_CLASS}>
          <span className="sr-only">Vida: </span>
          {current} de {formatNumber(health.maxHp)}
        </p>
      )}
    </div>
  );
}


// =============================================================================
// =============================================================================
// C A M I N H O   A T É   O   C H E F E   E   T E M P O   D E L E

const DONE_MARK_CLASS = 'size-3 border-2 border-tinta bg-tinta';
const PENDING_MARK_CLASS = 'size-3 border-2 border-tinta bg-transparent';

// Uma marca por visagem que falta. Com o chefe em campo, o tempo que ele tem, no mesmo espaço.
function BossRoad({ stage }: { stage: StageView }) {
  const secondsLeft = useGameStore(selectBossSecondsLeft);
  const { killsInStage, killsToBoss } = stage;
  const marks = Array.from({ length: killsToBoss }, (_, index) => index < killsInStage);

  if (secondsLeft > 0) {
    return (
      <div className="flex min-h-7 w-full max-w-96 items-center gap-2">
        <LiveMeter read={readBossTimeFraction} label="Tempo do chefe" className="h-2.5 flex-1" />
        <p className="font-bold">
          <span className="font-display text-lg font-normal">{secondsLeft} s</span> para o chefe
          escapar
        </p>
      </div>
    );
  }
  return (
    <div className="flex min-h-7 items-center gap-1.5">
      {marks.map((isDone, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={isDone ? DONE_MARK_CLASS : PENDING_MARK_CLASS}
        />
      ))}
      <span className="sr-only">
        {killsInStage} de {killsToBoss} visagens até o chefe
      </span>
    </div>
  );
}
