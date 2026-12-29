/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/art/placeArt.ts
 * O que faz: entrega os desenhos da clareira: a paisagem, os quatro lugares (abertos e fechados),
 * as visagens de capa, os ícones e o rosto do Boitatá. Os .svg de ./places saem de docs/direcao-
 * arte/abertura-fonte/exportar-lugares.py: não se editam à mão. São nossos e fixos, por isso podem
 * entrar direto na página.
 *
 * A tinta é a cor do texto. O papel dos cortes é --papel, e a sobra de papel em volta, --sobra
 * (padrões em src/index.css).
 *
 * Mapa:
 *   1. Arquivos
 *   2. Desenhos soltos
 *   3. Paisagem
 */

// =============================================================================
// =============================================================================
// A R Q U I V O S

const FILES: Record<string, string> = import.meta.glob('./places/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export interface DrawingArt {
  viewBox: string;
  inside: string; // o que vai dentro do <svg>
}

function readFile(name: string): DrawingArt | null {
  const file = FILES[`./places/${name}.svg`];
  const viewBox = file?.match(/viewBox="([^"]+)"/)?.[1];
  if (file === undefined || viewBox === undefined) {
    return null;
  }
  return {
    viewBox,
    inside: file.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''),
  };
}

const cache = new Map<string, DrawingArt | null>();

// Um desenho pelo nome do arquivo, sem ".svg". Null: não existe.
export function getDrawing(name: string): DrawingArt | null {
  const known = cache.get(name);
  if (known !== undefined) {
    return known;
  }
  const art = readFile(name);
  cache.set(name, art);
  return art;
}


// =============================================================================
// =============================================================================
// D E S E N H O S   S O L T O S

export type PlaceArtId = 'venda' | 'porteira' | 'fogueira' | 'juazeiro';

// O desenho de um lugar. Fechada, a porta é outra coisa: a lenha apagada, o broto, a tábua
export function getPlaceArtName(id: PlaceArtId, isClosed: boolean): string {
  return `lugar-${id}${isClosed ? 'Fechada' : ''}`;
}

const OFFERING_ART: Record<string, string> = {
  'mel-silvestre': 'icone-mel',
  'cipo-trancado': 'icone-cipo',
  'brasa-viva': 'icone-brasa',
};

// O desenho de uma Oferenda. Nome sem desenho não mostra nada.
export function getOfferingArtName(offeringId: string): string {
  return OFFERING_ART[offeringId] ?? offeringId;
}

// Os amuletos que já têm desenho novo. Null: o antigo, em figures.tsx.
const AMULET_ART: Record<string, string> = {
  figa: 'icone-figa',
  'olho-de-boi': 'icone-semente',
  'moeda-furada': 'icone-pataca',
};

export function getAmuletArtName(baseId: string): string | null {
  return AMULET_ART[baseId] ?? null;
}

// O contorno de fora de um desenho: os caminhos da sobra de papel, para pôr um recorte maior atrás
export function getDrawingEdge(name: string): string[] {
  const inside = getDrawing(name)?.inside ?? '';
  return [...inside.matchAll(/<path d="([^"]+)" fill="var\(--sobra\)"/g)].map(([, d]) => d ?? '');
}

// O corte de origem de cada encantado: o mesmo do golpe dele no mapa. Sem desenho, o do vento.
export function getCutArtName(encantadoId: string): string {
  const name = `corte-${encantadoId}`;
  return getDrawing(name) === null ? 'corte-saci' : name;
}

// A visagem de capa. Null se ela ainda não tem desenho novo.
export function getEnemyArtName(enemyId: string): string | null {
  const name = `visagem-${enemyId}`;
  return getDrawing(name) === null ? null : name;
}


// =============================================================================
// =============================================================================
// P A I S A G E M

export interface SceneTones {
  papel: string;
  clarao: string;
  risco: string;
  mato: string;
  folha: string;
}

/**
 * A paisagem da clareira como imagem de fundo. Vira imagem, e não desenho solto na página, para o
 * navegador pintá-la uma vez só: são centenas de talhos, com a luta mexendo por cima.
 *
 * @param tones As cores do papel e do mato, de dia ou à noite.
 * @returns Um endereço "data:", para usar em <img>.
 */
export function getLandscapeUrl(tones: SceneTones): string {
  const file = Object.entries(tones).reduce(
    (text, [name, color]) => text.replaceAll(`var(--${name})`, color),
    FILES['./places/paisagem.svg'] ?? '',
  );
  const whole = file.replace('<svg ', '<svg width="1366" height="768" ');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(whole)}`;
}
