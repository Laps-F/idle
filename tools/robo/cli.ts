/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/cli.ts
 * O que faz: a linha de comando do robô de testes. Joga N expedições para
 * cada combinação de cenário (minutos de clareira e comitiva), mapa, preparo
 * e perfil, mostra o resumo de calibragem e grava os arquivos:
 *
 *   diario.json       as partidas no formato do Diário de Expedições
 *   diario.csv        as mesmas, para planilha
 *   diagnostico.json  o diagnóstico do robô em cada partida (travamentos, modos)
 *   resumo.md         o resumo que aparece no terminal
 *
 * Também resume diários exportados do jogo (botão "Baixar JSON" da aba
 * Expedições), com --diario. Com vários arquivos separados por vírgula, cada
 * arquivo vira um grupo à parte (o nome do arquivo abre o nome do grupo).
 *
 * Uso (na pasta do projeto):
 *   npm run robo
 *   npm run robo -- --partidas 50 --mapas brejo-escuro --perfis agressivo
 *   npm run robo -- --minutos 5,20,60 --comitiva solo,dupla,trio --preparos todos
 *   npm run robo -- --promessa 0,1,2,3 --minutos 20,60 --reacao 0.3
 *   npm run robo -- --diario ~/Downloads/diario-de-expedicoes-2026-12-02.json
 *   npm run robo -- --diario julia.json,ana.json
 *   npm run robo -- --ajuda
 *
 * Roda pelo tsx (fora do Vite e do navegador), então não trava a tela do jogo.
 *
 * Mapa:
 *   1. Opções
 *   2. Rodar
 *   3. Arquivos
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { EXPEDITION_MAPS } from '../../src/data/world';
import { EXPEDITION_PREPARATIONS } from '../../src/data/expeditionPreparations';
import { hasExpeditionMap, hasExpeditionPreparation } from '../../src/domain/catalog';
import { exportLogAsCsv, exportLogAsJson } from '../../src/domain/expeditionLog';
import { sanitizeExpeditionLog } from '../../src/store/saveExpedition';
import { isRecord } from '../../src/utils/object';
import { findProfile, PROFILE_IDS } from './profiles';
import type { BotProfile } from './profiles';
import { defaultGroupKey, formatReport, listStallHotspots, summarizeRuns } from './report';
import type { ReportRun } from './report';
import { runExpedition, STEP_SECONDS } from './runExpedition';
import {
  checkParty,
  growGame,
  NAMED_PARTIES,
  withParty,
  withPreparationCost,
  withPromiseRecord,
} from './setup';

// =============================================================================
// =============================================================================
// O P Ç Õ E S

export interface CliOptions {
  runs: number;
  mapIds: string[];
  profiles: BotProfile[];
  preparations: (string | null)[];
  minutes: number[];
  parties: { name: string; ids: string[] }[];
  seed: number;
  reactionSeconds: number;
  promises: number[];
  outputDir: string | null;
  diaryFiles: string[] | null; // --diario: arquivos exportados do jogo, na ordem
}

const HELP = `
Robô de testes da expedição (Encantados)

  --partidas N        expedições por combinação (padrão 20)
  --mapas a,b         mapas (padrão: todos).
                      Disponíveis: ${EXPEDITION_MAPS.map((map) => map.id).join(', ')}
  --perfis a,b        perfis (padrão: todos). Disponíveis: ${PROFILE_IDS.join(', ')}
  --preparos a,b      preparos: nenhum, todos ou ids (padrão: nenhum).
                      Disponíveis: ${EXPEDITION_PREPARATIONS.map((item) => item.id).join(', ')}
  --minutos a,b       minutos de clareira antes de sair (padrão: 20)
  --comitiva a,b      solo, dupla, trio ou ids com + (ex.: iara+caipora). Padrão: trio.
                      ${Object.entries(NAMED_PARTIES)
                        .map(([name, ids]) => `${name}: ${ids.join('+')}`)
                        .join('. ')}.
                      Só um inicial (saci, iara ou curupira) por comitiva, como no jogo
  --seed N            primeira seed (padrão 100). A partida i usa seed + i.
  --reacao S          segundos entre duas decisões do robô, para imitar o tempo de
                      reação de uma pessoa (padrão 0.1: decide a cada passo)
  --promessa a,b      Promessas a jogar em cada mapa (padrão 0). Da 1 em diante, o
                      recorde do mapa é forçado para a Promessa de baixo, para ela
                      ficar liberada e render as Raízes da primeira vez
  --saida pasta       onde gravar os arquivos (padrão: tools/robo/saida/<data-hora>)
  --sem-arquivos      só mostra o resumo
  --diario a,b        resume diários exportados do jogo, sem jogar. Com vários
                      arquivos, um grupo por arquivo
  --ajuda             mostra esta ajuda
`;

/**
 * Lê os argumentos da linha de comando.
 *
 * @param args Argumentos depois de "npm run robo --".
 * @returns As opções, ou null com --ajuda.
 * @throws Error com opção que não existe ou valor inválido (a mensagem diz qual).
 */
export function parseOptions(args: readonly string[]): CliOptions | null {
  const values = new Map<string, string>();
  const flags = new Set<string>();

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? '';
    const next = args[index + 1];

    if (!arg.startsWith('--')) {
      throw new Error(`Não entendi "${arg}". Use --ajuda.`);
    }
    if (next === undefined || next.startsWith('--')) {
      flags.add(arg.slice(2));
    } else {
      values.set(arg.slice(2), next);
      index += 1;
    }
  }

  if (flags.has('ajuda')) {
    return null;
  }

  const list = (name: string) => values.get(name)?.split(',').map((item) => item.trim()) ?? null;
  const mapIds = list('mapas') ?? EXPEDITION_MAPS.map((map) => map.id);
  const unknownMap = mapIds.find((id) => !hasExpeditionMap(id));

  if (unknownMap !== undefined) {
    throw new Error(`Mapa "${unknownMap}" não existe.`);
  }

  return {
    runs: toPositiveInteger(values.get('partidas'), 20, 'partidas'),
    mapIds,
    profiles: (list('perfis') ?? PROFILE_IDS).map((id) => {
      const profile = findProfile(id);
      if (profile === null) {
        throw new Error(`Perfil "${id}" não existe. Use: ${PROFILE_IDS.join(', ')}.`);
      }
      return profile;
    }),
    preparations: parsePreparations(list('preparos')),
    minutes: (list('minutos') ?? ['20']).map((text) =>
      toPositiveInteger(text, 20, 'minutos', true),
    ),
    parties: (list('comitiva') ?? ['trio']).map(parseParty),
    seed: toPositiveInteger(values.get('seed'), 100, 'seed', true),
    reactionSeconds: parseReaction(values.get('reacao')),
    promises: (list('promessa') ?? ['0']).map((text) =>
      toPositiveInteger(text, 0, 'promessa', true),
    ),
    outputDir: flags.has('sem-arquivos') ? null : (values.get('saida') ?? defaultOutputDir()),
    diaryFiles: list('diario') ?? null,
  };
}

// Nome curto (NAMED_PARTIES) ou ids com "+". Recusa já aqui a comitiva que não existe no jogo,
// antes de crescer a clareira.
function parseParty(name: string): { name: string; ids: string[] } {
  const ids = NAMED_PARTIES[name] ?? name.split('+');
  checkParty(ids);
  return { name, ids };
}

function parsePreparations(ids: string[] | null): (string | null)[] {
  if (ids === null) {
    return [null];
  }
  if (ids.includes('todos')) {
    return [null, ...EXPEDITION_PREPARATIONS.map((item) => item.id)];
  }
  return ids.map((id) => {
    if (id === 'nenhum') {
      return null;
    }
    if (!hasExpeditionPreparation(id)) {
      throw new Error(`Preparo "${id}" não existe.`);
    }
    return id;
  });
}

function parseReaction(text: string | undefined): number {
  if (text === undefined) {
    return STEP_SECONDS;
  }
  const value = Number(text);
  if (!Number.isFinite(value) || value < STEP_SECONDS) {
    throw new Error(`--reacao precisa ser um número a partir de ${STEP_SECONDS}.`);
  }
  return value;
}

function toPositiveInteger(
  text: string | undefined,
  fallback: number,
  name: string,
  allowZero = false,
): number {
  if (text === undefined) {
    return fallback;
  }
  const value = Number(text);
  if (!Number.isInteger(value) || value < (allowZero ? 0 : 1)) {
    const limit = allowZero ? '' : ' maior que zero';
    throw new Error(`--${name} precisa ser um número inteiro${limit}.`);
  }
  return value;
}

function defaultOutputDir(): string {
  const stamp = new Date().toISOString().slice(0, 19).replaceAll(':', '-');
  return join('tools', 'robo', 'saida', stamp);
}


// =============================================================================
// =============================================================================
// R O D A R

function main(): void {
  const options = parseOptions(process.argv.slice(2));

  if (options === null) {
    console.log(HELP);
    return;
  }

  if (options.diaryFiles !== null) {
    summarizeDiaries(options.diaryFiles);
    return;
  }

  const runs = playAll(options);
  const report = formatReport(
    summarizeRuns(runs, defaultGroupKey),
    'Robô de testes: calibragem da expedição',
    listStallHotspots(runs),
  );
  console.log(`\n${report}`);

  if (options.outputDir !== null) {
    writeFiles(options.outputDir, runs, report);
    console.log(`Arquivos gravados em ${options.outputDir}`);
  }
}

// Joga todas as combinações pedidas
function playAll(options: CliOptions): ReportRun[] {
  const runs: ReportRun[] = [];
  const startedAt = performance.now();

  for (const minutes of options.minutes) {
    const grown = growGame(minutes);

    for (const party of options.parties) {
      const reaction =
        options.reactionSeconds > STEP_SECONDS ? ` reação ${options.reactionSeconds}s` : '';
      const scenario = `${minutes} min ${party.name}${reaction}`;
      const withTeam = withParty(grown.state, party.ids);

      for (const mapId of options.mapIds) {
        for (const promise of options.promises) {
          const withRecord = withPromiseRecord(withTeam, [mapId], promise, grown.now);

          for (const preparationId of options.preparations) {
            const base = withPreparationCost(withRecord, preparationId);

            for (const profile of options.profiles) {
              for (let index = 0; index < options.runs; index += 1) {
                const result = runExpedition({
                  base,
                  now: grown.now,
                  mapId,
                  preparationId,
                  profile,
                  seed: options.seed + index,
                  scenario,
                  reactionSeconds: options.reactionSeconds,
                  promise,
                });
                runs.push({
                  entry: { ...result.entry, id: runs.length + 1 },
                  diagnostics: result.diagnostics,
                });
              }
              const seconds = ((performance.now() - startedAt) / 1000).toFixed(0);
              console.error(
                `  ${scenario} | ${mapId} | Promessa ${promise} | ` +
                  `${preparationId ?? 'nenhum'} | ${profile.id}: ` +
                  `${options.runs} partidas (${seconds} s até agora)`,
              );
            }
          }
        }
      }
    }
  }
  return runs;
}

// Resume diários exportados do jogo (formato de exportLogAsJson), um grupo por arquivo
function summarizeDiaries(files: readonly string[]): void {
  const diaries = files.map((file) => ({ name: file, text: readFileSync(file, 'utf8') }));
  const runs = readDiaryRuns(diaries);
  console.log(formatReport(summarizeRuns(runs, defaultGroupKey), `Diário: ${files.join(', ')}`));
}

/**
 * Lê diários exportados do jogo e devolve as partidas para o resumo.
 *
 * Cada linha passa pela mesma conferência do salvamento (src/store/saveExpedition.ts):
 * linha estragada é descartada, e linha das versões 1 e 2 entra com os campos novos como
 * null. Com mais de um arquivo, cada partida leva o nome do arquivo dela (sem a pasta),
 * que abre o nome do grupo no resumo.
 *
 * @param diaries Nome e texto de cada arquivo, na ordem.
 * @returns As partidas, na ordem dos arquivos.
 * @throws Error se um arquivo não for JSON ou não tiver "entries".
 */
export function readDiaryRuns(diaries: readonly { name: string; text: string }[]): ReportRun[] {
  const hasManyFiles = diaries.length > 1;

  return diaries.flatMap(({ name, text }) => {
    const parsed: unknown = JSON.parse(text);

    if (!isRecord(parsed) || !Array.isArray(parsed.entries)) {
      throw new Error(`${name} não parece um diário exportado (falta "entries").`);
    }

    const entries = sanitizeExpeditionLog(parsed.entries, Infinity);
    const file = hasManyFiles ? basename(name) : undefined;
    return entries.map((entry) =>
      file === undefined ? { entry, diagnostics: null } : { entry, diagnostics: null, file },
    );
  });
}


// =============================================================================
// =============================================================================
// A R Q U I V O S

function writeFiles(directory: string, runs: readonly ReportRun[], report: string): void {
  mkdirSync(directory, { recursive: true });
  const entries = runs.map((run) => run.entry);
  writeFileSync(join(directory, 'diario.json'), exportLogAsJson(entries));
  writeFileSync(join(directory, 'diario.csv'), exportLogAsCsv(entries));
  writeFileSync(
    join(directory, 'diagnostico.json'),
    JSON.stringify(
      runs.map((run) => ({ id: run.entry.id, ...run.diagnostics })),
      null,
      2,
    ),
  );
  writeFileSync(join(directory, 'resumo.md'), report);
}

// Roda só pela linha de comando. Importado (nos testes), não joga nada.
const isCommandLine =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCommandLine) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
