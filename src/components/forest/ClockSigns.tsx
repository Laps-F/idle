/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/ClockSigns.tsx
 * O que faz: o alto da mata. Na partida, um cordel esticado: o sol anda até a porteira, cada nó é
 * um minuto e a caveira está pendurada na hora em que o Corpo-Seco chega. Um número só aparece no
 * minuto cheio, no fim e quando ele está chegando. No Duelo, o mesmo lugar é da vida dele, com um
 * bloco para cada 10 segundos até ele ir embora.
 *
 * Mapa:
 *   1. Alto
 *   2. Cordel do tempo
 *   3. Vida do Corpo-Seco
 */

import { DUEL_BLOCK_SECONDS, readBossLife, readElapsedShare } from '../../store/signSelectors';
import type { DuelSignView, ForestSignsView, TimeSignView } from '../../store/signSelectors';
import { getDrawing } from '../art/placeArt';
import { useStoreMeter } from '../hooks/useStoreMeter';
import { useStoreRead } from '../hooks/useStoreRead';
import { Drawing } from '../ui/Drawing';

// =============================================================================
// =============================================================================
// A L T O

export function ClockSigns({ clock }: { clock: ForestSignsView['clock'] }) {
  return (
    <div className="mata-alto" data-abre-caminho data-peca>
      {clock.stage === 'duel' ? <BossLife clock={clock} /> : <TimeString clock={clock} />}
    </div>
  );
}


// =============================================================================
// =============================================================================
// C O R D E L   D O   T E M P O

const START_X = 30; // onde o sol começa e acaba, na prancha de 430 por 84
const END_X = 372;
const MINUTE_KNOTS = [0, 0.2, 0.4, 0.6, 0.8];

const getX = (share: number): number => START_X + (END_X - START_X) * share;
const getY = (x: number): number => 20 + 9 * Math.sin(((x - 10) / 400) * Math.PI); // a barriga dele

const STRING_PATH = `M6 18 ${Array.from({ length: 21 }, (_, index) => {
  const x = 10 + index * 20;
  return `L${x} ${getY(x).toFixed(1)}`;
}).join(' ')}`;

const moveSun = (node: SVGGElement, share: number): void => {
  const x = getX(share);
  node.setAttribute('transform', `translate(${x.toFixed(1)} ${getY(x).toFixed(1)})`);
};

function TimeString({ clock }: { clock: TimeSignView }) {
  const sunRef = useStoreRead(readElapsedShare, moveSun);
  const { bossShare, bossSeconds } = clock;

  return (
    <>
      <svg className="mata-cordel" viewBox="0 0 430 84" role="img" aria-label="Tempo da partida">
        <path d={STRING_PATH} fill="none" stroke="var(--color-jornal)" strokeWidth="7" />
        <path d={STRING_PATH} fill="none" stroke="currentColor" strokeWidth="2.6" />
        {MINUTE_KNOTS.map((share) => (
          <path
            key={share}
            d="M-2.4 -6 L2.6 -5 L1.8 6 L-2 5 Z"
            transform={`translate(${getX(share)} ${getY(getX(share))})`}
            fill="currentColor"
            stroke="var(--color-jornal)"
            strokeWidth="3"
            paintOrder="stroke"
          />
        ))}
        <NestedDrawing name="lugar-porteira" x={384} y={0} width={44} height={38} />
        {bossShare !== null && (
          <g transform={`translate(${getX(bossShare) - 17} ${getY(getX(bossShare)) - 1})`}>
            <g className={`mata-caveira ${bossSeconds === null ? '' : 'mata-caveira-perto'}`}>
              <NestedDrawing name="cabeca-corpo-seco" x={0} y={0} width={34} height={34} />
            </g>
          </g>
        )}
        <g ref={sunRef}>
          <circle r="16.5" fill="var(--color-jornal)" />
          <NestedDrawing name="icone-sol" x={-15} y={-15} width={30} height={30} />
        </g>
      </svg>
      <TimeNumber clock={clock} />
    </>
  );
}

interface NestedDrawingProps {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

// Um desenho de src/components/art/places dentro de outro
function NestedDrawing({ name, ...box }: NestedDrawingProps) {
  const art = getDrawing(name);
  return art === null ? null : (
    <svg
      {...box}
      viewBox={art.viewBox}
      overflow="visible"
      className="[--sobra:var(--color-jornal)]"
      dangerouslySetInnerHTML={{ __html: art.inside }}
    />
  );
}

// Um número por vez: o Corpo-Seco, o fim da partida ou o minuto cheio
function TimeNumber({ clock: { bossSeconds, secondsLeft, minutesLeft } }: { clock: TimeSignView }) {
  if (bossSeconds !== null) {
    return (
      <p className="mata-numero mata-hora mata-hora-chefe mata-carimba">
        <span className="sr-only">Corpo-Seco chega em </span>
        {bossSeconds}
      </p>
    );
  }
  const text = secondsLeft !== null ? `${secondsLeft} s` : `${minutesLeft}min`;
  return secondsLeft === null && minutesLeft === null ? null : (
    <p className="mata-numero mata-hora mata-carimba">
      <span className="sr-only">Faltam </span>
      {text}
    </p>
  );
}


// =============================================================================
// =============================================================================
// V I D A   D O   C O R P O - S E C O

const DUEL_BLOCKS = 60 / DUEL_BLOCK_SECONDS;

// A vida dele é de tinta. O vermelho é só da vida de quem joga.
function BossLife({ clock: { blocksLeft, secondsLeft } }: { clock: DuelSignView }) {
  const fillRef = useStoreMeter(readBossLife);

  return (
    <div className="mata-dele">
      <Drawing name="cabeca-corpo-seco" className="mata-cabeca" />
      <div>
        <div className="mata-barra mata-ossos" role="img" aria-label="Vida do Corpo-Seco">
          <div ref={fillRef} className="meter-fill bg-tinta" />
          <span className="mata-metade" />
        </div>
        <div className="mata-blocos">
          {Array.from({ length: DUEL_BLOCKS }, (_, index) => (
            <i key={index} className={index < blocksLeft ? 'cheio' : ''} aria-hidden="true" />
          ))}
          {secondsLeft !== null && (
            <b className="mata-numero text-[1.7em] font-normal">
              <span className="sr-only">Ele vai embora em </span>
              {secondsLeft}
            </b>
          )}
        </div>
      </div>
    </div>
  );
}
