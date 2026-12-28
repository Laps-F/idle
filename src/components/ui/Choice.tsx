/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/ui/Choice.tsx
 * O que faz: uma escolha entre poucas opções, lado a lado, como "Sim" e "Não". A marcada fica cheia
 * de tinta.
 */

import { Button } from './Button';

// =============================================================================
// =============================================================================
// E S C O L H A

interface ChoiceProps<Value extends string | boolean> {
  label: string; // o que se escolhe, para leitores de tela
  value: Value;
  options: readonly { value: Value; text: string }[];
  onChoose: (value: Value) => void;
}

export function Choice<Value extends string | boolean>({
  label,
  value,
  options,
  onChoose,
}: ChoiceProps<Value>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap">
      {options.map((option) => (
        <Button
          key={option.text}
          variant={option.value === value ? 'solid' : 'outline'}
          aria-pressed={option.value === value}
          className="-ml-0.5 first:ml-0"
          onClick={() => onChoose(option.value)}
        >
          {option.text}
        </Button>
      ))}
    </div>
  );
}
