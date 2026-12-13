# Peta Web Sebaran Fasilitas Kesehatan Kota Surabaya

Peta web interaktif Tugas Akhir Semester mata kuliah Sistem Informasi Geografis.

- **Peta daring:** https://zidanrafidin.github.io/sig-faskes-surabaya/
- **Kode sumber:** https://github.com/zidanrafidin/sig-faskes-surabaya

## Fitur

- Basemap Esri: abu-abu terang, peta jalan, dan citra satelit.
- Empat layer yang dapat dinyalakan/dimatikan: batas kecamatan, fasilitas kesehatan,
  zona layanan rumah sakit 3 km, dan permukaan kepadatan fasilitas (KDE).
- Popup atribut pada fasilitas dan kecamatan, legenda, skala peta, pencarian nama
  fasilitas/kecamatan, zoom dan pan.
- Tata letak responsif: panel samping pada desktop, panel bawah pada seluler.

## Menjalankan secara lokal

```bash
python -m http.server 8000
# buka http://localhost:8000
```

## Sumber data

- Batas administrasi: OCHA COD Indonesia (CC BY-IGO).
- Fasilitas kesehatan: HOT/OpenStreetMap (ODbL).
- Populasi: WorldPop 2020 UN-adjusted constrained 100 m (CC BY 4.0).
- Basemap: Esri World Imagery / World Street Map / Light Gray Canvas.

Peta dibuat untuk keperluan akademik.
