import { CardList } from "@/constants/card";
import { BattleCard, Side, Skill, Target } from "@/types";

export function initDeck(side: Side, count: number = 4): BattleCard[] {
  return [...CardList]
    .sort(() => Math.random() - 0.5)
    .slice(0, count)
    .map((card, position) => ({
      ...card,
      position,
      side,
      currentHp: card.stats.hp,
      attackCooldown: 0,
      isDead: false,
      baseStats: { ...card.stats },
      statusEffects: [],
    }));
}

export function calculateStats(
  card: BattleCard,
  effects: Skill[]
): BattleCard {
  let modifier = 0;

  effects.forEach((skill) => {
    if (skill.effect === 'BUFF') {
      modifier += skill.value / 100;
    } else if (skill.effect === 'DEBUFF') {
      modifier -= skill.value / 100;
    }
  });

  const finalStats = {
    hp: card.baseStats.hp,
    atk: Math.max(Math.floor(card.baseStats.atk * (1 + modifier)), 0),
    def: Math.max(Math.floor(card.baseStats.def * (1 + modifier)), 0),
    spd: Math.max(card.baseStats.spd * (1 - modifier), 0.1),
    crt: Math.max(Math.min(card.baseStats.crt * (1 + modifier), 100), 0),
    hit: Math.max(Math.min(card.baseStats.hit * (1 + modifier), 100), 0),
  };

  return {
    ...card,
    statusEffects: effects,
    stats: finalStats
  };
}

export function calculateDamage(
  attacker: BattleCard,
  defender: BattleCard,
  atkValue: number
): number {
  const defense = defender.stats.def;
  const isCrit = Math.random() * 100 < attacker.stats.crt;
  const isHit = Math.random() * 100 < attacker.stats.hit;

  if (!isHit) {
    return 0;
  }

  let damage = Math.max(atkValue - defense, 1);

  if (isCrit) {
    damage *= 2;
  }

  return Math.floor(damage);
}

export function findTarget(
  cards: BattleCard[],
  target: Target
): BattleCard | null {
  const aliveCards = cards.filter((card) => !card.isDead);

  if (aliveCards.length === 0) {
    return null;
  }

  if (target === "REAR") {
    return aliveCards[aliveCards.length - 1];
  }

  if (target === "WEAKEST") {
    return aliveCards.reduce((weakest, current) =>
      (current.currentHp / current.stats.hp) < (weakest.currentHp / weakest.stats.hp) ? current : weakest
    );
  }

  return aliveCards[0];
}

export function applySkill(
  attacker: BattleCard,
  player: BattleCard[],
  enemy: BattleCard[]
): {
  player: BattleCard[];
  enemy: BattleCard[];
  target?: BattleCard;
} {
  const skill = attacker.skill;
  const isAllyEffect = skill.effect === 'BUFF' || skill.effect === 'HEAL';
  const targets = isAllyEffect ? player : enemy;

  if (skill.effect === 'HEAL') {
    const isAOE = skill.target === 'ALL';
    const target = isAOE ? null : findTarget(targets, skill.target);

    if (!isAOE && !target) {
      return { player: player, enemy: enemy };
    }

    const heal = player.map((ally) =>
      ally.isDead || (!isAOE && ally.position !== target!.position)
        ? ally
        : {
          ...ally,
          currentHp: Math.min(ally.currentHp + skill.value, ally.stats.hp),
        }
    );

    return { player: heal, enemy, target: target ?? undefined };
  }

  const target = findTarget(targets, skill.target);

  if (!target) {
    return { player: player, enemy: enemy };
  }

  const update = calculateStats(target, [...target.statusEffects, skill]);

  const updatedCard = isAllyEffect
    ? player.map((card) => card.position === target.position ? update : card)
    : enemy.map((card) => card.position === target.position ? update : card);

  return {
    player: isAllyEffect ? updatedCard : player,
    enemy: isAllyEffect ? enemy : updatedCard,
    target
  };
}

export function checkBattleEnd(
  player: BattleCard[],
  enemy: BattleCard[],
  isTimeUp: boolean = false
): "player" | "enemy" | "draw" {
  const alivePlayer = player.some((card) => !card.isDead);
  const aliveEnemy = enemy.some((card) => !card.isDead);

  if (!alivePlayer && !aliveEnemy) {
    return "draw";
  }

  if (!alivePlayer) {
    return "enemy";
  }

  if (!aliveEnemy) {
    return "player";
  }

  if (!isTimeUp) {
    return "draw";
  }

  const playerTotalHp = player.reduce((sum, card) => sum + card.currentHp, 0);
  const enemyTotalHp = enemy.reduce((sum, card) => sum + card.currentHp, 0);

  if (playerTotalHp === enemyTotalHp) {
    return "draw";
  }

  return playerTotalHp > enemyTotalHp ? "player" : "enemy";
}
