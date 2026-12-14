import { SelectionSortStrategy } from '../algorithms/selectionSort.js';
import { QuickSortStrategy } from '../algorithms/quickSort.js';
import { buildSampleDataset, generateScenarioData } from '../data/dataGenerator.js';

/**
 * Menjalankan rangkaian benchmark untuk Selection Sort dan Quick Sort
 * pada seluruh kombinasi (algoritma x skenario x ukuran input).
 *
 * @param {object} options
 * @param {Array} options.cleanData
 * @param {number[]} options.sizes
 * @param {number} [options.runsPerConfig=5]
 * @param {number} [options.quickWorstMaxN=0] - 0 berarti tanpa batas (tangkap RangeError jika stack overflow)
 * @param {(info: {completed: number, total: number, currentLabel: string}) => void} [options.onProgress]
 * @param {() => boolean} [options.isCancelled]
 */
export function runBenchmarkSuite({
  cleanData,
  sizes,
  runsPerConfig = 5,
  quickWorstMaxN = 0,
  onProgress,
  isCancelled
}) {
  const strategies = [new SelectionSortStrategy(), new QuickSortStrategy()];
  const scenarios = ['best', 'average', 'worst'];
  const total = sizes.length * strategies.length * scenarios.length;
  let completed = 0;

  const results = [];

  for (const n of sizes) {
    if (isCancelled && isCancelled()) return { cancelled: true, results };

    // Siapkan sampel dasar untuk ukuran n di luar pengukuran waktu
    const baseSample = buildSampleDataset(cleanData, n, 42 + n);

    for (const strategy of strategies) {
      for (const scenario of scenarios) {
        if (isCancelled && isCancelled()) return { cancelled: true, results };

        const label = `${strategy.name} | ${scenario} | n=${n}`;
        if (onProgress) {
          onProgress({ completed, total, currentLabel: label });
        }

        // Opsi batas aman untuk Quick Sort worst case jika pengguna mengaktifkannya
        if (
          strategy.id === 'quick' &&
          scenario === 'worst' &&
          quickWorstMaxN > 0 &&
          n > quickWorstMaxN
        ) {
          results.push({
            algorithmId: strategy.id,
            algorithmName: strategy.name,
            scenario,
            n,
            runs: 0,
            status: 'stack overflow (batas aman)',
            avgMs: null,
            minMs: null,
            maxMs: null,
            comparisons: null,
            tOverN2: null,
            tOverNLogN: null
          });
          completed++;
          continue;
        }

        let stackOverflow = false;
        const times = [];
        const comps = [];

        for (let r = 0; r < runsPerConfig; r++) {
          if (isCancelled && isCancelled()) return { cancelled: true, results };

          const input = generateScenarioData(baseSample, strategy.id, scenario, 1000 + r * 37);

          try {
            const res = strategy.sort(input);
            times.push(res.timeMs);
            comps.push(res.comparisons);
          } catch (err) {
            if (err instanceof RangeError) {
              stackOverflow = true;
              break;
            }
            throw err;
          }
        }

        if (stackOverflow) {
          results.push({
            algorithmId: strategy.id,
            algorithmName: strategy.name,
            scenario,
            n,
            runs: times.length,
            status: 'stack overflow',
            avgMs: null,
            minMs: null,
            maxMs: null,
            comparisons: null,
            tOverN2: null,
            tOverNLogN: null
          });
        } else {
          let sumMs = 0;
          let minMs = Infinity;
          let maxMs = -Infinity;
          let sumComp = 0;

          for (let i = 0; i < times.length; i++) {
            const t = times[i];
            sumMs += t;
            if (t < minMs) minMs = t;
            if (t > maxMs) maxMs = t;
            sumComp += comps[i];
          }

          const avgMs = sumMs / times.length;
          const avgComp = Math.round(sumComp / comps.length);
          const n2 = n * n;
          const nLogN = n > 1 ? n * Math.log2(n) : 1;

          results.push({
            algorithmId: strategy.id,
            algorithmName: strategy.name,
            scenario,
            n,
            runs: times.length,
            status: 'ok',
            avgMs,
            minMs,
            maxMs,
            comparisons: avgComp,
            tOverN2: avgMs / n2,
            tOverNLogN: avgMs / nLogN
          });
        }

        completed++;
        if (onProgress) {
          onProgress({ completed, total, currentLabel: label });
        }
      }
    }
  }

  return { cancelled: false, results };
}
