<template>
  <div class="booking-app">
    <header>
      <h2>訂票服務</h2>
      <p>管理跨航段預訂，支援 MQTT 通知</p>
    </header>
    <RouterView />
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.booking-app {
  padding: 1.5rem;
  background: #0f172a;
  color: #f1f5f9;
  border-radius: 1rem;
}
</style>
