"use client";

interface Props {
  points: number[];
  color?: string;
}

/** Garis tren mini dekoratif untuk kartu statistik. */
export default function Sparkline({ points, color = "#6366f1" }: Props) {
  const w = 120;
  const h = 36;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;

  const coord = (v: number, i: number): [number, number] => [
    (i / (points.length - 1)) * w,
    h - ((v - min) / range) * (h - 6) - 3,
  ];

  const line = points
    .map((v, i) => {
      const [x, y] = coord(v, i);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const area = `${line} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9" preserveAspectRatio="none">
      <path d={area} fill={color} fillOpacity={0.12} />
      <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
