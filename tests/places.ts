/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: tests/places.ts
 * O que faz: ajudas dos testes de tela para andar pelos lugares da clareira: que portas estão
 * abertas, com que carimbo, entrar por uma e voltar. Não é um teste.
 */

import { act } from 'react';

// =============================================================================
// =============================================================================
// P O R T A S

const DOORS = '[aria-label="Lugares da clareira"] button';

const readDoors = () => [...document.querySelectorAll<HTMLButtonElement>(DOORS)];

// Dentro da peça, o nome é o primeiro texto da porta. O carimbo, se houver, vem depois
const readTexts = (door: HTMLButtonElement) =>
  [...door.querySelectorAll('span span')].map(({ textContent }) => textContent);

export const listPlaces = () => readDoors().map((door) => readTexts(door)[0]);

export function findDoor(name: string): HTMLButtonElement {
  const door = readDoors()[listPlaces().indexOf(name)];
  if (door === undefined) {
    throw new Error(`Porta "${name}" fechada ou fora da tela.`);
  }
  return door;
}

export const getStamp = (name: string) =>
  readTexts(findDoor(name))[1] ?? null;

export async function enterPlace(name: string): Promise<void> {
  const door = findDoor(name);
  await act(async () => door.click());
}

// "Voltar", no canto de cada lugar
export async function leavePlace(): Promise<void> {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('main button')];
  const back = buttons.find(({ textContent }) => textContent === 'Voltar');
  if (back === undefined) {
    throw new Error('Não há "Voltar": a pessoa não está num lugar.');
  }
  await act(async () => back.click());
}

// Pela Porteira, com o que já estiver escolhido. Na clareira, entra nela antes.
export async function depart(): Promise<void> {
  if (readDoors().length > 0) {
    await enterPlace('Porteira');
  }
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('main button')];
  const button = buttons.find(({ textContent }) => textContent?.startsWith('Partir para '));
  if (button === undefined) {
    throw new Error('Não há "Partir" na tela.');
  }
  await act(async () => button.click());
}
