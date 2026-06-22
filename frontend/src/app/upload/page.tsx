"use client";

import { useState } from "react";
import { Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { uploadDataset } from "@/services/api";
import type { DashboardStats } from "@/types/rule";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<(DashboardStats & { message: string }) | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await uploadDataset(file);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan saat mengunggah.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="eyebrow">Tahap 0 · Sumber Data</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Upload Dataset</h1>
        <p className="text-slate-600 mt-2">
          Unggah file CSV transaksi. Wajib memiliki kolom{" "}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded">order_id</code> dan{" "}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded">product_name</code>.
        </p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-10 cursor-pointer hover:border-violet-400 transition">
          <Upload size={40} className="text-violet-500 mb-3" />
          <span className="text-slate-700 font-medium">
            {file ? file.name : "Klik untuk memilih file CSV"}
          </span>
          <span className="text-slate-400 text-sm mt-1">Pemisah ; atau , didukung</span>
          <input
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setResult(null);
              setError(null);
            }}
          />
        </label>

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="mt-6 w-full bg-violet-600 text-white px-6 py-3 rounded-xl hover:bg-violet-700 disabled:bg-slate-300 transition"
        >
          {loading ? "Mengunggah..." : "Unggah & Jadikan Dataset Aktif"}
        </button>

        {error && (
          <div className="mt-6 flex items-start gap-2 bg-rose-50 text-rose-700 p-4 rounded-xl">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="mt-6 bg-green-50 p-5 rounded-xl">
            <div className="flex items-center gap-2 text-green-700 font-semibold mb-3">
              <CheckCircle2 size={20} />
              {result.message}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm text-slate-700">
              <div>Transaksi: <b>{result.total_transaksi}</b></div>
              <div>Produk unik: <b>{result.total_produk}</b></div>
              <div>Total record: <b>{result.total_record}</b></div>
              <div>Produk terlaris: <b>{result.produk_terlaris}</b></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
