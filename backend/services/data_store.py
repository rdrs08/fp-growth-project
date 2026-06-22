"""
Penyimpan dataset aktif (in-memory).

Menjaga satu DataFrame "aktif" yang dipakai semua endpoint, beserta metadata
(nama file, ukuran, waktu unggah). `version` dinaikkan setiap dataset berubah
agar cache hasil encoding ter-invalidasi otomatis.
"""
import os
from datetime import datetime

import pandas as pd

from config import DEFAULT_CSV, CSV_SEPARATOR, REQUIRED_COLUMNS


def _now() -> str:
    return datetime.now().strftime("%d %b %Y %H:%M")


class DataStore:
    def __init__(self):
        self._df: pd.DataFrame | None = None
        self._source_name: str = "retail_cleaned.csv"
        self._size_bytes: int = 0
        self._uploaded_at: str = _now()
        self._version: int = 0
        self._load_default()

    def _load_default(self):
        df = pd.read_csv(DEFAULT_CSV, sep=CSV_SEPARATOR)
        size = os.path.getsize(DEFAULT_CSV) if os.path.exists(DEFAULT_CSV) else 0
        self.set_dataframe(df, source_name="retail_cleaned.csv", size_bytes=size)

    def set_dataframe(self, df: pd.DataFrame, source_name: str, size_bytes: int = 0):
        missing = [c for c in REQUIRED_COLUMNS if c not in df.columns]
        if missing:
            raise ValueError(
                f"Kolom wajib tidak ditemukan: {', '.join(missing)}. "
                f"Kolom yang ada: {', '.join(df.columns)}"
            )
        df = df.copy()
        df["product_name"] = df["product_name"].astype(str).str.strip()
        self._df = df
        self._source_name = source_name
        self._size_bytes = size_bytes
        self._uploaded_at = _now()
        self._version += 1

    @property
    def df(self) -> pd.DataFrame:
        if self._df is None:
            self._load_default()
        return self._df

    @property
    def source_name(self) -> str:
        return self._source_name

    @property
    def size_human(self) -> str:
        b = self._size_bytes
        if b <= 0:
            return "-"
        for unit in ("B", "KB", "MB", "GB"):
            if b < 1024:
                return f"{b:.0f} {unit}" if unit == "B" else f"{b:.2f} {unit}"
            b /= 1024
        return f"{b:.2f} TB"

    @property
    def uploaded_at(self) -> str:
        return self._uploaded_at

    @property
    def version(self) -> int:
        return self._version


store = DataStore()
