import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { db } from "../db/database";
import { modules, visibleNavigationModules } from "../config/modules";
import { fetchSheet } from "../services/sheetsService";
import { groupResults, matchesRecord } from "../services/searchService";
import { useAppStore } from "./appStore";

function buildRecord(module, item) {
  const searchable = Object.values(item.values)
    .join(" ")
    .toLowerCase();

  return {
    module: module.key,
    sheet: module.sheet,
    syncId: `${module.key}-${item.sourceRow}`,
    sourceRow: item.sourceRow,
    values: item.values,
    searchable,
    updatedAt: new Date().toISOString()
  };
}

export const useDataStore = defineStore("data", () => {
  const records = ref([]);
  const loading = ref(false);
  const syncProgress = ref(0);
  const syncDone = ref(0);
  const syncTotal = ref(visibleNavigationModules.length);
  const currentSyncSheet = ref("");
  const syncErrors = ref([]);
  const allowedModuleKeys = new Set(visibleNavigationModules.map((module) => module.key));

  const metrics = computed(() => {
    const byModule = Object.fromEntries(visibleNavigationModules.map((module) => [module.key, 0]));
    const departments = new Set();
    const municipalities = new Set();

    records.value.forEach((record) => {
      if (!allowedModuleKeys.has(record.module)) return;
      byModule[record.module] = (byModule[record.module] || 0) + 1;
      const values = record.values || {};
      const dep = values.DEPARTAMENTO || values.Department;
      const mun = values.MUNICIPIO || values.Municipality || values.City;
      if (dep) departments.add(dep);
      if (mun) municipalities.add(mun);
    });

    return { byModule, departments: departments.size, municipalities: municipalities.size };
  });

  const missingModuleKeys = computed(() => {
    const loadedModules = new Set(records.value.map((record) => record.module));
    return visibleNavigationModules.map((module) => module.key).filter((moduleKey) => !loadedModules.has(moduleKey));
  });

  async function loadLocal() {
    const localRecords = await db.records.toArray();
    records.value = localRecords.filter((record) => allowedModuleKeys.has(record.module));
  }

  async function syncAll() {
    const app = useAppStore();
    loading.value = true;
    syncProgress.value = 0;
    syncDone.value = 0;
    syncTotal.value = visibleNavigationModules.length;
    currentSyncSheet.value = "";
    syncErrors.value = [];

    try {
      const synced = [];

      for (let i = 0; i < visibleNavigationModules.length; i += 1) {
        const module = visibleNavigationModules[i];
        currentSyncSheet.value = module.sheet;
        try {
          const rows = await fetchSheet(module.sheet);
          const moduleRecords = rows.map((item) => buildRecord(module, item));
          await db.transaction("rw", db.records, db.syncLog, async () => {
            await db.records.where("module").equals(module.key).delete();
            await db.records.bulkPut(moduleRecords);
            await db.syncLog.add({
              module: module.key,
              status: "ok",
              startedAt: new Date().toISOString(),
              finishedAt: new Date().toISOString()
            });
          });
          synced.push(...moduleRecords);
        } catch (error) {
          syncErrors.value.push({ module: module.key, message: error.message });
        }
        syncDone.value = i + 1;
        syncProgress.value = Math.round(((i + 1) * 100) / visibleNavigationModules.length);
      }

      await loadLocal();
      if (synced.length) app.setLastSync();
    } finally {
      loading.value = false;
      currentSyncSheet.value = "";
    }
  }

  function recordsByModule(moduleKey) {
    return records.value.filter((record) => record.module === moduleKey);
  }

  function searchAll(query) {
    const results = records.value.filter((record) => matchesRecord(record, query));
    return groupResults(results);
  }

  function moduleConfig(moduleKey) {
    return modules[moduleKey];
  }

  return {
    records,
    loading,
    syncProgress,
    syncDone,
    syncTotal,
    currentSyncSheet,
    syncErrors,
    metrics,
    missingModuleKeys,
    loadLocal,
    syncAll,
    recordsByModule,
    searchAll,
    moduleConfig
  };
});
