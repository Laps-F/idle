/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/BodySigns.tsx
 * O que faz: o canto de baixo, à esquerda, da mata: o rosto de quem está em campo, a vida e o golpe
 * especial. Com duas ou três pessoas, os rostos ficam em cima, na ordem das teclas, e quem está em
 * campo cresce no próprio lugar: se trocassem de lugar, a tecla mentiria. Nenhuma palavra. O número
 * da vida só vem quando ela está baixa.
 *
 * Mapa:
 *   1. Corpo
 *   2. Vida
 *   3. Quem saiu
 *   4. Golpe especial
 */

import { useCallback, useId } from 'react';
import type { ReactNode } from 'react';

import { readLife, readMemberLife, readSpecial } from '../../store/signSelectors';
import type { ForestSignsView, TeamSignView } from '../../store/signSelectors';
import type { GameSnapshot } from '../../store/types';
import { formatNumber } from '../../utils/format';
import { getCutArtName, getDrawing } from '../art/placeArt';
import { useStoreMeter } from '../hooks/useStoreMeter';
import { useStoreRead } from '../hooks/useStoreRead';
import { Figure } from '../ui/Figure';

// =============================================================================
// =============================================================================
// C O R P O

export function BodySigns({ signs }: { signs: ForestSignsView }) {
  const { team, activeIndex, lowHp, isSwapReady } = signs;
  const active = team[activeIndex];

  if (active === undefined) {
    return null;
  }
  return (
    <div className={`mata-corpo ${lowHp === null ? '' : 'mata-baixa'}`} data-abre-caminho>
      {team.length === 1 && (
        <div className="mata-so" data-peca>
          <Face member={active} isActive />
        </div>
      )}
      <div className="mata-lado">
        {team.length > 1 && (
          <ul className="mata-gente" aria-label="Quem saiu">
            {team.map((member, index) => (
              <TeamFace
                key={member.key}
                member={member}
                index={index}
                isActive={index === activeIndex}
                isWaiting={!isSwapReady}
              />
            ))}
          </ul>
        )}
        <Health lowHp={lowHp} />
      </div>
      <div className="mata-golpe-pronto" data-peca>
        <SpecialMedal encantadoId={active.encantadoId} />
      </div>
    </div>
  );
}

function Face({ member, isActive }: { member: TeamSignView; isActive: boolean }) {
  return (
    <span className="mata-rosto">
      <Figure
        figureId={member.encantadoId}
        label={isActive ? `${member.name}, em campo` : member.name}
        paper={isActive ? 'var(--color-milho)' : 'var(--color-jornal)'}
      />
    </span>
  );
}


// =============================================================================
// =============================================================================
// V I D A

const HEART =
  'M60 104 C24 78 12 56 16 36 C20 16 46 12 60 34 C74 12 100 16 104 36 C108 56 96 78 60 104 Z';
const CRACK = 'M66 14 L46 50 L66 62 L48 116 L62 116 L80 58 L60 48 L78 14 Z';

function Health({ lowHp }: { lowHp: number | null }) {
  const fillRef = useStoreMeter(readLife);

  return (
    <div className="mata-saude" data-peca>
      <svg className="mata-coracao" viewBox="0 0 120 120" aria-hidden="true">
        <path
          d={HEART}
          fill="var(--color-jornal)"
          stroke="var(--color-jornal)"
          strokeWidth="30"
          strokeLinejoin="round"
        />
        <path d={HEART} fill="currentColor" stroke="currentColor" strokeWidth="14" />
        <path d={HEART} fill="var(--color-urucum)" />
        {lowHp !== null && <path d={CRACK} fill="var(--color-jornal)" />}
      </svg>
      <div className="mata-barra" role="img" aria-label="Vida">
        <div ref={fillRef} className="meter-fill bg-urucum" />
      </div>
      {lowHp !== null && (
        <b className="mata-numero mata-numero-vida">
          <span className="sr-only">Vida baixa: </span>
          {formatNumber(lowHp)}
        </b>
      )}
    </div>
  );
}


// =============================================================================
// =============================================================================
// Q U E M   S A I U

interface TeamFaceProps {
  member: TeamSignView;
  index: number;
  isActive: boolean;
  isWaiting: boolean; // a troca ainda recarrega
}

function TeamFace({ member, index, isActive, isWaiting }: TeamFaceProps) {
  const read = useCallback((snapshot: GameSnapshot) => readMemberLife(snapshot, index), [index]);
  const fillRef = useStoreMeter(read);
  const states = [
    'mata-vez',
    isActive && 'mata-vez-campo',
    member.isDown && 'mata-vez-caiu',
    !isActive && !member.isDown && isWaiting && 'mata-vez-espera',
    !isActive && !member.isDown && member.isSpecialReady && 'mata-vez-pronta',
  ];

  return (
    <li className={states.filter(Boolean).join(' ')} data-peca>
      <Face member={member} isActive={isActive} />
      <kbd className="mata-tecla">{member.key}</kbd>
      {member.isDown && <span className="sr-only">caiu</span>}
      {!isActive && (
        <div className="mata-barra" role="img" aria-label={`Vida de ${member.name}`}>
          <div ref={fillRef} className="meter-fill bg-urucum" />
        </div>
      )}
    </li>
  );
}


// =============================================================================
// =============================================================================
// G O L P E   E S P E C I A L

const FILL_BOTTOM = 88; // onde o disco começa e acaba, na prancha de 100
const FILL_HEIGHT = 76;

const writeLevel = (node: SVGRectElement, share: number): void =>
  node.setAttribute('y', (FILL_BOTTOM - FILL_HEIGHT * share).toFixed(1));

// Enche de tinta de baixo para cima. Pronto, a beira ganha dentes: é a forma que muda, e não só a
// cor. O corte no meio é o do golpe de cada um no mapa.
export function SpecialMedal({ encantadoId }: { encantadoId: string }) {
  const clipId = useId();
  const levelRef = useStoreRead(readSpecial, writeLevel);

  return (
    <MedalArt encantadoId={encantadoId} clipId={clipId} label="Golpe especial">
      <rect ref={levelRef} x="0" y={FILL_BOTTOM} width="100" height="100" />
    </MedalArt>
  );
}

// A medalha cheia, para os detalhes
export function FullMedal({ encantadoId }: { encantadoId: string }) {
  const clipId = useId();
  return (
    <MedalArt encantadoId={encantadoId} clipId={clipId} hasTeeth>
      <rect x="0" y="0" width="100" height="100" />
    </MedalArt>
  );
}

interface MedalArtProps {
  encantadoId: string;
  clipId: string;
  label?: string; // sem ele, é só enfeite
  hasTeeth?: boolean; // com os dentes sempre. Padrão: só quando está pronto
  children: ReactNode; // até onde a tinta vai
}

function MedalArt({ encantadoId, clipId, label, hasTeeth = false, children }: MedalArtProps) {
  const disc = { __html: getDrawing('medalha-disco')?.inside ?? '' };
  const teeth = { __html: getDrawing('medalha-dentes')?.inside ?? '' };
  const cuts = { __html: getDrawing(getCutArtName(encantadoId))?.inside ?? '' };
  const reading =
    label === undefined ? ({ 'aria-hidden': true } as const) : { role: 'img', 'aria-label': label };

  return (
    <svg className="mata-medalha" viewBox="-6 -6 112 112" {...reading}>
      {hasTeeth ? <Teeth art={teeth} /> : <ReadyTeeth art={teeth} />}
      <g
        fill="var(--color-jornal)"
        stroke="var(--color-jornal)"
        strokeWidth="15"
        dangerouslySetInnerHTML={disc}
      />
      <g
        fill="var(--color-jornal)"
        stroke="currentColor"
        strokeWidth="7"
        dangerouslySetInnerHTML={disc}
      />
      <g fill="currentColor" dangerouslySetInnerHTML={cuts} />
      <clipPath id={clipId}>{children}</clipPath>
      <g clipPath={`url(#${clipId})`}>
        <g fill="currentColor" dangerouslySetInnerHTML={disc} />
        <g fill="var(--color-jornal)" dangerouslySetInnerHTML={cuts} />
      </g>
    </svg>
  );
}

const writeTeeth = (node: SVGGElement, share: number): void =>
  node.setAttribute('opacity', share >= 1 ? '1' : '0');

function ReadyTeeth({ art }: { art: { __html: string } }) {
  const teethRef = useStoreRead(readSpecial, writeTeeth);
  return (
    <g ref={teethRef} opacity="0">
      <Teeth art={art} />
    </g>
  );
}

function Teeth({ art }: { art: { __html: string } }) {
  return (
    <g
      fill="currentColor"
      stroke="var(--color-jornal)"
      strokeWidth="5"
      dangerouslySetInnerHTML={art}
    />
  );
}
