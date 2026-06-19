<!-- app/layouts/default.vue -->
<template>
  <div class="page">
    <AppHeader />
    <main class="page__main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import AppHeader from '~/components/ui/AppHeader.vue'
</script>

<style lang="scss" scoped>
.page__main {
  flex: 1;
  min-height: 0; // allow flex child to shrink and scroll internally if needed
  display: flex;
}
</style>
