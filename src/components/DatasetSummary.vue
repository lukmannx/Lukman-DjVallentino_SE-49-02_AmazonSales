<script setup>
defineProps({
  summary: {
    type: Object,
    required: true
  }
});
</script>

<template>
  <section class="card">
    <h2 class="card-title">Ringkasan Dataset Amazon Sales (src/data/amazon.csv)</h2>
    <div class="summary-grid">
      <div class="stat-box">
        <div class="stat-label">Jumlah Baris Awal</div>
        <div class="stat-value">{{ summary.initialRows.toLocaleString('id-ID') }}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Baris Dibuang</div>
        <div class="stat-value">{{ summary.discardedRows.toLocaleString('id-ID') }}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Baris Bersih</div>
        <div class="stat-value">{{ summary.cleanRows.toLocaleString('id-ID') }}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Rentang Rating</div>
        <div class="stat-value">{{ summary.minRating }} – {{ summary.maxRating }}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Nilai Rating Unik</div>
        <div class="stat-value">{{ summary.uniqueRatingCount }}</div>
      </div>
    </div>
  </section>
</template>
