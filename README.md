# Amazon Sales — Urutkan Produk berdasarkan Rating

Aplikasi web untuk tugas besar Analisis Kompleksitas Algoritma yang membandingkan **Selection Sort (Iteratif)** dan **Quick Sort (Rekursif - Partisi Lomuto)** pada studi kasus **Amazon Sales Dataset**.

## Prasyarat

- **Node.js** versi `>= 18.x` (disarankan v20 atau v24 LTS) dan `npm`.

## Instalasi & Menjalankan Secara Lokal

1. Clone repository ini lalu masuk ke folder proyek:
   ```bash
   git clone <url-repo>
   cd Lukman-DjVallentino_SE-49-02_AmazonSales
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Jalankan mode development:
   ```bash
   npm run dev
   ```
4. **Untuk hasil benchmark yang akurat**, jalankan melalui production build:
   ```bash
   npm run build
   npm run preview
   ```

## Cara Penggunaan

- **Halaman Sorting**: Pilih ukuran data `n`, pilih algoritma (`Selection Sort` atau `Quick Sort`), pilih kondisi data awal, lalu klik **Urutkan**. Aplikasi menampilkan waktu eksekusi, jumlah perbandingan, dan daftar produk terurut (rating tertinggi di atas) dengan pagination 50 baris per halaman.
- **Halaman Benchmark & Grafik**: Atur daftar ukuran `n`, jumlah pengulangan (default 5), dan batas aman worst case jika diperlukan, lalu klik **Jalankan Benchmark**. Benchmark berjalan di Web Worker dengan progress bar dan tombol **Batal**. Tersedia toggle skala logaritmik sumbu Y, tombol download grafik PNG, serta export tabel hasil ke CSV dan JSON.
- **Self-Test di UI**: Klik tombol **Jalankan Self-Test** di bagian atas aplikasi untuk memverifikasi CSV parser dan kebenaran kedua algoritma.

## Perintah Pengujian & Pemeriksaan

- Jalankan unit test & self-test melalui Node:
  ```bash
  npm run test
  ```
- Periksa bahwa tidak ada penggunaan fungsi `sort` bawaan di folder `src/`:
  ```bash
  npm run check:nosort
  ```

## Struktur Folder

```text
Lukman-DjVallentino_SE-49-02_AmazonSales/
├── README.md
├── package.json
├── vite.config.js
├── index.html
├── .gitignore
├── scripts/
│   └── check-nosort.js
├── screenshots/
└── src/
    ├── main.js
    ├── App.vue
    ├── algorithms/
    │   ├── SortStrategy.js
    │   ├── selectionSort.js
    │   └── quickSort.js
    ├── data/
    │   ├── amazon.csv
    │   ├── csvParser.js
    │   ├── dataLoader.js
    │   └── dataGenerator.js
    ├── benchmark/
    │   ├── benchmarkRunner.js
    │   └── benchmark.worker.js
    ├── components/
    │   ├── DatasetSummary.vue
    │   ├── SelfTestPanel.vue
    │   ├── ProductTable.vue
    │   ├── BenchmarkChart.vue
    │   └── BenchmarkTable.vue
    ├── pages/
    │   ├── SortingPage.vue
    │   └── BenchmarkPage.vue
    ├── tests/
    │   └── selftest.js
    └── styles/
        └── main.css
```
