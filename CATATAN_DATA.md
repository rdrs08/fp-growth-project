# Catatan Penting tentang Dataset (untuk Tahap Artikel)

Saat menyiapkan sistem, saya menganalisis `retail_cleaned.csv`. Ada temuan yang
**perlu Anda ketahui sebelum menulis bagian Hasil & Pembahasan**, karena
mempengaruhi cara menafsirkan aturan.

## Ringkasan dataset

- 9.701 baris · **1.991 transaksi** · **68 produk unik** · 17 kategori · 488 user
- Ukuran keranjang: min 2, maks 7, rata-rata ~4,9 item per transaksi
- Tidak ada nilai kosong, tidak ada duplikat baris penuh — datanya sudah bersih

## Temuan utama: asosiasi pada data ini lemah

Saya menghitung lift untuk semua 2.277 pasangan produk yang mungkin:

- Lift rata-rata **≈ 0,89** (terpusat di sekitar 1)
- Lift maksimum hanya **≈ 1,93**
- **Tidak ada satu pun pasangan dengan lift > 2**
- Pasangan "terkuat" justru tidak masuk akal secara bisnis, misalnya
  *Juice → Shirt* dan *Croissant → Educational Book*

Pola seperti ini (frekuensi antarproduk sangat merata, lift mendekati 1,
kombinasi acak) adalah ciri khas **data sintetis/acak**, bukan transaksi nyata
yang punya pola belanja alami seperti *roti → mentega*.

## Apa artinya untuk artikel

Ini **bukan masalah pada kode atau metode** — FP-Growth tetap berjalan benar dan
tetap menghasilkan aturan. Yang perlu dijaga adalah **cara mengklaim hasilnya**.
Tiga pilihan yang jujur dan tetap layak akademik:

1. **Bingkai sebagai demonstrasi metode.** Fokus artikel pada penerapan
   FP-Growth dan pembangunan sistem, bukan pada penemuan pola bisnis nyata.
   Nyatakan apa adanya bahwa nilai lift mendekati 1 sehingga asosiasi yang
   ditemukan lemah — ini justru analisis yang baik.
2. **Gunakan dataset retail publik yang nyata** bila ingin pola yang kuat,
   misalnya *Online Retail* (UCI) atau *Instacart*. Sistem ini sudah mendukung
   upload CSV, jadi tinggal ganti datanya.
3. **Kombinasikan keduanya**: pakai data ini untuk menguji sistem, dan satu
   dataset nyata sebagai studi kasus utama.

Apa pun pilihannya, sebaiknya didiskusikan dulu sebelum menulis bagian Hasil,
supaya kesimpulan artikel tidak melebih-lebihkan kekuatan aturan yang ada.
