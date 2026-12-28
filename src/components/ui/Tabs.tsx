/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/ui/Tabs.tsx
 * O que faz: um painel com abas. Cada aba tem um título, um aviso opcional
 * com um número (quantas coisas pedem atenção ali) e o conteúdo. Aba que acabou
 * de nascer leva o carimbo "Novo" e só abre quando a pessoa clica.
 *
 * As abas sempre cabem na largura do painel. Em telas largas a coluna é
 * estreita (cerca de 300 px): até três abas dividem uma linha, e quatro viram
 * duas linhas de duas. Aba que passasse da coluna ficaria atrás do painel do
 * lado, sem clique. Em telas estreitas, a linha quebra se precisar.
 */

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

// =============================================================================
// =============================================================================
// A B A S

export interface TabDef {
  id: string;
  title: string;
  badge?: number; // quando maior que zero, aparece um aviso ao lado do título
  badgeLabel?: string; // o que o número conta, para leitores de tela
  isNew?: boolean; // acabou de nascer: leva um carimbo e não abre sozinha
  content: ReactNode;
}

interface TabsProps {
  label: string; // o que este grupo de abas reúne, para leitores de tela
  tabs: TabDef[];
  className?: string; // posição do painel na grade da tela
  onShow?: (id: string | null) => void; // a aba que está aberta mudou. Null: nenhuma
}

const TAB_CLASS =
  'flex items-center justify-center gap-1.5 border-2 border-b-0 border-tinta px-3 py-1.5 ' +
  'text-sm lg:flex-auto lg:px-1';
const ACTIVE_TAB_CLASS = `${TAB_CLASS} bg-jornal font-bold`;
// Com todas fechadas, a aba é uma placa solta: a linha de baixo não vem do painel
const LOOSE_TAB_CLASS = 'shadow-[0_2px_0_var(--color-tinta)]';
const IDLE_TAB_CLASS = `${TAB_CLASS} bg-jornal-escuro font-semibold hover:bg-jornal`;

// Quantas abas cabem lado a lado na coluna de uma tela larga, já com os avisos
const TABS_PER_ROW = 3;

const TAB_LIST_CLASS = 'flex flex-wrap gap-x-1 px-2 lg:px-0';
const TWO_ROWS_CLASS = `${TAB_LIST_CLASS} lg:grid lg:grid-cols-2`;

const NEW_STAMP_CLASS =
  '-rotate-3 bg-tinta px-1 text-xs font-bold leading-5 text-jornal stamp-in';

// Painel com abas. Só o conteúdo da aba aberta é desenhado. Sem abas, fica só o lugar dele.
export function Tabs({ label, tabs, className = '', onShow }: TabsProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeTab = tabs.find((tab) => tab.id === activeId) ?? tabs.find((tab) => !tab.isNew);
  const shownId = activeTab?.id ?? null;

  useEffect(() => onShow?.(shownId), [onShow, shownId]);

  if (tabs.length === 0) {
    return <div className={className} />;
  }

  return (
    <section className={`flex min-h-0 flex-col ${className}`} aria-label={label}>
      <div
        role="tablist"
        aria-label={label}
        className={tabs.length > TABS_PER_ROW ? TWO_ROWS_CLASS : TAB_LIST_CLASS}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={tab.id === activeTab?.id}
            aria-controls={`painel-${tab.id}`}
            className={
              tab.id === shownId
                ? ACTIVE_TAB_CLASS
                : `${IDLE_TAB_CLASS} ${shownId === null ? LOOSE_TAB_CLASS : ''}`
            }
            onClick={() => setActiveId(tab.id)}
          >
            {tab.title}
            {tab.isNew === true && tab.id !== shownId ? (
              <span className={NEW_STAMP_CLASS}>Novo</span>
            ) : (
              <TabBadge count={tab.badge ?? 0} label={tab.badgeLabel ?? ''} />
            )}
          </button>
        ))}
      </div>
      {activeTab !== undefined && (
        <div
          role="tabpanel"
          id={`painel-${activeTab.id}`}
          aria-labelledby={`tab-${activeTab.id}`}
          className="-mt-0.5 min-h-0 flex-1 overflow-y-auto border-2 border-tinta bg-jornal p-3"
        >
          {activeTab.content}
        </div>
      )}
    </section>
  );
}

// Aviso com o número de coisas que pedem atenção na aba. Some quando é zero.
function TabBadge({ count, label }: { count: number; label: string }) {
  if (count <= 0) {
    return null;
  }

  return (
    <span
      className="min-w-5 bg-urucum px-1 text-center text-xs font-bold leading-5 text-jornal"
      aria-label={`${count} ${label}`}
    >
      {count}
    </span>
  );
}
