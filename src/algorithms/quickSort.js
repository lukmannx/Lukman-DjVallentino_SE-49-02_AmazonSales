import { SortStrategy } from './SortStrategy.js';

/**
 * Implementasi Quick Sort secara murni rekursif menggunakan partisi Lomuto
 * dengan pivot = elemen terakhir (arr[high]).
 * Mengurutkan produk berdasarkan rating secara menurun (descending).
 */
export class QuickSortStrategy extends SortStrategy {
  constructor() {
    super('quick', 'Quick Sort (Rekursif - Lomuto)');
  }

  /**
   * @param {Array<{product_name: string, category: string, rating: number}>} data
   * @returns {{ sorted: Array, comparisons: number, timeMs: number }}
   */
  sort(data) {
    // Salin array agar data asli tidak termutasi (di luar pengukuran waktu)
    const arr = data.slice();
    const counter = { comparisons: 0 };

    // Ukur waktu HANYA di sekitar pemanggilan algoritma rekursif
    const t0 = performance.now();
    if (arr.length > 1) {
      quickSortRecursive(arr, 0, arr.length - 1, counter);
    }
    const timeMs = performance.now() - t0;

    return {
      sorted: arr,
      comparisons: counter.comparisons,
      timeMs
    };
  }
}

/**
 * Fungsi rekursif murni untuk Quick Sort pada rentang [low, high].
 */
function quickSortRecursive(arr, low, high, counter) {
  if (low < high) {
    const pivotIdx = lomutoPartition(arr, low, high, counter);
    quickSortRecursive(arr, low, pivotIdx - 1, counter);
    quickSortRecursive(arr, pivotIdx + 1, high, counter);
  }
}

/**
 * Partisi Lomuto untuk urutan menurun (descending).
 * Pivot diambil dari elemen terakhir arr[high].
 * Elemen dengan rating >= pivot ditempatkan di sebelah kiri pivot.
 */
function lomutoPartition(arr, low, high, counter) {
  const pivotRating = arr[high].rating;
  let i = low - 1;

  for (let j = low; j < high; j++) {
    counter.comparisons++;
    if (arr[j].rating >= pivotRating) {
      i++;
      if (i !== j) {
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
    }
  }

  const pivotTarget = i + 1;
  if (pivotTarget !== high) {
    const tmp = arr[pivotTarget];
    arr[pivotTarget] = arr[high];
    arr[high] = tmp;
  }

  return pivotTarget;
}
