"use client";

import { useState } from "react";
import { analyzeRules, getFrequentItemsets } from "@/services/api";
import RulesTable from "@/components/RulesTable";
import type { Rule, FrequentItemset } from "@/types/rule";

export default function RulesPage() {
  const [minSupport, setMinSupport] = useState(0.003);
  const [minConfidence, setMinConfidence] = useState(0.05);
  const [sortBy, setSortBy] = useState<"lift" | "confidence" | "support">("lift");

  const [rules, setRules] = useState<Rule[]>([]);
  const [itemsets, setItemsets] = useState<FrequentItemset[]>([]);
  const [totalRules, setTotalRules] = useState(0);
  const [execMs, setExecMs] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const [rulesRes, itemsetsRes] = await Promise.all([
        analyzeRules(minSupport, minConfidence, sortBy, 100),
        getFrequentItemsets(minSupport, 100),
      ]);
      setRules(rulesRes.rules);
      setTotalRules(rulesRes.total_rules);
      setExecMs(rulesRes.execution_time_ms);
      setItemsets(itemsetsRes.itemsets);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analisis gagal.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Tahap 2 · Aturan Asosiasi</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Association Rules</h1>
        <p className="text-slate-600 mt-2">
          Atur parameter, lalu telusuri frequent itemsets dan aturan asosiasi yang terbentuk.
        </p>
      </div>

      {/* Kontrol parameter */}
      <div className="bg-white p-6 rounded-2xl shadow grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <Field label="Minimum Support">
          <input
            type="number" step="0.001" min="0" max="1"
            value={minSupport}
            onChange={(e) => setMinSupport(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </Field>
        <Field label="Minimum Confidence">
          <input
            type="number" step="0.01" min="0" max="1"
            value={minConfidence}
            onChange={(e) => setMinConfidence(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </Field>
        <Field label="Urutkan berdasarkan">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="lift">Lift</option>
            <option value="confidence">Confidence</option>
            <option value="support">Support</option>
          </select>
        </Field>
        <button
          onClick={run}
          disabled={loading}
          className="bg-violet-600 text-white px-6 py-3 rounded-xl hover:bg-violet-700 disabled:bg-slate-300 transition"
        >
          {loading ? "Menganalisis..." : "Jalankan Analisis"}
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-700 p-4 rounded-xl">{error}</div>
      )}

      {itemsets.length > 0 && (
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-4 text-slate-900">
            Frequent Itemsets ({itemsets.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {itemsets.slice(0, 40).map((it, i) => (
              <span
                key={i}
                className="bg-violet-50 text-violet-700 text-sm px-3 py-1.5 rounded-lg"
                title={`support ${it.support}`}
              >
                {it.items.join(", ")}{" "}
                <span className="text-violet-400">· {it.support}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {(rules.length > 0 || totalRules > 0) && (
        <div className="space-y-3">
          <p className="text-slate-600">
            Total aturan ditemukan: <b>{totalRules}</b> (menampilkan {rules.length} teratas)
            {execMs !== null && (
              <> · waktu eksekusi <b>{execMs} ms</b></>
            )}
            .
          </p>
          <RulesTable rules={rules} title="Daftar Association Rules" />
        </div>
      )}

    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block mb-2 font-medium text-slate-800 text-sm">{label}</label>
      {children}
    </div>
  );
}
