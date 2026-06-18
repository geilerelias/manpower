<template>
  <div ref="mapElement" class="map-canvas" />
</template>

<script setup>
import L from "leaflet";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { extractCoordinates } from "../services/geoService";

const props = defineProps({
  records: { type: Array, required: true }
});

let map;
let layer;
const mapElement = ref(null);

function label(record) {
  const values = record.values || {};
  return values["Site Name"] || values.SITE_NAME || values.Nombre || values.Title || values["Task Id"] || "Registro";
}

function renderMarkers() {
  if (!map) return;
  layer?.remove();
  layer = L.layerGroup().addTo(map);
  const points = [];

  props.records.forEach((record) => {
    const coords = extractCoordinates(record.values);
    if (!coords) return;
    points.push([coords.lat, coords.lng]);
    L.marker([coords.lat, coords.lng]).bindPopup(label(record)).addTo(layer);
  });

  if (points.length) {
    map.fitBounds(points, { padding: [24, 24], maxZoom: 13 });
  } else {
    map.setView([4.5709, -74.2973], 6);
  }
}

onMounted(() => {
  map = L.map(mapElement.value).setView([4.5709, -74.2973], 6);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(map);
  renderMarkers();
});

watch(() => props.records, renderMarkers, { deep: true });

onBeforeUnmount(() => {
  map?.remove();
});
</script>
