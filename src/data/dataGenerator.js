/**
 * PRNG deterministik (Mulberry32) agar sampling dan pengacakan dapat direproduksi.
 * @param {number} seed
 * @returns {() => number}
 */
export function createSeededRng(seed = 42) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mengacak array salinan menggunakan Fisher-Yates dengan PRNG seeded.
 */
export function seededShuffle(items, seed = 42) {
  const arr = items.slice();
  const rand = createSeededRng(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Iterative Merge Sort (tanpa Array.prototype.sort dan tanpa rekursi agar aman dari stack overflow)
 * digunakan KHUSUS oleh generator data uji untuk menyiapkan data terurut sebagai bahan skenario
 * best/worst case. Tidak pernah digunakan sebagai algoritma yang diuji.
 *
 * @param {Array} items
 * @param {boolean} descending - true untuk menurun, false untuk menaik
 * @returns {Array}
 */
function mergeSortPreprocess(items, descending = true) {
  const n = items.length;
  if (n <= 1) return items.slice();

  let src = items.slice();
  let dst = new Array(n);

  for (let width = 1; width < n; width *= 2) {
    for (let left = 0; left < n; left += 2 * width) {
      const mid = Math.min(left + width, n);
      const right = Math.min(left + 2 * width, n);

      let i = left;
      let j = mid;
      let k = left;

      while (i < mid && j < right) {
        const takeLeft = descending
          ? src[i].rating >= src[j].rating
          : src[i].rating <= src[j].rating;
        if (takeLeft) {
          dst[k++] = src[i++];
        } else {
          dst[k++] = src[j++];
        }
      }
      while (i < mid) dst[k++] = src[i++];
      while (j < right) dst[k++] = src[j++];
    }
    const tmp = src;
    src = dst;
    dst = tmp;
  }

  return src;
}

/**
 * Membangun dataset uji berukuran n dari data bersih asli:
 * - Jika n <= cleanData.length: seeded sampling tanpa pengembalian.
 * - Jika n > cleanData.length: bootstrap/duplikasi deterministik dari data asli.
 *
 * @param {Array} cleanData
 * @param {number} n
 * @param {number} seed
 * @returns {Array}
 */
export function buildSampleDataset(cleanData, n, seed = 42) {
  if (!cleanData || cleanData.length === 0 || n <= 0) return [];

  if (n <= cleanData.length) {
    const shuffled = seededShuffle(cleanData, seed);
    return shuffled.slice(0, n);
  }

  const rand = createSeededRng(seed);
  const result = new Array(n);
  const len = cleanData.length;
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(rand() * len);
    result[i] = cleanData[idx];
  }
  return result;
}

/**
 * Generator Best Case untuk Quick Sort (Lomuto partition, pivot = elemen terakhir, urutan menurun).
 *
 * Cara kerja:
 * Diberikan array S[0..n-1] yang sudah terurut menurun:
 * 1. Untuk rentang [low, high], pilih elemen median S[mid] dengan mid = floor((low + high) / 2).
 * 2. Secara rekursif susun S[low..mid-1] (sub-array lebih besar/sama) ke arr[low..mid-1],
 *    letakkan S[mid] di arr[mid], dan susun S[mid+1..high] (sub-array lebih kecil) ke arr[mid+1..high].
 * 3. Tukar arr[mid] dengan arr[high].
 *
 * Mengapa ini menghasilkan partisi seimbang pada Lomuto?
 * Saat Lomuto mempartisi arr[low..high] dengan pivot = arr[high] (= S[mid]):
 * - Elemen di arr[low..mid-1] semuanya >= S[mid], sehingga indeks i maju tepat ke mid - 1.
 * - Elemen di arr[mid..high-1] (jika berbeda nilai dari pivot) tidak memajukan i.
 * - Di akhir loop, Lomuto menukar arr[i+1] (= arr[mid]) dengan arr[high] (= S[mid]),
 *   mengembalikan arr[mid] ke posisi high dan menempatkan pivot tepat di mid!
 * - Catatan: pada data nyata dengan banyak rating duplikat, elemen bernilai sama dengan pivot
 *   di sisi kanan dapat ikut terhitung >= pivot oleh Lomuto, yang menggeser titik bagi dari median ideal.
 *
 * @param {Array} sortedDesc - Array yang sudah terurut menurun
 * @returns {Array}
 */
export function generateQuickSortBestCase(sortedDesc) {
  const arr = sortedDesc.slice();
  if (arr.length <= 2) return arr;

  function arrange(low, high) {
    if (low >= high) return;
    const mid = Math.floor((low + high) / 2);
    arrange(low, mid - 1);
    arrange(mid + 1, high);
    // Tukar elemen median ke ujung kanan (posisi pivot Lomuto)
    const tmp = arr[mid];
    arr[mid] = arr[high];
    arr[high] = tmp;
  }

  arrange(0, arr.length - 1);
  return arr;
}

/**
 * Menghasilkan data uji untuk skenario tertentu (best, average, worst)
 * dan algoritma tertentu ('selection' atau 'quick').
 *
 * @param {Array} baseSample - Sampel data berukuran n
 * @param {'selection' | 'quick'} algorithmId
 * @param {'best' | 'average' | 'worst'} scenario
 * @param {number} seed
 * @returns {Array}
 */
export function generateScenarioData(baseSample, algorithmId, scenario, seed = 42) {
  if (scenario === 'average') {
    return seededShuffle(baseSample, seed);
  }

  if (algorithmId === 'selection') {
    // Selection Sort menurun:
    // - best: sudah terurut menurun (tidak ada swap, meski tetap membandingkan n(n-1)/2 kali)
    // - worst: terurut menaik (kebalikan dari urutan target)
    return mergeSortPreprocess(baseSample, scenario === 'best');
  }

  if (algorithmId === 'quick') {
    const sortedDesc = mergeSortPreprocess(baseSample, true);
    if (scenario === 'worst') {
      // Sudah terurut menurun -> pivot terakhir selalu nilai minimum (partisi 0 vs n-1)
      return sortedDesc;
    }
    if (scenario === 'best') {
      return generateQuickSortBestCase(sortedDesc);
    }
  }

  return baseSample.slice();
}
