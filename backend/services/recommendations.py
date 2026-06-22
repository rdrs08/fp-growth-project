"""
Layanan Rekomendasi Bisnis.

Mengubah hasil statistik dan association rules menjadi saran berbahasa
Indonesia yang bisa ditindaklanjuti pemilik toko (tambah stok, bundling,
penempatan produk, promo produk lambat laku).
"""
from services.data_store import store
from services.preprocessing import get_top_products
from services.fp_growth_service import run_analysis


def _strength(lift: float) -> str:
    if lift >= 1.2:
        return "kuat"
    if lift >= 1.05:
        return "sedang"
    return "lemah"


def get_recommendations(
    min_support: float = 0.003,
    min_confidence: float = 0.05,
    max_bundles: int = 5,
) -> dict:
    df = store.df
    clean = df.drop_duplicates(subset=["order_id", "product_name"])
    recs: list[dict] = []

    # 1. Produk terlaris -> tambah stok
    top = get_top_products(3)
    if top:
        best = top[0]
        recs.append(
            {
                "type": "stok",
                "title": f"Perbanyak stok {best['product']}",
                "text": (
                    f"{best['product']} adalah produk paling laris, muncul di "
                    f"{best['count']} transaksi. Pastikan stoknya selalu tersedia "
                    f"agar tidak kehilangan peluang penjualan."
                ),
                "metric": f"{best['count']} transaksi",
            }
        )
        names = ", ".join(p["product"] for p in top)
        recs.append(
            {
                "type": "stok",
                "title": "Prioritaskan produk cepat laku",
                "text": (
                    f"Tiga produk paling laris adalah {names}. Jadikan prioritas "
                    f"pengadaan dan tempatkan di rak yang mudah dijangkau pembeli."
                ),
                "metric": None,
            }
        )

    # 2. Produk paling jarang laku -> promo / evaluasi
    counts = clean["product_name"].value_counts()
    if len(counts) >= 3:
        slow = counts.tail(3)
        slow_names = ", ".join(slow.index)
        recs.append(
            {
                "type": "promo",
                "title": "Dorong penjualan produk lambat laku",
                "text": (
                    f"Produk paling jarang terbeli: {slow_names}. Pertimbangkan promo, "
                    f"diskon, atau dijadikan paket dengan produk terlaris untuk "
                    f"mempercepat perputaran."
                ),
                "metric": f"≤ {int(slow.max())} transaksi",
            }
        )

    # 3. Kategori terlaris (jika kolom kategori ada)
    if "category" in df.columns:
        cat = clean["category"].value_counts()
        if not cat.empty:
            top_cat = cat.index[0]
            recs.append(
                {
                    "type": "kategori",
                    "title": f"Kategori unggulan: {top_cat}",
                    "text": (
                        f"Kategori {top_cat} paling banyak terjual ({int(cat.iloc[0])} item). "
                        f"Perluas variasi produk pada kategori ini untuk menaikkan omzet."
                    ),
                    "metric": f"{int(cat.iloc[0])} item",
                }
            )

    # 4. Bundling / penempatan dari association rules
    analysis = run_analysis(min_support, min_confidence, sort_by="lift", limit=max_bundles)
    rules = analysis["rules"]
    bundles = [r for r in rules if r["lift"] >= 1.0]

    for r in bundles[:max_bundles]:
        a = ", ".join(r["antecedent"])
        b = ", ".join(r["consequent"])
        conf = round(r["confidence"] * 100)
        recs.append(
            {
                "type": "bundling",
                "title": f"Pasangkan {a} dengan {b}",
                "text": (
                    f"Pelanggan yang membeli {a} cenderung juga membeli {b} "
                    f"(confidence {conf}%, lift {r['lift']}). Pertimbangkan menempatkan "
                    f"keduanya berdekatan atau membuat paket promo."
                ),
                "strength": _strength(r["lift"]),
                "metric": f"lift {r['lift']}",
            }
        )

    # Catatan kejujuran bila asosiasi lemah (penting untuk artikel)
    note = None
    if analysis.get("max_lift", 0) < 1.2:
        note = (
            "Catatan: pada dataset ini nilai lift mendekati 1, sehingga asosiasi "
            "antarproduk tergolong lemah. Rekomendasi bundling bersifat indikatif "
            "dan sebaiknya divalidasi dengan data transaksi nyata."
        )

    return {
        "source": store.source_name,
        "total_recommendations": len(recs),
        "recommendations": recs,
        "note": note,
    }
