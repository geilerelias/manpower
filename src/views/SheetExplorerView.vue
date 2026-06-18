<template>
  <v-container fluid class="pa-4">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5 font-weight-bold">Visor de hojas</h1>
        <div class="text-body-2 text-medium-emphasis">
          Abre solo las 13 hojas principales y filtra duplicados exactos para evitar ruido al cargar.
        </div>
      </div>

      <div class="d-flex flex-wrap align-center ga-2">
        <v-chip variant="tonal" color="secondary">{{ sheets.length }} hojas</v-chip>
        <v-chip v-if="duplicates.length" variant="tonal" color="warning">{{ duplicates.length }} duplicadas</v-chip>
        <v-btn color="primary" prepend-icon="mdi-magnify-scan" :loading="loading" @click="scanAll">Buscar hojas</v-btn>
      </div>
    </div>

    <v-progress-linear v-if="loading" :model-value="progress" color="primary" height="6" rounded class="mb-4" />

    <v-row>
      <v-col cols="12" lg="4">
        <v-card border variant="flat" class="mb-4">
          <v-card-title>Hojas encontradas</v-card-title>
          <v-card-text>
            <v-autocomplete
              v-model="selectedSheet"
              :items="sheetOptions"
              item-title="label"
              item-value="value"
              density="comfortable"
              hide-details
              clearable
              label="Seleccionar hoja"
              placeholder="Busca y selecciona una hoja"
              :menu-props="{ maxHeight: '280' }"
            />
            <v-alert v-if="!sheetOptions.length" color="info" variant="tonal" class="mt-4">
              Presiona <b>Buscar hojas</b> para cargar la informacion disponible.
            </v-alert>
          </v-card-text>
        </v-card>

        <v-card border variant="flat">
          <v-card-title>Estado</v-card-title>
          <v-card-text>
            <v-list density="compact">
              <v-list-item title="Hojas cargadas" :subtitle="String(sheets.length)" prepend-icon="mdi-file-table-outline" />
              <v-list-item title="Duplicadas filtradas" :subtitle="String(duplicates.length)" prepend-icon="mdi-content-duplicate" />
              <v-list-item title="Progreso" :subtitle="`${progress}%`" prepend-icon="mdi-progress-check" />
              <v-list-item title="Consulta" :subtitle="currentSheet?.sheet || 'Sin seleccion'" prepend-icon="mdi-google-spreadsheet" />
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="8">
        <v-card border variant="flat" class="mb-4">
          <v-card-title class="d-flex flex-wrap align-center justify-space-between ga-2">
            <span>{{ currentSheet?.sheet || "Vista previa" }}</span>
            <v-chip v-if="currentSheet" size="small" variant="tonal" color="primary">
              {{ filteredRows.length }} filas
            </v-chip>
          </v-card-title>

          <v-card-text>
            <v-autocomplete
              v-model="query"
              v-model:search="query"
              :items="searchSuggestions"
              clearable
              density="comfortable"
              hide-details
              hide-no-data
              prepend-inner-icon="mdi-magnify"
              label="Buscar en la hoja"
              class="mb-4"
            />

            <v-alert v-if="!currentSheet" color="info" variant="tonal">
              Escanea las hojas y selecciona una para ver su contenido.
            </v-alert>

            <div v-else class="sheet-table-wrap">
              <table class="sheet-table">
                <thead>
                  <tr>
                    <th v-for="header in currentSheet.cols" :key="header">
                      {{ header }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, rowIndex) in filteredRows" :key="`${currentSheet.sheet}-${rowIndex}`">
                    <td v-for="(value, colIndex) in row" :key="`${currentSheet.sheet}-${rowIndex}-${colIndex}`">
                      {{ value || "-" }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </v-card-text>
        </v-card>

        <v-card v-if="currentSheet" border variant="flat">
          <v-card-title>Resumen</v-card-title>
          <v-card-text>
            <v-list density="compact">
              <v-list-item title="Columnas" :subtitle="String(currentSheet.cols.length)" prepend-icon="mdi-table-column" />
              <v-list-item title="Filas visibles" :subtitle="String(filteredRows.length)" prepend-icon="mdi-format-list-numbered" />
              <v-list-item title="Origen" :subtitle="currentSheet.sheet" prepend-icon="mdi-google-spreadsheet" />
              <v-list-item v-if="currentSheet.aliases?.length > 1" title="Aliases" :subtitle="currentSheet.aliases.join(', ')" prepend-icon="mdi-tag-multiple" />
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { sheetCandidates } from "../config/modules";
import { querySheet, scanSheets } from "../services/sheetsService";

const loading = ref(false);
const progress = ref(0);
const query = ref("");
const selectedSheet = ref("");
const sheets = ref([]);
const duplicates = ref([]);

const currentSheet = computed(() => sheets.value.find((sheet) => sheet.sheet === selectedSheet.value) || null);

const sheetOptions = computed(() =>
  sheets.value.map((sheet) => ({
    value: sheet.sheet,
    label: sheet.sheet
  }))
);

const searchSuggestions = computed(() => {
  const sheet = currentSheet.value;
  if (!sheet) return [];

  const values = new Set(sheet.cols);
  sheet.rows.slice(0, 150).forEach((row) => {
    row.forEach((cell) => {
      const text = String(cell || "").trim();
      if (text) values.add(text);
    });
  });

  return Array.from(values).slice(0, 150);
});

const filteredRows = computed(() => {
  const sheet = currentSheet.value;
  if (!sheet) return [];

  const normalized = query.value.trim().toLowerCase();
  if (!normalized) return sheet.rows;

  return sheet.rows.filter((row) => row.join(" ").toLowerCase().includes(normalized));
});

async function scanAll() {
  loading.value = true;
  progress.value = 0;
  query.value = "";

  try {
    const found = await scanSheets(sheetCandidates, ({ progress: scanProgress }) => {
      progress.value = scanProgress;
    });

    sheets.value = found.sheets.sort((a, b) => a.sheet.localeCompare(b.sheet, "es"));
    duplicates.value = found.duplicates;
    selectedSheet.value = sheets.value[0]?.sheet || "";

    if (!sheets.value.length) {
      const fallback = await querySheet(sheetCandidates[0]);
      if (fallback.ok) {
        sheets.value = [fallback];
        duplicates.value = [];
        selectedSheet.value = fallback.sheet;
      }
    }
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  scanAll();
});
</script>
