// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
export default function ProgressBar({ value = 0, max = 100, showLabel = false, height = 'h-2.5' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs font-semibold text-forest-dark mb-1">
          <span>{pct}% filled</span>
          <span className="text-ink-muted">
            {value} / {max}
          </span>
        </div>
      )}
      <div className={`w-full ${height} bg-mint rounded-full overflow-hidden border border-leaf/15`}>
        <div
          className="h-full rounded-full bg-gradient-to-r from-forest via-leaf to-leaf-fresh transition-all duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
