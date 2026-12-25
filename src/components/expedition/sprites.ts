/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/sprites.ts
 * O que faz: diz qual imagem vai em cada coisa do mapa, e a cor de cada uma. As
 * imagens ainda não existem: enquanto isso, o jogo desenha as próprias figuras
 * (creatureShapes.ts) e o chão (mapGround.ts). Com "?ajustes" no endereço, o mapa
 * escreve o nome do arquivo em cada coisa, para ficar marcado onde cada imagem entra.
 *
 * Quando as imagens existirem:
 *   1. Coloque os arquivos em public/sprites/ com os nomes desta lista
 *      (a lista completa também está em docs/SPRITES.md).
 *   2. Troque LOAD_SPRITE_IMAGES para true.
 * A imagem entra no lugar do desenho. A que faltar continua com o desenho de hoje.
 *
 * Mapa:
 *   1. Chaves
 *   2. Ladrilhos e passagens
 *   3. Encantados, visagens e projéteis
 */

// =============================================================================
// =============================================================================
// C H A V E S

// Ligue quando as imagens estiverem em public/sprites/. Desligado, nenhuma imagem é pedida.
export const LOAD_SPRITE_IMAGES = false;

// Pasta das imagens, dentro de public/
export const SPRITE_FOLDER = 'sprites/';

// Uma vaga de imagem: o arquivo que vai entrar e a cor dela. A cor é a do desenho (pegada,
// projétil) ou a do bloco que aparece quando não há nem imagem nem desenho.
export interface SpriteSlot {
  file: string;
  color: string;
}


// =============================================================================
// =============================================================================
// L A D R I L H O S   E   P A S S A G E N S

// Uma vaga por id de ladrilho (src/data/world.ts, TILES)
const TILE_SPRITES: Record<string, SpriteSlot> = {
  grama: { file: 'grass.png', color: '#7f9f56' },
  trilha: { file: 'path.png', color: '#c7a66d' },
  arvore: { file: 'tree.png', color: '#2f5a2b' },
  agua: { file: 'water.png', color: '#3d6f9e' },
};

// Ladrilho sem vaga cadastrada: aparece em rosa forte, para chamar atenção
const MISSING_TILE_SPRITE: SpriteSlot = { file: 'faltando.png', color: '#ff00aa' };

// A passagem de volta para a clareira
export const EXIT_SPRITE: SpriteSlot = { file: 'portal.png', color: '#7a4fa8' };

// Pegada de Rastro no chão (a mesma imagem para todos os encantados, com o nome escrito)
export const FOOTPRINT_SPRITE: SpriteSlot = { file: 'pegada.png', color: '#e07b2e' };

// Pegada de laço: o Rastro de laço vai para quem está em campo ao pegar (src/domain/bonds.ts)
export const BOND_FOOTPRINT_SPRITE: SpriteSlot = { file: 'pegada-laco.png', color: '#d9578f' };

// Ladrilhos de chão não recebem o nome escrito, para o mapa não virar só texto
export const GROUND_TILE_IDS: readonly string[] = ['grama', 'trilha'];

// Vaga de imagem de um ladrilho
export function getTileSprite(tileId: string): SpriteSlot {
  return TILE_SPRITES[tileId] ?? MISSING_TILE_SPRITE;
}

// Todas as vagas de ladrilho, para a legenda da tela
export function listTileSprites(): { tileId: string; slot: SpriteSlot }[] {
  return Object.entries(TILE_SPRITES).map(([tileId, slot]) => ({ tileId, slot }));
}


// =============================================================================
// =============================================================================
// E N C A N T A D O S ,   V I S A G E N S   E   P R O J É T E I S

// Cor de cada encantado: a do bloco dele, sem desenho, e a do golpe que sai da mão dele
const ENCANTADO_COLORS: Record<string, string> = {
  saci: '#ff6a55',
  curupira: '#ff9a2e',
  iara: '#4fe0d2',
  caipora: '#c6f25a',
  boitata: '#ffe04a',
};
const PLAYER_COLOR = '#e8b93a'; // encantado sem cor própria
const ENEMY_COLOR = '#b3301a';
const SPECIAL_PROJECTILE_COLOR = '#8fd3ff';

// Vaga da personagem: um arquivo por encantado, com o id dele (saci.png, iara.png)
export function getPlayerSprite(encantadoId: string | null): SpriteSlot {
  return { file: `${encantadoId ?? 'personagem'}.png`, color: getEncantadoColor(encantadoId) };
}

function getEncantadoColor(encantadoId: string | null): string {
  return ENCANTADO_COLORS[encantadoId ?? ''] ?? PLAYER_COLOR;
}

// Vaga de uma visagem: um arquivo por visagem, com o id dela (visagem-da-neblina.png)
export function getEnemySprite(enemyId: string): SpriteSlot {
  return { file: `${enemyId}.png`, color: ENEMY_COLOR };
}

// A Mula sem cabeça, que atravessa o mapa numa das viradas da mata
export const MULE_SPRITE: SpriteSlot = { file: 'mula-sem-cabeca.png', color: '#ff7a1a' };

// Vaga de um projétil: o comum tem a cor de quem bateu; o especial, a do golpe especial
export function getProjectileSprite(ownerId: string | null, isSpecial: boolean): SpriteSlot {
  return isSpecial
    ? { file: 'special-projectile.png', color: SPECIAL_PROJECTILE_COLOR }
    : { file: 'projectile.png', color: getEncantadoColor(ownerId) };
}
