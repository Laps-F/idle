/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/modals/ExpeditionReportModal.tsx
 * O que faz: a volta de uma expedição, em tela inteira: quem saiu na frente entra pela porteira,
 * com a clareira atrás. Abre sozinha quando a store tem um relatório. Mostra grande o que mais
 * importa (Patacas, XP, amuletos, o chefe e a Promessa) e guarda o resto em "Ver tudo".
 *
 * Mapa:
 *   1. Janela
 *   2. Quem volta
 *   3. O que mais importa
 *   4. Textos
 */

import { selectExpeditionReport } from '../../store/expeditionSelectors';
import type { ExpeditionReportView } from '../../store/expeditionSelectors';
import type { NamedAmount } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { formatCount, formatDuration, formatNumber, formatPercent } from '../../utils/format';
import { getCoverFigure } from '../art/coverFigures';
import { Landscape } from '../clearing/Landscape';
import { Button } from '../ui/Button';
import { Drawing } from '../ui/Drawing';
import { Modal } from './Modal';

// =============================================================================
// =============================================================================
// J A N E L A

const GAIN_ROW_CLASS = 'flex justify-between gap-4 border-b border-tinta/30 py-1';

interface Gain {
  label: string;
  value: string;
}

// Abre quando há relatório de expedição e fecha ao continuar
export function ExpeditionReportModal() {
  const report = useGameStore(selectExpeditionReport);
  const dismiss = useGameStore((store) => store.dismissExpeditionReport);

  if (report === null) {
    return null;
  }

  return (
    <Modal
      title={TITLES[report.outcome]}
      onClose={dismiss}
      closesOnEnter
      width="medium"
      backdrop={<Landscape />}
    >
      <Homecoming leaderId={report.leaderId} />
      <p className="mt-3">{describeOutcome(report)}</p>
      <Highlights report={report} />
      <Button
        variant="solid"
        className="mt-3 w-full font-display py-3! text-2xl! font-normal!"
        onClick={dismiss}
      >
        Voltar para a clareira
      </Button>
      <details className="mt-3">
        <summary className="cursor-pointer font-bold">Ver tudo</summary>
        <p className="mt-2">{describeComparison(report)}</p>
        <dl className="mt-2 border-t-2 border-tinta">
          {getGains(report).map((gain) => (
            <div key={gain.label} className={GAIN_ROW_CLASS}>
              <dt className="min-w-24">{gain.label}</dt>
              <dd className="text-right font-bold">{gain.value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </Modal>
  );
}


// =============================================================================
// =============================================================================
// Q U E M   V O L T A

// A porteira aberta e quem saiu na frente, no papel da hora
function Homecoming({ leaderId }: { leaderId: string | null }) {
  return (
    <div
      className={
        'flex h-32 items-center justify-center gap-10 border-3 border-tinta bg-[var(--cena)] ' +
        'py-1 [--papel:var(--cena)] [--sobra:var(--sobra-cena)] sm:h-40 sm:gap-24'
      }
      aria-hidden="true"
    >
      <Drawing name="lugar-porteira" className="h-full w-auto" />
      {leaderId !== null && (
        <svg
          viewBox="-12 -12 144 144"
          className="h-full w-auto text-[var(--cena)]"
          dangerouslySetInnerHTML={{ __html: getCoverFigure(leaderId) }}
        />
      )}
    </div>
  );
}


// =============================================================================
// =============================================================================
// O   Q U E   M A I S   I M P O R T A

const NEWS_CLASS = 'flex items-center gap-3 border-t-2 border-tinta py-1.5 font-bold';

function Highlights({ report }: { report: ExpeditionReportView }) {
  return (
    <div className="mt-2">
      <p className="flex flex-wrap items-center gap-x-3 py-2 font-bold">
        <Drawing name="icone-pataca" className="size-10" />
        <span className="font-display text-4xl font-normal leading-none sm:text-5xl">
          +{formatNumber(report.gold)}
        </span>
        Patacas
        <span className="ml-auto">
          <span className="font-display text-2xl font-normal">+{formatNumber(report.xp)}</span> XP
        </span>
      </p>
      {report.amuletsFound > 0 && (
        <p className={NEWS_CLASS}>
          <Drawing name="icone-saco" className="size-9" />
          {formatCount(report.amuletsFound, 'amuleto novo', 'amuletos novos')}
        </p>
      )}
      {report.bossName !== null && (
        <p className={NEWS_CLASS}>
          <Drawing name="visagem-corpo-seco" className="size-9 [--sobra:transparent]" />
          {report.bossName} vencido
        </p>
      )}
      {report.promiseFulfilled && (
        <p className={NEWS_CLASS}>
          <Drawing name="icone-juazeiro" className="size-9" />
          Promessa {report.promise} cumprida
          {report.rootsEarned > 0 &&
            `, +${formatCount(report.rootsEarned, 'Raiz guardada', 'Raízes guardadas')}`}
        </p>
      )}
    </div>
  );
}


// =============================================================================
// =============================================================================
// T E X T O S

// Título de cada jeito de terminar
const TITLES: Record<ExpeditionReportView['outcome'], string> = {
  concluida: 'Expedição completa',
  caiu: 'A comitiva te trouxe de volta',
  voltou: 'De volta à clareira',
  interrompida: 'Expedição interrompida',
};

// Uma frase sobre como terminou e quanto durou
function describeOutcome(report: ExpeditionReportView): string {
  const duration = formatDuration(report.seconds);
  const place = report.mapName;

  switch (report.outcome) {
    case 'concluida':
      return `Você aguentou ${duration} em ${place} e a bolsa veio com bônus.`;
    case 'caiu': {
      const who = report.teamNames.length > 1 ? 'Todos caíram' : 'Você caiu';
      return `${who} depois de ${duration} em ${place}, mas a bolsa veio inteira.`;
    }
    case 'voltou':
      return `Você voltou de ${place} depois de ${duration}, com a bolsa inteira.`;
    case 'interrompida':
      return `O jogo fechou no meio da expedição em ${place}. A bolsa foi entregue mesmo assim.`;
  }
}

// Quanto a expedição rendeu perto do que a clareira teria rendido no mesmo tempo
function describeComparison(report: ExpeditionReportView): string {
  const clearing = `Na clareira, esse tempo renderia ${formatNumber(report.clearingGold)} Patacas.`;

  if (report.guaranteeGold > 0) {
    return `${clearing} A bolsa ficou abaixo, e a garantia completou a diferença.`;
  }
  if (report.clearingGold > 0) {
    const times = report.gold / report.clearingGold;
    return `${clearing} A expedição rendeu ${formatMultiplier(times)} isso.`;
  }
  return clearing;
}

// "cumprida, +30% na bolsa, +1 Raiz guardada. Recorde: Promessa 2"
function describePromise(report: ExpeditionReportView): string {
  const parts = [report.promiseFulfilled ? 'cumprida' : 'não cumprida'];

  if (report.promiseLootBonus > 0) {
    parts.push(`+${formatPercent(report.promiseLootBonus)} na bolsa`);
  }
  if (report.rootsEarned > 0) {
    parts.push(`+${formatCount(report.rootsEarned, 'Raiz guardada', 'Raízes guardadas')}`);
  }
  const record = report.promiseRecord < 0 ? 'nenhum' : `Promessa ${report.promiseRecord}`;
  return `${parts.join(', ')}. Recorde: ${record}`;
}

// "1,8 vez" ou "3 vezes"
function formatMultiplier(times: number): string {
  return formatCount(Math.round(times * 10) / 10, 'vez', 'vezes');
}

// Uma linha por tipo de ganho. Linhas zeradas ficam de fora.
function getGains(report: ExpeditionReportView): Gain[] {
  const gains: Gain[] = [
    { label: 'Visagens na bolsa', value: formatNumber(report.kills) },
  ];

  if (report.blessings.length > 0) {
    const blessings = report.blessings.map(({ name, amount }) =>
      amount > 1 ? `${name} (${amount} vezes)` : name,
    );
    gains.unshift({ label: 'Bênçãos', value: blessings.join(', ') });
  }

  if (report.preparationName !== null) {
    gains.unshift({ label: 'Preparo', value: report.preparationName });
  }

  // Com a expedição em "caiu" todos caíram, e a frase de cima já diz isso
  if (report.fallenNames.length > 0 && report.outcome !== 'caiu') {
    gains.unshift({ label: 'Caíram no caminho', value: report.fallenNames.join(', ') });
  }

  if (report.bossName !== null) {
    gains.push({ label: 'Chefe vencido', value: report.bossName });
    gains.push({
      label: 'As que fugiram caíram junto',
      value: `+${formatPercent(report.duelBonus)} na bolsa`,
    });
  }

  gains.push({ label: `Promessa ${report.promise}`, value: describePromise(report) });

  if (report.bonusKills > 0) {
    gains.push({ label: 'Visagens de bônus', value: `+${formatNumber(report.bonusKills)}` });
  }

  gains.push(
    { label: 'Patacas', value: `+${formatNumber(report.gold)}` },
    { label: 'XP para cada encantado da comitiva', value: `+${formatNumber(report.xp)}` },
  );

  if (report.guaranteeGold > 0 || report.guaranteeXp > 0) {
    const parts = [
      report.guaranteeGold > 0 ? `+${formatNumber(report.guaranteeGold)} Patacas` : '',
      report.guaranteeXp > 0 ? `+${formatNumber(report.guaranteeXp)} XP` : '',
    ].filter((part) => part !== '');
    gains.push({ label: 'Garantia da clareira (já somada)', value: parts.join(' e ') });
  }

  if (report.amuletsFound > 0) {
    gains.push({ label: 'Amuletos encontrados', value: formatNumber(report.amuletsFound) });
  }

  return [
    ...gains,
    ...toGains(report.levelUps, 'Níveis de '),
    ...toGains(report.items, ''),
    ...toGains(report.trails, 'Rastros de '),
    ...report.bonds.map(describeBondGain),
  ];
}

// "Laço com o Saci: +4 (nível 5, Compadre)"
function describeBondGain(gain: ExpeditionReportView['bonds'][number]): Gain {
  const parts = [`+${formatNumber(gain.amount)}`];

  if (gain.levelsGained > 0) {
    const title = gain.title === null ? '' : `, ${gain.title}`;
    parts.push(`(subiu para o nível ${formatNumber(gain.level)}${title})`);
  }

  return { label: `Rastros de laço: ${gain.name}`, value: parts.join(' ') };
}

// Lista de nomes e quantidades -> linhas "+quantidade"
function toGains(amounts: readonly NamedAmount[], labelPrefix: string): Gain[] {
  return amounts.map((gain) => ({
    label: labelPrefix + gain.name,
    value: `+${formatNumber(gain.amount)}`,
  }));
}
