
// ---- Só para a página de comparação: cada figura do jogo de hoje, sozinha, no tamanho pedido ----
import { drawFigure, STILL_POSE } from './hoje/src/components/expedition/figurePainter';
import { getCreatureShape, MULE_SHAPE } from './hoje/src/components/expedition/creatureShapes';

janela.figuraDeHoje = (contexto: CanvasRenderingContext2D, id: string, x: number, y: number, size: number) => {
  drawFigure(contexto, {
    slot: { file: `${id}.png`, color: '#7f9f56' },
    shape: id === 'mula' ? MULE_SHAPE : getCreatureShape(id),
    x, y, size, pose: STILL_POSE, seconds: 0, ...(id === 'mula' ? { margin: 90 } : {}),
  });
};
