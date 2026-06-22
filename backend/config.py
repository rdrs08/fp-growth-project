"""Konfigurasi terpusat untuk aplikasi FP-Growth API."""
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

# Dataset bawaan yang dipakai jika user belum mengunggah file apa pun.
DEFAULT_CSV = os.path.join(DATA_DIR, "retail_cleaned.csv")
CSV_SEPARATOR = ";"

# Kolom minimum yang wajib ada agar analisis bisa berjalan.
REQUIRED_COLUMNS = ["order_id", "product_name"]

# Asal (origin) frontend yang diizinkan mengakses API.
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://fp-growth-project.vercel.app/",
]
