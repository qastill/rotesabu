# Portal data Rote Ndao & Sabu Raijua

Situs statis (tanpa build) untuk kajian Pre-FS PLTS + BESS, berjalan di https://rotesabu.vercel.app

- `index.html` + `app.js` – aplikasi satu halaman: peta interaktif (halaman awal), ringkasan, BBM & biaya, alur studi, insight, profil sistem, langgam beban, simulator PLTS + BESS, SLD, sumber data
- `dashboard.js` – halaman Peta, BBM & biaya, dan Alur studi (peta SVG beranimasi, panel analisa pulau, grafik biaya)
- `permintaan.js` – halaman Permintaan: penjualan & pelanggan ULP 2025–2026, BBM per kWh terjual, susut, proyeksi beban vs daya mampu
- `peta.js` – garis pantai pulau kajian (OpenStreetMap, ODbL), dibuat oleh `tools/peta.py`
- `analisis.js` – statistik langgam dan simulator per jam, dipakai portal dan `infografis.html`
- `data.js` – hasil ekstraksi dari berkas Excel PLN (data mesin, langgam Ndao, rekap Raijua, neraca daya Rote Sep 2026, logsheet per unit Seba/Raijua/Semau Okt 2026)
- `tools/ekstrak_penjualan.py` – menambah kunci `penjualan` (GWh terjual, pelanggan baru & total per ULP) ke `data.js`
- `tools/ekstrak_pengusahaan.py` – menambah kunci `pengusahaan` (produksi, BBM, harga, BPP per unit Jan–Okt 2026) ke `data.js`
- `tools/ekstrak_data_baru.py` – menambah kunci `lg` dan `neraca` ke `data.js` dari dua berkas di `data/`
- `assets/` – SLD dirender dari PDF (110 dpi)
- `data/` – berkas asli PLN (PDF dan Excel) untuk diunduh

Deploy: project Vercel `rotesabu` membaca root repo langsung (framework Other, tanpa build command). Berkas Excel/PDF asli dengan nama lama tetap di root untuk arsip; salinan bernama rapi ada di `data/`.
