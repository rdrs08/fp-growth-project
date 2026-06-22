export default function AboutPage() {
  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="eyebrow">Informasi</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Tentang Sistem</h1>
        <p className="text-slate-600 mt-2">
          Market Basket Analysis System (MBAS) untuk artikel{" "}
          <i>Analisis Association Rule Menggunakan FP-Growth pada Data Penjualan Retail</i>.
        </p>
      </div>

      <Section title="Apa itu FP-Growth?">
        FP-Growth (Frequent Pattern Growth) adalah algoritma penambangan pola yang sering muncul
        tanpa membentuk kandidat secara eksplisit seperti Apriori. Algoritma ini membangun struktur
        FP-Tree, lalu menelusurinya untuk menemukan itemset yang frekuensinya melewati ambang
        minimum support, sehingga umumnya lebih cepat untuk dataset transaksi yang besar.
      </Section>

      <Section title="Metrik yang Digunakan">
        <ul className="list-disc pl-5 space-y-1">
          <li><b>Support</b> — seberapa sering itemset muncul di seluruh transaksi.</li>
          <li><b>Confidence</b> — peluang membeli konsekuen jika anteseden dibeli.</li>
          <li><b>Lift</b> — kekuatan asosiasi; &gt; 1 berarti hubungan positif, = 1 independen, &lt; 1 negatif.</li>
        </ul>
      </Section>

      <Section title="Arsitektur">
        <ul className="list-disc pl-5 space-y-1">
          <li><b>Frontend</b> — Next.js (App Router) + Tailwind CSS.</li>
          <li><b>Backend</b> — FastAPI (Python).</li>
          <li><b>Engine</b> — mlxtend (TransactionEncoder, fpgrowth, association_rules).</li>
        </ul>
      </Section>

      <Section title="Alur Pemakaian">
        <ol className="list-decimal pl-5 space-y-1">
          <li>Upload dataset CSV (atau pakai dataset bawaan).</li>
          <li>Tinjau hasil preprocessing dan format transaksi.</li>
          <li>Jalankan FP-Growth dengan parameter support &amp; confidence.</li>
          <li>Telusuri aturan, visualisasi, lalu ekspor laporan.</li>
        </ol>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow">
      <h2 className="text-xl font-semibold mb-3 text-slate-900">{title}</h2>
      <div className="text-slate-700 leading-relaxed">{children}</div>
    </div>
  );
}
