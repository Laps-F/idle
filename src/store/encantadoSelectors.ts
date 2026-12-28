/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/store/encantadoSelectors.ts
 * O que faz: junta, para a Fogueira, tudo o que se sabe de cada encantado numa página só: quem é, a
 * quadra, o que falta para o pacto, o nível e o golpe, e o laço. Cada parte continua calculada no
 * seletor dela (selectors.ts e bondSelectors.ts). Aqui só se juntam.
 */

import { getEncantado } from '../domain/catalog';
import { selectBondViews } from './bondSelectors';
import type { BondView } from './bondSelectors';
import { selectPacts, selectPartyCards } from './selectors';
import type { PactView, PartyCardView } from './selectors';
import { createStableSelector } from './selectorTools';
import type { GameSnapshot } from './types';

// =============================================================================
// =============================================================================
// P Á G I N A   D E   C A D A   E N C A N T A D O

export interface EncantadoPageView {
  id: string;
  name: string;
  origin: PartyCardView['origin'];
  rarity: PartyCardView['rarity'];
  verse: string; // a quadra dele
  card: PartyCardView | null; // null: ainda não anda com a pessoa
  pact: PactView | null; // null: entra na escolha do começo, sem pacto
  bond: BondView | null; // null: sem laço para mostrar
}

// Quem a pessoa já tem, na ordem em que chegou, e depois quem ainda falta pelo pacto
export const selectEncantadoPages = createStableSelector(
  (snapshot: GameSnapshot): EncantadoPageView[] => {
    const cards = selectPartyCards(snapshot);
    const pacts = selectPacts(snapshot);
    const bonds = selectBondViews(snapshot);
    const ids = new Set([...cards.map(({ id }) => id), ...pacts.map(({ id }) => id)]);

    return [...ids].map((id) => {
      const { name, origin, rarity, verse } = getEncantado(id);
      return {
        id,
        name,
        origin,
        rarity,
        verse,
        card: cards.find((card) => card.id === id) ?? null,
        pact: pacts.find((pact) => pact.id === id) ?? null,
        bond: bonds.find((bond) => bond.id === id) ?? null,
      };
    });
  },
);
