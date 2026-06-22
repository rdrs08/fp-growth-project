"use client";

interface Segment {
  label: string;
  count: number;
  pct: number;
}

interface Props {
  data: Segment[];
  centerLabel?: string;
  centerValue?: string | number;
}

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#a855f7", "#0ea5e9", "#f43f5e", "#ec4899"];

export default function DonutChart({ data, centerLabel, centerValue }: Props) {
  const size = 180;
  const r = 64;
  const cx = size / 2;
  const cy = size / 2;
  const C = 2 * Math.PI * r;

  const cumulativeLengths = data.reduce(
    (acc: number[], s) => {
      const len = (s.pct / 100) * C;
      acc.push(len + (acc[acc.length - 1] ?? 0));
      return acc;
    },
    []
  );

  return (
    <div className="flex items-center gap-6 flex-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-44 h-44 shrink-0">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-700" strokeWidth={22} />
        {data.map((s, i) => {
          const len = (s.pct / 100) * C;
          const dashOffset = i > 0 ? -cumulativeLengths[i - 1] : 0;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={22}
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${cx} ${cy})`}
            >
              <title>{`${s.label}: ${s.count} (${s.pct}%)`}</title>
            </circle>
          );
        })}
        {centerValue !== undefined && (
          <text x={cx} y={cy - 2} textAnchor="middle" fill="currentColor" className="text-slate-900 font-bold" fontSize="20">
            {centerValue}
          </text>
        )}
        {centerLabel && (
          <text x={cx} y={cy + 16} textAnchor="middle" fill="currentColor" className="text-slate-400" fontSize="10">
            {centerLabel}
          </text>
        )}
      </svg>

      <div className="space-y-2">
        {data.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <span className="text-slate-600">{s.label}</span>
            <span className="text-slate-400 ml-auto">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
