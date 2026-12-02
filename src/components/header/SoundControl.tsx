/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/header/SoundControl.tsx
 * O que faz: botão de ligar e desligar o som e a barra de volume, no cabeçalho.
 * A escolha fica guardada no navegador (src/components/audio/soundEngine.ts).
 */

import { Volume2, VolumeX } from 'lucide-react';
import { useSyncExternalStore } from 'react';

import { getSoundSettings, setSoundSettings, subscribeSoundSettings } from '../audio/soundEngine';
import { Button } from '../ui/Button';

// =============================================================================
// =============================================================================
// C O N T R O L E   D E   S O M

const ICON_SIZE = 16;

export function SoundControl() {
  const settings = useSyncExternalStore(subscribeSoundSettings, getSoundSettings);
  const Icon = settings.isEnabled ? Volume2 : VolumeX;

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={() => setSoundSettings({ isEnabled: !settings.isEnabled })}
        aria-pressed={settings.isEnabled}
      >
        <Icon size={ICON_SIZE} aria-hidden="true" />
        {settings.isEnabled ? 'Som' : 'Mudo'}
      </Button>
      {settings.isEnabled && (
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(settings.volume * 100)}
          onChange={(event) => setSoundSettings({ volume: Number(event.target.value) / 100 })}
          aria-label="Volume do som"
          className="w-20 accent-tinta"
        />
      )}
    </div>
  );
}
