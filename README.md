# Market Basket Analysis System (FP-Growth)

Sistem analisis *association rule* menggunakan **FP-Growth** pada data penjualan retail.
Frontend **Next.js** + backend **FastAPI** + engine **mlxtend**.

Untuk artikel: *Analisis Association Rule Menggunakan FP-Growth pada Data Penjualan Retail*.

## Struktur

```
fp-growth-project/
├── backend/                 # FastAPI
│   ├── main.py              # endpoint API
│   ├── config.py            # konfigurasi (path, CORS, kolom wajib)
│   ├── requirements.txt
│   ├── data/                # dataset bawaan
│   └── services/
│       ├── data_store.py        # dataset aktif (in-memory, mendukung upload)
│       ├── preprocessing.py     # pembersihan + pembentukan transaksi
│       └── fp_growth_service.py # frequent itemsets + association rules (cached)
└── frontend/                # Next.js (App Router) + Tailwind
    └── src/
        ├── app/             # halaman: dashboard, upload, preprocessing, fp-growth, rules, visualization, reports, about
        ├── components/      # Sidebar, Navbar, RulesTable, BarChart, ScatterPlot, ...
        ├── services/api.ts  # pemanggilan API
        └── types/rule.ts    # tipe TypeScript bersama
```

## Menjalankan

### 1. Backend
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate   |   macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Cek: http://127.0.0.1:8000  → `{"message": "FP-Growth API berjalan", ...}`
Dokumentasi otomatis: http://127.0.0.1:8000/docs

### 2. Frontend
```bash
cd frontend
cp .env.local.example .env.local   # atur NEXT_PUBLIC_API_URL bila perlu
npm install
npm run dev
```
Buka http://localhost:3000

## Endpoint API

| Method | Endpoint              | Fungsi                                   |
|--------|-----------------------|------------------------------------------|
| GET    | `/`                   | Health check + nama dataset aktif        |
| POST   | `/upload`             | Unggah CSV → jadi dataset aktif          |
| GET    | `/dataset/info`       | Info kolom & jumlah baris                |
| GET    | `/dataset/preview`    | Preview baris data mentah                |
| GET    | `/preprocessing`      | Laporan preprocessing + contoh transaksi |
| GET    | `/dashboard`          | Statistik ringkas                        |
| GET    | `/top-products`       | Produk terlaris (untuk visualisasi)      |
| GET    | `/frequent-itemsets`  | Frequent itemsets                        |
| GET    | `/analyze`            | Association rules + waktu eksekusi       |
| GET    | `/compare`            | Bandingkan metrik antar kombinasi support×confidence |
| GET    | `/top-rules`          | 5 aturan teratas (lift)                  |
| GET    | `/recommendations`    | Rekomendasi bisnis otomatis (stok, bundling, promo) |

## Roadmap

- [x] **Tahap 1 – Sistem inti** (selesai)
  - Engine FP-Growth, upload dataset, preprocessing, dashboard, rules, visualisasi, laporan/ekspor CSV
- [x] **Tahap 2 – Penguat artikel** (selesai)
  - Perbandingan parameter (support×confidence) + grafik, pengukuran waktu eksekusi
- [ ] **Tahap 3 – Penyempurnaan (opsional)**
  - Perbandingan dengan Apriori (endpoint sudah siap via `?algorithm=apriori`), network graph aturan
- [ ] **Tahap 4 – Artikel** (Bahasa Indonesia)
  - Abstrak, Pendahuluan, Metodologi, Hasil & Pembahasan, Kesimpulan

> Catatan penting soal data: lihat `CATATAN_DATA.md`.
