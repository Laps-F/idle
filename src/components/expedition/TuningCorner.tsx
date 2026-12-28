/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/TuningCorner.tsx
 * O que faz: o canto de quem desenvolve, por cima do mapa, só com "?ajustes" no endereço: o botão
 * "Ajustes" e a lista das imagens que ainda podem entrar no lugar dos desenhos.
 */

import { TuningButton } from '../debug/TuningPanel';
import {
  EXIT_SPRITE,
  FOOTPRINT_SPRITE,
  getPlayerSprite,
  getProjectileSprite,
  listTileSprites,
} from './sprites';
import type { SpriteSlot } from './sprites';

// =============================================================================
// =============================================================================
// C A N T O

export function TuningCorner() {
  return (
    <div className="absolute top-2 left-2 text-sm">
      <div className="w-max bg-jornal">
        <TuningButton />
      </div>
      <SpriteLegend />
    </div>
  );
}

// A cor de cada coisa do mapa e o arquivo de imagem que vai entrar no lugar do desenho
function SpriteLegend() {
  const slots: { name: string; slot: SpriteSlot }[] = [
    ...listTileSprites().map(({ tileId, slot }) => ({ name: tileId, slot })),
    { name: 'passagem', slot: EXIT_SPRITE },
    { name: 'pegada', slot: FOOTPRINT_SPRITE },
    { name: 'personagem', slot: getPlayerSprite(null) },
    { name: 'projétil', slot: getProjectileSprite(null, false) },
    { name: 'projétil especial', slot: getProjectileSprite(null, true) },
  ];

  return (
    <details className="mt-1 border-2 border-tinta bg-jornal p-2" aria-label="Imagens que faltam">
      <summary className="cursor-pointer font-bold">Imagens que faltam</summary>
      <ul className="space-y-1 text-sm">
        {slots.map(({ name, slot }) => (
          <li key={name} className="flex items-center gap-2">
            <span
              className="inline-block size-4 border border-tinta"
              style={{ backgroundColor: slot.color }}
              aria-hidden="true"
            />
            <span>
              {name}: <code>{slot.file}</code>
            </span>
          </li>
        ))}
        <li>Cada encantado e cada visagem: o id dela, como saci.png.</li>
      </ul>
    </details>
  );
}
