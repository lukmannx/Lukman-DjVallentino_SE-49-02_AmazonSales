<script setup>
const props = defineProps({
  results: {
    type: Array,
    required: true
  }
});

function formatMs(val) {
  if (val === null || val === undefined) return '—';
  return val.toFixed(4);
}

function formatRatio(val) {
  if (val === null || val === undefined) return '—';
  return val.toExponential(3);
}

function downloadCsv() {
  const headers = [
    'n',
    'algorithm_id',
    'algorithm_name',
    'scenario',
    'status',
    'runs',
    'avg_ms',
    'min_ms',
    'max_ms',
    'comparisons',
    'T_n_over_n2',
    'T_n_over_n_log2_n'
  ];

  const lines = [headers.join(',')];
  for (const r of props.results) {
    const row = [
      r.n,
      r.algorithmId,
      `"${r.algorithmName}"`,
      r.scenario,
      `"${r.status}"`,
      r.runs,
      r.avgMs ?? '',
      r.minMs ?? '',
      r.maxMs ?? '',
      r.comparisons ?? '',
      r.tOverN2 ?? '',
      r.tOverNLogN ?? ''
    ];
    lines.push(row.join(','));
  }

  triggerDownload(lines.join('\n'), 'benchmark_results.csv', 'text/csv;charset=utf-8;');
}

function downloadJson() {
  const json = JSON.stringify(props.results, null, 2);
  triggerDownload(json, 'benchmark_results.json', 'application/json;charset=utf-8;');
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <section class="card">
    <div class="card-title">
      <span>Tabel Hasil Lengkap &amp; Analisis Rasio Kompleksitas</span>
      <div style="display: flex; gap: 8px">
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          :disabled="results.length === 0"
          @click="downloadCsv"
        >
          Download CSV
        </button>
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          :disabled="results.length === 0"
          @click="downloadJson"
        >
          Download JSON
        </button>
      </div>
    </div>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th class="num-cell">n</th>
            <th>Algoritma</th>
            <th>Skenario</th>
            <th>Status</th>
            <th class="num-cell">Rata-rata (ms)</th>
            <th class="num-cell">Min (ms)</th>
            <th class="num-cell">Max (ms)</th>
            <th class="num-cell">Perbandingan</th>
            <th class="num-cell">T(n) / n²</th>
            <th class="num-cell">T(n) / (n·log₂n)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="results.length === 0">
            <td colspan="10" style="text-align: center; padding: 24px; color: var(--text-muted)">
              Belum ada hasil benchmark. Klik "Jalankan Benchmark" untuk memulai.
            </td>
          </tr>
          <tr v-for="(r, idx) in results" :key="idx">
            <td class="num-cell" style="font-weight: 700">{{ r.n.toLocaleString('id-ID') }}</td>
            <td>{{ r.algorithmName }}</td>
            <td>
              <span class="badge badge-neutral">{{ r.scenario }}</span>
            </td>
            <td>
              <span :class="['badge', r.status === 'ok' ? 'badge-ok' : 'badge-danger']">
                {{ r.status }}
              </span>
            </td>
            <td class="num-cell">{{ formatMs(r.avgMs) }}</td>
            <td class="num-cell">{{ formatMs(r.minMs) }}</td>
            <td class="num-cell">{{ formatMs(r.maxMs) }}</td>
            <td class="num-cell">
              {{ r.comparisons !== null ? r.comparisons.toLocaleString('id-ID') : '—' }}
            </td>
            <td class="num-cell">{{ formatRatio(r.tOverN2) }}</td>
            <td class="num-cell">{{ formatRatio(r.tOverNLogN) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
