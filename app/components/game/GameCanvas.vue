<!-- app/components/game/GameCanvas.vue -->
<!-- Mounts the PixiJS canvas via usePixiGame composable.
     Vue owns the <canvas> element; PixiGame owns everything drawn inside it. -->
<template>
  <div class="game-canvas">
    <canvas ref="canvasRef" class="game-canvas__canvas" />

    <Transition name="fade">
      <div v-if="!isReady" class="game-canvas__loading">
        <div class="game-canvas__loading-bird" aria-hidden="true">🐦</div>
        <p class="font-game game-canvas__loading-text">Cargando...</p>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { usePixiGame } from '~/composables/usePixiGame'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const { isReady, init } = usePixiGame()

onMounted(async () => {
  if (canvasRef.value) {
    await init(canvasRef.value)
  }
})
</script>

<style lang="scss" scoped>
.game-canvas {
  position: relative;
  width: 100%;
  height: 100%;
  background: $bg-app;
  overflow: hidden;

  &__canvas {
    width: 100%;
    height: 100%;
    display: block;
    touch-action: none; // prevent scroll/zoom while dragging tiles
  }

  &__loading {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: $space-4;
    background: $bg-app;
    z-index: $z-overlay;
  }

  &__loading-bird {
    font-size: 3rem;
    animation: bob 1.2s ease-in-out infinite;
  }

  &__loading-text {
    color: $text-accent;
    font-size: $text-sm;
  }
}

@keyframes bob {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-10px); }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity $transition-base;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
