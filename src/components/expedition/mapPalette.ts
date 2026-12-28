/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/mapPalette.ts
 * O que faz: as cores do chão da expedição: o papel do folheto, a trilha, a água, o mato e os
 * riscos de perigo. São duas folhas: a da mata e a do Duelo, que perde o capim riscado e fica um
 * passo mais escura, rumo ao anil. É só dado. Quem usa é mapGround.ts e quem risca o chão.
 *
 * Riscos de perigo: todos são da cor da terra. O vermelho (ember) fica só no par de talhos mais
 * perto de quem joga, quando a investida já vem (groundMarks.ts), na faixa da Mula e nos golpes do
 * Duelo. Quem avisa é a forma: aberta ainda mira, fechada já vem.
 *
 * "Avisos fortes", em Configurações, troca só os riscos (getPalette): quase tinta, e mais grossos.
 *
 * As duas folhas são do papel da Mata Atlântica, o único bioma que existe. A noite do mapa ainda
 * não foi feita (docs/direcao-arte/decisoes.md, decisão 7).
 *
 * Mapa:
 *   1. Tipos
 *   2. Folhas
 *   3. Avisos fortes
 */

// =============================================================================
// =============================================================================
// T I P O S

// As cores de um risco de perigo no chão, da mais leve para a mais forte
export interface DangerInks {
  tint: string; // chão pisado: a faixa inteira
  filled: string; // a parte da faixa que já encheu
  shallow: string; // terra rasa: ainda mira
  deep: string; // terra funda: já encheu, ou já vem
  ember: string; // brasa: só perto de quem joga
  weight: number; // grossura dos talhos. 1 é o normal.
}

export interface MapPalette {
  id: 'mata' | 'duelo';
  paper: string;
  fiber: string; // fios do papel, quase da cor dele
  hatch: string | null; // capim riscado. Null: chão vazio.
  trail: string;
  water: string;
  wave: string;
  waterEdge: string;
  tree: string;
  leaf: string;
  treeEdge: string;
  danger: DangerInks;
}


// =============================================================================
// =============================================================================
// F O L H A S

// A folha de sempre
export const FOREST_PALETTE: MapPalette = {
  id: 'mata',
  paper: '#a9d3a0',
  fiber: '#a1cb98',
  hatch: '#92b589',
  trail: '#c6dcb6',
  water: '#6b9cba',
  wave: '#93bdd2',
  waterEdge: '#2d404a',
  tree: '#54824a',
  leaf: '#72a866',
  treeEdge: '#2d3723',
  danger: {
    tint: '#9ebe8f',
    filled: '#91a77c',
    shallow: '#6a7253',
    deep: '#514d37',
    ember: '#8d2918',
    weight: 1,
  },
};

// A folha do Duelo: só a pessoa e ele têm cor. Mato e água guardam a beira, porque ainda barram.
export const DUEL_PALETTE: MapPalette = {
  id: 'duelo',
  paper: '#93b896',
  fiber: '#8cb08f',
  hatch: null,
  trail: '#9abc9b',
  water: '#76968a',
  wave: '#87a991',
  waterEdge: '#2a3a63',
  tree: '#82a184',
  leaf: '#748e74',
  treeEdge: '#25241d',
  danger: {
    tint: '#8ba887',
    filled: '#829575',
    shallow: '#5a5f49',
    deep: '#403b2c',
    ember: '#6c2416',
    weight: 1,
  },
};


// =============================================================================
// =============================================================================
// A V I S O S   F O R T E S

const STRONG_WEIGHT = 1.55;

// As mesmas folhas, com o risco pronto para quem enxerga pouco
const STRONG_FOREST: MapPalette = {
  ...FOREST_PALETTE,
  danger: {
    tint: '#86a876',
    filled: '#6d8259',
    shallow: '#3f4431',
    deep: '#1b1612',
    ember: '#8f1605',
    weight: STRONG_WEIGHT,
  },
};

const STRONG_DUEL: MapPalette = {
  ...DUEL_PALETTE,
  danger: {
    tint: '#74916f',
    filled: '#61735a',
    shallow: '#373a2b',
    deep: '#15110e',
    ember: '#7d1204',
    weight: STRONG_WEIGHT,
  },
};

// A folha de agora
export function getPalette(id: MapPalette['id'], hasStrongWarnings: boolean): MapPalette {
  if (id === 'duelo') {
    return hasStrongWarnings ? STRONG_DUEL : DUEL_PALETTE;
  }
  return hasStrongWarnings ? STRONG_FOREST : FOREST_PALETTE;
}
