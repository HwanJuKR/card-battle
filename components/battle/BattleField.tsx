"use client";

import { useCallback } from "react";
import { BattleCardView } from "./BattleCardView";
import BattleTimer from "./BattleTimer";
import BattleControl from "./BattleControl";
import BattleResult from "./BattleResult";
import BattleArrowLayer from "./BattleArrowLayer";
import type { BattleCard, Side } from "@/types";
import { useBattle } from "@/hooks/useBattle";

interface BattleFieldProps {
  playerCardList: BattleCard[];
  enemyCardList: BattleCard[];
  gameKey?: number;
  onRestart?: () => void;
}

export default function BattleField({
  playerCardList,
  enemyCardList,
  gameKey,
  onRestart,
}: BattleFieldProps) {
  const {
    cardRef,
    playerCardList: battlePlayerCards,
    enemyCardList: battleEnemyCards,
    arrowList,
    winner,
    speed,
    remainTime,
    setSpeed,
    removeArrow,
  } = useBattle({ playerCardList, enemyCardList, gameKey });

  const setCardRef = useCallback(
    (side: Side, position: number) => (element: HTMLDivElement | null) => {
      const key = `${side}-${position}`;

      if (element) {
        cardRef.current.set(key, element);
      } else {
        cardRef.current.delete(key);
      }
    },
    [cardRef]
  );

  return (
    <div className="relative w-full min-h-screen bg-[var(--background)] flex flex-col items-center justify-between py-10 px-6">
      <BattleTimer remainTime={remainTime} />
      <BattleControl speed={speed} onSpeedChange={setSpeed} />
      {winner && <BattleResult winner={winner} onRestart={onRestart} />}

      <div className="w-full max-w-4xl rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm py-12 px-8 flex flex-col items-center gap-16">
        <div className="flex justify-center gap-6">
          {battleEnemyCards.map((card) => (
            <div
              key={`enemy-${card.position}`}
              ref={setCardRef("enemy", card.position)}
            >
              <BattleCardView card={card} />
            </div>
          ))}
        </div>

        <BattleArrowLayer arrowList={arrowList} onArrowComplete={removeArrow} />

        <div className="flex justify-center gap-6">
          {battlePlayerCards.map((card) => (
            <div
              key={`player-${card.position}`}
              ref={setCardRef("player", card.position)}
            >
              <BattleCardView card={card} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
