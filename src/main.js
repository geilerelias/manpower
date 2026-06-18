import "@mdi/font/css/materialdesignicons.css";
import "leaflet/dist/leaflet.css";
import "vuetify/styles";
import "./styles/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";

import App from "./App.vue";
import router from "./router";

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: "light",
    themes: {
      light: {
        dark: false,
        colors: {
          primary: "#0f766e",
          secondary: "#2563eb",
          surface: "#ffffff",
          background: "#f8fafc"
        }
      },
      dark: {
        dark: true,
        colors: {
          primary: "#2dd4bf",
          secondary: "#60a5fa",
          surface: "#111827",
          background: "#020617"
        }
      }
    }
  }
});

createApp(App).use(createPinia()).use(router).use(vuetify).mount("#app");
