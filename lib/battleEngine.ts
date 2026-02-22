import { CardList } from "@/constants/card";
import { BattleCard, Side, Skill, Target } from "@/types";

// temp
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
      baseStat: { ...card.stats },
      statusEffectList: [],
    }));
}

export function calculateStats(card: BattleCard, effectList: Skill[]): BattleCard {
  let modifier = 0;

  effectList.forEach((skill) => {
    if (skill.effect === "BUFF") {
      modifier += skill.value / 100;
    } else if (skill.effect === "DEBUFF") {
      modifier -= skill.value / 100;
    }
  });

  const finalStat = {
    hp: card.baseStat.hp,
    atk: Math.max(Math.floor(card.baseStat.atk * (1 + modifier)), 0),
    def: Math.max(Math.floor(card.baseStat.def * (1 + modifier)), 0),
    spd: Math.max(card.baseStat.spd * (1 - modifier), 0.1),
    crt: Math.max(Math.min(card.baseStat.crt * (1 + modifier), 100), 0),
    hit: Math.max(Math.min(card.baseStat.hit * (1 + modifier), 100), 0),
  };

  return {
    ...card,
    statusEffectList: effectList,
    stats: finalStat,
  };
}

export function calculateDamage(
  attacker: BattleCard,
  defender: BattleCard,
  atkValue: number,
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
  cardList: BattleCard[],
  target: Target,
): BattleCard | null {
  const aliveCardList = cardList.filter((card) => !card.isDead);

  if (aliveCardList.length === 0) {
    return null;
  }

  if (target === "REAR") {
    return aliveCardList[aliveCardList.length - 1];
  }

  if (target === "WEAKEST") {
    return aliveCardList.reduce((weakest, current) => {
      const currentRatio =
        current.stats.hp > 0 ? current.currentHp / current.stats.hp : 0;
      const weakestRatio =
        weakest.stats.hp > 0 ? weakest.currentHp / weakest.stats.hp : 0;
      return currentRatio < weakestRatio ? current : weakest;
    });
  }

  return aliveCardList[0];
}

export function applySkill(
  attacker: BattleCard,
  playerCardList: BattleCard[],
  enemyCardList: BattleCard[],
): {
  playerCardList: BattleCard[];
  enemyCardList: BattleCard[];
  target?: BattleCard;
} {
  const skill = attacker.skill;
  const isAllyEffect = skill.effect === "BUFF" || skill.effect === "HEAL";
  const targetSide = isAllyEffect ? playerCardList : enemyCardList;
  const isAOE = skill.target === "ALL";

  switch (skill.effect) {
    case "HEAL": {
      const target = isAOE ? null : findTarget(targetSide, skill.target);

      if (!isAOE && !target) {
        return { playerCardList, enemyCardList };
      }

      const heal = playerCardList.map((ally) =>
        ally.isDead ||
          (target !== null && ally.position !== target.position)
          ? ally
          : {
            ...ally,
            currentHp: Math.min(ally.currentHp + skill.value, ally.stats.hp),
          }
      );

      return { playerCardList: heal, enemyCardList, target: target ?? undefined };
    }
    case "BUFF":
    case "DEBUFF": {
      const target = findTarget(targetSide, skill.target);

      if (!target) {
        return { playerCardList, enemyCardList };
      }

      const updateStats = calculateStats(target, [...target.statusEffectList, skill]);
      const updateCard = (isAllyEffect ? playerCardList : enemyCardList).map((card) =>
        card.position === target.position ? updateStats : card,
      );

      return {
        playerCardList: isAllyEffect ? updateCard : playerCardList,
        enemyCardList: isAllyEffect ? enemyCardList : updateCard,
        target,
      };
    }
    case "DAMAGE": {
      const target = findTarget(enemyCardList, skill.target);

      if (!target) {
        return { playerCardList, enemyCardList };
      }

      const damage = enemyCardList.map((defender) => {
        if (
          defender.isDead ||
          (!isAOE && defender.position !== target.position)
        ) {
          return defender;
        }

        const damageValue = calculateDamage(attacker, defender, skill.value);
        const updateHp = Math.max(defender.currentHp - damageValue, 0);

        return { ...defender, currentHp: updateHp, isDead: updateHp <= 0 };
      });

      return { playerCardList, enemyCardList: damage, target };
    }
    default: {
      const _exhaustive: never = skill.effect;
      void _exhaustive;

      return { playerCardList, enemyCardList };
    }
  }
}

export function applyAttack(
  attacker: BattleCard,
  enemyCardList: BattleCard[],
): BattleCard[] {
  const target = findTarget(enemyCardList, "FRONT");

  if (!target) {
    return enemyCardList;
  }

  const damage = calculateDamage(attacker, target, attacker.stats.atk);
  const updateHp = Math.max(target.currentHp - damage, 0);

  return enemyCardList.map((defender) =>
    defender.position === target.position
      ? { ...defender, currentHp: updateHp, isDead: updateHp <= 0 }
      : defender,
  );
}

export function checkBattleEnd(
  playerCardList: BattleCard[],
  enemyCardList: BattleCard[],
  isTimeUp: boolean = false,
): "player" | "enemy" | "draw" {
  const alivePlayer = playerCardList.some((card) => !card.isDead);
  const aliveEnemy = enemyCardList.some((card) => !card.isDead);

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

  const playerTotalHp = playerCardList.reduce((sum, card) => sum + card.currentHp, 0);
  const enemyTotalHp = enemyCardList.reduce((sum, card) => sum + card.currentHp, 0);

  if (playerTotalHp === enemyTotalHp) {
    return "draw";
  }

  return playerTotalHp > enemyTotalHp ? "player" : "enemy";
}
