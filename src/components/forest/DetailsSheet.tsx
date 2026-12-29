/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/forest/DetailsSheet.tsx
 * O que faz: a tela única da mata parada: pausa, detalhes e o que era o Menu dali. Abre com P, com
 * Esc, no botão de pausa e quando a janela perde o foco. Um folheto aberto: de um lado, quem está
 * em campo e os golpes; do outro, as bênçãos num varal, a bolsa, o Corpo-Seco e a Promessa. No pé,
 * continuar, voltar com a bolsa, configurações e como jogar.
 *
 * O pé fica sempre à vista. Quando a folha não cabe na janela, só o miolo rola, com uma sombra em
 * cima do pé enquanto houver mais embaixo. As setas para cima e para baixo também rolam.
 *
 * P e Esc fecham. As teclas 1, 2 e 3 trocam de quem a folha fala, e não quem está em campo. O resto
 * do teclado não fecha nada: aqui há o que ler. O espaço só aperta botão depois de um instante
 * (hooks/useSpaceGuard.ts).
 *
 * Mapa:
 *   1. Folha
 *   2. Teclado
 *   3. Quem está em campo
 *   4. Bênçãos
 *   5. Bolsa, Corpo-Seco e Promessa
 *   6. Pé
 */

import { useEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';

import { selectExpeditionHud } from '../../store/expeditionSelectors';
import type { ExpeditionHudView, TeamPageView } from '../../store/expeditionSelectors';
import { useGameStore } from '../../store/useGameStore';
import { formatAmount, formatCount, formatDuration, formatNumber } from '../../utils/format';
import { getCoverFigure } from '../art/coverFigures';
import { getCutArtName } from '../art/placeArt';
import { useFocusInside } from '../hooks/useFocusInside';
import { useHasMoreBelow } from '../hooks/useHasMoreBelow';
import { useSpaceGuard } from '../hooks/useSpaceGuard';
import { MenuPages } from '../menu/MenuPages';
import type { MenuPage } from '../menu/MenuPages';
import { Drawing } from '../ui/Drawing';
import { FullMedal } from './BodySigns';
import { BlessingDrawing, Marks, Peg, Wire } from './Clothesline';
import { KeyLine } from './KeyHints';
import { getTilt } from './tilt';

// =============================================================================
// =============================================================================
// F O L H A

const SCROLL_STEP_PX = 90;

export function DetailsSheet({ onClose }: { onClose: () => void }) {
  const hud = useGameStore(selectExpeditionHud);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const [openPage, setOpenPage] = useState<MenuPage | null>(null);
  const [shownIndex, setShownIndex] = useState<number | null>(null); // null: quem está em campo
  const teamSize = hud?.team.length ?? 0;

  const hasMoreBelow = useHasMoreBelow(bodyRef, hud?.blessings.length ?? 0);

  useFocusInside(panelRef);
  useSpaceGuard();
  useSheetKeys(panelRef, {
    onClose,
    onShow: (index) => {
      if (index < teamSize) {
        setShownIndex(index);
      }
    },
    onScroll: (direction) => {
      if (bodyRef.current !== null) {
        bodyRef.current.scrollTop += direction * SCROLL_STEP_PX;
      }
    },
  });
  // O foco volta a "Continuar" também quando uma página de dentro fecha
  useEffect(() => {
    if (openPage === null) {
      const button = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]');
      button?.focus({ preventScroll: true }); // a folha abre no título, mesmo quando não cabe
    }
  }, [openPage]);

  if (hud === null) {
    return null;
  }
  const member = hud.team[shownIndex ?? hud.activeIndex] ?? hud.team[0];

  return (
    <div className="mata-veu">
      <div
        ref={panelRef}
        className="mata-folheto"
        role="dialog"
        aria-modal="true"
        aria-label="Detalhes da partida"
      >
        <div ref={bodyRef} className="mata-miolo">
          {member !== undefined && <MemberPage member={member} />}
          <GamePage hud={hud} />
        </div>
        {hasMoreBelow && <MoreBelow />}
        <SheetFooter onClose={onClose} onOpen={setOpenPage} />
      </div>
      {openPage !== null && <MenuPages firstPage={openPage} onClose={() => setOpenPage(null)} />}
    </div>
  );
}


// Sombra e seta em cima do pé: a folha continua embaixo
function MoreBelow() {
  return (
    <div className="mata-mais" aria-hidden="true">
      <svg viewBox="0 0 40 24">
        <path d="M3 4 L20 21 L37 4 L20 11 Z" fill="currentColor" />
      </svg>
    </div>
  );
}


// =============================================================================
// =============================================================================
// T E C L A D O

const MEMBER_KEYS: Record<string, number> = {
  Digit1: 0,
  Digit2: 1,
  Digit3: 2,
  Numpad1: 0,
  Numpad2: 1,
  Numpad3: 2,
};

const SCROLL_KEYS: Record<string, 1 | -1> = { ArrowDown: 1, ArrowUp: -1 };

interface SheetActions {
  onClose: () => void;
  onShow: (index: number) => void;
  onScroll: (direction: 1 | -1) => void; // 1: para baixo
}

// Com outra página aberta por cima (Configurações), as teclas são dela
function useSheetKeys(
  panelRef: RefObject<HTMLElement | null>,
  sheetActions: SheetActions,
): void {
  const actions = useRef(sheetActions);

  useEffect(() => {
    actions.current = sheetActions;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const isOnTop =
        [...document.querySelectorAll('[aria-modal=true]')].at(-1) === panelRef.current;
      if (!isOnTop) {
        return;
      }
      const direction = SCROLL_KEYS[event.code];
      if (direction !== undefined) {
        event.preventDefault();
        actions.current.onScroll(direction);
      }
      if (event.repeat) {
        return;
      }
      const index = MEMBER_KEYS[event.code];
      if (event.code === 'KeyP' || event.key === 'Escape') {
        event.preventDefault();
        actions.current.onClose();
      } else if (index !== undefined) {
        actions.current.onShow(index);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [panelRef]);
}


// =============================================================================
// =============================================================================
// Q U E M   E S T Á   E M   C A M P O

function MemberPage({ member }: { member: TeamPageView }) {
  const { encantadoId, name, attack, special } = member;

  return (
    <section className="mata-quem" aria-label={name}>
      <div className="mata-cena" aria-hidden="true">
        <svg
          viewBox="-10 -10 140 140"
          dangerouslySetInnerHTML={{ __html: getCoverFigure(encantadoId) }}
        />
      </div>
      <h2>{name}</h2>
      {attack !== null && (
        <p className="mata-golpe">
          <Drawing name={getCutArtName(encantadoId)} />
          <span>
            <strong>{attack.name}.</strong> {attack.description}
          </span>
        </p>
      )}
      <p className="mata-golpe">
        <FullMedal encantadoId={encantadoId} />
        <span>
          <strong>{special.name}.</strong> {special.description}
        </span>
      </p>
    </section>
  );
}


// =============================================================================
// =============================================================================
// B Ê N Ç Ã O S

// Com 10 bênçãos são três varais, e as folhas ficam mais baixas, com a letra do mesmo tamanho
const LINE_CLASSES = ['', 'mata-varal-cheio', 'mata-varal-miudo'];
const FULL_LINE = 5; // com mais que isto, há outro varal embaixo, e as folhas encolhem

// As figuras no varal, com o nome, e por extenso só a que está escolhida
function BlessingLine({ hud }: { hud: ExpeditionHudView }) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const { blessings } = hud;
  const chosen = blessings.find(({ id }) => id === chosenId) ?? blessings[0];
  const missing = Math.max(0, hud.blessingKillsNeeded - hud.blessingKills);
  const lines = splitLines([...blessings, null]); // null: a vaga da próxima, a última do varal
  const lineClass = LINE_CLASSES[lines.length - 1] ?? 'mata-varal-miudo';

  return (
    <section aria-label="Bênçãos">
      {lines.map((line, at) => (
        <div key={at} className={`mata-varal ${lineClass}`}>
          <Wire />
          {line.map((blessing, index) =>
            blessing === null ? (
              <NextBlessing key="proxima" missing={missing} />
            ) : (
              <HungBlessing
                key={blessing.id}
                blessing={blessing}
                index={index}
                isChosen={blessing === chosen}
                onChoose={() => setChosenId(blessing.id)}
              />
            ),
          )}
        </div>
      ))}
      <p className="mata-frase">
        {chosen === undefined ? (
          `${describeNext(missing)}.`
        ) : (
          <>
            <strong>{chosen.name}.</strong> {chosen.description}
          </>
        )}
      </p>
    </section>
  );
}

type HeldBlessing = ExpeditionHudView['blessings'][number];

// Em fileiras do mesmo tamanho, ou quase: 6 viram 3 e 3, e não 5 e 1
function splitLines<Item>(items: readonly Item[]): Item[][] {
  const count = Math.ceil(items.length / FULL_LINE);
  const size = Math.ceil(items.length / count);
  return Array.from({ length: count }, (_, at) => items.slice(at * size, (at + 1) * size));
}

interface HungBlessingProps {
  blessing: HeldBlessing;
  index: number;
  isChosen: boolean;
  onChoose: () => void;
}

function HungBlessing({ blessing, index, isChosen, onChoose }: HungBlessingProps) {
  return (
    <button
      type="button"
      className="mata-pendurada"
      style={getTilt(index)}
      aria-label={`${blessing.name}. ${blessing.description}`}
      aria-pressed={isChosen}
      onClick={onChoose}
      onFocus={onChoose}
      onMouseEnter={onChoose}
    >
      <Peg />
      <BlessingDrawing blessingId={blessing.id} />
      <span className="mata-nome">{blessing.name}</span>
      <Marks filled={blessing.stacks} total={blessing.maxStacks} />
    </button>
  );
}

// A vaga vazia: quantas visagens faltam
function NextBlessing({ missing }: { missing: number }) {
  return (
    <span
      className="mata-pendurada mata-falta"
      style={getTilt(1)}
      role="img"
      aria-label={describeNext(missing)}
    >
      <Peg />
      <b>{formatNumber(missing)}</b>
    </span>
  );
}

function describeNext(missing: number): string {
  const verb = missing === 1 ? 'Falta' : 'Faltam';
  return `${verb} ${formatCount(missing, 'visagem', 'visagens')} para uma bênção`;
}


// =============================================================================
// =============================================================================
// B O L S A ,   C O R P O - S E C O   E   P R O M E S S A

function GamePage({ hud }: { hud: ExpeditionHudView }) {
  const teamSize = hud.team.length;

  return (
    <section className="mata-conta" aria-label="A partida agora">
      <header>
        <h1>{hud.mapName}</h1>
        <p>
          faltam <strong>{formatDuration(hud.secondsLeft)}</strong>
        </p>
      </header>
      <BlessingLine hud={hud} />
      <ul className="mata-contas" aria-label="Na bolsa">
        <Count
          drawing="icone-saco"
          amount={formatNumber(hud.lootCount)}
          name={hud.lootCount === 1 ? 'visagem' : 'visagens'}
        />
        <Count
          drawing="icone-rastro"
          amount={formatNumber(hud.trailCount)}
          name={hud.trailCount === 1 ? 'Rastro' : 'Rastros'}
        />
        {hud.boss !== null && <BossCount boss={hud.boss} />}
        {hud.bonds.map(({ id, name, amount }) => (
          <Count
            key={id}
            drawing="icone-rastro"
            amount={formatNumber(amount)}
            name={`${amount === 1 ? 'laço' : 'laços'}: ${name}`}
          />
        ))}
      </ul>
      <p className="mata-frase">
        <strong>Promessa {hud.promise}.</strong>
        {describePromise(hud)}
      </p>
      <ul className="mata-chaves" aria-label="Teclas">
        <li>
          <KeyLine id="move" teamSize={teamSize} />
        </li>
        <li>
          <KeyLine id="special" teamSize={teamSize} />
        </li>
        {teamSize > 1 && (
          <li>
            <KeyLine id="swap" teamSize={teamSize} />
          </li>
        )}
      </ul>
    </section>
  );
}

interface CountProps {
  drawing: string;
  amount: string;
  name: string;
  isWord?: boolean; // tempo ou palavra, e não número solto
}

function Count({ drawing, amount, name, isWord = false }: CountProps) {
  return (
    <li>
      <Drawing name={drawing} />
      <b className={isWord ? 'miudo' : ''}>{amount}</b>
      <span>{name}</span>
    </li>
  );
}

function BossCount({ boss }: { boss: NonNullable<ExpeditionHudView['boss']> }) {
  const words: Record<typeof boss.state, string> = {
    waiting: formatDuration(boss.arrivesInSeconds),
    present: 'em campo',
    defeated: 'vencido',
    gone: 'foi embora',
  };
  return <Count drawing="cabeca-corpo-seco" amount={words[boss.state]} name={boss.name} isWord />;
}

// O que vencer rende, o recorde, as Raízes guardadas e o preparo. Só o que existir.
function describePromise(hud: ExpeditionHudView): string {
  const roots = (amount: number) => formatCount(amount, 'Raiz', 'Raízes');
  const parts = [
    hud.rootsIfFulfilled > 0 && `Vencer o Corpo-Seco guarda ${roots(hud.rootsIfFulfilled)}.`,
    hud.promiseRecord >= 0 && `Recorde: ${hud.promiseRecord}.`,
    hud.expeditionRoots > 0 && `Raízes guardadas: ${formatAmount(hud.expeditionRoots)}.`,
    hud.preparationName !== null && `Preparo: ${hud.preparationName}.`,
  ];
  return parts
    .filter(Boolean)
    .map((part) => ` ${part}`)
    .join('');
}


// =============================================================================
// =============================================================================
// P É

interface SheetFooterProps {
  onClose: () => void;
  onOpen: (page: MenuPage) => void;
}

function SheetFooter({ onClose, onOpen }: SheetFooterProps) {
  const leaveExpedition = useGameStore((store) => store.leaveExpedition);

  return (
    <footer className="mata-pe">
      <SheetButton look="mata-botao-cheio" onClick={onClose} isFirst>
        Continuar
      </SheetButton>
      <SheetButton onClick={leaveExpedition}>Voltar com a bolsa</SheetButton>
      <SheetButton onClick={() => onOpen('configuracoes')}>Configurações</SheetButton>
      <SheetButton look="mata-botao-texto" onClick={() => onOpen('como')}>
        Como jogar
      </SheetButton>
    </footer>
  );
}

interface SheetButtonProps {
  look?: string;
  isFirst?: boolean; // nasce com o foco
  onClick: () => void;
  children: ReactNode;
}

function SheetButton({ look = '', isFirst = false, onClick, children }: SheetButtonProps) {
  return (
    <button
      type="button"
      className={`mata-botao ${look}`}
      onClick={onClick}
      data-autofocus={isFirst || undefined}
    >
      {children}
    </button>
  );
}
