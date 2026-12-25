/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/report.ts
 * O que faz: o resumo de calibragem. Junta as linhas do Diário de Expedições
 * (do robô ou exportadas do jogo) por cenário, mapa, preparo e perfil, e
 * calcula as taxas e médias que importam para o equilíbrio:
 *
 *   - desfecho: concluída, caiu em combate, saiu pela passagem;
 *   - chegada ao Corpo-Seco e chefe vencido;
 *   - tempo médio, visagens, bênçãos, pegadas por minuto, quedas por encantado;
 *   - bolsa perto do que a clareira renderia no mesmo tempo (custo de
 *     oportunidade) e quantas vezes a garantia precisou pagar;
 *   - Promessas: taxa de Promessa cumprida, Raízes por partida, recorde do
 *     mapa no fim, diferença entre o nível das visagens e o de quem saiu (só
 *     robô) e a parte das Patacas da bolsa que veio do chefe;
 *   - gargalos do robô: travamentos (parede ou perigo) e tempo empurrando parede.
 *
 * Falha de IA (robô preso, saída sem querer, sem progresso) é contada à parte
 * e fica fora das contas de equilíbrio, para não confundir defeito do robô
 * com jogo difícil demais.
 *
 * Mapa:
 *   1. Tipos
 *   2. Agrupar e resumir
 *   3. Texto do resumo
 */

import type { ExpeditionLogEntry } from '../../src/domain/types';
import type { RunDiagnostics } from './runExpedition';

// =============================================================================
// =============================================================================
// T I P O S

// Uma partida para o resumo: a linha do diário e, nas do robô, o diagnóstico
export interface ReportRun {
  entry: ExpeditionLogEntry;
  diagnostics: RunDiagnostics | null;
  file?: string; // arquivo de onde a linha veio (--diario com vários arquivos)
}

export interface GroupSummary {
  key: string; // "20 min trio · beira-da-mata · Promessa 0 · nenhum · cauteloso"
  runs: number;
  aiFailures: number;
  aiFailureKinds: Record<string, number>;
  valid: number; // partidas que entram nas contas de equilíbrio
  completedRate: number;
  fellRate: number;
  leftRate: number;
  bossReachedRate: number;
  bossDefeatedRate: number;
  averageSeconds: number;
  medianKills: number;
  medianBlessings: number;
  footprintsPerMinute: number; // Rastros de pacto e de laço entregues, por minuto
  fallsPerRun: Record<string, number>; // quedas por encantado, em média por partida
  guaranteeRate: number; // partidas em que a garantia pagou
  medianBagRatio: number; // Patacas da bolsa sem a garantia ÷ clareira no mesmo tempo
  averageGain: number; // Patacas entregues − Patacas da clareira, em média
  totalRatio: number; // soma das Patacas entregues ÷ soma das da clareira
  promiseFulfilledRate: number; // partidas com a Promessa cumprida (o Corpo-Seco caiu)
  rootsPerRun: number; // Raízes guardadas, em média por partida
  bestRecord: number | null; // maior recorde do mapa gravado nas linhas (null: linhas antigas)
  // Nível das visagens − nível de quem saiu: do robô, ou das linhas da versão 3 do Diário
  medianLevelGap: number | null;
  bossGoldShare: number | null; // Patacas do chefe ÷ Patacas da bolsa sem a garantia
  hitsPerMinute: number | null; // encostadas levadas por minuto (robô, ou linhas da versão 3)
  stallsPerRun: number | null; // travamentos por partida (só robô)
  wallStallShare: number | null; // parte dos travamentos causada por parede
  wallPushShare: number | null; // parte do tempo empurrando parede
  prizeRate: number | null; // prêmios da mata pegos ÷ viradas que chegaram (só robô)
  // Medidas da linha do Diário, versão 3 (Fatia 6). Null: nenhuma linha do grupo tem o dado.
  measures: RunMeasures;
}

// O que a linha da versão 3 do Diário mede, por grupo (seção "Medidas da partida")
export interface RunMeasures {
  medianStartLevel: number | null; // nível de partida de quem saiu (mediana)
  swapsPerMinute: number | null; // trocas feitas por minuto
  specialsPerMinute: number | null; // golpes especiais por minuto
  pausesPerRun: number | null; // pausas por partida
  prizesPerRun: number | null; // tocos pagos e Botijas pegas, por partida
  tunedRuns: number | null; // partidas com ajuste de teste ativo
  versions: string[]; // versões do jogo das linhas, sem repetir
}


// =============================================================================
// =============================================================================
// A G R U P A R   E   R E S U M I R

/**
 * Agrupa as partidas e resume cada grupo.
 *
 * @param runs Partidas (do robô ou do diário exportado do jogo).
 * @param getKey Nome do grupo de cada partida.
 * @returns Um resumo por grupo, na ordem em que os grupos aparecem.
 */
export function summarizeRuns(
  runs: readonly ReportRun[],
  getKey: (run: ReportRun) => string,
): GroupSummary[] {
  const groups = new Map<string, ReportRun[]>();

  for (const run of runs) {
    const key = getKey(run);
    groups.set(key, [...(groups.get(key) ?? []), run]);
  }

  return [...groups.entries()].map(([key, group]) => summarizeGroup(key, group));
}

// Nome de grupo padrão: arquivo (--diario com vários), cenário (do robô), mapa, Promessa,
// preparo e perfil (ou "jogo"). Partida com ajuste de teste ativo sai num grupo à parte
// ("com ajuste"): ela nunca entra na comparação com o robô.
export function defaultGroupKey(run: ReportRun): string {
  const scenario = run.diagnostics?.scenario ?? `edição ${run.entry.edition}`;
  const profile = run.entry.label ?? run.entry.source;
  return [
    ...(run.file === undefined ? [] : [run.file]),
    scenario,
    run.entry.mapId,
    `Promessa ${run.entry.promise}`,
    run.entry.preparationId ?? 'nenhum',
    profile,
    ...(run.entry.tuned === true ? ['com ajuste'] : []),
  ].join(' · ');
}

function summarizeGroup(key: string, group: readonly ReportRun[]): GroupSummary {
  const failures = group.filter((run) => run.diagnostics?.isAiFailure === true);
  const valid = group.filter((run) => run.diagnostics?.isAiFailure !== true);
  const entries = valid.map((run) => run.entry);
  const robotRuns = group.flatMap((run) => (run.diagnostics === null ? [] : [run.diagnostics]));
  const totalMinutes = sum(entries.map((entry) => entry.seconds)) / 60;
  const stalls = robotRuns.flatMap((run) => run.stallEvents);

  return {
    key,
    runs: group.length,
    aiFailures: failures.length,
    aiFailureKinds: countBy(failures.map((run) => run.diagnostics?.verdict ?? '?')),
    valid: valid.length,
    completedRate: rate(entries, (entry) => entry.outcome === 'concluida'),
    fellRate: rate(entries, (entry) => entry.outcome === 'caiu'),
    leftRate: rate(entries, (entry) => entry.outcome === 'voltou'),
    bossReachedRate: rate(entries, (entry) => entry.bossReached),
    bossDefeatedRate: rate(entries, (entry) => entry.bossDefeated),
    averageSeconds: average(entries.map((entry) => entry.seconds)),
    medianKills: median(entries.map((entry) => entry.kills)),
    medianBlessings: median(entries.map((entry) => sum(Object.values(entry.blessings)))),
    footprintsPerMinute: totalMinutes > 0 ? sum(entries.map(countFootprints)) / totalMinutes : 0,
    fallsPerRun: getFallsPerRun(entries),
    guaranteeRate: rate(entries, (entry) => entry.guaranteeGold > 0),
    medianBagRatio: median(
      entries.map((entry) => (entry.gold - entry.guaranteeGold) / Math.max(1, entry.clearingGold)),
    ),
    averageGain: average(entries.map((entry) => entry.gold - entry.clearingGold)),
    totalRatio:
      sum(entries.map((entry) => entry.gold)) /
      Math.max(1, sum(entries.map((entry) => entry.clearingGold))),
    promiseFulfilledRate: rate(entries, (entry) => entry.promiseFulfilled),
    rootsPerRun: average(entries.map((entry) => entry.rootsEarned)),
    bestRecord: getBestRecord(entries),
    medianLevelGap: getMedianLevelGap(valid),
    bossGoldShare: getBossGoldShare(entries),
    hitsPerMinute: getHitsPerMinute(group),
    stallsPerRun: robotRuns.length === 0 ? null : stalls.length / robotRuns.length,
    wallStallShare:
      robotRuns.length === 0 ? null : rate(stalls, (stall) => stall.cause === 'parede'),
    wallPushShare:
      robotRuns.length === 0
        ? null
        : sum(robotRuns.map((run) => run.wallPushSeconds)) /
          Math.max(1e-9, sum(robotRuns.map((run) => run.seconds))),
    prizeRate: getPrizeRate(robotRuns),
    measures: getRunMeasures(entries),
  };
}

// Parte dos prêmios da mata que o robô pegou. Null se nenhuma virada chegou.
function getPrizeRate(runs: readonly RunDiagnostics[]): number | null {
  const offered = sum(runs.map((run) => run.prizesOffered));
  return offered === 0 ? null : sum(runs.map((run) => run.prizesTaken)) / offered;
}

// Encostadas por minuto: do diagnóstico do robô (a conta de sempre) ou, nas partidas de gente,
// da linha da versão 3. Null se nenhuma partida do grupo tiver o dado.
function getHitsPerMinute(group: readonly ReportRun[]): number | null {
  const counted = group.flatMap((run) => {
    if (run.diagnostics !== null) {
      return [{ hits: run.diagnostics.hitsTaken, seconds: run.diagnostics.seconds }];
    }
    const hits = run.entry.hitsTaken;
    return hits === null ? [] : [{ hits, seconds: run.entry.seconds }];
  });

  if (counted.length === 0) {
    return null;
  }
  return (
    sum(counted.map((item) => item.hits)) /
    Math.max(1e-9, sum(counted.map((item) => item.seconds)) / 60)
  );
}

// Medidas da versão 3 do Diário, só com as linhas que têm cada dado
function getRunMeasures(entries: readonly ExpeditionLogEntry[]): RunMeasures {
  const perMinute = (read: (entry: ExpeditionLogEntry) => number | null): number | null => {
    const known = entries.flatMap((entry) => {
      const value = read(entry);
      return value === null ? [] : [{ value, seconds: entry.seconds }];
    });
    return known.length === 0
      ? null
      : sum(known.map((item) => item.value)) /
          Math.max(1e-9, sum(known.map((item) => item.seconds)) / 60);
  };
  const levels = entries.flatMap((entry) => (entry.startLevel === null ? [] : [entry.startLevel]));
  const pauses = entries.flatMap((entry) => (entry.pauses === null ? [] : [entry.pauses]));
  const prizes = entries.flatMap((entry) => entry.prizes ?? []);
  const tuned = entries.flatMap((entry) => (entry.tuned === null ? [] : [entry.tuned]));

  return {
    medianStartLevel: levels.length === 0 ? null : median(levels),
    swapsPerMinute: perMinute((entry) => entry.swaps),
    specialsPerMinute: perMinute((entry) => entry.specials),
    pausesPerRun: pauses.length === 0 ? null : average(pauses),
    prizesPerRun: prizes.length === 0 ? null : average(prizes),
    tunedRuns: tuned.length === 0 ? null : tuned.filter(Boolean).length,
    versions: [...new Set(entries.flatMap((entry) => entry.gameVersion ?? []))],
  };
}

/**
 * Os ladrilhos onde o robô mais travou, por mapa: ajuda a achar gargalo de
 * navegação (muita "parede" no mesmo lugar) ou ponto de cerco ("perigo").
 *
 * @param runs Partidas do robô.
 * @param limit Quantos ladrilhos mostrar.
 * @returns Linhas de texto, do ladrilho com mais travamentos para o com menos.
 */
export function listStallHotspots(runs: readonly ReportRun[], limit = 8): string[] {
  const spots = new Map<string, { count: number; wall: number }>();

  for (const run of runs) {
    for (const stall of run.diagnostics?.stallEvents ?? []) {
      const key = `${run.entry.mapId} (${Math.floor(stall.x)}, ${Math.floor(stall.y)})`;
      const spot = spots.get(key) ?? { count: 0, wall: 0 };
      spot.count += 1;
      spot.wall += stall.cause === 'parede' ? 1 : 0;
      spots.set(key, spot);
    }
  }

  return [...spots.entries()]
    .sort((first, second) => second[1].count - first[1].count)
    .slice(0, limit)
    .map(([key, spot]) => {
      const danger = spot.count - spot.wall;
      return `${key}: ${spot.count} (parede ${spot.wall}, perigo ${danger})`;
    });
}

// Maior recorde gravado nas linhas. Null se nenhuma linha tiver o recorde (diário antigo).
function getBestRecord(entries: readonly ExpeditionLogEntry[]): number | null {
  const records = entries.flatMap((entry) =>
    entry.promiseRecord === null ? [] : [entry.promiseRecord],
  );
  return records.length === 0 ? null : Math.max(...records);
}

// Mediana de (nível das visagens no começo − nível de partida de quem saiu): do diagnóstico
// do robô ou, nas partidas de gente, da linha da versão 3 do Diário
function getMedianLevelGap(runs: readonly ReportRun[]): number | null {
  const gaps = runs.flatMap((run) => {
    if (run.diagnostics !== null) {
      return [run.diagnostics.enemyStartLevel - run.diagnostics.baseLevel];
    }
    const { enemyLevel, startLevel } = run.entry;
    return enemyLevel === null || startLevel === null ? [] : [enemyLevel - startLevel];
  });
  return gaps.length === 0 ? null : median(gaps);
}

/**
 * Parte das Patacas da bolsa que veio do chefe: soma de bossGold ÷ soma das Patacas
 * sem a garantia. Só conta as linhas com bossGold gravado.
 *
 * @returns De 0 a 1, ou null se nenhuma linha tiver bossGold (diário antigo).
 */
function getBossGoldShare(entries: readonly ExpeditionLogEntry[]): number | null {
  const known = entries.filter((entry) => entry.bossGold !== null);

  if (known.length === 0) {
    return null;
  }

  const bag = sum(known.map((entry) => entry.gold - entry.guaranteeGold));
  return bag > 0 ? sum(known.map((entry) => entry.bossGold ?? 0)) / bag : 0;
}

// Rastros de pacto e de laço entregues numa expedição
function countFootprints(entry: ExpeditionLogEntry): number {
  return sum(Object.values(entry.trails)) + sum(Object.values(entry.bonds));
}

// Quedas de cada encantado, em média por partida válida
function getFallsPerRun(entries: readonly ExpeditionLogEntry[]): Record<string, number> {
  const falls = countBy(entries.flatMap((entry) => entry.fallen));
  return Object.fromEntries(
    Object.entries(falls).map(([id, count]) => [id, count / Math.max(1, entries.length)]),
  );
}

function rate<T>(items: readonly T[], test: (item: T) => boolean): number {
  return items.length === 0 ? 0 : items.filter(test).length / items.length;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function average(values: readonly number[]): number {
  return values.length === 0 ? 0 : sum(values) / values.length;
}

function median(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[middle] ?? 0)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

function countBy(items: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    counts[item] = (counts[item] ?? 0) + 1;
  }
  return counts;
}


// =============================================================================
// =============================================================================
// T E X T O   D O   R E S U M O

/**
 * O resumo em Markdown: quatro tabelas (desfecho, bolsa perto da clareira,
 * Promessa e chefe, e diagnóstico do robô, com as falhas de IA) e os ladrilhos
 * onde mais travou.
 *
 * @param summaries Resumos por grupo (summarizeRuns).
 * @param title Título do resumo.
 * @param hotspots Linhas de listStallHotspots (vazio: a lista não aparece).
 */
export function formatReport(
  summaries: readonly GroupSummary[],
  title: string,
  hotspots: readonly string[] = [],
): string {
  const percent = (value: number) => `${Math.round(value * 100)}%`;
  const fixed = (value: number | null, digits = 1) =>
    value === null ? '-' : value.toFixed(digits);

  const outcomes = table(
    [
      'grupo',
      'partidas',
      'falha IA',
      'concluída',
      'caiu',
      'saiu',
      'chefe chegou',
      'chefe vencido',
      'tempo médio',
    ],
    summaries.map((group) => [
      group.key,
      String(group.runs),
      String(group.aiFailures),
      percent(group.completedRate),
      percent(group.fellRate),
      percent(group.leftRate),
      percent(group.bossReachedRate),
      percent(group.bossDefeatedRate),
      `${Math.round(group.averageSeconds)} s`,
    ]),
  );
  const loot = table(
    [
      'grupo',
      'visagens',
      'bênçãos',
      'pegadas/min',
      'bolsa ÷ clareira',
      'entregue ÷ clareira',
      'ganho médio',
      'garantia pagou',
      'quedas por partida',
    ],
    summaries.map((group) => [
      group.key,
      fixed(group.medianKills, 0),
      fixed(group.medianBlessings, 0),
      fixed(group.footprintsPerMinute, 2),
      `${group.medianBagRatio.toFixed(2)}x`,
      `${group.totalRatio.toFixed(2)}x`,
      `${Math.round(group.averageGain)} Patacas`,
      percent(group.guaranteeRate),
      formatFalls(group.fallsPerRun),
    ]),
  );
  const promises = table(
    [
      'grupo',
      'nível visagens − seu',
      'Promessa cumprida',
      'Raízes por partida',
      'recorde do mapa',
      'Patacas do chefe',
    ],
    summaries.map((group) => [
      group.key,
      group.medianLevelGap === null ? '-' : formatSigned(group.medianLevelGap),
      percent(group.promiseFulfilledRate),
      group.rootsPerRun.toFixed(2),
      formatRecord(group.bestRecord),
      group.bossGoldShare === null ? '-' : percent(group.bossGoldShare),
    ]),
  );
  const robot = table(
    [
      'grupo',
      'encostadas/min',
      'travamentos/partida',
      'travou na parede',
      'tempo empurrando parede',
      'prêmios da mata pegos',
      'falhas de IA',
    ],
    summaries.map((group) => [
      group.key,
      fixed(group.hitsPerMinute),
      fixed(group.stallsPerRun),
      group.wallStallShare === null ? '-' : percent(group.wallStallShare),
      group.wallPushShare === null ? '-' : percent(group.wallPushShare),
      group.prizeRate === null ? '-' : percent(group.prizeRate),
      formatCounts(group.aiFailureKinds),
    ]),
  );
  const measures = table(
    [
      'grupo',
      'nível de partida',
      'trocas/min',
      'especiais/min',
      'pausas por partida',
      'prêmios por partida',
      'com ajuste',
      'versão',
    ],
    summaries.map(({ key, measures: item }) => [
      key,
      fixed(item.medianStartLevel, 0),
      fixed(item.swapsPerMinute),
      fixed(item.specialsPerMinute),
      fixed(item.pausesPerRun),
      fixed(item.prizesPerRun),
      item.tunedRuns === null ? '-' : String(item.tunedRuns),
      item.versions.length === 0 ? '-' : item.versions.join(', '),
    ]),
  );

  return [
    `# ${title}`,
    '',
    'Falhas de IA (robô preso, saída sem querer, sem progresso) ficam fora das contas de',
    'desfecho e de bolsa. "bolsa ÷ clareira" é a mediana das Patacas da bolsa sem a garantia',
    'dividida pelo que a clareira renderia no mesmo tempo; "entregue ÷ clareira" já conta a',
    'garantia. Acima de 1x, sair valeu mais que ficar na clareira.',
    '',
    '## Desfecho',
    '',
    outcomes,
    '',
    '## Bolsa perto da clareira (custo de oportunidade)',
    '',
    loot,
    '',
    '## Promessa e chefe',
    '',
    'Promessa cumprida = Corpo-Seco vencido. "Patacas do chefe" é a parte das Patacas da',
    'bolsa (sem a garantia) que veio do chefe. "nível visagens − seu" é a mediana da',
    'diferença entre o nível das visagens no começo do mapa e o nível de partida de quem saiu.',
    '"-": diário antigo, sem o dado.',
    '',
    promises,
    '',
    '## Robô (para separar defeito do robô de dificuldade do jogo)',
    '',
    robot,
    '',
    '## Medidas da partida (Diário, versão 3)',
    '',
    'Contadas pela própria cena, iguais no jogo e no robô. "com ajuste": partidas com o',
    'painel "Ajustes" mudando algum número; elas saem num grupo à parte e nunca entram na',
    'comparação com o robô. "-": linha de antes da versão 3, sem o dado.',
    '',
    measures,
    '',
    ...formatHotspots(hotspots),
  ].join('\n');
}

// Lista dos ladrilhos onde mais travou (vazia: nada)
function formatHotspots(hotspots: readonly string[]): string[] {
  if (hotspots.length === 0) {
    return [];
  }
  const title = 'Onde o robô mais travou (mapa, coluna e linha do ladrilho):';
  return [title, '', ...hotspots.map((line) => `- ${line}`), ''];
}

// "+2", "0" ou "-1"
function formatSigned(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return rounded > 0 ? `+${rounded}` : String(rounded);
}

// "Promessa 3", "nenhum" ou "-" (linhas sem o recorde gravado)
function formatRecord(record: number | null): string {
  if (record === null) {
    return '-';
  }
  return record < 0 ? 'nenhum' : `Promessa ${record}`;
}

function formatFalls(falls: Record<string, number>): string {
  const parts = Object.entries(falls).map(([id, value]) => `${id} ${value.toFixed(2)}`);
  return parts.length === 0 ? 'ninguém' : parts.join(', ');
}

function formatCounts(counts: Record<string, number>): string {
  const parts = Object.entries(counts).map(([id, value]) => `${id} ${value}`);
  return parts.length === 0 ? 'nenhuma' : parts.join(', ');
}

// Tabela Markdown simples
function table(header: readonly string[], rows: readonly string[][]): string {
  const line = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}
