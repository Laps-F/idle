/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/clearing/StageControls.tsx
 * O que faz: a escolha de estágio, embaixo das marcas: voltar um (para juntar força e Oferendas),
 * seguir até o mais alto, chamar o chefe na mão e a chave do avanço. Só aparece o botão que serve
 * agora. O que pode ou não ser clicado chega decidido pelo seletor.
 */

import { selectStageView } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { AUTO_ADVANCE_HINT } from '../theme';
import { Button } from '../ui/Button';

// =============================================================================
// =============================================================================
// E S T Á G I O S

const BUTTON_CLASS = 'bg-jornal! hover:bg-jornal-escuro!';

export function StageControls() {
  const stage = useGameStore(selectStageView);
  const goToStage = useGameStore((store) => store.goToStage);
  const setAutoProgress = useGameStore((store) => store.setAutoProgress);
  const challengeBoss = useGameStore((store) => store.challengeBoss);
  // Com o avanço ligado, o chefe vem sozinho
  const showsChallenge = !stage.autoProgress && !stage.isBossFight;

  return (
    <div
      role="group"
      aria-label="Estágios"
      className="flex flex-wrap items-center justify-center gap-1.5"
    >
      {stage.canGoBack && (
        <Button
          size="small"
          className={BUTTON_CLASS}
          onClick={() => goToStage(stage.previousStage)}
        >
          Voltar um estágio
        </Button>
      )}
      {stage.canGoForward && (
        <>
          <Button size="small" className={BUTTON_CLASS} onClick={() => goToStage(stage.nextStage)}>
            Próximo
          </Button>
          <Button size="small" className={BUTTON_CLASS} onClick={() => goToStage(stage.maxStage)}>
            Mais alto
          </Button>
        </>
      )}
      {showsChallenge && (
        <Button
          size="small"
          variant="solid"
          disabled={!stage.canChallengeBoss}
          onClick={() => challengeBoss()}
        >
          Chamar o chefe
        </Button>
      )}
      <label
        className="flex cursor-pointer items-center gap-1.5 px-1 text-sm font-bold"
        title={AUTO_ADVANCE_HINT}
      >
        <input
          type="checkbox"
          className="size-4 accent-tinta"
          checked={stage.autoProgress}
          onChange={(event) => setAutoProgress(event.target.checked)}
        />
        Avançar sozinho
      </label>
    </div>
  );
}
