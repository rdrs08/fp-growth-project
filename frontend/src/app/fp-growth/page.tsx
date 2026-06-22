"use client";

import { useState } from "react";
import { analyzeRules } from "@/services/api";
import type { Rule } from "@/types/rule";

export default function FPGrowthPage() {
  const [minSupport, setMinSupport] = useState(0.003);
  const [minConfidence, setMinConfidence] = useState(0.05);

  const [rules, setRules] = useState<Rule[]>([]);
  const [totalRules, setTotalRules] = useState(0);

  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);

    try {
      const result = await analyzeRules(
        minSupport,
        minConfidence
      );

      setRules(result.rules);
      setTotalRules(result.total_rules);

    } catch (error) {
      console.error(error);
      alert("Gagal menjalankan analisis.");
    }

    setLoading(false);
  };

  return (
    <div className="space-y-8">

      <div>
        <p className="eyebrow">Tahap 2 · Penambangan Pola</p>
        <h1 className="text-3xl font-bold text-ink mt-1">
          FP-Growth Analysis
        </h1>

        <p className="text-slate-600 mt-2">
          Jalankan analisis menggunakan parameter support dan confidence.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>
            <label className="block mb-2 font-semibold text-slate-800">
              Minimum Support
            </label>

            <input
              type="number"
              step="0.001"
              value={minSupport}
              onChange={(e) =>
                setMinSupport(Number(e.target.value))
              }
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Minimum Confidence
            </label>

            <input
              type="number"
              step="0.01"
              value={minConfidence}
              onChange={(e) =>
                setMinConfidence(Number(e.target.value))
              }
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-6 bg-violet-600 text-white px-6 py-3 rounded-xl hover:bg-violet-700 disabled:bg-gray-400"
        >
          {loading
            ? "Menganalisis..."
            : "Jalankan Analisis"}
        </button>

      </div>

      {rules.length > 0 && (

        <div className="bg-white p-6 rounded-2xl shadow">

          <h2 className="text-2xl font-bold mb-4">
            Hasil Analisis
          </h2>

          <p className="mb-6">
            Total Rules: {totalRules}
          </p>

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead>

                <tr className="border-b">

                  <th className="text-left py-3 text-slate-800 font-semibold">
                    Jika Membeli
                  </th>

                  <th className="text-left py-3 text-slate-800 font-semibold">
                    Maka Membeli
                  </th>

                  <th className="text-left py-3 text-slate-800 font-semibold">
                    Support
                  </th>

                  <th className="text-left py-3 text-slate-800 font-semibold">
                    Confidence
                  </th>

                  <th className="text-left py-3 text-slate-800 font-semibold">
                    Lift
                  </th>

                </tr>

              </thead>

              <tbody>

                {rules.map((rule, index) => (

                  <tr
                    key={index}
                    className="border-b"
                  >

                    <td className="py-4 text-slate-900 dark:text-slate-100 font-medium">
                        {rule.antecedent.join(", ")}
                    </td>

                    <td className="text-slate-900 dark:text-slate-100 font-medium">
                      {rule.consequent.join(", ")}
                    </td>

                    <td className="text-slate-900 dark:text-slate-100 font-medium">
                      {rule.support}
                    </td>

                    <td className="text-slate-900 dark:text-slate-100 font-medium">
                      {(rule.confidence * 100).toFixed(2)}%
                    </td>

                    <td className="text-slate-900 dark:text-slate-100 font-medium">
                      {rule.lift.toFixed(2)}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      )}

    </div>
  );
}