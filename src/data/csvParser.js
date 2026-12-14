/**
 * Parser CSV murni JavaScript (RFC 4180 state machine, tanpa library eksternal).
 * Menangani:
 * - Field dalam tanda kutip ganda ("...") yang mengandung koma
 * - Tanda kutip ganda yang di-escape ("") di dalam field berkutip
 * - Baris baru (\n atau \r\n) di dalam field berkutip
 * Tidak menggunakan String.prototype.split(',').
 *
 * @param {string} text - Teks mentah file CSV
 * @returns {string[][]} Array of rows (tiap row adalah array of string fields)
 */
export function parseCSV(text) {
  if (!text || typeof text !== 'string') return [];

  // Hapus UTF-8 BOM jika ada
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  const rows = [];
  let currentRow = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        // Cek apakah ini escaped quote ("") atau penutup kutip
        if (i + 1 < input.length && input[i + 1] === '"') {
          currentField += '"';
          i++; // Lewati kutip kedua
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (ch === '\r') {
        // Tangani \r\n atau \r tunggal
        if (i + 1 < input.length && input[i + 1] === '\n') {
          i++;
        }
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else if (ch === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  // Push field/baris terakhir jika ada isi yang tersisa
  if (inQuotes || currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  // Buang baris kosong di paling akhir (trailing newline)
  while (rows.length > 0) {
    const last = rows[rows.length - 1];
    if (last.length === 1 && last[0].trim() === '') {
      rows.pop();
    } else {
      break;
    }
  }

  return rows;
}

/**
 * Merapikan spasi berlebih menjadi satu spasi dan trim di awal/akhir.
 * @param {string} value
 * @returns {string}
 */
function normalizeSpace(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
}

/**
 * Membersihkan hasil parse CSV dataset Amazon Sales:
 * - Mengambil kolom product_name, category, dan rating berdasarkan nama header.
 * - Mengubah rating ke angka; membuang baris dengan rating tidak valid (misal "|" atau kosong).
 * - Membuang baris dengan product_name kosong.
 * - Mengambil kategori utama saja (sebelum "|" pertama); jika kosong diisi "Unknown".
 *
 * @param {string} csvText
 * @returns {{
 *   data: Array<{id: number, product_name: string, category: string, rating: number}>,
 *   summary: {
 *     initialRows: number,
 *     discardedRows: number,
 *     cleanRows: number,
 *     minRating: number,
 *     maxRating: number,
 *     uniqueRatingCount: number
 *   }
 * }}
 */
export function parseAndCleanAmazonCSV(csvText) {
  const rows = parseCSV(csvText);
  if (rows.length === 0) {
    return {
      data: [],
      summary: {
        initialRows: 0,
        discardedRows: 0,
        cleanRows: 0,
        minRating: 0,
        maxRating: 0,
        uniqueRatingCount: 0
      }
    };
  }

  const header = rows[0].map((col) => normalizeSpace(col).toLowerCase());
  const nameIdx = header.indexOf('product_name');
  const catIdx = header.indexOf('category');
  const ratingIdx = header.indexOf('rating');

  if (nameIdx === -1 || catIdx === -1 || ratingIdx === -1) {
    throw new Error(
      `Header CSV tidak lengkap. Ditemukan: [${header.join(', ')}]. Membutuhkan: product_name, category, rating.`
    );
  }

  const initialRows = rows.length - 1;
  const cleanData = [];
  const uniqueRatings = new Set();
  let minRating = Infinity;
  let maxRating = -Infinity;
  let discardedRows = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const rawName = row[nameIdx] ?? '';
    const rawCategory = row[catIdx] ?? '';
    const rawRating = row[ratingIdx] ?? '';

    const productName = normalizeSpace(rawName);
    if (!productName) {
      discardedRows++;
      continue;
    }

    const ratingStr = normalizeSpace(rawRating);
    if (!ratingStr) {
      discardedRows++;
      continue;
    }

    const ratingNum = Number(ratingStr);
    // Pastikan rating berupa angka valid (bukan NaN, bukan Infinity, dan bukan karakter aneh)
    if (!Number.isFinite(ratingNum)) {
      discardedRows++;
      continue;
    }

    const pipePos = rawCategory.indexOf('|');
    const mainCatRaw = pipePos === -1 ? rawCategory : rawCategory.slice(0, pipePos);
    const category = normalizeSpace(mainCatRaw) || 'Unknown';

    cleanData.push({
      id: cleanData.length + 1,
      product_name: productName,
      category,
      rating: ratingNum
    });

    uniqueRatings.add(ratingNum);
    if (ratingNum < minRating) minRating = ratingNum;
    if (ratingNum > maxRating) maxRating = ratingNum;
  }

  return {
    data: cleanData,
    summary: {
      initialRows,
      discardedRows,
      cleanRows: cleanData.length,
      minRating: cleanData.length > 0 ? minRating : 0,
      maxRating: cleanData.length > 0 ? maxRating : 0,
      uniqueRatingCount: uniqueRatings.size
    }
  };
}
