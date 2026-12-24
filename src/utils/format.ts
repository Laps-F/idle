/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/utils/format.ts
 * O que faz: transforma números, durações e horários em texto para a tela.
 *
 * Mapa:
 *   1. Constantes
 *   2. Números
 *   3. Tempo
 */

// =============================================================================
// =============================================================================
// C O N S T A N T E S

// Sufixos de mil em mil: K = mil, M = milhão, B = bilhão, T = trilhão, Qa, Qi
const NUMBER_SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
const THOUSAND = 1000;
const DECIMAL_PERCENT_LIMIT = 10; // abaixo de 10%, a porcentagem ganha uma casa decimal
const SMALL_NUMBER_LIMIT = 100; // abaixo disso, uma casa decimal ainda ajuda a ler
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;


// =============================================================================
// =============================================================================
// N Ú M E R O S

/**
 * Escreve um número grande de forma curta, com sufixo de mil em mil.
 *
 * Exemplos: 950 -> "950", 1234 -> "1,23K", 5600000 -> "5,60M".
 *
 * @param value Número a mostrar.
 * @returns Texto com vírgula decimal e sufixo K, M, B, T, Qa ou Qi.
 *
 * Casos de borda: abaixo de mil mostra só a parte inteira, sem arredondar para cima.
 * Acima de Qi (10^21) usa notação científica, como "4,00e+21". NaN e infinito viram "0",
 * para a tela nunca mostrar um valor quebrado.
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  if (Math.abs(value) < THOUSAND) {
    return String(Math.floor(value));
  }

  const suffixIndex = Math.floor(Math.log10(Math.abs(value)) / 3);

  if (suffixIndex >= NUMBER_SUFFIXES.length) {
    return value.toExponential(2).replace('.', ',');
  }

  const scaled = value / Math.pow(THOUSAND, suffixIndex);
  return scaled.toFixed(2).replace('.', ',') + NUMBER_SUFFIXES[suffixIndex];
}

// Número pequeno com uma casa decimal ("3,3"). A partir de 100 segue a regra de formatNumber.
export function formatDecimal(value: number): string {
  const isSmall = Number.isFinite(value) && Math.abs(value) < SMALL_NUMBER_LIMIT;
  return isSmall ? value.toFixed(1).replace('.', ',') : formatNumber(value);
}

// Quantidade que pode ser uma parte: 0.1 -> "0,1", 1.25 -> "1,25", 3 -> "3". Até 2 casas
// decimais, sem zero sobrando. Inteiro e a partir de mil, segue formatNumber.
export function formatAmount(amount: number): string {
  const isPartial = !Number.isInteger(amount) && Math.abs(amount) < THOUSAND;
  return isPartial ? String(Number(amount.toFixed(2))).replace('.', ',') : formatNumber(amount);
}

// Quantidade com a palavra no singular ou no plural: "1 Cavaco", "1,50K Cavacos". Parte de um,
// como 0,1 ou 1,5, fica no singular: "0,1 Raiz".
export function formatCount(amount: number, singular: string, plural: string): string {
  return `${formatAmount(amount)} ${amount > 0 && amount < 2 ? singular : plural}`;
}

// Bônus em porcentagem, com sinal: 0.052 -> "+5,2%", 0.12 -> "+12%".
// Abaixo de 10% mostra uma casa decimal, porque ali ela faz diferença.
export function formatSignedPercent(fraction: number): string {
  const percent = fraction * 100;
  const oneDecimal = percent.toFixed(1);
  const isSmall = Math.abs(Number(oneDecimal)) < DECIMAL_PERCENT_LIMIT;
  const text = isSmall ? oneDecimal : percent.toFixed(0);
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${text.replace('.', ',')}%`;
}

// 0.256 -> "26%"
export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}


// =============================================================================
// =============================================================================
// T E M P O

/**
 * Escreve uma duração em horas, minutos e segundos.
 *
 * Exemplos: 9 -> "9s", 75 -> "1min 15s", 3725 -> "1h 02min 05s".
 *
 * @param totalSeconds Duração em segundos. A parte decimal é descartada.
 * @returns Texto com as unidades que fazem sentido para o tamanho da duração.
 *
 * Caso de borda: valor negativo é tratado como zero.
 */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((seconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const remainingSeconds = seconds % SECONDS_PER_MINUTE;

  if (hours > 0) {
    return `${hours}h ${padTwoDigits(minutes)}min ${padTwoDigits(remainingSeconds)}s`;
  }
  if (minutes > 0) {
    return `${minutes}min ${padTwoDigits(remainingSeconds)}s`;
  }
  return `${remainingSeconds}s`;
}

// Instante em milissegundos -> "19:12:05" no horário do aparelho
export function formatClockTime(timestamp: number): string {
  const date = new Date(timestamp);
  const parts = [date.getHours(), date.getMinutes(), date.getSeconds()];
  return parts.map(padTwoDigits).join(':');
}

// Instante em milissegundos -> "02/12 19:12" (dia/mês e hora) no horário do aparelho
export function formatDayAndTime(timestamp: number): string {
  const date = new Date(timestamp);
  const day = [date.getDate(), date.getMonth() + 1].map(padTwoDigits).join('/');
  const time = [date.getHours(), date.getMinutes()].map(padTwoDigits).join(':');
  return `${day} ${time}`;
}

// 5 -> "05"
function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}
