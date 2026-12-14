<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import BenchmarkChart from '../components/BenchmarkChart.vue';
import BenchmarkTable from '../components/BenchmarkTable.vue';

const props = defineProps({
  cleanData: {
    type: Array,
    required: true
  }
});

const sizesText = ref('100, 200, 400, 600, 800, 1000, 2000, 5000, 10000');
const runsPerConfig = ref(5);
const quickWorstMaxN = ref(0);
const useLogScale = ref(false);

const isRunning = ref(false);
const progressCompleted = ref(0);
const progressTotal = ref(0);
const currentLabel = ref('');
const errorMessage = ref('');
const results = ref([]);

let worker = null;

const progressPercent = computed(() => {
  if (progressTotal.value === 0) return 0;
  return Math.round((progressCompleted.value / progressTotal.value) * 100);
});

/**
 * Mem-parse daftar ukuran input dari teks (dipisahkan koma) tanpa menggunakan .sort().
 * Menggunakan Insertion Sort sederhana karena daftar ukuran hanya belasan angka.
 */
function parseSizes(text) {
  const parts = text.split(',');
  const nums = [];
  const seen = new Set();

  for (const part of parts) {
    const val = Number(part.trim());
    if (Number.isInteger(val) && val > 0 && !seen.has(val)) {
      seen.add(val);
      nums.push(val);
    }
  }

  // Insertion sort menaik tanpa Array.prototype.sort
  for (let i = 1; i < nums.length; i++) {
    const key = nums[i];
    let j = i - 1;
    while (j >= 0 && nums[j] > key) {
      nums[j + 1] = nums[j];
      j--;
    }
    nums[j + 1] = key;
  }

  return nums;
}

function startBenchmark() {
  errorMessage.value = '';
  const sizes = parseSizes(sizesText.value);
  if (sizes.length === 0) {
    errorMessage.value = 'Masukkan minimal satu ukuran data bilangan bulat positif.';
    return;
  }

  const runs = Math.max(1, Math.min(20, Number(runsPerConfig.value) || 5));
  runsPerConfig.value = runs;

  if (worker) {
    worker.terminate();
    worker = null;
  }

  isRunning.value = true;
  progressCompleted.value = 0;
  progressTotal.value = sizes.length * 2 * 3;
  currentLabel.value = 'Memulai Web Worker...';
  results.value = [];

  worker = new Worker(new URL('../benchmark/benchmark.worker.js', import.meta.url), {
    type: 'module'
  });

  worker.onmessage = (event) => {
    const msg = event.data;
    if (!msg) return;

    if (msg.type === 'progress') {
      progressCompleted.value = msg.payload.completed;
      progressTotal.value = msg.payload.total;
      currentLabel.value = msg.payload.currentLabel;
    } else if (msg.type === 'done') {
      results.value = msg.payload;
      isRunning.value = false;
      currentLabel.value = 'Selesai';
      worker.terminate();
      worker = null;
    } else if (msg.type === 'cancelled') {
      isRunning.value = false;
      currentLabel.value = 'Dibatalkan oleh pengguna';
      worker.terminate();
      worker = null;
    } else if (msg.type === 'error') {
      errorMessage.value = msg.payload;
      isRunning.value = false;
      worker.terminate();
      worker = null;
    }
  };

  worker.onerror = (err) => {
    errorMessage.value = err.message || 'Terjadi kesalahan pada Web Worker.';
    isRunning.value = false;
    if (worker) {
      worker.terminate();
      worker = null;
    }
  };

  // Kirim salinan plain object agar aman di-clone oleh postMessage
  const plainCleanData = props.cleanData.map((d) => ({
    id: d.id,
    product_name: d.product_name,
    category: d.category,
    rating: d.rating
  }));

  worker.postMessage({
    type: 'start',
    payload: {
      cleanData: plainCleanData,
      sizes,
      runsPerConfig: runs,
      quickWorstMaxN: Number(quickWorstMaxN.value) || 0
    }
  });
}

function cancelBenchmark() {
  if (worker && isRunning.value) {
    worker.postMessage({ type: 'cancel' });
    currentLabel.value = 'Membatalkan...';
  }
}

onBeforeUnmount(() => {
  if (worker) {
    worker.terminate();
    worker = null;
  }
});

// Ekstrak label sumbu X unik secara berurutan dari hasil benchmark
const chartLabels = computed(() => {
  const labels = [];
  const seen = new Set();
  for (const r of results.value) {
    if (!seen.has(r.n)) {
      seen.add(r.n);
      labels.push(r.n);
    }
  }
  return labels;
});

function extractSeries(algorithmId, scenario, metricKey) {
  const lookup = new Map();
  for (const r of results.value) {
    if (r.algorithmId === algorithmId && r.scenario === scenario) {
      lookup.set(r.n, r[metricKey]);
    }
  }
  return chartLabels.value.map((n) => (lookup.has(n) ? lookup.get(n) : null));
}

function buildScenarioDatasets(scenario) {
  return [
    {
      label: 'Selection Sort (Iteratif)',
      data: extractSeries('selection', scenario, 'avgMs'),
      borderColor: '#dc2626',
      backgroundColor: 'rgba(220, 38, 38, 0.15)'
    },
    {
      label: 'Quick Sort (Rekursif - Lomuto)',
      data: extractSeries('quick', scenario, 'avgMs'),
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.15)'
    }
  ];
}

const combinedDatasets = computed(() => [
  {
    label: 'Selection - Best',
    data: extractSeries('selection', 'best', 'avgMs'),
    borderColor: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderDash: [4, 4]
  },
  {
    label: 'Selection - Average',
    data: extractSeries('selection', 'average', 'avgMs'),
    borderColor: '#dc2626',
    backgroundColor: 'rgba(220, 38, 38, 0.1)'
  },
  {
    label: 'Selection - Worst',
    data: extractSeries('selection', 'worst', 'avgMs'),
    borderColor: '#991b1b',
    backgroundColor: 'rgba(153, 27, 27, 0.1)',
    borderDash: [8, 3]
  },
  {
    label: 'Quick - Best',
    data: extractSeries('quick', 'best', 'avgMs'),
    borderColor: '#16a34a',
    backgroundColor: 'rgba(22, 163, 74, 0.1)',
    borderDash: [4, 4]
  },
  {
    label: 'Quick - Average',
    data: extractSeries('quick', 'average', 'avgMs'),
    borderColor: '#2563eb',
    backgroundColor: 'rgba(37, 99, 235, 0.1)'
  },
  {
    label: 'Quick - Worst',
    data: extractSeries('quick', 'worst', 'avgMs'),
    borderColor: '#9333ea',
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    borderDash: [8, 3]
  }
]);

const comparisonDatasets = computed(() => [
  {
    label: 'Selection - Average',
    data: extractSeries('selection', 'average', 'comparisons'),
    borderColor: '#dc2626',
    backgroundColor: 'rgba(220, 38, 38, 0.15)'
  },
  {
    label: 'Quick - Best',
    data: extractSeries('quick', 'best', 'comparisons'),
    borderColor: '#16a34a',
    backgroundColor: 'rgba(22, 163, 74, 0.15)'
  },
  {
    label: 'Quick - Average',
    data: extractSeries('quick', 'average', 'comparisons'),
    borderColor: '#2563eb',
    backgroundColor: 'rgba(37, 99, 235, 0.15)'
  },
  {
    label: 'Quick - Worst',
    data: extractSeries('quick', 'worst', 'comparisons'),
    borderColor: '#9333ea',
    backgroundColor: 'rgba(147, 51, 234, 0.15)'
  }
]);
</script>

<template>
  <div>
    <div class="notice-banner">
      Catatan Penting: Untuk hasil yang akurat jalankan lewat production build
      (<code>npm run build &amp;&amp; npm run preview</code>), bukan <code>npm run dev</code>.
    </div>

    <section class="card">
      <h2 class="card-title">Konfigurasi Benchmark (Berjalan di Web Worker)</h2>
      <div class="controls-row">
        <div class="form-group grow">
          <label class="form-label" for="bench-sizes">Ukuran Input n (pisahkan dengan koma)</label>
          <input
            id="bench-sizes"
            v-model="sizesText"
            type="text"
            class="form-input"
            :disabled="isRunning"
          />
        </div>

        <div class="form-group" style="min-width: 140px">
          <label class="form-label" for="bench-runs">Pengulangan / Uji</label>
          <input
            id="bench-runs"
            v-model.number="runsPerConfig"
            type="number"
            min="1"
            max="20"
            class="form-input"
            :disabled="isRunning"
          />
        </div>

        <div class="form-group" style="min-width: 210px">
          <label class="form-label" for="bench-max-worst">
            Batas n Quick Worst (0 = tangkap overflow)
          </label>
          <input
            id="bench-max-worst"
            v-model.number="quickWorstMaxN"
            type="number"
            min="0"
            step="500"
            class="form-input"
            :disabled="isRunning"
          />
        </div>

        <button
          type="button"
          class="btn btn-primary"
          :disabled="isRunning"
          @click="startBenchmark"
        >
          {{ isRunning ? 'Sedang Berjalan...' : 'Jalankan Benchmark' }}
        </button>

        <button
          v-if="isRunning"
          type="button"
          class="btn btn-danger"
          @click="cancelBenchmark"
        >
          Batal
        </button>
      </div>

      <div v-if="errorMessage" class="error-banner" style="margin-top: 14px; margin-bottom: 0">
        {{ errorMessage }}
      </div>

      <div v-if="isRunning || progressTotal > 0" class="progress-wrapper">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" :style="{ width: progressPercent + '%' }"></div>
        </div>
        <div class="progress-text">
          Progress: {{ progressCompleted }} / {{ progressTotal }} ({{ progressPercent }}%) —
          {{ currentLabel }}
        </div>
      </div>
    </section>

    <section v-if="results.length > 0">
      <div class="card" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px">
        <h2 class="card-title" style="margin: 0">Grafik Perbandingan Waktu Eksekusi &amp; Jumlah Perbandingan</h2>
        <label class="toggle-label">
          <input v-model="useLogScale" type="checkbox" />
          <span>Gunakan Skala Logaritmik (Sumbu Y)</span>
        </label>
      </div>

      <div class="charts-grid">
        <BenchmarkChart
          title="Grafik Gabungan: Waktu Eksekusi vs Ukuran Input (n)"
          :labels="chartLabels"
          :datasets="combinedDatasets"
          y-axis-label="Waktu Eksekusi Rata-rata (ms)"
          :use-log-scale="useLogScale"
          file-name="grafik_gabungan.png"
        />

        <BenchmarkChart
          title="Skenario Best Case: Selection Sort vs Quick Sort"
          :labels="chartLabels"
          :datasets="buildScenarioDatasets('best')"
          y-axis-label="Waktu Eksekusi Rata-rata (ms)"
          :use-log-scale="useLogScale"
          file-name="grafik_best_case.png"
        />

        <BenchmarkChart
          title="Skenario Average Case: Selection Sort vs Quick Sort"
          :labels="chartLabels"
          :datasets="buildScenarioDatasets('average')"
          y-axis-label="Waktu Eksekusi Rata-rata (ms)"
          :use-log-scale="useLogScale"
          file-name="grafik_average_case.png"
        />

        <BenchmarkChart
          title="Skenario Worst Case: Selection Sort vs Quick Sort"
          :labels="chartLabels"
          :datasets="buildScenarioDatasets('worst')"
          y-axis-label="Waktu Eksekusi Rata-rata (ms)"
          :use-log-scale="useLogScale"
          file-name="grafik_worst_case.png"
        />
      </div>

      <div style="margin-bottom: 20px">
        <BenchmarkChart
          title="Jumlah Perbandingan vs Ukuran Input (n)"
          :labels="chartLabels"
          :datasets="comparisonDatasets"
          y-axis-label="Jumlah Perbandingan (operasi)"
          :use-log-scale="useLogScale"
          file-name="grafik_perbandingan.png"
        />
      </div>

      <BenchmarkTable :results="results" />
    </section>
  </div>
</template>
