'use client';

import { useState } from 'react';
import BattleField from '@/components/battle/BattleField';
import { initDeck } from '@/lib/battleEngine';
import { BattleCard } from '@/types';

export default function Home() {
  const [start, setStart] = useState(false);
  const [playerDeck, setPlayerDeck] = useState<BattleCard[]>([]);
  const [enemyDeck, setEnemyDeck] = useState<BattleCard[]>([]);

  const initBattle = () => {
    setPlayerDeck(initDeck('player'));
    setEnemyDeck(initDeck('enemy'));
    setStart(true);
  };

  if (!start) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-br from-purple-900 via-blue-900 to-indigo-900">
        <button
          onClick={initBattle}
          className="bg-linear-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-2xl font-bold px-12 py-6 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
        >
          전투 시작
        </button>
      </div>
    );
  }

  return <BattleField playerDeck={playerDeck} enemyDeck={enemyDeck} />;
}
