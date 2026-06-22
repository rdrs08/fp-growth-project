"use client";

import { useEffect, useState } from "react";
import { analyzeRules, getTopProducts } from "@/services/api";
import BarChart from "@/components/BarChart";
import ScatterPlot from "@/components/ScatterPlot";
import type { Rule, TopProduct } from "@/types/rule";

export default function VisualizationPage() {
  const [products, setProducts] = useState<TopProduct[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, r] = await Promise.all([
          getTopProducts(10),
          analyzeRules(0.003, 0.05, "lift", 100),
        ]);
        setProducts(p.products);
        setRules(r.rules);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat visualisasi.");
      }
      setLoading(false);
    })();
  }, []);

  if (loading) return <p className="text-slate-500">Memuat visualisasi...</p>;
  if (error) return <div className="bg-rose-50 text-rose-700 p-4 rounded-xl">{error}</div>;

  const topByLift = [...rules].sort((a, b) => b.lift - a.lift).slice(0, 10);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Wawasan · Visual</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Visualisasi</h1>
        <p className="text-slate-600 mt-2">
          Sebaran aturan dan produk terlaris dari dataset aktif.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-2 text-slate-900">
          Support vs Confidence
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          Setiap titik = satu aturan. Ukuran titik menunjukkan nilai lift (makin besar makin kuat asosiasinya).
        </p>
        <ScatterPlot rules={rules} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-6 text-slate-900">
            10 Produk Terlaris
          </h2>
          <BarChart
            data={products.map((p) => ({ label: p.product, value: p.count }))}
            color="#7c3aed"
          />
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-6 text-slate-900">
            10 Aturan dengan Lift Tertinggi
          </h2>
          <BarChart
            data={topByLift.map((r) => ({
              label: `${r.antecedent.join("+")} → ${r.consequent.join("+")}`,
              value: Number(r.lift.toFixed(2)),
            }))}
            color="#0ea5e9"
          />
        </div>
      </div>
    </div>
  );
}
