'use client';

import { useState } from 'react';
import BattleField from '@/components/battle/BattleField';
import { initDeck } from '@/lib/battleEngine';
import { BattleCard } from '@/types';

export default function Home() {
  const [start, setStart] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const [playerCardList, setPlayerCardList] = useState<BattleCard[]>([]);
  const [enemyCardList, setEnemyCardList] = useState<BattleCard[]>([]);

  const initBattle = () => {
    setGameKey((key) => key + 1);
    setPlayerCardList(initDeck('player'));
    setEnemyCardList(initDeck('enemy'));
    setStart(true);
  };

  const handleRestart = () => {
    setStart(false);
  };

  if (!start) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-(--background)">
        <button
          onClick={initBattle}
          className="bg-(--primary) hover:bg-(--primary-hover) text-white text-lg font-semibold px-10 py-3.5 rounded-xl shadow-sm transition-colors"
        >
          전투 시작
        </button>
      </div>
    );
  }

  return (
    <BattleField
      key={gameKey}
      gameKey={gameKey}
      playerCardList={playerCardList}
      enemyCardList={enemyCardList}
      onRestart={handleRestart}
    />
  );
}
