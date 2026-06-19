// app/stores/gameStore.ts
// Minimal Pinia store. PixiJS owns most gameplay state internally (scenes
// are self-contained); this store exists for the thin slice of state that
// Vue-side UI (menus, loading screen, audio toggle) needs to read or react to.

import { defineStore } from 'pinia'
import type { GameScreen } from '~/types/game'

interface GameStoreState {
  isPixiReady: boolean
  currentScreen: GameScreen
  soundEnabled: boolean
  totalStarsEarned: number
}

export const useGameStore = defineStore('game', {
  state: (): GameStoreState => ({
    isPixiReady: false,
    currentScreen: 'home',
    soundEnabled: true,
    totalStarsEarned: 0,
  }),

  getters: {
    // Example derived getter — extend as the game grows
    hasAnyProgress: (state) => state.totalStarsEarned > 0,
  },

  actions: {
    setPixiReady(ready: boolean) {
      this.isPixiReady = ready
    },

    setScreen(screen: GameScreen) {
      this.currentScreen = screen
    },

    toggleSound() {
      this.soundEnabled = !this.soundEnabled
    },

    /** Recalculate total stars from localStorage progress (called on app mount). */
    refreshStarsFromStorage() {
      if (typeof window === 'undefined') return
      try {
        const raw = localStorage.getItem('yiguirro_progress')
        const data: Record<string, { stars: number }> = raw ? JSON.parse(raw) : {}
        this.totalStarsEarned = Object.values(data).reduce((sum, p) => sum + (p.stars ?? 0), 0)
      } catch {
        this.totalStarsEarned = 0
      }
    },
  },
})
