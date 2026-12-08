/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/utils/version.ts
 * O que faz: a versão do jogo, para a linha do Diário de Expedições saber de
 * qual jogo veio (Fatia 6, 07/12/2026).
 *
 * O número entra no build pelo vite.config.ts (__GAME_VERSION__): a versão do
 * package.json mais o commit, como "0.0.0+5f7c9ff". Fora do Vite (o robô de
 * testes, que roda com tsx), o nome não existe e vale "dev"; o robô usa a dele
 * (tools/robo/version.ts), no mesmo formato.
 */

// Trocado pelo Vite no build e nos testes (define em vite.config.ts)
declare const __GAME_VERSION__: string | undefined;

export const GAME_VERSION: string =
  typeof __GAME_VERSION__ === 'string' ? __GAME_VERSION__ : 'dev';
