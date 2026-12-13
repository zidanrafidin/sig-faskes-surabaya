# WebGIS Sebaran Fasilitas Kesehatan Kota Surabaya

Peta interaktif hasil tugas UAS Sistem Informasi Geografis.

## Isi
- `index.html` - halaman peta (Leaflet 1.9, tanpa build step)
- `js/app.js` - logika peta, legenda, pencarian, popup
- `data/kecamatan.js` - batas 31 kecamatan + atribut analisis
- `data/faskes.js` - 462 titik fasilitas kesehatan
- `data/buffer.js` - zona layanan 3 km rumah sakit
- `data/kde.js` + `data/kde_overlay.png` - raster kepadatan (KDE)

## Menjalankan lokal
Karena memakai `file://`, buka lewat server statis:

```bash
python -m http.server 8000
# lalu buka http://localhost:8000
```

## Sumber data
| Data | Sumber | Lisensi |
|---|---|---|
| Batas kecamatan/kelurahan | OCHA COD Indonesia (HDX) | CC BY-IGO |
| Fasilitas kesehatan | HOT / OpenStreetMap | ODbL 1.0 |
| Populasi | WorldPop 2020 (100 m) | CC BY 4.0 |
| Basemap | CARTO, Esri World Imagery | atribusi sesuai penyedia |

## Fitur
- 4 layer dapat di-toggle (kecamatan, fasilitas, buffer, KDE)
- 3 pilihan basemap
- popup atribut + tooltip
- legenda dinamis dan legenda rasio
- pencarian fasilitas berdasarkan nama/kecamatan
- responsif (panel bawah pada layar kecil)
