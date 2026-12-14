/**
 * Kontrak Strategy Pattern untuk algoritma pengurutan produk berdasarkan rating.
 * Semua implementasi strategi harus mewarisi kelas ini dan mengimplementasikan method sort(data).
 */
export class SortStrategy {
  /**
   * @param {string} id - Identifier singkat strategi
   * @param {string} name - Nama algoritma yang ditampilkan di UI
   */
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  /**
   * Mengurutkan salinan array produk berdasarkan rating secara menurun (tertinggi di atas).
   * @param {Array<{product_name: string, category: string, rating: number}>} data
   * @returns {{ sorted: Array, comparisons: number, timeMs: number }}
   */
  // eslint-disable-next-line no-unused-vars
  sort(data) {
    throw new Error('Method sort(data) harus diimplementasikan oleh subclass.');
  }
}
