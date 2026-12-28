/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/PlaceScreen.tsx
 * O que faz: a tela de dentro de um lugar, igual para os quatro: o desenho dele de um lado,
 * impresso no papel da clareira, com "Voltar" sempre no mesmo canto; do outro, a folha de jornal
 * com o que se faz ali; no pé, a faixa da luta. Esc também volta. Lugar dentro de lugar não
 * existe.
 *
 * Ao entrar, o foco vai para a ação principal da folha (data-autofocus) ou, sem ela, para "Voltar".
 */

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

import type { PlaceId } from '../../store/onboardingSelectors';
import { PlaceDrawing } from '../clearing/Doors';
import { GoldChip } from '../clearing/GoldChip';
import { Landscape } from '../clearing/Landscape';
import { GuidePaper } from '../guide/GuidePaper';
import { useKeepFocus } from '../hooks/useKeepFocus';
import { PLACE_NAMES } from '../theme';
import { Button } from '../ui/Button';
import { BossNotice } from './BossClock';
import { FightStrip } from './FightStrip';
import { FirePlace } from './FirePlace';
import { GatePlace } from './GatePlace';
import { ShopPlace } from './ShopPlace';
import { TreePlace, TreeSummary } from './TreePlace';

// =============================================================================
// =============================================================================
// T E L A   D E   U M   L U G A R

const SCREEN_CLASS =
  'grid min-h-dvh grid-rows-[auto_1fr_auto] bg-[var(--cena)] lg:h-dvh lg:min-h-[37.5rem] ' +
  'lg:grid-cols-[30%_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto]';

const PLATE_CLASS =
  'relative flex min-h-20 flex-wrap items-center gap-x-3 gap-y-1 overflow-hidden px-3 py-2 ' +
  'lg:flex-col lg:flex-nowrap lg:justify-center lg:px-5 lg:py-16 lg:text-center';

// O que a faixa da luta diria, onde ela não existe
const NOTICES_CLASS =
  'relative w-full space-y-2 lg:absolute lg:inset-x-5 lg:bottom-6 lg:w-auto';

const BACK_CLASS =
  'relative bg-jornal! text-base! hover:bg-jornal-escuro! lg:absolute! lg:left-5 lg:top-4';

// Com texto grande em tela de 1024, o nome não cabe na coluna no tamanho cheio
const TITLE_CLASS =
  'relative font-display text-2xl leading-tight lg:text-5xl ' +
  'lg:max-xl:[[data-texto=grande]_&]:text-4xl';

const SHEET_CLASS =
  '@container relative flex min-w-0 flex-col gap-4 bg-jornal p-4 lg:torn-edge ' +
  'lg:overflow-y-auto lg:py-7 lg:pl-12 lg:pr-10';

// O que há em cada lugar. A placa, embaixo do nome, é só de quem tem o que contar ali
const CONTENTS: Record<PlaceId, { sheet: () => ReactNode; plate: (() => ReactNode) | null }> = {
  venda: { sheet: ShopPlace, plate: () => <GoldChip /> },
  porteira: { sheet: GatePlace, plate: null },
  fogueira: { sheet: FirePlace, plate: null },
  juazeiro: { sheet: TreePlace, plate: TreeSummary },
};

interface PlaceScreenProps {
  place: PlaceId;
  onBack: () => void;
}

export function PlaceScreen({ place, onBack }: PlaceScreenProps) {
  const screenRef = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLElement | null>(null);
  const { sheet: Sheet, plate: Plate } = CONTENTS[place];
  const hasStrip = place !== 'porteira'; // quem vai partir não precisa da luta da clareira
  useEscapeToLeave(onBack);
  useKeepFocus(sheetRef);

  useEffect(() => {
    const screen = screenRef.current;
    const target = screen?.querySelector<HTMLElement>('[data-autofocus]:not(:disabled)');
    (target ?? screen?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
    document.documentElement.scrollTop = 0;
  }, []);

  return (
    <main ref={screenRef} className={SCREEN_CLASS}>
      <div className={PLATE_CLASS}>
        <Landscape side="left" />
        <Button className={BACK_CLASS} onClick={onBack}>
          Voltar
        </Button>
        <div className="relative w-14 lg:w-64 lg:max-w-[92%]">
          <PlaceDrawing id={place} look="ink" />
        </div>
        <h1 className={TITLE_CLASS}>
          {PLACE_NAMES[place]}
        </h1>
        {Plate !== null && (
          <div className="relative">
            <Plate />
          </div>
        )}
        {!hasStrip && (
          <div className={NOTICES_CLASS}>
            <BossNotice />
            <GuidePaper place={place} />
          </div>
        )}
      </div>
      <section ref={sheetRef} className={SHEET_CLASS} aria-label={PLACE_NAMES[place]}>
        <Sheet />
      </section>
      {hasStrip && <FightStrip place={place} />}
    </main>
  );
}

// Esc volta à clareira. Com uma janela aberta, ele é dela. Ouve antes de todo mundo e segura a
// tecla: senão, a mesma batida abriria o Menu da clareira.
function useEscapeToLeave(onBack: () => void): void {
  const onBackRef = useRef(onBack);

  useEffect(() => {
    onBackRef.current = onBack;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && document.querySelector('[aria-modal=true]') === null) {
        event.stopPropagation();
        onBackRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);
}
