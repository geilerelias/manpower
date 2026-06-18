import { createRouter, createWebHistory } from "vue-router";
import DashboardView from "../views/DashboardView.vue";
import DetailView from "../views/DetailView.vue";
import GlobalSearchView from "../views/GlobalSearchView.vue";
import ModuleView from "../views/ModuleView.vue";
import SheetExplorerView from "../views/SheetExplorerView.vue";

const routes = [
  { path: "/", name: "dashboard", component: DashboardView },
  { path: "/buscar", name: "global-search", component: GlobalSearchView },
  { path: "/hojas", name: "sheet-explorer", component: SheetExplorerView },
  { path: "/modulo/:module", name: "module", component: ModuleView, props: true },
  { path: "/detalle/:id", name: "detail", component: DetailView, props: true }
];

export default createRouter({
  history: createWebHistory(),
  routes
});
