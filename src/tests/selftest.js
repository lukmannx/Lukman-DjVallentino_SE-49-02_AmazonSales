import { SelectionSortStrategy } from '../algorithms/selectionSort.js';
import { QuickSortStrategy } from '../algorithms/quickSort.js';
import { parseCSV, parseAndCleanAmazonCSV } from '../data/csvParser.js';
import { buildSampleDataset, generateScenarioData } from '../data/dataGenerator.js';

/**
 * Memeriksa apakah array terurut menurun berdasarkan rating
 * dan memiliki multiset elemen yang sama dengan input asli.
 */
function verifySortedDescending(input, output) {
  if (input.length !== output.length) {
    return {
      ok: false,
      reason: `Panjang berbeda: input=${input.length}, output=${output.length}`
    };
  }

  for (let i = 1; i < output.length; i++) {
    if (output[i - 1].rating < output[i].rating) {
      return {
        ok: false,
        reason: `Tidak terurut menurun pada indeks ${i - 1} (${output[i - 1].rating}) < ${i} (${output[i].rating})`
      };
    }
  }

  // Verifikasi multiset rating sama secara manual dengan Map
  const freqIn = new Map();
  const freqOut = new Map();
  for (const item of input) {
    freqIn.set(item.rating, (freqIn.get(item.rating) || 0) + 1);
  }
  for (const item of output) {
    freqOut.set(item.rating, (freqOut.get(item.rating) || 0) + 1);
  }
  if (freqIn.size !== freqOut.size) {
    return { ok: false, reason: 'Jumlah nilai rating unik berubah setelah sorting' };
  }
  for (const [rating, count] of freqIn.entries()) {
    if (freqOut.get(rating) !== count) {
      return {
        ok: false,
        reason: `Frekuensi rating ${rating} berubah: input=${count}, output=${freqOut.get(rating)}`
      };
    }
  }

  return { ok: true };
}

/**
 * Menjalankan seluruh self-test:
 * 1. Unit test CSV parser (kutip dengan koma, escape kutip "", newline, rating "|")
 * 2. Unit test kebenaran SelectionSortStrategy dan QuickSortStrategy
 *    pada berbagai ukuran dan skenario (best, average, worst), serta memastikan array asli tidak termutasi.
 */
export function runAllTests() {
  const results = [];

  function addTest(name, fn) {
    try {
      fn();
      results.push({ name, passed: true, message: 'OK' });
    } catch (err) {
      results.push({
        name,
        passed: false,
        message: err instanceof Error ? err.message : String(err)
      });
    }
  }

  function assert(condition, msg) {
    if (!condition) throw new Error(msg);
  }

  // 1. Test CSV Parser
  addTest('CSV Parser: field berkutip dengan koma, escape kutip (""), dan newline', () => {
    const sampleCsv = [
      'product_id,product_name,category,rating',
      'P1,"Kabel USB-C, 2 Meter ""Pro"" Edition",Electronics|Cables,4.5',
      'P2,"Adaptor\nMulti-Port",Computers|Accessories,4.1',
      'P3,"Produk Rating Rusak",Home|Kitchen,|',
      'P4,"   ",Home|Kitchen,4.0'
    ].join('\n');

    const rows = parseCSV(sampleCsv);
    assert(rows.length === 5, `Harus ada 5 baris, dapat ${rows.length}`);
    assert(
      rows[1][1] === 'Kabel USB-C, 2 Meter "Pro" Edition',
      `Gagal parse koma/escape kutip: ${rows[1][1]}`
    );
    assert(rows[2][1] === 'Adaptor\nMulti-Port', `Gagal parse newline dalam field: ${rows[2][1]}`);

    const cleaned = parseAndCleanAmazonCSV(sampleCsv);
    assert(cleaned.summary.initialRows === 4, `initialRows harus 4, dapat ${cleaned.summary.initialRows}`);
    assert(cleaned.summary.discardedRows === 2, `discardedRows harus 2 (rating "|" dan nama kosong), dapat ${cleaned.summary.discardedRows}`);
    assert(cleaned.summary.cleanRows === 2, `cleanRows harus 2, dapat ${cleaned.summary.cleanRows}`);
    assert(cleaned.data[0].category === 'Electronics', `Kategori utama harus Electronics, dapat ${cleaned.data[0].category}`);
    assert(cleaned.data[1].rating === 4.1, `Rating baris 2 harus 4.1, dapat ${cleaned.data[1].rating}`);
  });

  // 2. Test Algoritma Sorting
  const syntheticClean = [
    { id: 1, product_name: 'A', category: 'Cat1', rating: 4.2 },
    { id: 2, product_name: 'B', category: 'Cat1', rating: 3.8 },
    { id: 3, product_name: 'C', category: 'Cat2', rating: 5.0 },
    { id: 4, product_name: 'D', category: 'Cat2', rating: 4.2 },
    { id: 5, product_name: 'E', category: 'Cat3', rating: 2.9 },
    { id: 6, product_name: 'F', category: 'Cat3', rating: 4.7 },
    { id: 7, product_name: 'G', category: 'Cat1', rating: 3.5 },
    { id: 8, product_name: 'H', category: 'Cat2', rating: 4.0 }
  ];

  const strategies = [new SelectionSortStrategy(), new QuickSortStrategy()];
  const scenarios = ['best', 'average', 'worst'];
  const testSizes = [0, 1, 2, 15, 100, 300];

  for (const strategy of strategies) {
    for (const scenario of scenarios) {
      for (const n of testSizes) {
        addTest(`${strategy.id} | ${scenario} | n=${n}`, () => {
          const base = buildSampleDataset(syntheticClean, n, 123 + n);
          const input = generateScenarioData(base, strategy.id, scenario, 999);
          const snapshotRatings = input.map((item) => item.rating);

          const res = strategy.sort(input);

          // Pastikan array input tidak termutasi
          for (let i = 0; i < input.length; i++) {
            assert(
              input[i].rating === snapshotRatings[i],
              `Array input termutasi pada indeks ${i}`
            );
          }

          const check = verifySortedDescending(input, res.sorted);
          assert(check.ok, check.reason);
          assert(typeof res.comparisons === 'number' && res.comparisons >= 0, 'comparisons tidak valid');
          assert(typeof res.timeMs === 'number' && res.timeMs >= 0, 'timeMs tidak valid');
        });
      }
    }
  }

  const passed = results.filter((r) => r.passed).length;
  const failed = results.length - passed;
  return { passed, failed, total: results.length, results };
}

// Jalankan otomatis jika dipanggil langsung melalui Node CLI (`npm run test`)
const isCliExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  process.argv[1].endsWith('selftest.js');

if (isCliExecution) {
  const report = runAllTests();
  for (const item of report.results) {
    const badge = item.passed ? '[PASS]' : '[FAIL]';
    console.log(`${badge} ${item.name}${item.passed ? '' : ' -> ' + item.message}`);
  }
  console.log(`\nRingkasan Self-Test: ${report.passed}/${report.total} lulus, ${report.failed} gagal.`);
  process.exit(report.failed > 0 ? 1 : 0);
}
