<!-- app/components/ui/AppHeader.vue -->
<!-- Thin chrome above the game canvas. Vue-rendered (not Pixi) so it stays
     crisp at any zoom level and is easy for non-game-devs to maintain. -->
<template>
  <header class="app-header">
    <div class="app-header__brand">
      <span class="app-header__logo" aria-hidden="true">🐦</span>
      <span class="app-header__title font-game">El Yiguirro Escribe</span>
    </div>

    <button
      class="app-header__sound"
      :aria-label="store.soundEnabled ? 'Silenciar' : 'Activar sonido'"
      @click="store.toggleSound()"
    >
      {{ store.soundEnabled ? '🔊' : '🔈' }}
    </button>
  </header>
</template>

<script setup lang="ts">
import { useGameStore } from '~/stores/gameStore'

const store = useGameStore()
</script>

<style lang="scss" scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $space-3 $space-4;
  background: $color-forest-deep;
  border-bottom: 3px solid $color-forest-light;

  &__brand {
    display: flex;
    align-items: center;
    gap: $space-2;
  }

  &__logo {
    font-size: 1.5rem;
  }

  &__title {
    font-size: 0.7rem;
    color: $text-accent;

    @media (max-width: $bp-sm) {
      display: none; // keep header compact on small phones
    }
  }

  &__sound {
    font-size: 1.25rem;
    padding: $space-2;
    border-radius: $radius-md;
    transition: background $transition-fast;

    &:hover {
      background: $color-forest-mid;
    }
  }
}
</style>
