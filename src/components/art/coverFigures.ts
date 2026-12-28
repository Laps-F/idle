/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/art/coverFigures.ts
 * O que faz: entrega as figuras de corpo inteiro da capa e da escolha, com os rostos aprovados em
 * 28/12/2026. Os arquivos .svg saem de docs/direcao-arte/abertura-fonte/exportar-capa.py: não se
 * editam à mão. São nossos e fixos, por isso podem entrar direto na página.
 *
 * O papel dos cortes é "currentColor": quem mostra a figura escolhe a cor do texto igual à do
 * fundo.
 */

import boitata from './cover/boitata.svg?raw';
import broto from './cover/broto.svg?raw';
import caipora from './cover/caipora.svg?raw';
import curupira from './cover/curupira.svg?raw';
import iara from './cover/iara.svg?raw';
import dryForest from './cover/mata-seca.svg?raw';
import saci from './cover/saci.svg?raw';
import frontTrunks from './cover/troncos.svg?raw';

// =============================================================================
// =============================================================================
// F I G U R A S

const FIGURES: Record<string, string> = { saci, curupira, iara, caipora, boitata };

// As peças do cenário da capa, na prancha de 1366 por 768
export const SCENERY = {
  dryForest: getInside(dryForest),
  frontTrunks: getInside(frontTrunks),
  sprout: getInside(broto),
} as const;

// Quem tem figura de capa
export const COVER_FIGURE_IDS: readonly string[] = Object.keys(FIGURES);

// O desenho de um encantado, na prancha de 120 por 120. Vazio se ele ainda não tem figura de capa.
export function getCoverFigure(encantadoId: string): string {
  return getInside(FIGURES[encantadoId] ?? '');
}

// A mesma figura como sombra: só papel, com os cortes na cor do fundo
export function getCoverShadow(encantadoId: string, color: string): string {
  return getCoverFigure(encantadoId).replace(/(fill|stroke)="#[0-9a-fA-F]{6}"/g, `$1="${color}"`);
}

// Onde fica o rosto de cada um, na prancha: canto e lado do quadro. O do Boitatá é outro desenho
// (rosto-boitata, em placeArt.ts)
const FACE_FRAMES: Record<string, string> = {
  saci: '22 -8 82 82',
  curupira: '18 -8 82 82',
  iara: '18 -8 82 82',
  caipora: '16 -8 72 72',
};

// O quadro do rosto, para usar como viewBox. Null: ele não tem figura nova.
export function getFaceFrame(encantadoId: string): string | null {
  return encantadoId in FIGURES ? (FACE_FRAMES[encantadoId] ?? null) : null;
}

// O que está dentro da folha do arquivo
function getInside(file: string): string {
  return file.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}
