"use client";

import { useEffect, useState } from "react";
import {
  Package,
  Tag,
  Layers,
  Link2,
  Lightbulb,
  AlertTriangle,
} from "lucide-react";
import { getRecommendations } from "@/services/api";
import type { Recommendation, RecommendationsResponse } from "@/types/rule";

const STYLE: Record<
  Recommendation["type"],
  { icon: typeof Package; color: string; bg: string; label: string }
> = {
  stok: { icon: Package, color: "text-emerald-600", bg: "bg-emerald-50", label: "Stok" },
  promo: { icon: Tag, color: "text-amber-600", bg: "bg-amber-50", label: "Promo" },
  kategori: { icon: Layers, color: "text-sky-600", bg: "bg-sky-50", label: "Kategori" },
  bundling: { icon: Link2, color: "text-violet-600", bg: "bg-violet-50", label: "Bundling" },
};

const STRENGTH: Record<string, string> = {
  kuat: "bg-green-100 text-green-700",
  sedang: "bg-amber-100 text-amber-700",
  lemah: "bg-rose-100 text-rose-700",
};

export default function RecommendationsPage() {
  const [data, setData] = useState<RecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setData(await getRecommendations());
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat rekomendasi.");
      }
      setLoading(false);
    })();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
          <Lightbulb className="text-violet-500" /> Rekomendasi Bisnis
        </h1>
        <p className="text-slate-600 mt-2">
          Saran tindakan otomatis dari hasil analisis: pengelolaan stok, penempatan
          produk, bundling, dan promo.
        </p>
      </div>

      {loading && <p className="text-slate-500">Menyusun rekomendasi...</p>}
      {error && <div className="bg-rose-50 text-rose-700 p-4 rounded-xl">{error}</div>}

      {data && (
        <>
          {data.note && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl">
              <AlertTriangle size={20} className="shrink-0 mt-0.5" />
              <span className="text-sm">{data.note}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.recommendations.map((rec, i) => {
              const s = STYLE[rec.type];
              const Icon = s.icon;
              return (
                <div key={i} className="bg-white p-6 rounded-2xl shadow flex gap-4">
                  <div
                    className={`shrink-0 w-12 h-12 rounded-xl ${s.bg} ${s.color} flex items-center justify-center`}
                  >
                    <Icon size={22} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-medium ${s.color}`}>{s.label}</span>
                      {rec.strength && (
                        <span
                          className={`text-xs px-2 py-0.5 rounded-md ${STRENGTH[rec.strength]}`}
                        >
                          asosiasi {rec.strength}
                        </span>
                      )}
                      {rec.metric && (
                        <span className="text-xs text-slate-400">· {rec.metric}</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900">{rec.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{rec.text}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {data.recommendations.length === 0 && (
            <p className="text-slate-400">
              Belum ada rekomendasi. Pastikan backend berjalan dan dataset tersedia.
            </p>
          )}
        </>
      )}
    </div>
  );
}
