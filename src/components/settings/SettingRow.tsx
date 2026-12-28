/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/settings/SettingRow.tsx
 * O que faz: uma linha das Configurações: o nome, o controle ao lado e, quando precisa, uma frase
 * curta embaixo.
 */

import type { ReactNode } from 'react';

// =============================================================================
// =============================================================================
// L I N H A

interface SettingRowProps {
  title: string;
  note?: string;
  children: ReactNode; // o controle
}

export function SettingRow({ title, note, children }: SettingRowProps) {
  return (
    <div className="border-b-2 border-tinta py-2">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="font-bold">{title}</p>
        {children}
      </div>
      {note !== undefined && <p className="text-sm">{note}</p>}
    </div>
  );
}
