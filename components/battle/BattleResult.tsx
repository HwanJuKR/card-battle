interface BattleResultProps {
  winner: "player" | "enemy" | "draw";
  onRestart?: () => void;
}

export default function BattleResult({ winner, onRestart }: BattleResultProps) {
  const handleRestart = () => {
    onRestart?.();
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-black/20 z-20 text-center">
      <div className="bg-[var(--surface-elevated)] rounded-2xl shadow-xl border border-[var(--border)] px-12 py-8 flex flex-col items-center gap-6">
        <div className="text-2xl font-bold text-[var(--foreground)]">
          {winner === "player"
            ? "승리"
            : winner === "enemy"
              ? "패배"
              : "무승부"}
        </div>
        {onRestart ? (
          <button
            type="button"
            onClick={handleRestart}
            className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white px-8 py-2.5 rounded-xl font-semibold shadow-sm transition-colors"
          >
            다시 시작
          </button>
        ) : (
          <span className="text-[var(--muted)] text-sm">다시 시작 불가</span>
        )}
      </div>
    </div>
  );
}
