import { useState, useEffect, useRef, useCallback, useMemo, startTransition } from "react";
import { BattleCard, BattleSpeed, Side } from "@/types";
import type { Arrow } from "@/types";
import {
  findTarget,
  applySkill,
  calculateStats,
  checkBattleEnd,
  applyAttack,
} from "@/lib/battleEngine";

const BATTLE_DURATION_SEC = 300;
const TICK_MS = 1000;

export function useBattle({
  playerCardList: initPlayerCardList,
  enemyCardList: initEnemyCardList,
  gameKey,
}: {
  playerCardList: BattleCard[];
  enemyCardList: BattleCard[];
  gameKey?: number;
}) {
  const [arrowList, setArrowList] = useState<Arrow[]>([]);
  const [playerCardList, setPlayerCardList] = useState<BattleCard[]>(initPlayerCardList);
  const [enemyCardList, setEnemyCardList] = useState<BattleCard[]>(initEnemyCardList);
  const [winner, setWinner] = useState<"player" | "enemy" | "draw" | null>(null);
  const [speed, setSpeed] = useState<BattleSpeed>(1);
  const [remainTime, setRemainTime] = useState(BATTLE_DURATION_SEC);

  const cardRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const arrowCountRef = useRef(0);
  const playerRef = useRef(playerCardList);
  const enemyRef = useRef(enemyCardList);
  const winnerRef = useRef<"player" | "enemy" | "draw" | null>(null);
  const effectTimerRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const speedRef = useRef(speed);
  const skillRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
  const attackRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
  const aliveKeyRef = useRef<Set<string>>(new Set());
  const timerRef = useRef({ elapsedTime: 0, lastTickTime: 0 });
  const timerSpeedRef = useRef(speed);

  const getCardPosition = useCallback((side: Side, position: number) => {
    const element = cardRef.current.get(`${side}-${position}`);

    if (!element) {
      return null;
    }

    const rect = element.getBoundingClientRect();

    return {
      x: rect.left + rect.width / 2,
      y: side === "player" ? rect.top : rect.bottom,
    };
  }, []);

  const addArrow = useCallback(
    (
      fromSide: Side,
      fromPosition: number,
      toSide: Side,
      toPosition: number,
      isAOE: boolean,
      prefix = ""
    ) => {
      const from = getCardPosition(fromSide, fromPosition);
      const to = getCardPosition(toSide, toPosition);

      if (!from || !to) {
        return;
      }

      setArrowList((prev) => [
        ...prev,
        {
          id: `${prefix}${++arrowCountRef.current}`,
          fromX: from.x,
          fromY: from.y,
          toX: to.x,
          toY: to.y,
          isAOE,
        },
      ]);
    },
    [getCardPosition]
  );

  const removeArrow = useCallback((id: string) => {
    setArrowList((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const resetArrows = useCallback(() => {
    setArrowList([]);
  }, []);

  const removeEffect = useCallback(
    (side: Side, position: number, skillId: string, duration: number) => {
      const key = `${side}-${position}-${skillId}`;
      const existing = effectTimerRef.current.get(key);

      if (existing !== undefined) {
        clearTimeout(existing);
      }

      const id = setTimeout(() => {
        effectTimerRef.current.delete(key);

        const setCard = side === "player" ? setPlayerCardList : setEnemyCardList;

        setCard((prev) =>
          prev.map((item) =>
            item.position === position
              ? calculateStats(
                item,
                item.statusEffectList.filter((skill) => skill.id !== skillId)
              )
              : item
          )
        );
      }, duration / Math.max(1, speedRef.current));
      effectTimerRef.current.set(key, id);
    },
    []
  );

  const executeSkill = useCallback(
    (side: Side, position: number) => {
      const attackerList = side === "player" ? playerRef.current : enemyRef.current;
      const defenderList = side === "player" ? enemyRef.current : playerRef.current;
      const card = attackerList.find(
        (item) => item.position === position && !item.isDead
      );

      if (!card) {
        return;
      }

      const result = applySkill(card, attackerList, defenderList);

      setPlayerCardList(side === "player" ? result.playerCardList : result.enemyCardList);
      setEnemyCardList(side === "player" ? result.enemyCardList : result.playerCardList);

      const { effect, target: targetType } = card.skill;
      const duration = card.skill.duration ?? card.skill.cooldown;

      if (effect === "BUFF" && result.target) {
        removeEffect(side, result.target.position, card.skill.id, duration);
      } else if (effect === "DEBUFF" && result.target) {
        addArrow(
          side,
          position,
          result.target.side,
          result.target.position,
          false,
          "debuff-"
        );
        removeEffect(
          result.target.side,
          result.target.position,
          card.skill.id,
          duration
        );
      } else if (effect === "DAMAGE" && result.target) {
        addArrow(
          side,
          position,
          result.target.side,
          result.target.position,
          targetType === "ALL"
        );

        const winnerResult = checkBattleEnd(
          side === "player" ? result.playerCardList : result.enemyCardList,
          side === "player" ? result.enemyCardList : result.playerCardList,
          false
        );

        if (winnerResult !== "draw" && winnerRef.current === null) {
          winnerRef.current = winnerResult;

          setWinner(winnerResult);
        }
      }
    },
    [addArrow, removeEffect]
  );

  const executeAttack = useCallback(
    (side: Side, position: number) => {
      const attackerList = side === "player" ? playerRef.current : enemyRef.current;
      const defenderList = side === "player" ? enemyRef.current : playerRef.current;
      const card = attackerList.find(
        (item) => item.position === position && !item.isDead
      );

      if (!card) {
        return;
      }

      const target = findTarget(defenderList, "FRONT");

      if (!target) {
        return;
      }

      addArrow(
        side,
        position,
        target.side,
        target.position,
        false,
        "basic-"
      );

      const attackResult = applyAttack(card, defenderList);

      if (side === "player") {
        setEnemyCardList(attackResult);
      } else {
        setPlayerCardList(attackResult);
      }
      const winnerResult = checkBattleEnd(
        side === "player" ? attackerList : attackResult,
        side === "player" ? attackResult : attackerList,
        false
      );
      if (winnerResult !== "draw" && winnerRef.current === null) {
        winnerRef.current = winnerResult;

        setWinner(winnerResult);
      }
    },
    [addArrow]
  );

  const aliveKeysString = useMemo(
    () =>
      [...playerCardList, ...enemyCardList]
        .filter((card) => !card.isDead)
        .map((card) => `${card.side}-${card.position}`)
        .sort()
        .join(","),
    [playerCardList, enemyCardList]
  );

  useEffect(() => {
    if (gameKey === undefined) {
      return;
    }

    winnerRef.current = null;

    startTransition(() => {
      setPlayerCardList(initPlayerCardList);
      setEnemyCardList(initEnemyCardList);
      setWinner(null);
      resetArrows();
    });
    playerRef.current = initPlayerCardList;
    enemyRef.current = initEnemyCardList;
    effectTimerRef.current.forEach((id) => clearTimeout(id));
    effectTimerRef.current.clear();
  }, [gameKey, initPlayerCardList, initEnemyCardList, resetArrows]);

  useEffect(() => {
    playerRef.current = playerCardList;
  }, [playerCardList]);

  useEffect(() => {
    enemyRef.current = enemyCardList;
  }, [enemyCardList]);

  useEffect(() => {
    winnerRef.current = winner;
  }, [winner]);

  useEffect(() => {
    const skillMap = skillRef.current;
    const attackMap = attackRef.current;

    if (winner) {
      skillMap.forEach((id) => clearInterval(id));
      attackMap.forEach((id) => clearInterval(id));
      skillMap.clear();
      attackMap.clear();
      aliveKeyRef.current.clear();
      effectTimerRef.current.forEach((id) => clearTimeout(id));
      effectTimerRef.current.clear();

      return;
    }

    const allCardList = [...playerRef.current, ...enemyRef.current];
    const aliveKeyList = new Set(
      allCardList.filter((card) => !card.isDead).map((card) => `${card.side}-${card.position}`)
    );

    if (speedRef.current !== speed) {
      skillMap.forEach((id) => clearInterval(id));
      attackMap.forEach((id) => clearInterval(id));
      skillMap.clear();
      attackMap.clear();
      aliveKeyRef.current.clear();
      effectTimerRef.current.forEach((id) => clearTimeout(id));
      effectTimerRef.current.clear();
      speedRef.current = speed;
    }

    for (const key of aliveKeyRef.current) {
      if (!aliveKeyList.has(key)) {
        const skillId = skillMap.get(key);
        const attackId = attackMap.get(key);

        if (skillId !== undefined) {
          clearInterval(skillId);

          skillMap.delete(key);
        }
        if (attackId !== undefined) {
          clearInterval(attackId);

          attackMap.delete(key);
        }
      }
    }

    for (const key of aliveKeyList) {
      const card = allCardList.find((card) => `${card.side}-${card.position}` === key);

      if (!card) {
        continue;
      }

      if (!skillMap.has(key)) {
        const id = setInterval(
          () => executeSkill(card.side, card.position),
          card.skill.cooldown / speed
        );
        skillMap.set(key, id);
      }

      if (!attackMap.has(key)) {
        const id = setInterval(
          () => executeAttack(card.side, card.position),
          (card.stats.spd * 1000) / speed
        );

        attackMap.set(key, id);
      }
    }

    aliveKeyRef.current = aliveKeyList;

    return () => {
      skillMap.forEach((id) => clearInterval(id));
      attackMap.forEach((id) => clearInterval(id));
      skillMap.clear();
      attackMap.clear();
    };
  }, [winner, speed, aliveKeysString, executeSkill, executeAttack, playerRef, enemyRef, effectTimerRef]);

  useEffect(() => {
    if (gameKey === undefined) {
      return;
    }

    timerRef.current = { elapsedTime: 0, lastTickTime: Date.now() };
    queueMicrotask(() => setRemainTime(BATTLE_DURATION_SEC));
  }, [gameKey]);

  useEffect(() => {
    if (winner) {
      return;
    }

    const now = Date.now();
    const { elapsedTime, lastTickTime } = timerRef.current;
    const deltaSec = (now - lastTickTime) / 1000;
    timerRef.current.elapsedTime = elapsedTime + deltaSec * timerSpeedRef.current;
    timerRef.current.lastTickTime = now;
    timerSpeedRef.current = speed;

    const displayTimer = setInterval(() => {
      const now = Date.now();
      const { elapsedTime, lastTickTime } = timerRef.current;
      const delta = (now - lastTickTime) / 1000;
      timerRef.current.lastTickTime = now;
      timerRef.current.elapsedTime = elapsedTime + delta * speed;
      setRemainTime(Math.max(BATTLE_DURATION_SEC - timerRef.current.elapsedTime, 0));
    }, TICK_MS);

    const remainingGameSec = Math.max(
      BATTLE_DURATION_SEC - timerRef.current.elapsedTime,
      0
    );
    const realMs = (remainingGameSec * 1000) / speed;
    const battleEndTimer = setTimeout(() => {
      if (winnerRef.current === null) {
        const result = checkBattleEnd(
          playerRef.current,
          enemyRef.current,
          true
        );
        winnerRef.current = result;
        setWinner(result);
      }
    }, realMs);

    return () => {
      clearInterval(displayTimer);
      clearTimeout(battleEndTimer);
    };
  }, [winner, speed, playerRef, enemyRef, winnerRef, setWinner]);

  return {
    playerCardList,
    enemyCardList,
    arrowList,
    winner,
    speed,
    remainTime,
    cardRef,
    setSpeed,
    removeArrow,
  };
}
