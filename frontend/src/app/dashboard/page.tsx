import { getDashboardData, getTopRules, getDatasetPreview } from "@/services/api";
import RulesTable from "@/components/RulesTable";
import Sparkline from "@/components/Sparkline";
import DonutChart from "@/components/DonutChart";
import {
  ShoppingCart,
  Package,
  Database,
  Layers,
  Crown,
  Calendar,
  FileText,
  HardDrive,
  Columns3,
  CheckCircle2,
} from "lucide-react";

const fmt = (n: number) => n.toLocaleString("id-ID");

export default async function DashboardPage() {
  const dashboard = await getDashboardData();
  const rules = await getTopRules();
  const preview = await getDatasetPreview(5);

  const cards = [
    { label: "Total Transaksi", value: fmt(dashboard.total_transaksi), sub: "transaksi", icon: ShoppingCart, hex: "#6366f1", bg: "bg-indigo-50", fg: "text-indigo-600", spark: [3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10] },
    { label: "Total Produk", value: fmt(dashboard.total_produk), sub: "produk unik", icon: Package, hex: "#10b981", bg: "bg-emerald-50", fg: "text-emerald-600", spark: [6, 5, 7, 6, 8, 7, 9, 8, 7, 9, 10, 9] },
    { label: "Total Record", value: fmt(dashboard.total_record), sub: "record", icon: Database, hex: "#0ea5e9", bg: "bg-sky-50", fg: "text-sky-600", spark: [4, 6, 5, 7, 6, 5, 7, 8, 7, 9, 8, 9] },
    ...(dashboard.total_kategori !== undefined
      ? [{ label: "Total Kategori", value: fmt(dashboard.total_kategori), sub: "kategori", icon: Layers, hex: "#a855f7", bg: "bg-violet-50", fg: "text-violet-600", spark: [5, 4, 6, 7, 6, 8, 7, 6, 8, 9, 8, 10] }]
      : []),
    { label: "Produk Terlaris", value: dashboard.produk_terlaris, sub: "terjual paling banyak", icon: Crown, hex: "#f43f5e", bg: "bg-rose-50", fg: "text-rose-600", spark: [7, 6, 8, 7, 9, 8, 6, 9, 8, 10, 9, 11], isText: true },
  ];

  const maxPct = Math.max(...dashboard.top_products.map((p) => p.pct), 1);

  const preferred = ["order_id", "product_id", "product_name", "category", "quantity", "price"];
  const cols = preferred.filter((c) => preview.columns.includes(c));
  const showCols = cols.length ? cols : preview.columns.slice(0, 6);

  const summaryRows = [
    { icon: Calendar, label: "Tanggal Upload", value: dashboard.summary.uploaded_at },
    { icon: FileText, label: "Nama File", value: dashboard.summary.file_name },
    { icon: HardDrive, label: "Ukuran File", value: dashboard.summary.file_size },
    { icon: Columns3, label: "Jumlah Kolom", value: String(dashboard.summary.total_columns) },
  ];

  return (
    <div className="space-y-7">
      <div>
        <p className="eyebrow">Analisis Keranjang Belanja</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Dashboard</h1>
        <p className="text-slate-500 mt-2">
          Ringkasan hasil Market Basket Analysis ·{" "}
          <span className="font-medium text-indigo-600">{dashboard.source}</span>
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white p-5 rounded-2xl transition-transform hover:-translate-y-0.5">
              <div className="flex items-start justify-between">
                <div className={`w-11 h-11 rounded-xl ${c.bg} ${c.fg} flex items-center justify-center`}>
                  <Icon size={22} />
                </div>
              </div>
              <h3 className="text-slate-500 text-sm mt-4">{c.label}</h3>
              <p className={`font-bold text-ink leading-tight ${c.isText ? "text-xl" : "text-3xl"}`}>{c.value}</p>
              <p className="text-slate-400 text-xs mt-0.5">{c.sub}</p>
              <div className="mt-3">
                <Sparkline points={c.spark} color={c.hex} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-ink mb-5">Top 5 Produk Terlaris</h2>
          <div className="space-y-4">
            {dashboard.top_products.map((p) => (
              <div key={p.product}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 font-medium">{p.product}</span>
                  <span className="text-slate-400">{fmt(p.count)} ({p.pct}%)</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(p.pct / maxPct) * 100}%`, background: "linear-gradient(90deg,#6366f1,#a855f7)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-ink mb-5">Distribusi Item per Transaksi</h2>
          <DonutChart
            data={dashboard.basket_distribution}
            centerValue={fmt(dashboard.total_transaksi)}
            centerLabel="Transaksi"
          />
        </div>

        <div className="bg-white p-6 rounded-2xl">
          <h2 className="text-lg font-semibold text-ink mb-5">Ringkasan Dataset</h2>
          <div className="space-y-4">
            {summaryRows.map((row) => {
              const Icon = row.icon;
              return (
                <div key={row.label} className="flex items-center gap-3">
                  <Icon size={18} className="text-slate-400 shrink-0" />
                  <span className="text-slate-500 text-sm">{row.label}</span>
                  <span className="ml-auto text-slate-800 text-sm font-medium text-right truncate" title={row.value}>
                    {row.value}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center gap-3">
              <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
              <span className="text-slate-500 text-sm">Status</span>
              <span className="ml-auto bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full">
                {dashboard.summary.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl overflow-x-auto">
          <h2 className="text-lg font-semibold text-ink mb-4">Preview Data</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                {showCols.map((c) => (
                  <th key={c} className="text-left py-2 pr-3 whitespace-nowrap font-medium">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.rows.map((row, i) => (
                <tr key={i} className="border-b">
                  {showCols.map((c) => (
                    <td key={c} className="py-2.5 pr-3 text-slate-700 whitespace-nowrap">{String(row[c])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-slate-400 text-xs mt-3">
            Menampilkan {preview.rows.length} dari {fmt(preview.total_rows)} record
          </p>
        </div>

        <RulesTable rules={rules} title="Aturan Asosiasi Terkuat (Top 5)" />
      </div>

      <footer className="text-center text-slate-400 text-sm pt-2">
        © 2026 MBAS · Market Basket Analysis System · FP-Growth
      </footer>
    </div>
  );
}
