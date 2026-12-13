/* app.js - WebGIS Sebaran Fasilitas Kesehatan Kota Surabaya */
(function () {
  "use strict";

  var WARNA = {
    "Rumah Sakit": "#b2182b",
    "Klinik": "#2166ac",
    "Apotek": "#8c510a",
    "Praktik Dokter": "#4d9221",
    "Praktik Dokter Gigi": "#542788",
    "Pos Kesehatan": "#666666"
  };
  var URUT = ["Rumah Sakit", "Klinik", "Apotek", "Praktik Dokter", "Praktik Dokter Gigi", "Pos Kesehatan"];
  var SKALA = ["#a50f15", "#de2d26", "#fc9272", "#fee0d2", "#ffffbf"];

  var map = L.map("map", {
    zoomControl: false,
    minZoom: 9,
    maxZoom: 19,
    preferCanvas: true
  }).setView([-7.2575, 112.7521], 11);
  L.control.zoom({ position: "bottomright" }).addTo(map);

  /* ---------------- basemap (Esri, tanpa kunci API) ---------------- */
  var attrEsri = "Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors";
  function esriLayer(svc, maxz, attr) {
    return L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/" + svc +
      "/MapServer/tile/{z}/{y}/{x}", { attribution: attr || attrEsri, maxZoom: maxz || 19 });
  }
  var abuAbu = L.layerGroup([
    esriLayer("Canvas/World_Light_Gray_Base", 16),
    esriLayer("Canvas/World_Light_Gray_Reference", 16)
  ]).addTo(map);
  var jalan = L.layerGroup([esriLayer("World_Street_Map", 19)]);
  var esri = esriLayer("World_Imagery", 19, "&copy; Esri, Maxar, Earthstar Geographics");

  /* ---------------- data ---------------- */
  var KEC = window.KECAMATAN, FK = window.FASKES, BUF = window.BUFFER, KDE = window.KDE;
  var breaks = (KEC.meta && KEC.meta.breaks) || [];
  var maxVal = breaks.length ? breaks[breaks.length - 1] : 10;

  function warnaRasio(v) {
    for (var i = 0; i < breaks.length - 1; i++) {
      if (v <= breaks[i + 1]) return SKALA[Math.min(i, SKALA.length - 1)];
    }
    return SKALA[SKALA.length - 1];
  }

  /* ---------------- layer: kecamatan (choropleth) ---------------- */
  var layerKec = L.geoJSON(KEC, {
    style: function (f) {
      return {
        color: "#41505d", weight: 1, opacity: 0.75,
        fillColor: warnaRasio(f.properties.faskes_per_10k),
        fillOpacity: 0.62
      };
    },
    onEachFeature: function (f, l) {
      var p = f.properties;
      l.bindTooltip(p.nama, { sticky: true, direction: "top" });
      l.bindPopup(
        '<h3>' + p.nama + '</h3>' +
        '<div class="kv">' +
        '<span>Luas</span><span>' + Number(p.luas_km2).toFixed(2) + ' km²</span>' +
        '<span>Penduduk</span><span>' + Number(p.populasi).toLocaleString("id-ID") + ' jiwa</span>' +
        '<span>Kepadatan</span><span>' + Math.round(p.kepadatan_jiwa_km2).toLocaleString("id-ID") + ' jiwa/km²</span>' +
        '<span>Total faskes</span><span>' + p.n_faskes + '</span>' +
        '<span>Rumah sakit</span><span>' + p.n_hospital + '</span>' +
        '<span>Klinik</span><span>' + p.n_clinic + '</span>' +
        '<span>Rasio</span><span><b>' + Number(p.faskes_per_10k).toFixed(2) + '</b> per 10.000 jiwa</span>' +
        '</div>'
      );
      l.on("mouseover", function () { l.setStyle({ weight: 2.4, color: "#16212b" }); });
      l.on("mouseout", function () { layerKec.resetStyle(l); });
    }
  }).addTo(map);

  /* ---------------- layer: faskes ---------------- */
  function popupFaskes(p) {
    var w = WARNA[p.kategori] || "#555";
    return '<span class="pill" style="background:' + w + '">' + p.kategori + '</span>' +
      '<h3>' + p.nama + '</h3><div class="kv">' +
      '<span>Kecamatan</span><span>' + (p.kecamatan || "-") + '</span>' +
      '<span>Operator</span><span>' + (p.operator || "-") + '</span>' +
      '<span>Alamat</span><span>' + (p.alamat || "-") + '</span>' +
      '</div>';
  }

  var layerFaskes = L.geoJSON(FK, {
    pointToLayer: function (f, latlng) {
      var kat = f.properties.kategori;
      var r = kat === "Rumah Sakit" ? 7 : kat === "Klinik" ? 5 : 3.6;
      return L.circleMarker(latlng, {
        radius: r, fillColor: WARNA[kat] || "#555", fillOpacity: 0.92,
        color: "#fff", weight: kat === "Rumah Sakit" ? 1.6 : 1
      });
    },
    onEachFeature: function (f, l) {
      l.bindPopup(popupFaskes(f.properties));
      l.bindTooltip(f.properties.nama, { direction: "top", offset: [0, -4] });
    }
  }).addTo(map);

  /* ---------------- layer: buffer 3 km ---------------- */
  var layerBuf = L.geoJSON(BUF, {
    style: { color: "#d9480f", weight: 1.1, opacity: 0.75, fillColor: "#ff922b", fillOpacity: 0.25 }
  });

  /* ---------------- layer: KDE ---------------- */
  var layerKde = L.imageOverlay(KDE.url, KDE.bounds, { opacity: 0.78, interactive: false });

  /* ---------------- kontrol layer ---------------- */
  var P = new URLSearchParams(window.location.search);
  if (P.get("buffer")) layerBuf.addTo(map);
  if (P.get("kde")) layerKde.addTo(map);
  if (P.get("z")) map.setZoom(parseFloat(P.get("z")));

  L.control.layers(
    { "Esri abu-abu terang": abuAbu, "Esri peta jalan": jalan, "Citra satelit (Esri)": esri },
    { "Batas kecamatan (rasio)": layerKec, "Fasilitas kesehatan": layerFaskes,
      "Zona layanan RS 3 km": layerBuf, "Kepadatan faskes (KDE)": layerKde },
    { position: "topright", collapsed: window.innerWidth < 900 }
  ).addTo(map);
  L.control.scale({ position: "bottomleft", imperial: false, maxWidth: 160 }).addTo(map);

  /* ---------------- tampilan awal: seluruh kota ---------------- */
  if (KEC.features.length) {
    var bnd = L.geoJSON(KEC).getBounds();
    if (window.innerWidth < 900) {
      var z0 = Math.max(11, map.getBoundsZoom(bnd, false));
      map.setView(bnd.getCenter(), z0, { animate: false });
    } else {
      map.fitBounds(bnd, { paddingTopLeft: [10, 10], paddingBottomRight: [10, 10] });
    }
  }

  /* ---------------- legenda ---------------- */
  var legEl = document.getElementById("legendaFaskes");
  var jumlah = {};
  FK.features.forEach(function (f) {
    var k = f.properties.kategori;
    jumlah[k] = (jumlah[k] || 0) + 1;
  });
  URUT.forEach(function (k) {
    if (!jumlah[k]) return;
    var d = document.createElement("div");
    d.className = "legend-item";
    d.innerHTML = '<span class="dot" style="background:' + WARNA[k] + '"></span>' +
      k + ' <span style="color:#5b6b7a;margin-left:auto">' + jumlah[k] + '</span>';
    legEl.appendChild(d);
  });

  var choro = document.getElementById("choropleth");
  var labelEl = document.getElementById("choroplethLabels");
  for (var i = 0; i < SKALA.length; i++) {
    var s = document.createElement("div");
    s.style.background = SKALA[i];
    choro.appendChild(s);
  }
  labelEl.innerHTML = "<span>" + Number(breaks[0]).toFixed(1) + "</span><span>" +
    Number(breaks[Math.floor(breaks.length / 2)]).toFixed(1) + "</span><span>" +
    Number(breaks[breaks.length - 1]).toFixed(1) + "+</span>";

  /* ---------------- ringkasan ---------------- */
  var meta = KEC.meta || {};
  var totalPop = KEC.features.reduce(function (a, f) { return a + (f.properties.populasi || 0); }, 0);
  var totalRS = KEC.features.reduce(function (a, f) { return a + (f.properties.n_hospital || 0); }, 0);
  document.getElementById("ringkasan").innerHTML =
    '<div class="stat"><span>Jumlah kecamatan</span><b>' + KEC.features.length + '</b></div>' +
    '<div class="stat"><span>Total fasilitas</span><b>' + FK.features.length + '</b></div>' +
    '<div class="stat"><span>Rumah sakit</span><b>' + totalRS + '</b></div>' +
    '<div class="stat"><span>Penduduk (WorldPop 2020)</span><b>' + Math.round(totalPop).toLocaleString("id-ID") + '</b></div>' +
    '<div class="stat"><span>Penduduk dalam 3 km RS</span><b>' + (meta.cakupan_3km ? meta.cakupan_3km + '%' : "-") + '</b></div>';

  /* ---------------- pencarian ---------------- */
  var q = document.getElementById("q");
  var hasil = document.getElementById("hasil");
  var indeks = FK.features.map(function (f) {
    return {
      nama: f.properties.nama, kat: f.properties.kategori,
      lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], f: f
    };
  });
  var markerCari = null;

  function cari(qq) {
    hasil.innerHTML = "";
    var key = qq.trim().toLowerCase();
    if (key.length < 2) return;
    var hits = indeks.filter(function (o) {
      return o.nama.toLowerCase().indexOf(key) >= 0 ||
        (o.f.properties.kecamatan || "").toLowerCase().indexOf(key) >= 0;
    }).slice(0, 28);
    hits.forEach(function (o) {
      var li = document.createElement("li");
      li.innerHTML = "<span>" + o.nama + "</span><span class='kat'>" + o.kat + "</span>";
      li.addEventListener("click", function () {
        map.flyTo([o.lat, o.lng], 16, { duration: 0.8 });
        L.popup().setLatLng([o.lat, o.lng]).setContent(popupFaskes(o.f.properties)).openOn(map);
        if (markerCari) map.removeLayer(markerCari);
        markerCari = L.circleMarker([o.lat, o.lng], {
          radius: 14, color: "#16212b", weight: 2, fill: false
        }).addTo(map);
      });
      hasil.appendChild(li);
    });
    if (!hits.length) {
      hasil.innerHTML = "<li style='color:#5b6b7a'>Tidak ditemukan</li>";
    }
  }
  q.addEventListener("input", function () { cari(q.value); });

  /* ---------------- parameter URL (untuk tangkapan layar) ---------------- */
  /* ---------------- responsif ---------------- */
  var panel = document.getElementById("panel");
  document.getElementById("toggle").addEventListener("click", function () {
    panel.classList.toggle("open");
  });
  document.getElementById("panelHead").addEventListener("click", function () {
    if (window.innerWidth <= 900) panel.classList.toggle("open");
  });
  document.getElementById("handle").addEventListener("click", function () {
    panel.classList.toggle("open");
  });
})();
