import { getPreprocessing, getDatasetPreview } from "@/services/api";

export default async function PreprocessingPage() {
  const report = await getPreprocessing();
  const preview = await getDatasetPreview(8);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Tahap 1 · Persiapan Data</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Preprocessing</h1>
        <p className="text-slate-600 mt-2">
          Tahapan pembersihan data dari <b>{report.source}</b> sebelum diolah FP-Growth.
        </p>
      </div>

      {/* Ringkasan transaksi */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Stat label="Total Transaksi" value={report.total_transactions} />
        <Stat label="Produk Unik" value={report.unique_products} />
        <Stat label="Record Bersih" value={report.records_after_cleaning} />
        <Stat
          label="Rata-rata Item / Keranjang"
          value={report.basket_size.mean}
        />
      </div>

      {/* Langkah preprocessing */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-6 text-slate-900">Tahapan Pembersihan</h2>
        <ol className="space-y-4">
          {report.steps.map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-semibold">
                {i + 1}
              </span>
              <div>
                <div className="font-medium text-slate-900">
                  {step.name}{" "}
                  <span className="text-violet-600">({step.value})</span>
                </div>
                <div className="text-sm text-slate-500">{step.description}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Contoh transaksi */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-4 text-slate-900">
          Contoh Hasil Format Transaksi
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          Data per-baris diubah menjadi sekumpulan produk per transaksi (format yang dibutuhkan FP-Growth).
        </p>
        <div className="space-y-2">
          {report.sample_transactions.map((tx, i) => (
            <div key={i} className="flex flex-wrap gap-2 items-center">
              <span className="text-slate-400 text-sm w-8">#{i + 1}</span>
              {tx.map((item) => (
                <span
                  key={item}
                  className="bg-slate-100 text-slate-700 text-sm px-2.5 py-1 rounded-lg"
                >
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Preview data mentah */}
      <div className="bg-white p-6 rounded-2xl shadow overflow-x-auto">
        <h2 className="text-xl font-semibold mb-4 text-slate-900">Preview Data Mentah</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-slate-500">
              {preview.columns.map((c) => (
                <th key={c} className="text-left py-2 px-2 whitespace-nowrap">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.rows.map((row, i) => (
              <tr key={i} className="border-b">
                {preview.columns.map((c) => (
                  <td key={c} className="py-2 px-2 text-slate-700 whitespace-nowrap">
                    {String(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow">
      <h3 className="text-slate-500 text-sm">{label}</h3>
      <p className="text-3xl font-bold mt-2 text-slate-900">{value}</p>
    </div>
  );
}
