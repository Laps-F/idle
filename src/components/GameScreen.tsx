/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/GameScreen.tsx
 * O que faz: a tela da clareira, em um painel só. Monta o cabeçalho, a arena
 * no centro e os dois painéis de abas nas laterais, e abre as janelas que
 * dependem do estado: boas-vindas de volta, volta de
 * expedição, cerimônia da Rebrota e aviso de outra aba. A partida para uma
 * expedição fica na aba "Porteira".
 *
 * Jogo novo abre só com a luta: cada aba nasce quando passa a servir (src/components/guide/).
 * Jogo de antes disso abre com todas.
 *
 * Este componente lê pouco da store (bioma, fase do dia e três sinais de sim
 * ou não), então quase nunca redesenha. Cada painel cuida da própria leitura.
 *
 * Árvore de componentes:
 *
 *   GameScreen
 *   ├─ AppHeader
 *   │  ├─ ResourceBar            Patacas, Raízes, Cavacos e Oferendas
 *   │  ├─ StageBadge             zona, estágio e relógio do sertão
 *   │  ├─ TuningButton           painel "Ajustes" (números de teste), só com ?ajustes
 *   │  └─ GameMenu               botão "Menu"
 *   │     ├─ HowToPlayPage, SettingsPage, SaveMenu
 *   │     └─ ExportModal, ImportModal, ResetModal
 *   ├─ ArenaPanel                centro
 *   │  ├─ EnemyCover             capa do folheto
 *   │  │  ├─ EnemyFigure         xilogravura e nome do inimigo
 *   │  │  ├─ EnemyHealth         barra de vida
 *   │  │  ├─ BossTimer           tempo do chefe (barra por ref)
 *   │  │  ├─ BossTrack           visagens até o chefe
 *   │  │  └─ FloatingTextLayer   números que sobem (fora do React)
 *   │  ├─ AttackBars             barras de ataque (por ref)
 *   │  └─ EventLog               registro compacto
 *   ├─ Tabs "Comitiva"           lateral esquerda
 *   │  ├─ ExpeditionsPanel       "Porteira": mapas e o botão de partir em expedição
 *   │  ├─ PartyPanel             elenco e sinergias
 *   │  ├─ AlmanacPanel           pactos
 *   │  └─ JuazeiroPanel          Rebrota e juazeiro (aparece no primeiro muro)
 *   │     ├─ JuazeiroTree        desenho da árvore, que cresce com os nós
 *   │     └─ RebrotaConfirmModal o que fica e o que recomeça
 *   ├─ Tabs "Progresso"          lateral direita
 *   │  ├─ UpgradesPanel          "Venda": melhorias
 *   │  ├─ StagesPanel            estágios e chefe
 *   │  └─ AmuletsPanel           quem veste, mochila, entalhe e desmanche
 *   ├─ GuidePaper                frase que apresenta cada aba nova, só em jogo começado do zero
 *   └─ janelas: OfflineModal, ExpeditionReportModal, RebrotaCeremony,
 *      OtherTabNotice
 *
 * Mapa:
 *   1. Tela
 *   2. Painéis de abas
 *   3. Papel da capa
 */

import { useState } from 'react';
import type { CSSProperties } from 'react';

import {
  selectBadges,
  selectClockView,
  selectHasStarter,
  selectIsJuazeiroRevealed,
  selectIsOpenInAnotherTab,
  selectStageView,
} from '../store/selectors';
import type { DoorId } from '../store/onboardingSelectors';
import { useGameStore } from '../store/useGameStore';
import { ArenaPanel } from './arena/ArenaPanel';
import { ExpeditionsPanel } from './expedition/ExpeditionsPanel';
import { GuidePaper } from './guide/GuidePaper';
import { useGuideProgress, useOpenDoors } from './guide/guideProgress';
import { AppHeader } from './header/AppHeader';
import { ExpeditionReportModal } from './modals/ExpeditionReportModal';
import { OfflineModal } from './modals/OfflineModal';
import { OtherTabNotice } from './modals/OtherTabNotice';
import { AlmanacPanel } from './party/AlmanacPanel';
import { PartyPanel } from './party/PartyPanel';
import { AmuletsPanel } from './progress/AmuletsPanel';
import { StagesPanel } from './progress/StagesPanel';
import { UpgradesPanel } from './progress/UpgradesPanel';
import { JuazeiroPanel } from './rebrota/JuazeiroPanel';
import { RebrotaCeremony } from './rebrota/RebrotaCeremony';
import { usePreferences } from './settings/preferences';
import { COVER_PAPER, NIGHT_COVER_MIX } from './theme';
import { XiloFilter } from './ui/Figure';
import { Tabs } from './ui/Tabs';
import type { TabDef } from './ui/Tabs';

// =============================================================================
// =============================================================================
// T E L A

// Em telas largas: comitiva à esquerda, arena no centro, progresso à direita.
// Em telas estreitas tudo empilha, com a arena em cima.
const GRID_CLASS =
  'grid min-h-0 flex-1 gap-3 ' +
  'lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_minmax(0,21rem)] lg:grid-rows-[minmax(0,1fr)] ' +
  // Texto grande em tela de 1024: as laterais cedem, para a arena não ser esmagada
  'lg:max-xl:[[data-texto=grande]_&]:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_minmax(0,14rem)]';

// Em telas largas a tela ocupa exatamente a altura da janela e cada painel rola por dentro
const SCREEN_CLASS = 'mx-auto flex min-h-dvh max-w-7xl flex-col gap-3 p-3 lg:h-dvh';

// Enquanto os lugares nascem, o pé da tela é do papel do guia, para ele não cobrir nada
const GUIDED_SCREEN_CLASS = `${SCREEN_CLASS} pb-20 lg:pb-16`;

// Tela inteira do jogo. onShowCover: volta à capa, pelo Menu.
export default function GameScreen({ onShowCover }: { onShowCover?: () => void }) {
  const coverStyle = useCoverStyle();
  const hasStarter = useGameStore(selectHasStarter);
  const isOpenInAnotherTab = useGameStore(selectIsOpenInAnotherTab);
  const { isGrowing } = useOpenDoors();
  const [leftTab, setLeftTab] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<string | null>(null);
  const shownTabs = [leftTab, rightTab].filter((id) => id !== null);

  return (
    <div className={isGrowing ? GUIDED_SCREEN_CLASS : SCREEN_CLASS} style={coverStyle}>
      <XiloFilter />
      <AppHeader onShowCover={onShowCover} />
      <main className={GRID_CLASS}>
        <ArenaPanel className="lg:order-2" />
        <PartyTabs onShow={setLeftTab} />
        <ProgressTabs onShow={setRightTab} />
      </main>
      {hasStarter && <GuidePaper shownTabs={shownTabs} />}

      {hasStarter && !isOpenInAnotherTab && <OfflineModal />}
      {hasStarter && !isOpenInAnotherTab && <ExpeditionReportModal />}
      {hasStarter && !isOpenInAnotherTab && <RebrotaCeremony />}
      {isOpenInAnotherTab && <OtherTabNotice />}
    </div>
  );
}


// =============================================================================
// =============================================================================
// P A I N É I S   D E   A B A S

interface SideTabsProps {
  onShow: (id: string | null) => void; // avisa que aba está aberta
}

// Uma aba e as portas que a trazem (src/store/onboardingSelectors.ts). Sem porta: sempre ali.
type GrowingTab = TabDef & { doors: readonly DoorId[] };

// As abas que já nasceram. Nova é a que a pessoa ainda não abriu.
function useGrownTabs(tabs: readonly GrowingTab[]): TabDef[] {
  const { isGrowing, has } = useOpenDoors();
  const { seen } = useGuideProgress();
  const isNew = ({ doors }: GrowingTab) => isGrowing && !doors.some((id) => seen.includes(id));

  return tabs
    .filter(({ doors }) => doors.some(has))
    .map(({ doors, ...tab }) => ({ ...tab, isNew: isNew({ doors, ...tab }) }));
}

// Lateral esquerda: a saída para a mata, quem luta, quem ainda pode ser conquistado e o que
// fica entre edições.
// Em jogo de antes, a aba do juazeiro só entra depois do primeiro muro
// (selectIsJuazeiroRevealed).
function PartyTabs({ onShow }: SideTabsProps) {
  const badges = useGameStore(selectBadges);
  const isJuazeiroRevealed = useGameStore(selectIsJuazeiroRevealed);
  const { opensAllDoors } = usePreferences();
  const juazeiroTab: GrowingTab = {
    id: 'juazeiro',
    title: 'Juazeiro',
    badge: badges.juazeiro,
    badgeLabel: 'novidades no juazeiro',
    content: <JuazeiroPanel />,
    doors: ['juazeiro'],
  };
  const tabs = useGrownTabs([
    {
      id: 'expedicoes',
      title: 'Porteira',
      content: <ExpeditionsPanel />,
      doors: ['porteira'],
    },
    {
      id: 'comitiva',
      title: 'Comitiva',
      content: <PartyPanel />,
      doors: ['fogueira', 'lacos'],
    },
    {
      id: 'almanaque',
      title: 'Almanaque',
      badge: badges.sealablePacts,
      badgeLabel: 'pactos prontos para fechar',
      content: <AlmanacPanel />,
      doors: ['fogueira', 'lacos'],
    },
    ...(isJuazeiroRevealed || opensAllDoors ? [juazeiroTab] : []),
  ]);

  return <Tabs label="Comitiva" className="lg:order-1" tabs={tabs} onShow={onShow} />;
}

// Lateral direita: onde gastar as Patacas e para onde ir
function ProgressTabs({ onShow }: SideTabsProps) {
  const badges = useGameStore(selectBadges);
  const tabs = useGrownTabs([
    {
      id: 'melhorias',
      title: 'Venda',
      badge: badges.buyableUpgrades,
      badgeLabel: 'melhorias que dá para comprar',
      content: <UpgradesPanel />,
      doors: ['venda'],
    },
    { id: 'estagios', title: 'Estágios', content: <StagesPanel />, doors: ['estagios'] },
    {
      id: 'amuletos',
      title: 'Amuletos',
      badge: badges.wearableAmulets,
      badgeLabel: 'amuletos que dá para vestir',
      content: <AmuletsPanel />,
      doors: ['amuletos'],
    },
  ]);

  return <Tabs label="Progresso" className="lg:order-3" tabs={tabs} onShow={onShow} />;
}


// =============================================================================
// =============================================================================
// P A P E L   D A   C A P A

// Cor do papel da capa: a do bioma de dia e a mesma, puxada para o anil, de noite.
// A cor vai em uma variável de CSS, que a capa e as figuras usam.
function useCoverStyle(): CSSProperties {
  const biome = useGameStore((store) => selectStageView(store).biome);
  const dayPhase = useGameStore((store) => selectClockView(store).dayPhase);
  const cover = dayPhase === 'noite' ? NIGHT_COVER_MIX : 'var(--capa-dia)';

  return { '--capa-dia': COVER_PAPER[biome], '--capa': cover } as CSSProperties;
}
