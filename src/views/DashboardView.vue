<template>
  <v-container fluid class="pa-4">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Dashboard</h1>
        <div class="text-body-2 text-medium-emphasis">Ultima sincronizacion: {{ app.syncLabel }}</div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-sync" :loading="data.loading" @click="data.syncAll">Sincronizar</v-btn>
    </div>

    <div class="metric-grid mb-4">
      <MetricCard v-for="module in visibleNavigationModules" :key="module.key" :label="`Total ${module.label}`" :value="data.metrics.byModule[module.key] || 0" :icon="module.icon" :color="module.color" />
      <MetricCard label="Departamentos" :value="data.metrics.departments" icon="mdi-map-marker-radius-outline" color="green" />
      <MetricCard label="Municipios" :value="data.metrics.municipalities" icon="mdi-city-variant-outline" color="amber" />
    </div>

    <v-row>
      <v-col cols="12" md="6">
        <v-card border variant="flat">
          <v-card-title>Sitios por modulo</v-card-title>
          <v-card-text>
            <v-list density="compact">
              <v-list-item v-for="module in visibleNavigationModules" :key="module.key" :prepend-icon="module.icon" :title="module.label">
                <template #append>
                  <v-chip size="small" :color="module.color" variant="tonal">{{ data.metrics.byModule[module.key] || 0 }}</v-chip>
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card border variant="flat">
          <v-card-title>Estado de sincronizacion</v-card-title>
          <v-card-text>
            <v-alert v-if="data.syncErrors.length" color="warning" variant="tonal" density="compact">
              Algunos modulos no respondieron. La aplicacion conserva la informacion local.
            </v-alert>
            <v-list density="compact">
              <v-list-item title="Conexion" :subtitle="app.online ? 'Internet disponible' : 'Usando base local'" prepend-icon="mdi-wifi" />
              <v-list-item title="Registros locales" :subtitle="String(data.records.length)" prepend-icon="mdi-database" />
              <v-list-item title="Progreso" :subtitle="`${data.syncProgress}%`" prepend-icon="mdi-progress-check" />
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { visibleNavigationModules } from "../config/modules";
import MetricCard from "../components/MetricCard.vue";
import { useAppStore } from "../stores/appStore";
import { useDataStore } from "../stores/dataStore";

const app = useAppStore();
const data = useDataStore();
</script>
