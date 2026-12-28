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
 * As duas folhas são do papel da Mata Atlântica, o único bioma que existe. A noite do mapa ainda
 * não foi feita (docs/direcao-arte/decisoes.md, decisão 7).
 *
 * Mapa:
 *   1. Tipos
 *   2. Folhas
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
  },
};
