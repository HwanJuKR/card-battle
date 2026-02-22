interface BattleTimerProps {
  remainTime: number;
}

export default function BattleTimer({ remainTime }: BattleTimerProps) {
  return (
    <div className="absolute top-4 left-4 z-10 bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--foreground)] px-4 py-2 rounded-full text-lg font-semibold shadow-sm">
      {Math.floor(remainTime / 60)}:
      {String(Math.floor(remainTime % 60)).padStart(2, "0")}
    </div>
  );
}
