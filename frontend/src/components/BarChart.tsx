"use client";

interface BarDatum {
  label: string;
  value: number;
}

interface Props {
  data: BarDatum[];
  unit?: string;
  color?: string;
}

export default function BarChart({ data, unit = "", color = "#7c3aed" }: Props) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3">
          <div className="w-40 shrink-0 text-sm text-slate-700 truncate" title={d.label}>
            {d.label}
          </div>
          <div className="flex-1 bg-slate-100 rounded-lg h-7 overflow-hidden">
            <div
              className="h-full rounded-lg flex items-center justify-end pr-2 text-xs text-white font-medium transition-all"
              style={{
                width: `${Math.max((d.value / max) * 100, 6)}%`,
                backgroundColor: color,
              }}
            >
              {d.value}
              {unit}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
