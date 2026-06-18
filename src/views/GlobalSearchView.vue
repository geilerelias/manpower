<template>
  <v-container fluid class="pa-4">
    <h1 class="text-h5 font-weight-bold mb-4">Busqueda global</h1>
    <v-text-field v-model="query" autofocus clearable density="comfortable" prepend-inner-icon="mdi-magnify" label="Buscar en UNIRED, WOM, COLTEL, Rechazos, FME y Tickets" />

    <v-expansion-panels multiple>
      <v-expansion-panel v-for="module in resultModules" :key="module.key">
        <v-expansion-panel-title>
          <v-icon :icon="module.icon" class="mr-2" />
          {{ module.label }}
          <v-spacer />
          <v-chip size="small" :color="module.color" variant="tonal">{{ grouped[module.key]?.length || 0 }}</v-chip>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <RecordsTable :records="(grouped[module.key] || []).slice(0, 200)" :fields="module.fields.slice(0, 10)" />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-container>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import RecordsTable from "../components/RecordsTable.vue";
import { moduleList } from "../config/modules";
import { useDataStore } from "../stores/dataStore";

const route = useRoute();
const data = useDataStore();
const query = ref(String(route.query.q || ""));

const grouped = computed(() => data.searchAll(query.value));
const resultModules = computed(() => moduleList.filter((module) => grouped.value[module.key]?.length));

watch(
  () => route.query.q,
  (value) => {
    query.value = String(value || "");
  }
);
</script>
