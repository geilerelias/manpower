<template>
  <v-data-table
    :headers="headers"
    :items="records"
    :items-per-page="25"
    density="compact"
    fixed-header
    hover
    height="calc(100vh - 280px)"
    item-value="id"
    @click:row="openRow"
  >
    <template #item.__title="{ item }">
      <span class="font-weight-medium">{{ primaryText(item.raw || item) }}</span>
    </template>
  </v-data-table>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";

const props = defineProps({
  records: { type: Array, required: true },
  fields: { type: Array, required: true }
});

const router = useRouter();

const headers = computed(() => [
  { title: "Registro", key: "__title", sortable: false, width: 220 },
  ...props.fields.map((field) => ({ title: field, key: `values.${field}` }))
]);

function primaryText(record) {
  const values = record.values || {};
  return values["Site Name"] || values.SITE_NAME || values.Nombre || values.Title || values["Task Id"] || values.CODIGO || `Fila ${record.sourceRow}`;
}

function openRow(_, row) {
  const item = row.item.raw || row.item;
  router.push({ name: "detail", params: { id: item.id } });
}
</script>
