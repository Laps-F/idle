/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/settings/SettingsPage.tsx
 * O que faz: a página "Configurações", aberta pelo Menu e pela capa. Tudo que se escolhe aqui fica
 * no navegador, fora do salvamento. A lista é a da seção 3 de docs/direcao-arte/01c-abertura.md.
 *
 * Faltam, para depois: trocar teclas de ação, "Movimento" e "Tamanho do texto" dentro do mapa, e
 * "Dicas do guia", que espera o guia.
 */

import { selectHasStarter } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';
import { useGuideProgress } from '../guide/guideProgress';
import { SoundControl } from '../header/SoundControl';
import { Button } from '../ui/Button';
import { Choice } from '../ui/Choice';
import { canUseFullscreen, setFullscreen, useIsFullscreen } from './fullscreen';
import { setPreferences, usePreferences } from './preferences';
import { SettingRow } from './SettingRow';

// =============================================================================
// =============================================================================
// C O N F I G U R A Ç Õ E S

const TEXT_SIZES = [
  { value: false, text: 'Normal' },
  { value: true, text: 'Grande' },
] as const;

const YES_OR_NO = [
  { value: false, text: 'Não' },
  { value: true, text: 'Sim' },
] as const;

const MOVEMENTS = [
  { value: 'auto', text: 'Igual ao computador' },
  { value: 'normal', text: 'Normal' },
  { value: 'reduced', text: 'Reduzido' },
] as const;

const KEY_HINTS = [
  { value: 'start', text: 'Só no começo' },
  { value: 'always', text: 'Sempre' },
  { value: 'never', text: 'Nunca' },
] as const;

export function SettingsPage({ onDone }: { onDone: () => void }) {
  const preferences = usePreferences();

  return (
    <div>
      <SoundControl />
      <SettingRow title="Tamanho do texto">
        <Choice
          label="Tamanho do texto"
          value={preferences.hasBigText}
          options={TEXT_SIZES}
          onChoose={(hasBigText) => setPreferences({ hasBigText })}
        />
      </SettingRow>
      <SettingRow title="Movimento" note="O mapa da expedição ainda não muda.">
        <Choice
          label="Movimento"
          value={preferences.movement}
          options={MOVEMENTS}
          onChoose={(movement) => setPreferences({ movement })}
        />
      </SettingRow>
      <SettingRow title="Avisos fortes" note="O risco no chão fica mais escuro.">
        <Choice
          label="Avisos fortes"
          value={preferences.hasStrongWarnings}
          options={YES_OR_NO}
          onChoose={(hasStrongWarnings) => setPreferences({ hasStrongWarnings })}
        />
      </SettingRow>
      <SettingRow title="Teclas na mata">
        <Choice
          label="Teclas na mata"
          value={preferences.keyHints}
          options={KEY_HINTS}
          onChoose={(keyHints) => setPreferences({ keyHints })}
        />
      </SettingRow>
      {canUseFullscreen() && <FullscreenRow />}
      <AllDoorsRow />
      <Button variant="solid" className="mt-4" onClick={onDone} data-autofocus>
        Pronto
      </Button>
    </div>
  );
}

function FullscreenRow() {
  const isFullscreen = useIsFullscreen();

  return (
    <SettingRow title="Tela cheia">
      <Button onClick={() => setFullscreen(!isFullscreen)}>
        {isFullscreen ? 'Sair' : 'Abrir'}
      </Button>
    </SettingRow>
  );
}

// Só para quem ainda tem lugar fechado: jogo de antes já abre com tudo
function AllDoorsRow() {
  const hasStarter = useGameStore(selectHasStarter);
  const { isGuided } = useGuideProgress();
  const { opensAllDoors } = usePreferences();

  if (hasStarter && !isGuided) {
    return null;
  }
  return (
    <SettingRow title="Abrir todos os lugares">
      <Choice
        label="Abrir todos os lugares"
        value={opensAllDoors}
        options={YES_OR_NO}
        onChoose={(next) => setPreferences({ opensAllDoors: next })}
      />
    </SettingRow>
  );
}
