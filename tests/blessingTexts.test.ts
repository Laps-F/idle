/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/blessingTexts.test.ts
 * O que faz: confere os textos das 14 bênçãos, palavra por palavra, com os que o CEO aprovou em
 * 28/12/2026, e que o número deles sai do efeito e não é escrito à mão
 * (src/store/blessingSelectors.ts). A carta na tela está em tests/ExpeditionScreen.test.tsx.
 */

import { describe, expect, it } from 'vitest';

import { BLESSINGS } from '../src/data';
import { readBlessingTexts } from '../src/store/blessingSelectors';

// Bênção, frase da carta, número e frase dos detalhes (docs/direcao-arte/partes/textos-mata.md)
const APPROVED = [
  ['Mão benta', 'Golpe mais forte', '20%', 'O golpe comum bate 20% mais forte.'],
  ['Vento a favor', 'Golpe mais rápido', '15%', 'O golpe comum sai 15% mais rápido.'],
  ['Olho comprido', 'Golpe mais longe', '20%', 'O golpe comum vai 20% mais longe.'],
  ['Dois caminhos', 'Acerta mais uma visagem', '+1', 'O golpe comum acerta mais uma visagem.'],
  ['Corpo fechado', 'Encostada dói menos', '15%', 'Encostada tira 15% menos vida.'],
  ['Água benta', 'Cura a cada visagem', '2%', 'Cada visagem vencida cura 2% da vida.'],
  ['Pé ligeiro', 'Anda mais rápido', '10%', 'Quem está em campo anda 10% mais rápido.'],
  ['Paciência de santo', 'Especial volta antes', '15%', 'Todo especial volta 15% mais rápido.'],
  ['Chamado do rastro', 'Pega pegada de longe', '3 vezes', 'A pegada vem de 3 vezes mais longe.'],
  [
    'Gorro encantado',
    'Redemoinho maior',
    '40%',
    'Redemoinho 40% maior. Volta 15% mais rápido.',
  ],
  [
    'Pés bem virados',
    'Pés virados duram mais',
    '40%',
    'Pés virados 40% maiores. Voltam 15% mais rápido.',
  ],
  ['Voz do rio', 'Canto cura mais', '40%', 'O Canto cura 40% a mais. Volta 15% mais rápido.'],
  ['Montada no caititu', 'Assobio mais longe', '40%', 'Assobio 40% maior. Volta 15% mais rápido.'],
  [
    'Olhos de brasa',
    'Rastro de fogo mais forte',
    '40%',
    'Rastro de fogo 40% mais forte. Volta 15% mais rápido.',
  ],
];

const find = (id: string) => {
  const blessing = BLESSINGS.find((one) => one.id === id);
  if (blessing === undefined) {
    throw new Error(`Bênção "${id}" não existe.`);
  }
  return blessing;
};

describe('textos das bênçãos', () => {
  it('são os aprovados, com os números da regra', () => {
    const texts = BLESSINGS.map((blessing) => {
      const { cardText, cardNumber, description } = readBlessingTexts(blessing);
      return [blessing.name, cardText, cardNumber, description];
    });
    expect(texts).toEqual(APPROVED);
  });

  it('nenhum número é escrito à mão: nos dados, só a vaga dele', () => {
    for (const { cardText, description } of BLESSINGS) {
      expect(`${cardText} ${description}`).not.toMatch(/\d/);
    }
  });

  it('mudou a regra, mudou o texto', () => {
    const read = (id: string, changes: object) => readBlessingTexts({ ...find(id), ...changes });
    expect(read('mao-benta', { modifiers: { attackDamage: 1.35 } })).toMatchObject({
      cardNumber: '35%',
      description: 'O golpe comum bate 35% mais forte.',
    });
    expect(read('corpo-fechado', { modifiers: { damageTaken: 0.7 } }).cardNumber).toBe('30%');
    expect(read('chamado-do-rastro', { modifiers: { pickupRange: 2.5 } }).cardNumber).toBe(
      '2,5 vezes',
    );
    expect(read('voz-do-rio', { specialPower: 1.5, specialCooldown: 0.8 }).description).toBe(
      'O Canto cura 50% a mais. Volta 20% mais rápido.',
    );
  });
});
