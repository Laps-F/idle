/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tools/robo/version.ts
 * O que faz: a versão do jogo que o robô grava em cada linha do Diário, no
 * mesmo formato do build (vite.config.ts): versão do package.json mais o
 * commit, como "0.0.0+5f7c9ff". Lida uma vez por execução.
 */

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

let cached: string | null = null;

/**
 * Versão do jogo para as linhas do robô.
 *
 * @returns "versão+commit"; sem Git, "versão+sem-git".
 */
export function readGameVersion(): string {
  if (cached === null) {
    const packagePath = fileURLToPath(new URL('../../package.json', import.meta.url));
    const parsed = JSON.parse(readFileSync(packagePath, 'utf8')) as { version?: unknown };
    const version = typeof parsed.version === 'string' ? parsed.version : '0.0.0';
    cached = `${version}+${readCommit()}`;
  }
  return cached;
}

// Commit curto do Git, ou "sem-git" fora de um repositório
function readCommit(): string {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'sem-git';
  }
}
