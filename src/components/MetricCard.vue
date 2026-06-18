<template>
  <v-card variant="flat" border>
    <v-card-text>
      <div class="d-flex align-center ga-3">
        <v-avatar :color="color" variant="tonal">
          <v-icon :icon="icon" />
        </v-avatar>
        <div>
          <div class="text-caption text-medium-emphasis">{{ label }}</div>
          <div class="text-h5 font-weight-bold">{{ value }}</div>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  icon: { type: String, default: "mdi-chart-box-outline" },
  color: { type: String, default: "primary" }
});
</script>
