"""
Layanan FP-Growth.

Menghitung frequent itemsets dan association rules dari dataset aktif.
Hasil encoding (one-hot basket) di-cache berdasarkan versi dataset sehingga
tidak perlu dihitung ulang setiap request, dan hanya dibuat ulang ketika
user mengunggah dataset baru.
"""
import time

import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import fpgrowth, apriori, association_rules

from services.data_store import store
from services.preprocessing import build_transactions

# Cache: (versi_dataset) -> (basket_dataframe, jumlah_transaksi)
_basket_cache: dict[int, tuple[pd.DataFrame, int]] = {}


def _get_basket() -> tuple[pd.DataFrame, int]:
    """Bangun (atau ambil dari cache) basket one-hot untuk dataset aktif."""
    version = store.version
    if version in _basket_cache:
        return _basket_cache[version]

    transactions = build_transactions(store.df)
    te = TransactionEncoder()
    te_array = te.fit(transactions).transform(transactions)
    basket = pd.DataFrame(te_array, columns=te.columns_)

    _basket_cache.clear()  # simpan hanya versi terbaru
    _basket_cache[version] = (basket, len(transactions))
    return basket, len(transactions)


def _run_association_rules(frequent_itemsets, metric, min_threshold, num_tx):
    """Bungkus association_rules agar kompatibel lintas versi mlxtend."""
    try:
        # mlxtend >= 0.24 menambahkan parameter num_itemsets.
        return association_rules(
            frequent_itemsets,
            num_itemsets=num_tx,
            metric=metric,
            min_threshold=min_threshold,
        )
    except TypeError:
        # mlxtend versi lama belum punya parameter tersebut.
        return association_rules(
            frequent_itemsets,
            metric=metric,
            min_threshold=min_threshold,
        )


def get_frequent_itemsets(min_support: float = 0.003, limit: int = 50) -> dict:
    """Frequent itemsets terurut berdasarkan support."""
    basket, num_tx = _get_basket()
    itemsets = fpgrowth(basket, min_support=min_support, use_colnames=True)

    if itemsets.empty:
        return {"min_support": min_support, "total": 0, "itemsets": []}

    itemsets = itemsets.copy()
    itemsets["length"] = itemsets["itemsets"].apply(len)
    itemsets = itemsets.sort_values("support", ascending=False).head(limit)

    results = [
        {
            "items": sorted(list(row["itemsets"])),
            "length": int(row["length"]),
            "support": round(float(row["support"]), 4),
        }
        for _, row in itemsets.iterrows()
    ]
    return {"min_support": min_support, "total": len(results), "itemsets": results}


def analyze_fp_growth(
    min_support: float = 0.003,
    min_confidence: float = 0.05,
    sort_by: str = "lift",
    limit: int = 50,
) -> list[dict]:
    """Hasilkan association rules terurut (default berdasarkan lift)."""
    basket, num_tx = _get_basket()

    frequent_itemsets = fpgrowth(basket, min_support=min_support, use_colnames=True)
    if frequent_itemsets.empty:
        return []

    rules = _run_association_rules(
        frequent_itemsets,
        metric="confidence",
        min_threshold=min_confidence,
        num_tx=num_tx,
    )
    if rules.empty:
        return []

    sort_col = sort_by if sort_by in {"lift", "confidence", "support"} else "lift"
    rules = rules.sort_values(sort_col, ascending=False).head(limit)

    results = []
    for _, row in rules.iterrows():
        results.append(
            {
                "antecedent": sorted(list(row["antecedents"])),
                "consequent": sorted(list(row["consequents"])),
                "support": round(float(row["support"]), 4),
                "confidence": round(float(row["confidence"]), 4),
                "lift": round(float(row["lift"]), 4),
            }
        )
    return results


def _mine(basket, num_tx, min_support, min_confidence, algorithm="fpgrowth"):
    """
    Jalankan satu kali penambangan dan ukur waktunya.
    Mengembalikan (rules_dataframe, frequent_itemsets_count, waktu_ms).
    Hanya bagian algoritma yang diukur (encoding basket sudah di-cache).
    """
    miner = apriori if algorithm == "apriori" else fpgrowth

    start = time.perf_counter()
    frequent_itemsets = miner(basket, min_support=min_support, use_colnames=True)
    if frequent_itemsets.empty:
        elapsed = (time.perf_counter() - start) * 1000
        return None, 0, round(elapsed, 2)

    rules = _run_association_rules(
        frequent_itemsets,
        metric="confidence",
        min_threshold=min_confidence,
        num_tx=num_tx,
    )
    elapsed = (time.perf_counter() - start) * 1000
    return rules, int(len(frequent_itemsets)), round(elapsed, 2)


def run_analysis(
    min_support: float = 0.003,
    min_confidence: float = 0.05,
    sort_by: str = "lift",
    limit: int = 50,
    algorithm: str = "fpgrowth",
) -> dict:
    """Analisis lengkap + waktu eksekusi + ringkasan metrik."""
    basket, num_tx = _get_basket()
    rules_df, n_itemsets, exec_ms = _mine(
        basket, num_tx, min_support, min_confidence, algorithm
    )

    if rules_df is None or rules_df.empty:
        return {
            "algorithm": algorithm,
            "min_support": min_support,
            "min_confidence": min_confidence,
            "n_frequent_itemsets": n_itemsets,
            "total_rules": 0,
            "execution_time_ms": exec_ms,
            "avg_lift": 0,
            "max_lift": 0,
            "rules": [],
        }

    sort_col = sort_by if sort_by in {"lift", "confidence", "support"} else "lift"
    sorted_df = rules_df.sort_values(sort_col, ascending=False)

    rules = [
        {
            "antecedent": sorted(list(row["antecedents"])),
            "consequent": sorted(list(row["consequents"])),
            "support": round(float(row["support"]), 4),
            "confidence": round(float(row["confidence"]), 4),
            "lift": round(float(row["lift"]), 4),
        }
        for _, row in sorted_df.head(limit).iterrows()
    ]

    return {
        "algorithm": algorithm,
        "min_support": min_support,
        "min_confidence": min_confidence,
        "n_frequent_itemsets": n_itemsets,
        "total_rules": int(len(rules_df)),
        "execution_time_ms": exec_ms,
        "avg_lift": round(float(rules_df["lift"].mean()), 4),
        "max_lift": round(float(rules_df["lift"].max()), 4),
        "rules": rules,
    }


def compare_parameters(
    supports: list[float],
    confidences: list[float],
    algorithm: str = "fpgrowth",
) -> dict:
    """
    Jalankan FP-Growth untuk setiap kombinasi (support x confidence) dan
    rangkum metriknya. Dipakai untuk bab Hasil di artikel.
    """
    basket, num_tx = _get_basket()
    combos = []
    for s in supports:
        for c in confidences:
            rules_df, n_itemsets, exec_ms = _mine(basket, num_tx, s, c, algorithm)
            if rules_df is None or rules_df.empty:
                combos.append(
                    {
                        "min_support": s,
                        "min_confidence": c,
                        "n_frequent_itemsets": n_itemsets,
                        "total_rules": 0,
                        "avg_lift": 0,
                        "max_lift": 0,
                        "execution_time_ms": exec_ms,
                    }
                )
            else:
                combos.append(
                    {
                        "min_support": s,
                        "min_confidence": c,
                        "n_frequent_itemsets": n_itemsets,
                        "total_rules": int(len(rules_df)),
                        "avg_lift": round(float(rules_df["lift"].mean()), 4),
                        "max_lift": round(float(rules_df["lift"].max()), 4),
                        "execution_time_ms": exec_ms,
                    }
                )
    return {
        "algorithm": algorithm,
        "total_transactions": num_tx,
        "results": combos,
    }
