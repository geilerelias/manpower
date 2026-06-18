<template>
  <v-container fluid class="pa-4">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">{{ config.label }}</h1>
        <div class="text-body-2 text-medium-emphasis">{{ filteredRecords.length }} registros filtrados de {{ moduleRecords.length }}</div>
      </div>
      <div class="d-flex flex-wrap ga-2">
        <v-btn-toggle v-model="viewMode" mandatory density="comfortable" variant="outlined">
          <v-btn value="table" icon="mdi-table" />
          <v-btn value="cards" icon="mdi-view-grid-outline" />
          <v-btn value="map" icon="mdi-map-outline" />
        </v-btn-toggle>
        <v-btn prepend-icon="mdi-file-delimited-outline" variant="tonal" @click="exportCsv(filteredRecords, config.key)">CSV</v-btn>
        <v-btn prepend-icon="mdi-file-excel-outline" color="primary" variant="tonal" @click="exportExcel(filteredRecords, config.key)">Excel</v-btn>
      </div>
    </div>

    <v-card class="mb-4" border variant="flat">
      <v-card-text>
        <v-row dense>
          <v-col cols="12" md="4">
            <v-text-field v-model="query" clearable density="compact" hide-details prepend-inner-icon="mdi-magnify" label="Busqueda global" />
          </v-col>
          <v-col v-for="field in config.filters" :key="field" cols="12" md="2">
            <v-select v-model="filters[field]" :items="filterOptions(field)" clearable density="compact" hide-details :label="field" />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <RecordsTable v-if="viewMode === 'table'" :records="filteredRecords" :fields="visibleFields" />
    <RecordsCards v-else-if="viewMode === 'cards'" :records="filteredRecords" :fields="visibleFields" />
    <MapView v-else :records="filteredRecords" />
  </v-container>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import MapView from "../components/MapView.vue";
import RecordsCards from "../components/RecordsCards.vue";
import RecordsTable from "../components/RecordsTable.vue";
import { modules } from "../config/modules";
import { exportCsv, exportExcel } from "../services/exportService";
import { matchesRecord } from "../services/searchService";
import { useDataStore } from "../stores/dataStore";

const props = defineProps({
  module: { type: String, required: true }
});

const route = useRoute();
const data = useDataStore();
const query = ref("");
const filters = ref({});
const viewMode = ref("table");

const config = computed(() => modules[props.module] || modules.unired);
const moduleRecords = computed(() => data.recordsByModule(config.value.key));
const visibleFields = computed(() => {
  const configured = config.value.fields.filter((field) => moduleRecords.value.some((record) => field in record.values));
  if (configured.length) return configured.slice(0, 18);
  return [...new Set(moduleRecords.value.flatMap((record) => Object.keys(record.values || {})))].slice(0, 18);
});

const filteredRecords = computed(() => moduleRecords.value.filter((record) => matchesRecord(record, query.value, filters.value)));

function filterOptions(field) {
  return [...new Set(moduleRecords.value.map((record) => record.values[field]).filter(Boolean))].sort();
}

watch(
  () => route.params.module,
  () => {
    query.value = "";
    filters.value = {};
    viewMode.value = "table";
  }
);
</script>
