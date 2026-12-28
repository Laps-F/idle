/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/components/theme.ts
 * O que faz: guarda as escolhas de apresentação que dependem de um dado do
 * jogo: a cor do papel de cada bioma, os tons da clareira e os textos de origem, raridade, fase do
 * dia e lua. É só aparência. Nenhuma regra de jogo mora aqui.
 *
 * Mapa:
 *   1. Papel da capa por bioma
 *   2. Textos
 *   3. Amuletos: carimbo de raridade e textos
 */

import type {
  AmuletBonusView,
  ClockView,
  PartyCardView,
  StageView,
} from '../store/selectors';
import type { PlaceId } from '../store/onboardingSelectors';
import type { SceneTones } from './art/placeArt';

type Biome = StageView['biome'];
type Origin = PartyCardView['origin'];
type Rarity = PartyCardView['rarity'];
type DayPhase = ClockView['dayPhase'];
type MoonPhase = ClockView['moonPhase'];
type BonusStat = AmuletBonusView['stat'];

// =============================================================================
// =============================================================================
// P A P E L   D A   C A P A   P O R   B I O M A

// Cordel é impresso em papel colorido barato: verde, amarelo, rosa, azul.
// Cada bioma tem o seu, e a xilogravura vai sempre em tinta preta por cima. Só a Mata Atlântica
// existe no jogo: as outras cores estão decididas e esperam a zona delas.
export const COVER_PAPER: Record<Biome, string> = {
  'mata-atlantica': '#a9d3a0',
  cerrado: '#f0cf6a',
  caatinga: '#f2a98e',
  pantanal: '#9fcbe2',
  amazonia: '#7fbf92',
  pampa: '#cdbbe3',
};

interface ClearingTones extends SceneTones {
  lugar: string; // o que faz parte do chão: a porta que ainda não abriu
  sobra: string; // o papel em volta das figuras
  porta: string; // o recorte da porta aberta. À noite escurece: ela não pode chamar mais que a luta
}

// A clareira de dia e à noite: papel, chão batido, capim, mato da frente e mato de trás, a cor dos
// lugares fechados, a sobra de papel em volta das figuras e o papel das portas abertas. São os tons
// da Mata Atlântica, o único bioma que existe. Bioma novo pede os dele (exportar-lugares.py, em
// docs/direcao-arte).
export const CLEARING_TONES: Record<DayPhase, ClearingTones> = {
  dia: {
    papel: '#a9d3a0',
    clarao: '#bdd9b0',
    risco: '#9bc092',
    mato: '#83b378',
    folha: '#699d5d',
    lugar: '#3f7233',
    sobra: '#f1ead8',
    porta: '#f1ead8',
  },
  noite: {
    papel: '#7a9a8c',
    clarao: '#9bb0a1',
    risco: '#718d80',
    mato: '#6a877a',
    folha: '#5e7b6e',
    lugar: '#36423a',
    sobra: '#c3c4c0',
    porta: '#b9b5a2',
  },
};


// =============================================================================
// =============================================================================
// T E X T O S

export const ORIGIN_LABELS: Record<Origin, string> = {
  mata: 'Mata',
  agua: 'Água',
  fogo: 'Fogo',
  vento: 'Vento',
  noite: 'Noite',
};

// Como cada encantado joga, em uma linha, na escolha do começo e na Fogueira
export const ENCANTADO_STYLES: Record<string, string> = {
  saci: 'Rápido. O golpe atravessa.',
  curupira: 'Forte. Bate também para trás.',
  iara: 'Cura e segura o bando.',
  caipora: 'Pula de uma visagem para outra.',
  boitata: 'Bate pesado e deixa queimando.',
};

// Os quatro lugares da clareira
export const PLACE_NAMES: Record<PlaceId, string> = {
  venda: 'Venda',
  porteira: 'Porteira',
  fogueira: 'Fogueira',
  juazeiro: 'Juazeiro',
};

// O que a chave do avanço faz. Aparece ao passar o mouse nela e em "Como jogar"
export const AUTO_ADVANCE_HINT =
  'Ligado, o chefe vem quando as marcas enchem. Desligado, você fica no estágio e chama o chefe.';

export const RARITY_LABELS: Record<Rarity, string> = {
  comum: 'Comum',
  raro: 'Raro',
  epico: 'Épico',
  lendario: 'Lendário',
};

export const DAY_PHASE_LABELS: Record<DayPhase, string> = {
  dia: 'Dia',
  noite: 'Noite',
};

export const MOON_PHASE_LABELS: Record<MoonPhase, string> = {
  nova: 'lua nova',
  crescente: 'lua crescente',
  cheia: 'lua cheia',
  minguante: 'lua minguante',
};


// =============================================================================
// =============================================================================
// A M U L E T O S

// Carimbo de raridade: do papel mais apagado ao ouro sobre tinta. O épico tem três filetes de
// tinta (three-lines, em src/index.css). O urucum é só do que machuca.
export const RARITY_STAMP_CLASSES: Record<Rarity, string> = {
  comum: 'bg-jornal-escuro text-tinta',
  raro: 'bg-anil text-jornal',
  epico: 'three-lines bg-jornal text-tinta',
  lendario: 'bg-tinta text-ouro',
};

// Como cada bônus é lido depois do número: "+12% de dano"
export const BONUS_LABELS: Record<BonusStat, string> = {
  damage: 'de dano',
  bossDamage: 'de dano em chefes',
  attackSpeed: 'de velocidade de ataque',
  gold: 'de Patacas',
  dropChance: 'de chance de achado',
  critChance: 'de chance de crítico',
};

// Opções do desmanche automático: até que raridade ele leva
export const AUTO_SALVAGE_LABELS: Record<Rarity, string> = {
  comum: 'Só os comuns',
  raro: 'Comuns e raros',
  epico: 'Até os épicos',
  lendario: 'Todos, até os lendários',
};

export const AUTO_SALVAGE_OFF_LABEL = 'Nunca';
