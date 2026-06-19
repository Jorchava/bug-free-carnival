// app/game/scenes/BaseScene.ts
// Abstract base class for all PixiJS scenes.
// Subclasses implement enter(), exit(), and update().

import { Container } from 'pixi.js'

export abstract class BaseScene {
  protected _container: Container

  constructor() {
    this._container = new Container()
  }

  /** The root container added to / removed from stage. */
  get container(): Container {
    return this._container
  }

  /** Called when this scene becomes active. */
  abstract enter(data?: Record<string, unknown>): Promise<void>

  /** Called just before this scene is replaced. Animate out here. */
  abstract exit(): Promise<void>

  /** Called every frame by SceneManager. deltaTime is frame-rate independent. */
  abstract update(deltaTime: number): void

  /** Called by SceneManager when the renderer resizes. */
  onResize(_width: number, _height: number): void {
    // override in subclasses that need to reflow their contents
  }

  /** Called after exit(); releases all PixiJS resources. */
  destroy(): void {
    this._container.destroy({ children: true })
  }
}
