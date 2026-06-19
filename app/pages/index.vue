<!-- app/pages/index.vue -->
<!-- Single-page game shell. All navigation (world map → level → results)
     happens INSIDE the PixiJS canvas via SceneManager, not via Vue routes.
     This keeps the game loop uninterrupted by Vue re-renders. -->
<template>
  <div class="game-page">
    <GameCanvas />
  </div>
</template>

<script setup lang="ts">
import GameCanvas from '~/components/game/GameCanvas.vue'
import { onMounted } from 'vue'
import { useGameStore } from '~/stores/gameStore'

const store = useGameStore()

onMounted(() => {
  store.refreshStarsFromStorage()
})

useHead({
  title: 'El Yiguirro Escribe — Aprende jugando',
})
</script>

<style lang="scss" scoped>
.game-page {
  flex: 1;
  width: 100%;
  display: flex;
}
</style>
