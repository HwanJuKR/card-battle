import type { BattleSpeed } from "@/types";

interface BattleControlProps {
  speed: BattleSpeed;
  onSpeedChange: (speed: BattleSpeed) => void;
}

export default function BattleControl({
  speed,
  onSpeedChange,
}: BattleControlProps) {
  return (
    <div className="absolute top-4 right-4 flex gap-2 z-10">
      <button
        onClick={() => onSpeedChange(speed === 1 ? 2 : 1)}
        className="bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--border)] px-4 py-2 rounded-full font-medium shadow-sm transition-colors"
      >
        배속 {speed}x
      </button>
    </div>
  );
}
