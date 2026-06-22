"use client";

import type { Rule } from "@/types/rule";

interface Props {
  rules: Rule[];
}

/**
 * Scatter plot klasik Market Basket Analysis:
 * sumbu X = support, sumbu Y = confidence, ukuran titik = lift.
 */
export default function ScatterPlot({ rules }: Props) {
  const W = 560;
  const H = 360;
  const pad = 50;

  if (rules.length === 0) {
    return (
      <p className="text-slate-400 text-sm py-8 text-center">
        Belum ada data untuk divisualisasikan.
      </p>
    );
  }

  const maxSupport = Math.max(...rules.map((r) => r.support)) * 1.1;
  const maxConf = Math.max(...rules.map((r) => r.confidence)) * 1.1;
  const maxLift = Math.max(...rules.map((r) => r.lift), 1);

  const x = (s: number) => pad + (s / maxSupport) * (W - pad * 2);
  const y = (c: number) => H - pad - (c / maxConf) * (H - pad * 2);
  const r = (lift: number) => 4 + (lift / maxLift) * 10;

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {/* grid + sumbu Y */}
      {ticks.map((t) => {
        const cy = y(t * maxConf);
        return (
          <g key={`y${t}`}>
            <line x1={pad} y1={cy} x2={W - pad} y2={cy} stroke="#e2e8f0" />
            <text x={pad - 8} y={cy + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
              {(t * maxConf * 100).toFixed(0)}%
            </text>
          </g>
        );
      })}
      {/* sumbu X labels */}
      {ticks.map((t) => {
        const cx = x(t * maxSupport);
        return (
          <text key={`x${t}`} x={cx} y={H - pad + 16} textAnchor="middle" fontSize="10" fill="#94a3b8">
            {(t * maxSupport).toFixed(3)}
          </text>
        );
      })}

      {/* titik */}
      {rules.map((rule, i) => (
        <circle
          key={i}
          cx={x(rule.support)}
          cy={y(rule.confidence)}
          r={r(rule.lift)}
          fill="#7c3aed"
          fillOpacity={0.45}
          stroke="#6d28d9"
        >
          <title>
            {rule.antecedent.join(", ")} → {rule.consequent.join(", ")}
            {"\n"}support {rule.support} · conf {(rule.confidence * 100).toFixed(1)}% · lift {rule.lift}
          </title>
        </circle>
      ))}

      <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="#475569">
        Support
      </text>
      <text x={14} y={H / 2} textAnchor="middle" fontSize="11" fill="#475569" transform={`rotate(-90 14 ${H / 2})`}>
        Confidence
      </text>
    </svg>
  );
}
