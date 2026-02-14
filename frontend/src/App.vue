<script setup lang="ts">
import WeeklyPlanner from './components/WeeklyPlanner.vue';
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>TestTrack</h1>
      <span class="subtitle">Zeiterfassung</span>
    </header>
    <main>
      <WeeklyPlanner />
    </main>
  </div>
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f5f5;
  color: #1a1a1a;
}

.app {
  min-height: 100vh;
}

.app-header {
  background: #4f46e5;
  color: white;
  padding: 16px 24px;
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.app-header h1 {
  font-size: 20px;
  font-weight: 700;
}

.subtitle {
  font-size: 14px;
  opacity: 0.8;
}

main {
  padding: 24px;
}
</style>
