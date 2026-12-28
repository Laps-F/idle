/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/groundCuts.ts
 * O que faz: o talho, a peça de que são feitos os riscos do chão e as feridas das visagens. Um
 * talho entra largo e sai em ponta, em facetas, como corte de goiva em madeira. Aqui só há a
 * forma: quem decide onde e de que cor é groundMarks.ts, dangerLanes.ts, duelDrawing.ts,
 * mapGround.ts e creatureShapes.ts.
 *
 * Todos os talhos de uma cor entram num caminho só: um aviso custa uma pintura, e não vinte.
 *
 * Mapa:
 *   1. Tipos
 *   2. Forma
 *   3. Pintura
 */

// =============================================================================
// =============================================================================
// T I P O S

export interface Point {
  x: number;
  y: number;
}

export interface GroundCut extends Point {
  // x e y: onde a goiva entra, o lado largo
  angle: number; // para onde vai a ponta, em radianos
  length: number;
  width: number; // no lugar mais largo
  bend?: number; // quanto o meio sai da reta, para a direita de quem vai. Padrão: 0
}

// O perfil do talho: em que parte do comprimento, e com que parte da largura
const PROFILE = [
  [0, 0.62],
  [0.12, 1],
  [0.4, 0.82],
  [0.72, 0.45],
  [1, 0.06],
] as const;


// =============================================================================
// =============================================================================
// F O R M A

/**
 * Os cantos de um talho, em volta dele, sempre no mesmo sentido (dois talhos que se cruzam não
 * abrem buraco um no outro).
 */
export function getCutCorners({ x, y, angle, length, width, bend = 0 }: GroundCut): Point[] {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const at = (share: number, side: number): Point => {
    const along = share * length;
    const across = bend * 4 * share * (1 - share) + side;
    return { x: x + along * cos - across * sin, y: y + along * sin + across * cos };
  };
  const right = PROFILE.map(([share, part]) => at(share, (part * width) / 2));
  const left = PROFILE.map(([share, part]) => at(share, (-part * width) / 2));
  return [...right, ...left.reverse()];
}

// Um talho entre dois pontos, no lugar do ângulo e do comprimento
export function cutBetween(from: Point, to: Point, width: number, bend = 0): GroundCut {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  return { ...from, angle, length: Math.hypot(to.x - from.x, to.y - from.y), width, bend };
}

// O talho como caminho de texto, para as figuras da prancha (creatureShapes.ts)
export function toCutPath(cut: GroundCut): string {
  const corners = getCutCorners(cut).map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`);
  return `M${corners.join(' L')} Z`;
}


// =============================================================================
// =============================================================================
// P I N T U R A

/**
 * Pinta vários talhos de uma cor, num caminho só.
 *
 * @param context Contexto 2D do mapa.
 * @param cuts Os talhos, em pixels da tela. Lista vazia: nada acontece.
 * @param color A cor de todos.
 */
export function fillCuts(
  context: CanvasRenderingContext2D,
  cuts: readonly GroundCut[],
  color: string,
): void {
  if (cuts.length === 0) {
    return;
  }

  context.beginPath();
  for (const cut of cuts) {
    getCutCorners(cut).forEach(({ x, y }, index) =>
      index === 0 ? context.moveTo(x, y) : context.lineTo(x, y),
    );
    context.closePath();
  }
  context.fillStyle = color;
  context.fill();
}
