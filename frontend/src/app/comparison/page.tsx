"use client";

import { useState } from "react";
import { compareParameters } from "@/services/api";
import BarChart from "@/components/BarChart";
import type { ComparisonRow } from "@/types/rule";

export default function ComparisonPage() {
  const [supportsText, setSupportsText] = useState("0.002, 0.003, 0.005");
  const [confidencesText, setConfidencesText] = useState("0.05, 0.1, 0.2");
  const [rows, setRows] = useState<ComparisonRow[]>([]);
  const [totalTx, setTotalTx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parse = (t: string) =>
    t.split(",").map((x) => Number(x.trim())).filter((n) => !isNaN(n) && n > 0);

  const run = async () => {
    const supports = parse(supportsText);
    const confidences = parse(confidencesText);
    if (supports.length === 0 || confidences.length === 0) {
      setError("Isi minimal satu nilai support dan satu confidence yang valid.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await compareParameters(supports, confidences);
      setRows(res.results);
      setTotalTx(res.total_transactions);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Perbandingan gagal.");
    }
    setLoading(false);
  };

  const label = (r: ComparisonRow) => `s=${r.min_support}, c=${r.min_confidence}`;

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Wawasan · Eksperimen</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Perbandingan Parameter</h1>
        <p className="text-slate-600 mt-2">
          Jalankan FP-Growth pada beberapa kombinasi support &amp; confidence sekaligus.
          Tabel dan grafik di bawah siap dijadikan bahan bab Hasil artikel.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block mb-2 text-sm font-medium text-slate-800">
            Nilai Support (pisahkan koma)
          </label>
          <input
            value={supportsText}
            onChange={(e) => setSupportsText(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <div>
          <label className="block mb-2 text-sm font-medium text-slate-800">
            Nilai Confidence (pisahkan koma)
          </label>
          <input
            value={confidencesText}
            onChange={(e) => setConfidencesText(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="bg-violet-600 text-white px-6 py-3 rounded-xl hover:bg-violet-700 disabled:bg-slate-300 transition"
        >
          {loading ? "Membandingkan..." : "Bandingkan"}
        </button>
      </div>

      {error && <div className="bg-rose-50 text-rose-700 p-4 rounded-xl">{error}</div>}

      {rows.length > 0 && (
        <>
          <div className="bg-white p-6 rounded-2xl shadow overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900">
                Hasil Perbandingan ({rows.length} kombinasi)
              </h2>
              <span className="text-sm text-slate-500">
                {totalTx} transaksi · algoritma FP-Growth
              </span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="text-left py-3">Support</th>
                  <th className="text-left py-3">Confidence</th>
                  <th className="text-left py-3">Frequent Itemsets</th>
                  <th className="text-left py-3">Jumlah Aturan</th>
                  <th className="text-left py-3">Rata-rata Lift</th>
                  <th className="text-left py-3">Lift Maks</th>
                  <th className="text-left py-3">Waktu (ms)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-b hover:bg-slate-50">
                    <td className="py-3 text-slate-700">{r.min_support}</td>
                    <td className="text-slate-700">{r.min_confidence}</td>
                    <td className="text-slate-700">{r.n_frequent_itemsets}</td>
                    <td className="font-medium text-slate-900">{r.total_rules}</td>
                    <td className="text-slate-700">{r.avg_lift}</td>
                    <td className="text-slate-700">{r.max_lift}</td>
                    <td className="text-slate-700">{r.execution_time_ms}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow">
              <h2 className="text-xl font-semibold mb-6 text-slate-900">
                Jumlah Aturan per Kombinasi
              </h2>
              <BarChart
                data={rows.map((r) => ({ label: label(r), value: r.total_rules }))}
                color="#7c3aed"
              />
            </div>
            <div className="bg-white p-6 rounded-2xl shadow">
              <h2 className="text-xl font-semibold mb-6 text-slate-900">
                Waktu Eksekusi per Kombinasi (ms)
              </h2>
              <BarChart
                data={rows.map((r) => ({ label: label(r), value: r.execution_time_ms }))}
                unit=" ms"
                color="#0ea5e9"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
