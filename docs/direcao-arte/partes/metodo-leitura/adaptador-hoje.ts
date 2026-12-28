// Adaptador do metodo de leitura para o jogo de hoje (ou qualquer copia dele com outro desenho).
// Contrato, igual para as quatro versoes:
//   window.desenharLeitura(canvas, quadro, efeitos, { ocultar: string[], hora: 'dia' | 'noite' })
// Desenha um quadro inteiro (SceneFrame + MapEffect[]) num canvas de 960 x 576, sempre igual para a mesma entrada.
// ocultar aceita: personagem, painel, barras, faixa, linha, marca, sinais, mula.
import { selectExpeditionMapView } from './hoje/src/store/expeditionSelectors';
import { toEffects } from './hoje/src/components/expedition/mapEffects';
import { createDrawMemory, drawExpedition } from './hoje/src/components/expedition/mapRenderer';

const janela = window as never as Record<string, unknown>;

janela.desenharLeitura = (
  canvas: HTMLCanvasElement,
  quadro: { mapId: string; secondsLeft: number; forest: { phase: 'breath' | 'none' | 'turn' } },
  efeitos: never[],
  opcoes: { ocultar?: string[]; hora?: string } = {},
) => {
  canvas.width = 960;
  canvas.height = 576;
  const contexto = canvas.getContext('2d', { willReadFrequently: true });
  const mapa = selectExpeditionMapView({ expeditionScene: { mapId: quadro.mapId } } as never);
  const memoria = createDrawMemory();
  // A luz do respiro entra aos poucos: aqui ela ja comecou ha 3 segundos, sem o nome da virada
  memoria.forest.phase = quadro.forest.phase;
  memoria.forest.startedAt = quadro.secondsLeft + 3;
  (globalThis as { OCULTAR?: Set<string> }).OCULTAR = new Set(opcoes.ocultar ?? []);
  if (contexto !== null && mapa !== null) {
    drawExpedition(contexto, mapa, quadro as never, efeitos, false, memoria);
  }
};
janela.paraEfeitos = toEffects;
