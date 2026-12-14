<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  LogarithmicScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  LogarithmicScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend
);

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  labels: {
    type: Array,
    required: true
  },
  datasets: {
    type: Array,
    required: true
  },
  yAxisLabel: {
    type: String,
    default: 'Waktu Eksekusi (ms)'
  },
  xAxisLabel: {
    type: String,
    default: 'Ukuran Input (n)'
  },
  useLogScale: {
    type: Boolean,
    default: false
  },
  fileName: {
    type: String,
    default: 'chart.png'
  }
});

const canvasRef = ref(null);
let chartInstance = null;

function buildChart() {
  if (!canvasRef.value) return;

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  // Untuk skala logaritmik, nilai <= 0 harus diubah ke null agar Chart.js tidak error
  const preparedDatasets = props.datasets.map((ds) => ({
    ...ds,
    spanGaps: false,
    tension: 0.15,
    pointRadius: 4,
    pointHoverRadius: 6,
    borderWidth: 2.2,
    data: props.useLogScale
      ? ds.data.map((v) => (v !== null && v > 0 ? v : null))
      : ds.data
  }));

  chartInstance = new Chart(canvasRef.value.getContext('2d'), {
    type: 'line',
    data: {
      labels: props.labels.map((n) => String(n)),
      datasets: preparedDatasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        title: {
          display: true,
          text: props.title,
          font: { size: 14, weight: 'bold' },
          color: '#0f172a'
        },
        legend: {
          display: true,
          position: 'bottom'
        },
        tooltip: {
          callbacks: {
            label(ctx) {
              const val = ctx.parsed.y;
              if (val === null || val === undefined) {
                return `${ctx.dataset.label}: stack overflow / tidak tersedia`;
              }
              return `${ctx.dataset.label}: ${Number(val).toLocaleString('id-ID', {
                maximumFractionDigits: 4
              })}`;
            }
          }
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: props.xAxisLabel,
            font: { weight: 'bold' }
          }
        },
        y: {
          type: props.useLogScale ? 'logarithmic' : 'linear',
          beginAtZero: !props.useLogScale,
          title: {
            display: true,
            text: props.useLogScale ? `${props.yAxisLabel} [Skala Log]` : props.yAxisLabel,
            font: { weight: 'bold' }
          }
        }
      }
    }
  });
}

function downloadPng() {
  if (!chartInstance) return;
  const link = document.createElement('a');
  link.href = chartInstance.toBase64Image('image/png', 1.0);
  link.download = props.fileName;
  link.click();
}

onMounted(buildChart);

watch(
  () => [props.labels, props.datasets, props.useLogScale, props.title, props.yAxisLabel],
  buildChart,
  { deep: true }
);

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});
</script>

<template>
  <div class="card" style="margin-bottom: 0">
    <div style="display: flex; justify-content: flex-end; margin-bottom: 8px">
      <button type="button" class="btn btn-secondary btn-sm" @click="downloadPng">
        Download PNG
      </button>
    </div>
    <div class="chart-box">
      <canvas ref="canvasRef"></canvas>
    </div>
  </div>
</template>
