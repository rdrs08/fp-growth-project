"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { analyzeRules } from "@/services/api";
import type { Rule } from "@/types/rule";

export default function ReportsPage() {
  const [minSupport, setMinSupport] = useState(0.003);
  const [minConfidence, setMinConfidence] = useState(0.05);
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    setLoading(true);
    const res = await analyzeRules(minSupport, minConfidence, "lift", 500);
    setRules(res.rules);
    setGenerated(true);
    setLoading(false);
  };

  const downloadCSV = () => {
    const header = "antecedent,consequent,support,confidence,lift";
    const lines = rules.map(
      (r) =>
        `"${r.antecedent.join(" + ")}","${r.consequent.join(" + ")}",${r.support},${r.confidence},${r.lift}`
    );
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "association_rules.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="eyebrow">Output · Laporan</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Laporan</h1>
        <p className="text-slate-600 mt-2">
          Hasilkan ringkasan aturan asosiasi dan ekspor ke CSV untuk lampiran artikel.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block mb-2 text-sm font-medium text-slate-800">Min Support</label>
          <input
            type="number" step="0.001"
            value={minSupport}
            onChange={(e) => setMinSupport(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900"
          />
        </div>
        <div>
          <label className="block mb-2 text-sm font-medium text-slate-800">Min Confidence</label>
          <input
            type="number" step="0.01"
            value={minConfidence}
            onChange={(e) => setMinConfidence(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900"
          />
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="bg-violet-600 text-white px-6 py-3 rounded-xl hover:bg-violet-700 disabled:bg-slate-300 transition"
        >
          {loading ? "Menyusun..." : "Buat Laporan"}
        </button>
      </div>

      {generated && (
        <div className="bg-white p-6 rounded-2xl shadow space-y-5">
          <div className="grid grid-cols-3 gap-4 text-center">
            <Metric label="Total Aturan" value={rules.length} />
            <Metric
              label="Rata-rata Lift"
              value={
                rules.length
                  ? (rules.reduce((s, r) => s + r.lift, 0) / rules.length).toFixed(2)
                  : "0"
              }
            />
            <Metric
              label="Lift Tertinggi"
              value={rules.length ? Math.max(...rules.map((r) => r.lift)).toFixed(2) : "0"}
            />
          </div>

          <button
            onClick={downloadCSV}
            disabled={rules.length === 0}
            className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl hover:bg-slate-800 disabled:bg-slate-300 transition"
          >
            <Download size={18} />
            Unduh association_rules.csv
          </button>

          {rules.length === 0 && (
            <p className="text-slate-400 text-sm">
              Tidak ada aturan pada parameter ini. Coba turunkan nilai support/confidence.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-slate-50 rounded-xl p-4">
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}
