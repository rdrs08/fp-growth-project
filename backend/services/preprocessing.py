"""
Layanan preprocessing.

Bertanggung jawab mengubah data mentah (1 baris = 1 item) menjadi daftar
transaksi (1 transaksi = sekumpulan produk) dan melaporkan langkah-langkah
pembersihan yang dilakukan. Semua endpoint statistik membaca dari sini.
"""
import pandas as pd

from services.data_store import store


def build_transactions(df: pd.DataFrame) -> list[list[str]]:
    """Mengubah dataframe menjadi list transaksi (list of list produk)."""
    clean = (
        df.assign(product_name=df["product_name"].astype(str).str.strip())
        .drop_duplicates(subset=["order_id", "product_name"])
    )
    transactions = (
        clean.groupby("order_id")["product_name"].apply(list).tolist()
    )
    # Market Basket Analysis hanya bermakna untuk keranjang berisi >= 2 item.
    return [t for t in transactions if len(t) >= 2]


def get_preprocessing_report() -> dict:
    """Laporan preprocessing untuk ditampilkan di UI (sebelum vs sesudah)."""
    df = store.df

    raw_records = len(df)
    duplicates = int(df.duplicated(subset=["order_id", "product_name"]).sum())

    clean = df.drop_duplicates(subset=["order_id", "product_name"])
    transactions = build_transactions(df)

    sizes = pd.Series([len(t) for t in transactions])
    single_item_tx = int((clean.groupby("order_id")["product_name"].size() == 1).sum())

    return {
        "source": store.source_name,
        "steps": [
            {
                "name": "Data mentah",
                "description": "Jumlah baris awal (1 baris = 1 item dalam transaksi).",
                "value": raw_records,
            },
            {
                "name": "Hapus spasi nama produk",
                "description": "Normalisasi 'Milk ' dan 'Milk' agar dihitung sebagai produk yang sama.",
                "value": int(df["product_name"].nunique()),
            },
            {
                "name": "Hapus duplikat (order_id + produk)",
                "description": "Produk yang sama dalam satu transaksi cukup dihitung sekali.",
                "value": duplicates,
            },
            {
                "name": "Buang transaksi 1 item",
                "description": "Transaksi berisi 1 produk tidak bisa membentuk aturan asosiasi.",
                "value": single_item_tx,
            },
        ],
        "records_after_cleaning": int(len(clean)),
        "total_transactions": int(len(transactions)),
        "unique_products": int(clean["product_name"].nunique()),
        "basket_size": {
            "min": int(sizes.min()) if len(sizes) else 0,
            "max": int(sizes.max()) if len(sizes) else 0,
            "mean": round(float(sizes.mean()), 2) if len(sizes) else 0,
            "median": float(sizes.median()) if len(sizes) else 0,
        },
        "sample_transactions": transactions[:5],
    }


def get_basket_distribution(df: pd.DataFrame | None = None) -> list[dict]:
    """Distribusi jumlah item per transaksi (untuk donut chart)."""
    df = store.df if df is None else df
    clean = df.drop_duplicates(subset=["order_id", "product_name"])
    sizes = clean.groupby("order_id")["product_name"].size()
    # Kelompokkan 6 item ke atas menjadi "6+".
    bucketed = sizes.apply(lambda n: "6+" if n >= 6 else str(n))
    counts = bucketed.value_counts()
    total = int(counts.sum())

    def sort_key(label: str) -> int:
        return 99 if label == "6+" else int(label)

    order = sorted(counts.index, key=sort_key)
    return [
        {
            "label": f"{lbl} Item",
            "count": int(counts[lbl]),
            "pct": float(round(counts[lbl] / total * 100, 1)) if total else 0.0,
        }
        for lbl in order
    ]


def get_dashboard_stats() -> dict:
    """Payload lengkap untuk halaman Dashboard."""
    df = store.df
    clean = df.drop_duplicates(subset=["order_id", "product_name"])

    best_seller = clean["product_name"].value_counts().idxmax()
    total_tx = int(df["order_id"].nunique())

    # Top produk + persentase terhadap total transaksi
    vc = clean["product_name"].value_counts().head(5)
    top_products = [
        {
            "product": name,
            "count": int(c),
            "pct": float(round(c / total_tx * 100, 1)) if total_tx else 0.0,
        }
        for name, c in vc.items()
    ]

    stats = {
        "source": store.source_name,
        "total_transaksi": total_tx,
        "total_produk": int(df["product_name"].nunique()),
        "total_record": int(len(df)),
        "produk_terlaris": best_seller,
        "top_products": top_products,
        "basket_distribution": get_basket_distribution(df),
        "summary": {
            "file_name": store.source_name,
            "file_size": store.size_human,
            "uploaded_at": store.uploaded_at,
            "total_columns": int(df.shape[1]),
            "status": "Siap Dianalisis",
        },
    }
    if "category" in df.columns:
        stats["total_kategori"] = int(df["category"].nunique())
    return stats


def get_top_products(limit: int = 10) -> list[dict]:
    """Produk paling sering muncul di transaksi, untuk visualisasi."""
    df = store.df
    clean = df.drop_duplicates(subset=["order_id", "product_name"])
    counts = clean["product_name"].value_counts().head(limit)
    return [{"product": name, "count": int(c)} for name, c in counts.items()]


def get_preview(limit: int = 20) -> dict:
    """Beberapa baris pertama data mentah untuk preview di UI."""
    df = store.df
    head = df.head(limit)
    return {
        "source": store.source_name,
        "columns": list(df.columns),
        "rows": head.to_dict(orient="records"),
        "total_rows": int(len(df)),
    }
