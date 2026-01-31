import { BattleCard as BattleCardType } from '@/types';

interface BattleCardProps {
  card: BattleCardType;
}

export function BattleCard({ card }: BattleCardProps) {
  const hpPercent = (card.currentHp / card.stats.hp) * 100;
  const isAlive = !card.isDead && card.currentHp > 0;

  if (!isAlive) {
    return (
      <div className="w-32 h-48 bg-gray-800 rounded-lg border-2 border-gray-600 flex items-center justify-center opacity-30">
        <span className="text-gray-500 text-sm">DEAD</span>
      </div>
    );
  }

  return (
    <div className="relative w-32 h-48 rounded-lg overflow-hidden border-2 border-gray-700 bg-gray-900">
      <div
        className="absolute bottom-0 w-full bg-linear-to-br from-blue-500 to-purple-600 transition-all duration-300 flex items-end justify-center"
        style={{
          height: `${hpPercent}%`,
        }}
      >
        <div className="w-full h-full flex flex-col items-center justify-center text-white font-bold">
          <span className="text-lg">{card.name}</span>
        </div>
      </div>
      <div className="absolute top-2 right-2 bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded">
        ★{card.rarity}
      </div>
    </div>
  );
}
