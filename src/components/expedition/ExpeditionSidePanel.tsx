/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/expedition/ExpeditionSidePanel.tsx
 * O que faz: o painel ao lado do mapa durante a expedição. Mostra quem saiu,
 * a Promessa (com o recorde e as Raízes guardadas), quanto já está na bolsa,
 * as bênçãos da partida e quanto falta para a próxima,
 * o botão de voltar agora e os controles. Com "?ajustes" no endereço, também a
 * legenda das imagens que ainda vão entrar. Só formata o que recebe.
 * Vida, tempo e golpe especial ficam no próprio mapa (mapRenderer.ts).
 */

import { selectExpeditionHud } from '../../store/expeditionSelectors';
import type { ExpeditionHudView } from '../../store/expeditionSelectors';
import { isTuningEnabled } from '../../store/tuning';
import { useGameStore } from '../../store/useGameStore';
import { formatAmount, formatCount, formatDuration, formatNumber } from '../../utils/format';
import { Button } from '../ui/Button';
import {
  EXIT_SPRITE,
  FOOTPRINT_SPRITE,
  getPlayerSprite,
  listTileSprites,
  PROJECTILE_SPRITE,
  SPECIAL_PROJECTILE_SPRITE,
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
      <p className="text-sm">Visagens na bolsa: {formatNumber(hud.lootCount)}</p>
      <p className="text-sm">Rastros na bolsa: {formatNumber(hud.trailCount)}</p>
      {hud.bonds.length > 0 && (
        <p className="text-sm">
          Rastros de laço:{' '}
          {hud.bonds.map(({ name, amount }) => `${name} ${formatNumber(amount)}`).join(', ')}
        </p>
      )}
      <p className="text-sm">Preparo: {hud.preparationName ?? 'nenhum'}</p>
      <p className="text-sm">{describePromise(hud)}</p>
      {hud.boss !== null && <p className="text-sm">{describeBoss(hud.boss)}</p>}
      <Button variant="outline" onClick={leaveExpedition}>
        Voltar para a clareira agora
      </Button>
    </section>
  );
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

// "Corpo-Seco chega em 1min 20s", "Corpo-Seco está no mapa!" ou "Corpo-Seco vencido"
function describeBoss(boss: NonNullable<ExpeditionHudView['boss']>): string {
  if (boss.state === 'defeated') {
    return `${boss.name} vencido.`;
  }
  if (boss.state === 'present') {
    return `${boss.name} está no mapa! Vencer rende muito e deixa um amuleto.`;
  }
  return `${boss.name} chega em ${formatDuration(boss.arrivesInSeconds)}.`;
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

// Os controles do protótipo
function HowToPlaySection() {
  return (
    <section className={SECTION_CLASS} aria-label="Como jogar">
      <h2 className={TITLE_CLASS}>Como jogar</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        <li>Ande com as setas ou com W, A, S e D.</li>
        <li>O projétil comum sai sozinho na visagem mais perto, dentro do círculo.</li>
        <li>
          Espaço solta o golpe especial de quem está em campo (está logo acima). Cada encantado
          tem o seu, e todos precisam recarregar. Os que atiram saem para o lado em que você anda.
        </li>
        <li>
          A comitiva sai junta, um em campo por vez. As teclas 1, 2 e 3 trocam quem está em campo
          (uma troca a cada 3 segundos). Cada um tem a própria vida, e o golpe de quem espera
          continua recarregando. Quem cai fica fora, e o próximo entra sozinho.
        </li>
        <li>As visagens perseguem e batem ao encostar. Fuja, elas são mais lentas.</li>
        <li>
          Cada visagem tem um jeito: a da Neblina some e reaparece na marca do chão; o Vulto da
          Capoeira para (com um "!" em cima) e investe em linha reta, então saia da frente; o
          Assombro do Brejo deixa poças de lama que deixam você lenta.
        </li>
        <li>
          Aos 4 minutos chega o Corpo-Seco, o chefe: maior, mais forte e também investe. Vencer
          rende como chefe e deixa um amuleto.
        </li>
        <li>
          A cada tantas visagens derrotadas, a partida para e você escolhe uma bênção (teclas 1,
          2 e 3). As da comitiva valem para quem estiver em campo; as de um encantado fortalecem
          o golpe especial dele. Todas valem até o fim da expedição.
        </li>
        <li>
          Os blocos laranja pequenos são pegadas de encantados. Passe por cima para guardar um
          Rastro na bolsa. É aqui que os Rastros dos pactos aparecem mais.
        </li>
        <li>
          Os blocos rosa escritos "Laço" são pegadas de laço. Elas apertam o laço de quem está em
          campo na hora em que você pega: troque antes para quem quer fortalecer.
        </li>
        <li>O bloco roxo leva de volta para a clareira, com a bolsa inteira.</li>
        <li>Aguentando até o fim do tempo, a bolsa rende mais.</li>
        <li>
          P pausa. A expedição também pausa sozinha ao trocar de aba ou de janela. Qualquer tecla
          ou um clique no mapa continua.
        </li>
      </ul>
    </section>
  );
}

// Cada bloco colorido e o arquivo de imagem que vai entrar no lugar dele
function LegendSection() {
  const slots: { name: string; slot: SpriteSlot }[] = [
    ...listTileSprites().map(({ tileId, slot }) => ({ name: tileId, slot })),
    { name: 'passagem', slot: EXIT_SPRITE },
    { name: 'pegada', slot: FOOTPRINT_SPRITE },
    { name: 'personagem', slot: getPlayerSprite(null) },
    { name: 'projétil', slot: PROJECTILE_SPRITE },
    { name: 'projétil especial', slot: SPECIAL_PROJECTILE_SPRITE },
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
