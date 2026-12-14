<script setup>
import { ref } from 'vue';
import { loadAmazonDataset } from './data/dataLoader.js';
import DatasetSummary from './components/DatasetSummary.vue';
import SelfTestPanel from './components/SelfTestPanel.vue';
import SortingPage from './pages/SortingPage.vue';
import BenchmarkPage from './pages/BenchmarkPage.vue';

const activeTab = ref('sorting');
const dataset = loadAmazonDataset();
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-top">
        <div>
          <h1 class="app-title">Amazon Sales — Urutkan Produk berdasarkan Rating</h1>
          <p class="user-story">
            User Story: "Sebagai staf customer service, saya ingin mengurutkan daftar produk
            berdasarkan rating, sehingga saya bisa menampilkan produk dengan rating terbaik lebih dulu."
          </p>
        </div>
      </div>

      <nav class="nav-tabs" aria-label="Navigasi Halaman">
        <button
          type="button"
          :class="['tab-btn', { active: activeTab === 'sorting' }]"
          @click="activeTab = 'sorting'"
        >
          Halaman Sorting
        </button>
        <button
          type="button"
          :class="['tab-btn', { active: activeTab === 'benchmark' }]"
          @click="activeTab = 'benchmark'"
        >
          Halaman Benchmark &amp; Grafik
        </button>
      </nav>
    </header>

    <DatasetSummary :summary="dataset.summary" />
    <SelfTestPanel />

    <main>
      <SortingPage v-show="activeTab === 'sorting'" :clean-data="dataset.data" />
      <BenchmarkPage v-show="activeTab === 'benchmark'" :clean-data="dataset.data" />
    </main>
  </div>
</template>
