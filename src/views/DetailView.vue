<template>
  <v-container fluid class="pa-4">
    <v-btn class="mb-4" prepend-icon="mdi-arrow-left" variant="text" @click="router.back()">Volver</v-btn>
    <v-alert v-if="!record" type="warning" variant="tonal">Registro no encontrado en IndexedDB.</v-alert>

    <template v-else>
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
        <div>
          <h1 class="text-h5 font-weight-bold">{{ title }}</h1>
          <div class="text-body-2 text-medium-emphasis">{{ config.label }} - fila {{ record.sourceRow }}</div>
        </div>
        <v-chip :color="config.color" variant="tonal">
          <v-icon start :icon="config.icon" />
          {{ config.label }}
        </v-chip>
      </div>

      <v-row>
        <v-col cols="12" lg="7">
          <v-card border variant="flat">
            <v-card-title>Informacion general</v-card-title>
            <v-card-text>
              <v-table density="compact">
                <tbody>
                  <tr v-for="[field, value] in Object.entries(record.values)" :key="field">
                    <th class="text-left">{{ field }}</th>
                    <td>{{ value || "-" }}</td>
                  </tr>
                </tbody>
              </v-table>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" lg="5">
          <v-card border variant="flat" class="mb-4">
            <v-card-title>Ubicacion</v-card-title>
            <v-card-text>
              <MapView v-if="hasCoords" :records="[record]" />
              <v-alert v-else color="info" variant="tonal">Este registro no tiene coordenadas detectables.</v-alert>
            </v-card-text>
          </v-card>

          <v-card border variant="flat">
            <v-card-title>Historial</v-card-title>
            <v-card-text>
              <v-list density="compact">
                <v-list-item title="Origen" :subtitle="record.sheet" prepend-icon="mdi-google-spreadsheet" />
                <v-list-item title="Actualizado localmente" :subtitle="formatDate(record.updatedAt)" prepend-icon="mdi-database-clock" />
                <v-list-item title="Identificador local" :subtitle="record.syncId" prepend-icon="mdi-identifier" />
              </v-list>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import MapView from "../components/MapView.vue";
import { modules } from "../config/modules";
import { extractCoordinates } from "../services/geoService";
import { useDataStore } from "../stores/dataStore";

const props = defineProps({
  id: { type: String, required: true }
});

const router = useRouter();
const data = useDataStore();

const record = computed(() => data.records.find((item) => String(item.id) === String(props.id)));
const config = computed(() => modules[record.value?.module] || modules.unired);
const title = computed(() => {
  const values = record.value?.values || {};
  return values["Site Name"] || values.SITE_NAME || values.Nombre || values.Title || values["Task Id"] || `Registro ${props.id}`;
});
const hasCoords = computed(() => Boolean(extractCoordinates(record.value?.values)));

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
</script>
