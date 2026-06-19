// app/game/engine/PixiGame.ts
// Core PixiJS v8 application wrapper — singleton pattern.
// One Application per page lifecycle; SceneManager controls what's visible.

import {
  Application,
  type Renderer,
  type Ticker,
  type Container,
  TextureStyle,
} from 'pixi.js'
import { SceneManager } from './SceneManager'

export class PixiGame {
  private _app: Application
  private _sceneManager!: SceneManager
  private static _instance: PixiGame | null = null

  private constructor() {
    this._app = new Application()
  }

  // ── Singleton access ────────────────────────────────────────
  static getInstance(): PixiGame {
    if (!PixiGame._instance) {
      PixiGame._instance = new PixiGame()
    }
    return PixiGame._instance
  }

  // ── Initialise with the Vue-managed <canvas> element ────────
  async init(canvas: HTMLCanvasElement): Promise<void> {
    const width = canvas.parentElement?.clientWidth ?? 800
    const height = canvas.parentElement?.clientHeight ?? 600

    await this._app.init({
      canvas,
      width,
      height,
      backgroundColor: 0x0d2818,
      antialias: false,           // pixel-art: never blur edges
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,          // CSS size adjusts to resolution
    })

    // Global pixel-art texture filtering — nearest-neighbour
    TextureStyle.defaultOptions.scaleMode = 'nearest'

    // Make the stage interactive so DragDropSystem gets pointer events
    this._app.stage.eventMode = 'static'
    this._app.stage.hitArea = this._app.renderer.screen

    this._sceneManager = new SceneManager(this._app)

    // Main ticker → scene update loop
    this._app.ticker.add(() => {
      this._sceneManager.update(this._app.ticker.deltaTime)
    })
  }

  // ── Public accessors ────────────────────────────────────────
  get stage(): Container {
    return this._app.stage
  }

  get renderer(): Renderer {
    return this._app.renderer as Renderer
  }

  get ticker(): Ticker {
    return this._app.ticker
  }

  get screen() {
    return this._app.renderer.screen
  }

  getSceneManager(): SceneManager {
    return this._sceneManager
  }

  // ── Resize handler (call from Vue on window resize) ─────────
  resize(): void {
    const canvas = this._app.canvas as HTMLCanvasElement
    const parent = canvas.parentElement
    if (!parent) return
    const w = parent.clientWidth
    const h = parent.clientHeight
    this._app.renderer.resize(w, h)
    this._app.stage.hitArea = this._app.renderer.screen
    this._sceneManager.onResize(w, h)
  }

  // ── Cleanup ─────────────────────────────────────────────────
  destroy(): void {
    this._app.destroy(false, { children: true })
    PixiGame._instance = null
  }
}
