/*
 * Encantados - idle de coleção com folclore brasileiro
 * Arquivo: src/domain/expeditionAttacks.ts
 * O que faz: aplica o jeito do golpe comum de cada encantado na expedição
 * (docs/expedicao-variada.md, parte 4; números e textos em src/data/attacks.ts). A clareira não
 * passa por aqui.
 *
 * Regras:
 *   - O primeiro que o projétil acerta leva o golpe inteiro, como sempre. O que o jeito acerta a
 *     mais leva extraShare do mesmo golpe.
 *   - O extra vem do golpe que saiu: se ele foi crítico, o extra é uma parte do dano crítico. Não
 *     há outro sorteio, e o número do extra não aparece como crítico.
 *   - Dois caminhos: cada projétil a mais é um golpe inteiro, com o jeito dele. Extra não dá
 *     extra: o projétil de trás do Curupira bate e acaba.
 *   - Curupira: o de trás sai para o lado contrário ao que a personagem anda (facingX e facingY),
 *     e não ao do alvo. Quem foge tem o bando atrás, então os dois vão nele. Parada, vale o
 *     último lado em que ela andou.
 *   - Lentidão da Iara (applySlow) e fogo do Boitatá (applyBurn): o estado mais fraco não apaga
 *     nem estica o mais forte que a visagem já tem (Assobio, Rastro de fogo).
 *   - Encantado sem jeito nos dados: o golpe simples.
 *
 * Quem usa: src/domain/expeditionScene.ts (quando o golpe sai e quando acerta).
 *
 * Pureza: altera só a cena de trabalho (o "draft" de advanceScene) e as listas do contexto.
 *
 * Mapa:
 *   1. O golpe sai
 *   2. O golpe acerta
 *   3. Respingo e pulo
 */

import { ATTACKS } from '../data/attacks';
import { BALANCE } from '../data/balance';
import { DUEL } from '../data/duel';
import { findAttackStyle } from './catalog';
import { launchProjectile } from './expeditionProjectiles';
import { applyBurn, applySlow } from './expeditionSpecials';
import type { SpecialContext } from './expeditionSpecials';
import { getDistance } from './sceneGeometry';
import type { Point } from './sceneGeometry';
import type { AttackStyleEffect, ExpeditionScene, SceneEnemy, SceneProjectile } from './types';

// Um jeito do golpe, pelo tipo
type Style<Kind extends AttackStyleEffect['kind']> = Extract<AttackStyleEffect, { kind: Kind }>;

// Um golpe comum pronto para sair
export interface AttackShot {
  ownerId: string; // encantado que bate
  direction: Point; // da personagem até o alvo
  damage: number; // já com as bênçãos e o crítico
  isCrit: boolean;
}


// =============================================================================
// =============================================================================
// O   G O L P E   S A I

/**
 * Solta o golpe comum na direção do alvo, do jeito de quem bate.
 *
 * @param draft Cena de trabalho. Ganha um projétil, ou dois com o jeito "back": o segundo sai para
 *              trás de quem anda, e não para o lado oposto ao do alvo. No Duelo com o Corpo-Seco
 *              não há ninguém atrás: ele dá a volta e vai no Corpo-Seco, com a mesma força.
 * @param shot Quem bate, para onde e com que dano.
 */
export function launchAttack(draft: ExpeditionScene, shot: AttackShot): void {
  const effect = findAttackStyle(shot.ownerId)?.effect;
  const flight = {
    isSpecial: false,
    ownerId: shot.ownerId,
    speed: BALANCE.projectileSpeed,
    maxDistance: BALANCE.projectileMaxDistance * draft.modifiers.attackRange,
  };
  const { direction, damage, isCrit } = shot;
  const extraTargets = effect?.kind === 'pierce' ? effect.extraTargets : 0;
  const burn = effect?.kind === 'burn' ? getBurn(effect, damage) : {};
  launchProjectile(draft, { ...flight, direction, damage, isCrit, extraTargets, ...burn });

  if (effect?.kind === 'back') {
    const comesBack = draft.duel?.phase === 'fight';
    launchProjectile(draft, {
      ...flight,
      ...(comesBack
        ? { maxDistance: DUEL.backShot.maxDistance, turnToBoss: DUEL.backShot.turnPerSecond }
        : {}),
      direction: { x: -draft.facingX, y: -draft.facingY },
      damage: damage * ATTACKS.extraShare,
      isCrit: false,
      isExtra: true,
    });
  }
}

// A queimadura que o golpe deixa: inteira, soma extraShare do dano dele
function getBurn(effect: Style<'burn'>, damage: number) {
  return effect.seconds > 0
    ? { burnDps: (damage * ATTACKS.extraShare) / effect.seconds, burnSeconds: effect.seconds }
    : {};
}


// =============================================================================
// =============================================================================
// O   G O L P E   A C E R T A

/**
 * Um projétil comum acertou uma visagem: tira a vida e faz o que o jeito manda.
 *
 * @param context Contexto do passo. Altera as visagens, as derrotas e os eventos.
 * @param enemy A visagem acertada.
 * @param projectile O projétil. O último de hitEnemyUids é esta visagem.
 */
export function hitWithAttack(
  context: SpecialContext,
  enemy: SceneEnemy,
  projectile: SceneProjectile,
): void {
  const isFirst = projectile.hitEnemyUids.length <= 1;

  if (!isFirst) {
    hitExtra(context, enemy, projectile); // atravessou a primeira
    return;
  }
  context.damageEnemy(enemy, projectile.damage, projectile.isCrit, projectile.isExtra);

  if (projectile.isExtra) {
    return;
  }

  const effect = findAttackStyle(projectile.ownerId)?.effect;

  if (effect?.kind === 'splash') {
    splash(context, enemy, projectile, effect);
  } else if (effect?.kind === 'bounce') {
    bounce(context, enemy, projectile, effect);
  } else if (applyBurn(enemy, projectile.burnDps, projectile.burnSeconds)) {
    const { x, y } = enemy;
    context.events.push({ type: 'ignite', x, y, encantadoId: projectile.ownerId });
  }
}


// =============================================================================
// =============================================================================
// R E S P I N G O   E   P U L O

// Espirra em quem está perto do alvo, e deixa o alvo e os espirrados lentos por pouco tempo
function splash(
  context: SpecialContext,
  target: SceneEnemy,
  projectile: SceneProjectile,
  effect: Style<'splash'>,
): void {
  const { x, y } = target;
  const near = listOthersNear(context.draft, target, effect.radius);
  context.events.push({
    type: 'splash',
    x,
    y,
    radius: effect.radius,
    encantadoId: projectile.ownerId,
  });

  for (const enemy of near) {
    hitExtra(context, enemy, projectile);
  }
  for (const enemy of [target, ...near]) {
    applySlow(enemy, effect.slowMultiplier, effect.slowSeconds);
  }
}

// Pula do alvo para a visagem mais perto dele. Sem outra por perto, o golpe acaba no alvo.
function bounce(
  context: SpecialContext,
  target: SceneEnemy,
  projectile: SceneProjectile,
  effect: Style<'bounce'>,
): void {
  const next = listOthersNear(context.draft, target, effect.range)[0];

  if (next === undefined) {
    return;
  }
  context.events.push({
    type: 'bounce',
    x: target.x,
    y: target.y,
    toX: next.x,
    toY: next.y,
    encantadoId: projectile.ownerId,
  });
  hitExtra(context, next, projectile);
}

// Quem leva só a parte a mais do golpe. O evento avisa, para a tela não escrever o número.
function hitExtra(context: SpecialContext, enemy: SceneEnemy, projectile: SceneProjectile): void {
  context.damageEnemy(enemy, projectile.damage * ATTACKS.extraShare, false, true);
}

// As outras visagens até "radius" do alvo, da mais perto dele para a mais longe
function listOthersNear(
  draft: ExpeditionScene,
  target: SceneEnemy,
  radius: number,
): SceneEnemy[] {
  return draft.enemies
    .filter((enemy) => enemy.uid !== target.uid && getDistance(enemy, target) <= radius)
    .sort((first, second) => getDistance(first, target) - getDistance(second, target));
}
