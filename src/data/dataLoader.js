import csvText from './amazon.csv?raw';
import { parseAndCleanAmazonCSV } from './csvParser.js';

let cachedDataset = null;

/**
 * Memuat dan membersihkan dataset Amazon Sales dari src/data/amazon.csv.
 * Hasil di-cache agar proses load/parse/cleaning hanya berjalan sekali dan
 * tidak pernah masuk ke pengukuran waktu sorting.
 */
export function loadAmazonDataset() {
  if (!cachedDataset) {
    cachedDataset = parseAndCleanAmazonCSV(csvText);
  }
  return cachedDataset;
}
