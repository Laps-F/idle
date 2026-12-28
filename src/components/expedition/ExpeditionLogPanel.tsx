/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/ExpeditionLogPanel.tsx
 * O que faz: o Diário de Expedições, no fim da aba "Porteira", fechado numa
 * linha que abre: quem está começando não precisa dele. Mostra as
 * últimas expedições (mapa, quem saiu, desfecho, Promessa e recorde do mapa,
 * bolsa perto do que a clareira teria rendido, garantia, chefe, Rastros e quem
 * caiu) e baixa o diário
 * inteiro em CSV ou JSON para a calibragem. Só formata o que recebe do
 * seletor (src/store/expeditionLogSelectors.ts).
 *
 * Mapa:
 *   1. Diário
 *   2. Baixar arquivo
 *   3. Textos
 */

import { buildExpeditionLogExport, selectExpeditionLog } from '../../store/expeditionLogSelectors';
import type {
  ExpeditionLogEntryView,
  ExpeditionLogFormat,
} from '../../store/expeditionLogSelectors';
import { useGameStore } from '../../store/useGameStore';
import { formatCount, formatDayAndTime, formatDuration, formatNumber } from '../../utils/format';
import { Button } from '../ui/Button';

// =============================================================================
// =============================================================================
// D I Á R I O

const CARD_CLASS = 'space-y-1 border-2 border-tinta bg-jornal p-3';

// As últimas expedições e os botões de exportar
export function ExpeditionLogPanel() {
  const log = useGameStore(selectExpeditionLog);

  return (
    <details className={CARD_CLASS} aria-label="Diário de Expedições">
      <summary className="cursor-pointer text-sm font-bold">Diário de Expedições</summary>
      {log.total === 0 ? (
        <p className="text-xs">Cada expedição que terminar aparece aqui.</p>
      ) : (
        <>
          <p className="text-xs">
            {log.total > log.entries.length
              ? `As ${log.entries.length} mais recentes de ${log.total} guardadas.`
              : `${formatNumber(log.total)} guardada(s).`}{' '}
            Baixe o diário inteiro para comparar com a clareira numa planilha.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="small" onClick={() => downloadLog('csv')}>
              Baixar CSV
            </Button>
            <Button size="small" onClick={() => downloadLog('json')}>
              Baixar JSON
            </Button>
          </div>
          <ul className="space-y-2">
            {log.entries.map((entry) => (
              <li key={entry.id} className={CARD_CLASS}>
                <LogEntry entry={entry} />
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}

// Uma expedição do diário
function LogEntry({ entry }: { entry: ExpeditionLogEntryView }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <strong className="text-sm">
          #{entry.id} {entry.mapName}
        </strong>
        <span className="text-xs">{formatDayAndTime(entry.endedAt)}</span>
      </div>
      <p className="text-xs">
        {OUTCOME_TEXTS[entry.outcome]} em {formatDuration(entry.seconds)}.{' '}
        Saíram: {entry.teamNames.join(', ')}
        {entry.preparationName === null ? '' : `, com ${entry.preparationName}`}.
        {entry.source === 'robo' ? ' (robô de testes)' : ''}
      </p>
      <p className="text-xs">
        {formatNumber(entry.kills)} visagens
        {entry.bonusKills > 0 ? ` (+${formatNumber(entry.bonusKills)} de bônus)` : ''},{' '}
        {formatNumber(entry.blessingCount)} bênção(ões). {describeBoss(entry)}
      </p>
      <p className="text-xs">{describePromise(entry)}</p>
      <p className="text-xs">
        Bolsa: {formatNumber(entry.gold)} Patacas. A clareira teria rendido{' '}
        {formatNumber(entry.clearingGold)}.{' '}
        {entry.guaranteeGold > 0
          ? `A garantia pagou ${formatNumber(entry.guaranteeGold)}.`
          : 'A garantia não precisou pagar.'}
      </p>
      <p className="text-xs">
        Rastros: {formatNumber(entry.trailCount)} de pacto e {formatNumber(entry.bondCount)} de
        laço.{' '}
        {describeFallen(entry.fallenNames)}
      </p>
    </>
  );
}


// =============================================================================
// =============================================================================
// B A I X A R   A R Q U I V O

// Baixa o diário inteiro como arquivo, com a data no nome
function downloadLog(format: ExpeditionLogFormat): void {
  const text = buildExpeditionLogExport(useGameStore.getState(), format);
  const type = format === 'csv' ? 'text/csv' : 'application/json';
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  const day = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `diario-de-expedicoes-${day}.${format}`;
  link.click();
  URL.revokeObjectURL(url);
}


// =============================================================================
// =============================================================================
// T E X T O S

const OUTCOME_TEXTS: Record<ExpeditionLogEntryView['outcome'], string> = {
  concluida: 'Aguentou até o fim',
  caiu: 'Todos caíram',
  voltou: 'Voltou pela passagem',
  interrompida: 'Interrompida',
};

// "Caíram: Saci, Iara." ou "Ninguém caiu."
function describeFallen(names: readonly string[]): string {
  return names.length > 0 ? `Caíram: ${names.join(', ')}.` : 'Ninguém caiu.';
}

// "Promessa 2 cumprida, +1 Raiz guardada. Recorde do mapa: Promessa 2."
// Linha antiga, sem recorde gravado: só a Promessa.
function describePromise(entry: ExpeditionLogEntryView): string {
  const status = entry.promiseFulfilled ? 'cumprida' : 'não cumprida';
  const roots =
    entry.rootsEarned > 0
      ? `, +${formatCount(entry.rootsEarned, 'Raiz guardada', 'Raízes guardadas')}`
      : '';
  return `Promessa ${entry.promise} ${status}${roots}.${describeRecord(entry.promiseRecord)}`;
}

// " Recorde do mapa: Promessa 2.", " Recorde do mapa: nenhum." ou nada (linha antiga)
function describeRecord(record: number | null): string {
  if (record === null) {
    return '';
  }
  return ` Recorde do mapa: ${record < 0 ? 'nenhum' : `Promessa ${record}`}.`;
}

// "Chefe vencido.", "O chefe chegou e não foi vencido." ou "O chefe não chegou."
function describeBoss(entry: ExpeditionLogEntryView): string {
  if (entry.bossDefeated) {
    return 'Chefe vencido.';
  }
  return entry.bossReached ? 'O chefe chegou e não foi vencido.' : 'O chefe não chegou.';
}
