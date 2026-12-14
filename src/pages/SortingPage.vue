<script setup>
import { ref } from 'vue';
import { SelectionSortStrategy } from '../algorithms/selectionSort.js';
import { QuickSortStrategy } from '../algorithms/quickSort.js';
import { buildSampleDataset, generateScenarioData } from '../data/dataGenerator.js';
import ProductTable from '../components/ProductTable.vue';

const props = defineProps({
  cleanData: {
    type: Array,
    required: true
  }
});

// Strategy Pattern: kedua algoritma berbagi kontrak SortStrategy.sort(data)
const strategyRegistry = {
  selection: new SelectionSortStrategy(),
  quick: new QuickSortStrategy()
};

const selectedAlgoId = ref('quick');
const inputSize = ref(props.cleanData.length || 1000);
const selectedScenario = ref('average');

const sortedProducts = ref([]);
const lastTimeMs = ref(null);
const lastComparisons = ref(null);
const lastCount = ref(0);
const errorMessage = ref('');

function handleSort() {
  errorMessage.value = '';
  const n = Math.max(1, Math.min(50000, Number(inputSize.value) || 100));
  inputSize.value = n;

  // Siapkan data uji di luar pengukuran waktu sorting
  const baseSample = buildSampleDataset(props.cleanData, n, 42);
  const inputData = generateScenarioData(baseSample, selectedAlgoId.value, selectedScenario.value, 42);

  const strategy = strategyRegistry[selectedAlgoId.value];

  try {
    const result = strategy.sort(inputData);
    sortedProducts.value = result.sorted;
    lastTimeMs.value = result.timeMs;
    lastComparisons.value = result.comparisons;
    lastCount.value = result.sorted.length;
  } catch (err) {
    if (err instanceof RangeError) {
      errorMessage.value =
        'Terjadi stack overflow (RangeError) karena kedalaman rekursi Quick Sort terlalu besar untuk skenario/ukuran ini.';
      sortedProducts.value = [];
      lastTimeMs.value = null;
      lastComparisons.value = null;
      lastCount.value = 0;
    } else {
      errorMessage.value = err instanceof Error ? err.message : String(err);
    }
  }
}
</script>

<template>
  <div>
    <section class="card">
      <h2 class="card-title">Pengurutan Produk Berdasarkan Rating (Tertinggi di Atas)</h2>
      <div class="controls-row">
        <div class="form-group">
          <label class="form-label" for="sort-n">Ukuran Data (n)</label>
          <input
            id="sort-n"
            v-model.number="inputSize"
            type="number"
            min="1"
            max="50000"
            class="form-input"
          />
        </div>

        <div class="form-group grow">
          <label class="form-label" for="sort-algo">Algoritma (Strategy Pattern)</label>
          <select id="sort-algo" v-model="selectedAlgoId" class="form-select">
            <option value="selection">Selection Sort (Iteratif)</option>
            <option value="quick">Quick Sort (Rekursif - Partisi Lomuto)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="sort-scenario">Kondisi Data Awal</label>
          <select id="sort-scenario" v-model="selectedScenario" class="form-select">
            <option value="average">Acak (Dataset Asli / Seeded)</option>
            <option value="best">Best Case</option>
            <option value="worst">Worst Case</option>
          </select>
        </div>

        <button type="button" class="btn btn-primary" @click="handleSort">
          Urutkan
        </button>
      </div>

      <div v-if="errorMessage" class="error-banner" style="margin-top: 14px; margin-bottom: 0">
        {{ errorMessage }}
      </div>
    </section>

    <section v-if="lastTimeMs !== null" class="card">
      <div class="summary-grid">
        <div class="stat-box">
          <div class="stat-label">Algoritma Aktif</div>
          <div class="stat-value" style="font-size: 1rem">
            {{ strategyRegistry[selectedAlgoId].name }}
          </div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Waktu Eksekusi</div>
          <div class="stat-value">{{ lastTimeMs.toFixed(4) }} ms</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Jumlah Perbandingan</div>
          <div class="stat-value">{{ lastComparisons.toLocaleString('id-ID') }}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Jumlah Produk Diurutkan</div>
          <div class="stat-value">{{ lastCount.toLocaleString('id-ID') }}</div>
        </div>
      </div>
    </section>

    <section class="card">
      <h2 class="card-title">Daftar Produk Terurut (Rating Tertinggi Lebih Dulu)</h2>
      <ProductTable :items="sortedProducts" :page-size="50" />
    </section>
  </div>
</template>
