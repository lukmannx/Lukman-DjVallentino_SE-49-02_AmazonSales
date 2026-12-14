import { SortStrategy } from './SortStrategy.js';

/**
 * Implementasi Selection Sort secara murni iteratif.
 * Mengurutkan produk berdasarkan rating secara menurun (descending).
 */
export class SelectionSortStrategy extends SortStrategy {
  constructor() {
    super('selection', 'Selection Sort (Iteratif)');
  }

  /**
   * @param {Array<{product_name: string, category: string, rating: number}>} data
   * @returns {{ sorted: Array, comparisons: number, timeMs: number }}
   */
  sort(data) {
    // Salin array agar data asli tidak termutasi (di luar pengukuran waktu)
    const arr = data.slice();
    const n = arr.length;
    let comparisons = 0;

    // Ukur waktu HANYA di sekitar proses pengurutan inti
    const t0 = performance.now();

    for (let i = 0; i < n - 1; i++) {
      let maxIdx = i;
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        if (arr[j].rating > arr[maxIdx].rating) {
          maxIdx = j;
        }
      }
      if (maxIdx !== i) {
        const tmp = arr[i];
        arr[i] = arr[maxIdx];
        arr[maxIdx] = tmp;
      }
    }

    const timeMs = performance.now() - t0;

    return {
      sorted: arr,
      comparisons,
      timeMs
    };
  }
}
