<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  items: {
    type: Array,
    required: true
  },
  pageSize: {
    type: Number,
    default: 50
  }
});

const currentPage = ref(1);

watch(
  () => props.items,
  () => {
    currentPage.value = 1;
  }
);

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(props.items.length / props.pageSize));
});

const pagedItems = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize;
  return props.items.slice(start, start + props.pageSize);
});

const startIndex = computed(() => (currentPage.value - 1) * props.pageSize);

function prevPage() {
  if (currentPage.value > 1) currentPage.value--;
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++;
}
</script>

<template>
  <div>
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th style="width: 60px">#</th>
            <th>Nama Produk (product_name)</th>
            <th style="width: 220px">Kategori Utama</th>
            <th class="num-cell" style="width: 100px">Rating</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="pagedItems.length === 0">
            <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 24px">
              Belum ada data untuk ditampilkan. Klik "Urutkan" untuk memulai.
            </td>
          </tr>
          <tr v-for="(item, idx) in pagedItems" :key="startIndex + idx">
            <td>{{ startIndex + idx + 1 }}</td>
            <td>{{ item.product_name }}</td>
            <td>
              <span class="badge badge-neutral">{{ item.category }}</span>
            </td>
            <td class="num-cell" style="font-weight: 700">{{ item.rating.toFixed(1) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="items.length > 0" class="pagination">
      <div style="font-size: 0.86rem; color: var(--text-muted)">
        Menampilkan {{ startIndex + 1 }}–{{ Math.min(startIndex + pageSize, items.length) }} dari
        {{ items.length.toLocaleString('id-ID') }} produk (50 baris per halaman)
      </div>
      <div style="display: flex; gap: 8px; align-items: center">
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          :disabled="currentPage <= 1"
          @click="prevPage"
        >
          Sebelumnya
        </button>
        <span style="font-size: 0.86rem; font-weight: 600">
          Halaman {{ currentPage }} / {{ totalPages }}
        </span>
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          :disabled="currentPage >= totalPages"
          @click="nextPage"
        >
          Berikutnya
        </button>
      </div>
    </div>
  </div>
</template>
