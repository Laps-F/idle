/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/ExpeditionSidePanel.tsx
 * O que faz: o painel ao lado do mapa durante a expedição. Mostra quem saiu, o golpe comum e
 * o especial de quem está em campo, quanto já está na bolsa, a Promessa (com o recorde e as
 * Raízes guardadas), a virada da mata que vem ou que está no mapa, as bênçãos da partida e
 * quanto falta para a próxima, o botão de voltar agora e os controles. Com "?ajustes" no
 * endereço, também a legenda das imagens que ainda vão entrar. Só formata o que recebe.
 * Vida, tempo e recargas ficam no próprio mapa (mapRenderer.ts).
 */

import { selectExpeditionHud } from '../../store/expeditionSelectors';
import type { ExpeditionHudView } from '../../store/expeditionSelectors';
import { readForest } from '../../store/forestSelectors';
import { isTuningEnabled } from '../../store/tuning';
import { useGameStore } from '../../store/useGameStore';
import { formatAmount, formatCount, formatDuration, formatNumber } from '../../utils/format';
import { Button } from '../ui/Button';
import {
  EXIT_SPRITE,
  FOOTPRINT_SPRITE,
  getPlayerSprite,
  getProjectileSprite,
  listTileSprites,
} from './sprites';
import type { SpriteSlot } from './sprites';

// =============================================================================
// =============================================================================
// P A I N E L

const SECTION_CLASS = 'space-y-2 border-2 border-tinta bg-jornal p-3';
const TITLE_CLASS = 'font-display text-lg leading-none';

// Coluna ao lado do mapa, de cima para baixo: expedição, bênçãos, como jogar e, só com
// "?ajustes", a legenda das imagens
export function ExpeditionSidePanel() {
  return (
    <aside className="space-y-3">
      <ExpeditionSection />
      <BlessingsSection />
      <HowToPlaySection />
      {isTuningEnabled() && <LegendSection />}
    </aside>
  );
}

// Quem saiu, para onde, quanto está na bolsa e o botão de voltar
function ExpeditionSection() {
  const hud = useGameStore(selectExpeditionHud);
  const leaveExpedition = useGameStore((store) => store.leaveExpedition);

  if (hud === null) {
    return null;
  }

  return (
    <section className={SECTION_CLASS} aria-label="Expedição">
      <h2 className={TITLE_CLASS}>{hud.mapName}</h2>
      <p className="text-sm">Em campo: {hud.activeName}</p>
      {hud.attack !== null && (
        <p className="text-sm">
          Golpe comum: <strong>{hud.attack.name}</strong>. {hud.attack.description}
        </p>
      )}
      <p className="text-sm">
        Golpe especial: <strong>{hud.special.name}</strong>. {hud.special.description}
      </p>
      {hud.team.length > 1 && (
        <ul className="text-sm" aria-label="Quem saiu">
          {hud.team.map((member) => (
            <li key={member.key}>
              Tecla {member.key}: {member.name} ({member.specialName})
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm">{describeBag(hud)}</p>
      {hud.preparationName !== null && (
        <p className="text-sm">Preparo: {hud.preparationName}</p>
      )}
      <p className="text-sm">{describePromise(hud)}</p>
      <ForestLine />
      {hud.boss !== null && <p className="text-sm">{describeBoss(hud.boss)}</p>}
      <Button variant="outline" onClick={leaveExpedition}>
        Voltar para a clareira agora
      </Button>
    </section>
  );
}

// A virada da mata, em uma linha que está sempre ali: se ela aparecesse e sumisse, o botão de
// voltar andaria. O seletor devolve só o texto, que muda poucas vezes por partida.
function ForestLine() {
  const text = useGameStore(({ expeditionScene }) =>
    expeditionScene === null ? null : describeForest(readForest(expeditionScene)),
  );
  return text === null ? null : <p className="text-sm">Mata: {text}</p>;
}

// "calma", "vem aí Estouro" ou "agora, Estouro"
function describeForest({ phase, turnName }: ReturnType<typeof readForest>): string {
  if (turnName === null) {
    return 'calma';
  }
  return phase === 'breath' ? `vem aí ${turnName}` : `agora, ${turnName}`;
}

// "Visagens na bolsa: 12. Rastros: 1. Rastros de laço: Saci 2."
function describeBag(hud: ExpeditionHudView): string {
  const bonds = hud.bonds.map(({ name, amount }) => `${name} ${formatNumber(amount)}`).join(', ');
  const bag = `Visagens na bolsa: ${formatNumber(hud.lootCount)}.`;
  const trails = ` Rastros: ${formatNumber(hud.trailCount)}.`;
  return bag + trails + (bonds === '' ? '' : ` Rastros de laço: ${bonds}.`);
}

// "Promessa 2 (recorde: 1). Cumprir guarda 1 Raiz. Raízes guardadas: 3."
function describePromise(hud: ExpeditionHudView): string {
  const record = hud.promiseRecord < 0 ? 'nenhum' : String(hud.promiseRecord);
  const roots =
    hud.rootsIfFulfilled > 0
      ? ` Cumprir guarda ${formatCount(hud.rootsIfFulfilled, 'Raiz', 'Raízes')}.`
      : '';
  const saved =
    hud.expeditionRoots > 0 ? ` Raízes guardadas: ${formatAmount(hud.expeditionRoots)}.` : '';
  return `Promessa ${hud.promise} (recorde: ${record}).${roots}${saved}`;
}

// "Corpo-Seco chega em 1min 20s", o Duelo, "Corpo-Seco vencido" ou ele que foi embora
function describeBoss(boss: NonNullable<ExpeditionHudView['boss']>): string {
  switch (boss.state) {
    case 'defeated':
      return `${boss.name} vencido.`;
    case 'present':
      return 'Só você e ele. Vencer cumpre a Promessa.';
    case 'gone':
      return 'Ele voltou para a terra. Fica para a próxima.';
    case 'waiting':
      return `${boss.name} chega em ${formatDuration(boss.arrivesInSeconds)}.`;
  }
}

// Bênçãos escolhidas nesta partida e a barra da próxima
function BlessingsSection() {
  const hud = useGameStore(selectExpeditionHud);

  if (hud === null) {
    return null;
  }

  const filled = Math.min(hud.blessingKills, hud.blessingKillsNeeded);

  return (
    <section className={SECTION_CLASS} aria-label="Bênçãos">
      <h2 className={TITLE_CLASS}>Bênçãos</h2>
      <p className="text-sm">
        Próxima bênção: {formatNumber(filled)} de {formatNumber(hud.blessingKillsNeeded)} visagens
      </p>
      {hud.blessings.length === 0 ? (
        <p className="text-sm">Nenhuma ainda. Valem até o fim desta expedição.</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {hud.blessings.map((blessing) => (
            <li key={blessing.id}>
              <strong>{blessing.name}</strong>
              {blessing.stacks > 1 && ` (${blessing.stacks} vezes)`}
              {blessing.ownerName !== null && `, de ${blessing.ownerName}`}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// O que a pessoa precisa saber para jogar, e só. O golpe de cada um está logo acima, e cada bênção
// se explica na hora da escolha.
function HowToPlaySection() {
  return (
    <section className={SECTION_CLASS} aria-label="Como jogar">
      <h2 className={TITLE_CLASS}>Como jogar</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        <li>
          Ande com as setas ou com W, A, S e D. O golpe comum sai sozinho na visagem mais perto,
          dentro do círculo.
        </li>
        <li>
          Espaço solta o golpe especial. 1, 2 e 3 trocam quem está em campo, a cada 3 segundos.
        </li>
        <li>
          Risco no chão é perigo: saia dele. Quando ele se fecha, já vem. A visagem com "!" vai
          investir em linha reta. A lama prende os passos.
        </li>
        <li>
          Verde no chão é prêmio: ande dentro do círculo do toco até o aro encher. A Botija é a luz
          que foge: corra e encoste nela.
        </li>
        <li>Quando o galo canta, a mata cala, e depois vem uma virada.</li>
        <li>Perto do fim chega o Corpo-Seco, o chefe. Vencer rende muito e deixa um amuleto.</li>
        <li>
          Pegada laranja guarda um Rastro, para os pactos. Pegada rosa aperta o laço de quem está em
          campo.
        </li>
        <li>O bloco roxo leva de volta, com a bolsa inteira. Aguentar até o fim rende mais.</li>
        <li>P pausa. Trocar de aba ou de janela também.</li>
      </ul>
    </section>
  );
}

// A cor de cada coisa do mapa e o arquivo de imagem que vai entrar no lugar do desenho
function LegendSection() {
  const slots: { name: string; slot: SpriteSlot }[] = [
    ...listTileSprites().map(({ tileId, slot }) => ({ name: tileId, slot })),
    { name: 'passagem', slot: EXIT_SPRITE },
    { name: 'pegada', slot: FOOTPRINT_SPRITE },
    { name: 'personagem', slot: getPlayerSprite(null) },
    { name: 'projétil', slot: getProjectileSprite(null, false) },
    { name: 'projétil especial', slot: getProjectileSprite(null, true) },
  ];

  return (
    <section className={SECTION_CLASS} aria-label="Imagens que faltam">
      <h2 className={TITLE_CLASS}>Imagens que faltam</h2>
      <ul className="space-y-1 text-sm">
        {slots.map(({ name, slot }) => (
          <li key={name} className="flex items-center gap-2">
            <span
              className="inline-block size-4 border border-tinta"
              style={{ backgroundColor: slot.color }}
              aria-hidden="true"
            />
            <span>
              {name}: <code>{slot.file}</code>
            </span>
          </li>
        ))}
        <li>Cada encantado e cada visagem: o id dela, como saci.png.</li>
      </ul>
    </section>
  );
}
