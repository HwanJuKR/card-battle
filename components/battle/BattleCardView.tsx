import type { BattleCard } from "@/types";

interface BattleCardViewProps {
  card: BattleCard;
}

export function BattleCardView({ card }: BattleCardViewProps) {
  const hpPercent =
    card.stats.hp > 0 ? (card.currentHp / card.stats.hp) * 100 : 0;
  const isAlive = !card.isDead && card.currentHp > 0;

  if (!isAlive) {
    return (
      <div className="w-36 h-52 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center opacity-50 grayscale">
        <span className="text-[var(--muted)] text-sm font-medium">DEAD</span>
      </div>
    );
  }

  return (
    <div className="relative w-36 h-52 rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-elevated)] shadow-md">
      <div
        className="absolute bottom-0 w-full bg-[var(--primary)] transition-[height] duration-300 flex flex-col items-center justify-center text-white font-semibold"
        style={{ height: `${hpPercent}%` }}
      >
        <span className="text-base">{card.name}</span>
      </div>
      <div className="absolute top-2 right-2 bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] text-xs font-medium px-2 py-1 rounded-lg">
        ★{card.rarity}
      </div>
    </div>
  );
}
