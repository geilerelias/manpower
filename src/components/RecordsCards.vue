<template>
  <div class="data-grid">
    <v-card v-for="record in records" :key="record.id" border variant="flat" @click="open(record.id)">
      <v-card-title class="text-subtitle-1">{{ primaryText(record) }}</v-card-title>
      <v-card-text>
        <div v-for="field in fields.slice(0, 5)" :key="field" class="mb-2">
          <div class="text-caption text-medium-emphasis">{{ field }}</div>
          <div class="text-body-2 text-truncate-2">{{ record.values[field] || "-" }}</div>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";

defineProps({
  records: { type: Array, required: true },
  fields: { type: Array, required: true }
});

const router = useRouter();

function primaryText(record) {
  return record.values["Site Name"] || record.values.SITE_NAME || record.values.Nombre || record.values.Title || record.values["Task Id"] || `Fila ${record.sourceRow}`;
}

function open(id) {
  router.push({ name: "detail", params: { id } });
}
</script>
