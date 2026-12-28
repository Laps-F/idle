/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/header/SoundControl.tsx
 * O que faz: as duas linhas de som das Configurações: ligar e desligar, e a barra de volume. A
 * escolha fica guardada no navegador (src/components/audio/soundEngine.ts). Até 28/12/2026 ficava
 * no cabeçalho.
 *
 * Com o som desligado, a barra fica apagada em vez de sumir: nada muda de lugar.
 */

import { useSyncExternalStore } from 'react';

import { getSoundSettings, setSoundSettings, subscribeSoundSettings } from '../audio/soundEngine';
import { SettingRow } from '../settings/SettingRow';
import { Choice } from '../ui/Choice';

// =============================================================================
// =============================================================================
// C O N T R O L E   D E   S O M

const ON_OR_OFF = [
  { value: true, text: 'Ligado' },
  { value: false, text: 'Desligado' },
] as const;

export function SoundControl() {
  const { isEnabled, volume } = useSyncExternalStore(subscribeSoundSettings, getSoundSettings);
  const percent = Math.round(volume * 100);

  return (
    <>
      <SettingRow title="Som">
        <Choice
          label="Som"
          value={isEnabled}
          options={ON_OR_OFF}
          onChoose={(next) => setSoundSettings({ isEnabled: next })}
        />
      </SettingRow>
      <SettingRow title="Volume">
        <span className="flex items-center gap-2 font-bold">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={percent}
            onChange={(event) => setSoundSettings({ volume: Number(event.target.value) / 100 })}
            disabled={!isEnabled}
            aria-label="Volume do som"
            className="w-32 accent-tinta disabled:opacity-70"
          />
          <span className="w-8 text-right">{percent}</span>
        </span>
      </SettingRow>
    </>
  );
}
