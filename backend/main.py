"""
FP-Growth API — titik masuk aplikasi FastAPI.

Menyediakan endpoint untuk: upload dataset, preview, preprocessing, statistik
dashboard, frequent itemsets, dan association rules.
"""
import io

import pandas as pd
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from config import ALLOWED_ORIGINS, CSV_SEPARATOR
from services.data_store import store
from services.preprocessing import (
    get_dashboard_stats,
    get_preprocessing_report,
    get_preview,
    get_top_products,
)
from services.fp_growth_service import (
    analyze_fp_growth,
    compare_parameters,
    get_frequent_itemsets,
    run_analysis,
)
from services.recommendations import get_recommendations

app = FastAPI(title="FP-Growth API", version="1.0.0")

# CORS didaftarkan tepat setelah app dibuat (urutan yang benar).
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "FP-Growth API berjalan", "active_dataset": store.source_name}


@app.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    """Unggah CSV baru dan jadikan dataset aktif."""
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="File harus berformat .csv")

    raw = await file.read()
    # Coba pemisah ';' dulu (format dataset ini), lalu fallback ke ','.
    df = None
    for sep in (CSV_SEPARATOR, ","):
        try:
            candidate = pd.read_csv(io.BytesIO(raw), sep=sep)
            if candidate.shape[1] > 1:
                df = candidate
                break
        except Exception:
            continue
    if df is None or df.empty:
        raise HTTPException(status_code=400, detail="CSV tidak bisa dibaca atau kosong.")

    try:
        store.set_dataframe(df, source_name=file.filename, size_bytes=len(raw))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {"message": "Dataset berhasil diunggah", **get_dashboard_stats()}


@app.get("/dataset/info")
def dataset_info():
    df = store.df
    return {
        "source": store.source_name,
        "columns": list(df.columns),
        "total_columns": int(df.shape[1]),
        "total_rows": int(df.shape[0]),
        "status": "Siap Dianalisis",
    }


@app.get("/dataset/preview")
def dataset_preview(limit: int = Query(20, ge=1, le=200)):
    return get_preview(limit=limit)


@app.get("/preprocessing")
def preprocessing():
    return get_preprocessing_report()


@app.get("/dashboard")
def dashboard():
    return get_dashboard_stats()


@app.get("/top-products")
def top_products(limit: int = Query(10, ge=1, le=30)):
    return {"products": get_top_products(limit=limit)}


@app.get("/frequent-itemsets")
def frequent_itemsets(
    min_support: float = Query(0.003, gt=0, le=1),
    limit: int = Query(50, ge=1, le=500),
):
    return get_frequent_itemsets(min_support=min_support, limit=limit)


@app.get("/top-rules")
def top_rules():
    rules = analyze_fp_growth(min_support=0.003, min_confidence=0.05, sort_by="lift", limit=5)
    return rules


@app.get("/recommendations")
def recommendations(
    min_support: float = Query(0.003, gt=0, le=1),
    min_confidence: float = Query(0.05, gt=0, le=1),
    max_bundles: int = Query(5, ge=1, le=20),
):
    return get_recommendations(
        min_support=min_support,
        min_confidence=min_confidence,
        max_bundles=max_bundles,
    )


@app.get("/analyze")
def analyze(
    min_support: float = Query(0.003, gt=0, le=1),
    min_confidence: float = Query(0.05, gt=0, le=1),
    sort_by: str = Query("lift", pattern="^(lift|confidence|support)$"),
    limit: int = Query(50, ge=1, le=500),
    algorithm: str = Query("fpgrowth", pattern="^(fpgrowth|apriori)$"),
):
    result = run_analysis(
        min_support=min_support,
        min_confidence=min_confidence,
        sort_by=sort_by,
        limit=limit,
        algorithm=algorithm,
    )
    result["sort_by"] = sort_by
    return result


@app.get("/compare")
def compare(
    supports: str = Query("0.002,0.003,0.005"),
    confidences: str = Query("0.05,0.1,0.2"),
    algorithm: str = Query("fpgrowth", pattern="^(fpgrowth|apriori)$"),
):
    """Bandingkan metrik di berbagai kombinasi support x confidence."""
    try:
        s_list = [float(x) for x in supports.split(",") if x.strip()]
        c_list = [float(x) for x in confidences.split(",") if x.strip()]
    except ValueError:
        raise HTTPException(status_code=400, detail="Daftar support/confidence tidak valid.")

    if not s_list or not c_list:
        raise HTTPException(status_code=400, detail="Support dan confidence tidak boleh kosong.")
    if len(s_list) * len(c_list) > 30:
        raise HTTPException(status_code=400, detail="Maksimal 30 kombinasi sekaligus.")

    return compare_parameters(s_list, c_list, algorithm=algorithm)
