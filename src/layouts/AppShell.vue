<template>
  <v-layout>
    <v-navigation-drawer v-model="app.drawer" :permanent="display.mdAndUp" width="280">
      <v-list nav density="compact">
        <v-list-item title="Manpower Telecom" subtitle="Offline First" prepend-icon="mdi-view-dashboard" to="/" />
        <v-list-item title="Visor de hojas" subtitle="Solo lectura" prepend-icon="mdi-google-spreadsheet" :to="{ name: 'sheet-explorer' }" />
        <v-divider class="my-2" />
        <v-list-item
          v-for="module in moduleList"
          :key="module.key"
          :title="module.label"
          :prepend-icon="module.icon"
          :to="{ name: 'module', params: { module: module.key } }"
        />
      </v-list>
    </v-navigation-drawer>

    <v-app-bar color="surface" elevation="1">
      <v-app-bar-nav-icon @click="app.drawer = !app.drawer" />
      <v-text-field
        v-model="app.globalSearch"
        class="mx-2"
        density="compact"
        hide-details
        prepend-inner-icon="mdi-magnify"
        placeholder="Buscar en todos los modulos"
        variant="solo-filled"
        @keyup.enter="router.push({ name: 'global-search', query: { q: app.globalSearch } })"
      />
      <v-chip :color="app.online ? 'success' : 'warning'" size="small" variant="tonal">
        {{ app.online ? "Online" : "Modo offline" }}
      </v-chip>
      <v-btn icon="mdi-sync" :loading="data.loading" @click="data.syncAll" />
      <v-btn :icon="theme.global.current.dark ? 'mdi-weather-sunny' : 'mdi-weather-night'" @click="toggleTheme" />
    </v-app-bar>

    <v-main>
      <v-alert v-if="!app.online" color="warning" density="compact" icon="mdi-wifi-off" variant="tonal">
        Modo offline. La aplicacion esta usando IndexedDB local.
      </v-alert>
      <v-progress-linear v-if="data.loading" :model-value="data.syncProgress" color="primary" />
      <v-alert v-if="data.loading" color="info" density="compact" variant="tonal">
        Escaneando hojas {{ data.syncDone }}/{{ data.syncTotal }} ({{ data.syncProgress }}%) - {{ data.currentSyncSheet }}
      </v-alert>
      <router-view />
    </v-main>

    <v-bottom-navigation v-if="display.smAndDown" grow>
      <v-btn to="/">
        <v-icon>mdi-view-dashboard</v-icon>
        Dashboard
      </v-btn>
      <v-btn to="/buscar">
        <v-icon>mdi-magnify</v-icon>
        Buscar
      </v-btn>
      <v-btn :to="{ name: 'sheet-explorer' }">
        <v-icon>mdi-google-spreadsheet</v-icon>
        Hojas
      </v-btn>
      <v-btn @click="data.syncAll">
        <v-icon>mdi-sync</v-icon>
        Sync
      </v-btn>
    </v-bottom-navigation>
  </v-layout>
</template>

<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { useDisplay, useTheme } from "vuetify";
import { moduleList } from "../config/modules";
import { useAppStore } from "../stores/appStore";
import { useDataStore } from "../stores/dataStore";

const app = useAppStore();
const data = useDataStore();
const router = useRouter();
const display = useDisplay();
const theme = useTheme();

function toggleTheme() {
  theme.global.name.value = theme.global.current.value.dark ? "light" : "dark";
}

onMounted(async () => {
  app.bindNetworkEvents();
  await data.loadLocal();
  if (app.online && (!data.records.length || data.missingModuleKeys.length)) await data.syncAll();
});
</script>
