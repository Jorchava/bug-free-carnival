// app/game/engine/SceneManager.ts
// Manages scene transitions in the PixiJS stage.
// Scenes are lazy-loaded — their factory is called only on first navigation.

import type { Application, Container } from 'pixi.js'
import type { BaseScene } from '../scenes/BaseScene'
import type { SceneKey } from '~/types/game'

type SceneFactory = () => Promise<BaseScene>

export class SceneManager {
  private _app: Application
  private _current: BaseScene | null = null
  private _registry = new Map<SceneKey, SceneFactory>()

  constructor(app: Application) {
    this._app = app
  }

  // ── Register a lazy scene factory ───────────────────────────
  register(key: SceneKey, factory: SceneFactory): void {
    this._registry.set(key, factory)
  }

  // ── Transition to a new scene ────────────────────────────────
  async goTo(key: SceneKey, data?: Record<string, unknown>): Promise<void> {
    // Exit & remove current scene
    if (this._current) {
      await this._current.exit()
      this._app.stage.removeChild(this._current.container as unknown as Container)
      this._current.destroy()
      this._current = null
    }

    // Build new scene
    const factory = this._registry.get(key)
    if (!factory) {
      console.error(`[SceneManager] Scene "${key}" is not registered.`)
      return
    }

    const scene = await factory()
    this._current = scene
    this._app.stage.addChild(scene.container as unknown as Container)
    await scene.enter(data)
  }

  // ── Per-frame update ────────────────────────────────────────
  update(deltaTime: number): void {
    this._current?.update(deltaTime)
  }

  // ── Resize all active scenes ────────────────────────────────
  onResize(width: number, height: number): void {
    this._current?.onResize(width, height)
  }

  get currentSceneKey(): SceneKey | null {
    // Could be extended to track the current key if needed
    return null
  }
}
