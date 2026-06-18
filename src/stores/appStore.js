import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useAppStore = defineStore("app", () => {
  const drawer = ref(true);
  const online = ref(navigator.onLine);
  const globalSearch = ref("");
  const lastSyncAt = ref(localStorage.getItem("lastSyncAt") || "");

  function bindNetworkEvents() {
    window.addEventListener("online", () => {
      online.value = true;
    });
    window.addEventListener("offline", () => {
      online.value = false;
    });
  }

  function setLastSync(date = new Date()) {
    lastSyncAt.value = date.toISOString();
    localStorage.setItem("lastSyncAt", lastSyncAt.value);
  }

  const syncLabel = computed(() => {
    if (!lastSyncAt.value) return "Sin sincronizar";
    return new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeStyle: "short" }).format(new Date(lastSyncAt.value));
  });

  return { drawer, online, globalSearch, lastSyncAt, syncLabel, bindNetworkEvents, setLastSync };
});
