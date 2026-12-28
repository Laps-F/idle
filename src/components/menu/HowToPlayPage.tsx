/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/menu/HowToPlayPage.tsx
 * O que faz: a página "Como jogar" do Menu: as teclas e uma frase por coisa que aparece na mata. As
 * frases são as das lições de docs/direcao-arte/01c-abertura.md, seção 4.
 */

import { AUTO_ADVANCE_HINT } from '../theme';
import { Button } from '../ui/Button';

// =============================================================================
// =============================================================================
// C O M O   J O G A R

const KEYS = [
  ['Setas ou W, A, S, D', 'Andar'],
  ['Espaço', 'Golpe especial'],
  ['1, 2, 3', 'Trocar de pessoa ou escolher bênção'],
  ['P', 'Na mata, para e mostra os detalhes'],
  ['Esc', 'Menu. Na mata, os detalhes'],
] as const;

const LESSONS = [
  ['Golpe', 'Chegue perto. O golpe sai sozinho.'],
  ['Visagem', 'Encostou, tira vida. Não pare de andar.'],
  ['Risco no chão', 'Ele vem por ali. Ande de lado sem parar.'],
  ['Neblina', 'Ela volta em cima da marca. Saia daí.'],
  ['Galo', 'O galo avisa que vem coisa. Corra atrás da luz.'],
  ['Toco', 'Fique na roda até encher.'],
  ['Lama', 'A lama prende. Dê a volta.'],
  ['Pegada', 'Siga a pegada. Alguém passou por aqui.'],
  ['Bênção', 'Escolha uma bênção. Ela vale até você voltar.'],
  ['Bolsa', 'Ela sempre volta inteira. Volte quando quiser, ou aguente até o fim.'],
  ['Avançar sozinho', AUTO_ADVANCE_HINT],
] as const;

export function HowToPlayPage({ onDone }: { onDone: () => void }) {
  return (
    <div className="space-y-4">
      <PhraseList lines={KEYS} />
      <PhraseList lines={LESSONS} />
      <Button variant="solid" onClick={onDone} data-autofocus>
        Voltar
      </Button>
    </div>
  );
}

function PhraseList({ lines }: { lines: readonly (readonly [string, string])[] }) {
  return (
    <dl className="border-t-2 border-tinta">
      {lines.map(([name, phrase]) => (
        <div key={name} className="flex gap-3 border-b border-tinta/40 py-1.5 leading-snug">
          <dt className="w-28 shrink-0 font-bold">{name}</dt>
          <dd>{phrase}</dd>
        </div>
      ))}
    </dl>
  );
}
