/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/cover/CoverArt.tsx
 * O que faz: o desenho da capa. A mata seca, com as lendas sumindo em sombra entre os troncos.
 * Quem já está na comitiva volta à frente, em tinta e com a pele de cada um. No jogo novo não há
 * ninguém: só o broto do juazeiro, a única coisa verde.
 */

import { useMemo } from 'react';

import { COVER_FIGURE_IDS, getCoverFigure, getCoverShadow, SCENERY } from '../art/coverFigures';

// =============================================================================
// =============================================================================
// D E S E N H O

const SHADOW_COLOR = '#e1d4b8'; // papel um pouco mais claro que o fundo

// Onde cada lenda some: canto e tamanho, na prancha de 1366 por 768
const SHADOW_PLACES: Record<string, readonly [x: number, y: number, scale: number]> = {
  boitata: [560, 470, 1.35],
  curupira: [738, 440, 1.5],
  iara: [1112, 470, 1.4],
  caipora: [1206, 420, 1.45],
  saci: [930, 428, 1.6],
};

// Onde fica quem está na comitiva, na ordem dela
const PARTY_LEFTS = [830, 1010, 648];
const PARTY_TOP = 438;
const PARTY_SCALE = 2.05;

// Em tela estreita o desenho fica embaixo do texto, encostado em quem está na frente
const ART_CLASS =
  'absolute bottom-0 left-0 h-[58%] w-[117%] max-w-none text-pardo sm:h-full sm:w-full';

interface CoverArtProps {
  party: readonly string[]; // ids da comitiva. Vazia: jogo novo
}

export function CoverArt({ party }: CoverArtProps) {
  const partyKey = party.join('|');
  const drawing = useMemo(() => drawCover(partyKey === '' ? [] : partyKey.split('|')), [partyKey]);

  return (
    <svg
      viewBox="0 0 1366 768"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className={ART_CLASS}
      dangerouslySetInnerHTML={{ __html: drawing }}
    />
  );
}

// De trás para a frente: mata, lendas em sombra, troncos, comitiva ou broto
function drawCover(party: readonly string[]): string {
  const shadows = COVER_FIGURE_IDS.filter((id) => !party.includes(id)).map((id) => {
    const [x, y, scale] = SHADOW_PLACES[id] ?? [0, 0, 0];
    return place(getCoverShadow(id, SHADOW_COLOR), x, y, scale);
  });
  const members = party.map((id, index) =>
    place(getCoverFigure(id), PARTY_LEFTS[index] ?? 0, PARTY_TOP, PARTY_SCALE),
  );
  const front = members.length === 0 ? [SCENERY.sprout] : members;
  return [SCENERY.dryForest, ...shadows, SCENERY.frontTrunks, ...front].join('');
}

function place(figure: string, x: number, y: number, scale: number): string {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${figure}</g>`;
}
