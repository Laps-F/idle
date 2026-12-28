/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/places/BossClock.tsx
 * O que faz: quanto tempo falta para o chefe escapar, para quem está dentro de um lugar. Na faixa
 * da luta, só o tempo. Na Porteira, que não tem faixa, um aviso com o nome dele. Sem chefe, nada.
 */

import { selectBossSecondsLeft, selectEnemyIdentity } from '../../store/selectors';
import { useGameStore } from '../../store/useGameStore';

// =============================================================================
// =============================================================================
// T E M P O   D O   C H E F E

const HURRY_SECONDS = 10; // daqui para baixo, o tempo na faixa vira papel cheio

export function BossClock() {
  const secondsLeft = useGameStore(selectBossSecondsLeft);

  if (secondsLeft <= 0) {
    return null;
  }
  const isHurry = secondsLeft <= HURRY_SECONDS;
  return (
    <span className={`shrink-0 px-1.5 ${isHurry ? 'bg-jornal text-tinta' : ''}`}>
      <span className="max-sm:sr-only">Escapa em </span>
      {secondsLeft} s
    </span>
  );
}

export function BossNotice() {
  const { name } = useGameStore(selectEnemyIdentity);
  const secondsLeft = useGameStore(selectBossSecondsLeft);

  return secondsLeft <= 0 ? null : (
    <p className="border-2 border-tinta bg-jornal px-3 py-1.5 text-center font-bold leading-snug">
      {name} na clareira. Escapa em {secondsLeft} s.
    </p>
  );
}
