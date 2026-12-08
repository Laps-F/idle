/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: vite.config.ts
 * O que faz: configuração do Vite (servidor local e build).
 *
 * O jogo é publicado no GitHub Pages em https://laps-f.github.io/idle/, ou
 * seja, dentro da pasta /idle/ do site. Por isso o build usa essa base: sem
 * ela, o navegador procuraria os arquivos em /assets/ e a página abriria em
 * branco. O npm run preview usa a mesma base, então abre em
 * http://localhost:4173/idle/. Só o servidor de desenvolvimento (npm run dev)
 * continua em /.
 *
 * Mudou o nome do repositório ou passou a usar um domínio próprio? Troque
 * PAGES_BASE (domínio próprio usa '/').
 *
 * Versão do jogo (Fatia 6, 07/12/2026): __GAME_VERSION__ entra no código com a
 * versão do package.json mais o commit ("0.0.0+5f7c9ff"; sem Git, "+sem-git").
 * Vai para cada linha do Diário de Expedições (src/utils/version.ts). O robô
 * monta o mesmo texto em tools/robo/version.ts.
 */

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const PAGES_BASE = '/idle/';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview === true ? PAGES_BASE : '/',
  plugins: [react(), tailwindcss()],
  define: { __GAME_VERSION__: JSON.stringify(readGameVersion()) },
}));

// Versão do package.json mais o commit atual
function readGameVersion(): string {
  const text = readFileSync(new URL('./package.json', import.meta.url), 'utf8');
  const parsed = JSON.parse(text) as { version?: unknown };
  const version = typeof parsed.version === 'string' ? parsed.version : '0.0.0';
  return `${version}+${readCommit()}`;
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
