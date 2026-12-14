<script setup>
import { ref } from 'vue';
import { runAllTests } from '../tests/selftest.js';

const report = ref(null);
const showDetails = ref(false);

function executeSelfTest() {
  report.value = runAllTests();
  showDetails.value = true;
}
</script>

<template>
  <section class="card">
    <div class="card-title">
      <span>Self-Test Kebenaran Algoritma &amp; CSV Parser</span>
      <div style="display: flex; gap: 8px; align-items: center">
        <button
          v-if="report"
          type="button"
          class="btn btn-secondary btn-sm"
          @click="showDetails = !showDetails"
        >
          {{ showDetails ? 'Sembunyikan Detail' : 'Tampilkan Detail' }}
        </button>
        <button type="button" class="btn btn-secondary btn-sm" @click="executeSelfTest">
          Jalankan Self-Test
        </button>
      </div>
    </div>

    <div v-if="report" style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap">
      <span :class="['badge', report.failed === 0 ? 'badge-ok' : 'badge-danger']">
        {{ report.failed === 0 ? 'SEMUA LULUS' : 'ADA YANG GAGAL' }}
      </span>
      <span style="font-size: 0.9rem; color: var(--text-muted)">
        {{ report.passed }} / {{ report.total }} pengujian lulus ({{ report.failed }} gagal)
      </span>
    </div>
    <div v-else style="font-size: 0.88rem; color: var(--text-muted)">
      Klik "Jalankan Self-Test" untuk memverifikasi CSV parser dan kebenaran urutan menurun Selection Sort &amp; Quick Sort pada semua skenario.
    </div>

    <div v-if="report && showDetails" class="test-list">
      <div v-for="(item, idx) in report.results" :key="idx" class="test-item">
        <span>{{ item.name }}</span>
        <span :class="['badge', item.passed ? 'badge-ok' : 'badge-danger']">
          {{ item.passed ? 'PASS' : 'FAIL: ' + item.message }}
        </span>
      </div>
    </div>
  </section>
</template>
