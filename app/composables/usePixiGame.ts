// app/composables/usePixiGame.ts
// Bridges PixiGame (vanilla TS class) into Vue's component lifecycle.
// Handles canvas init, window resize, and teardown — keeping GameCanvas.vue thin.

import { onBeforeUnmount, ref, type Ref } from 'vue'
import { PixiGame } from '~/game/engine/PixiGame'
import { WorldMapScene } from '~/game/scenes/WorldMapScene'
import { LevelScene } from '~/game/scenes/LevelScene'
import { ResultsScene } from '~/game/scenes/ResultsScene'
import { useGameStore } from '~/stores/gameStore'

export function usePixiGame() {
  const store    = useGameStore()
  const isReady: Ref<boolean> = ref(false)
  let game: PixiGame | null = null
  let resizeHandler: (() => void) | null = null

  async function init(canvas: HTMLCanvasElement): Promise<void> {
    game = PixiGame.getInstance()
    await game.init(canvas)

    const sceneManager = game.getSceneManager()
    sceneManager.register('worldMap', async () => new WorldMapScene(game!))
    sceneManager.register('level',    async () => new LevelScene(game!))
    sceneManager.register('results',  async () => new ResultsScene(game!))

    await sceneManager.goTo('worldMap')

    resizeHandler = () => game?.resize()
    window.addEventListener('resize', resizeHandler)

    isReady.value = true
    store.setPixiReady(true)
  }

  function destroy(): void {
    if (resizeHandler) window.removeEventListener('resize', resizeHandler)
    game?.destroy()
    game = null
    isReady.value = false
    store.setPixiReady(false)
  }

  onBeforeUnmount(() => destroy())

  return { isReady, init, destroy }
}
