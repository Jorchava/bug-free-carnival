// app/game/entities/YiguirroSprite.ts
// The Yiguirro (Turdus grayi — clay-colored thrush, Costa Rica's national bird).
// Drawn procedurally with PIXI.Graphics in 8-bit pixel-art style.
// Each "pixel" is PIXEL_SIZE × PIXEL_SIZE actual pixels for a true retro look.
// Replace with a real sprite sheet once art assets are ready.

import { Container, Graphics } from 'pixi.js'

const PIXEL = 5  // 5px per "pixel" → each block is 5×5

// Clay-colored thrush colour palette
const C = {
  body:     0xb5813c,  // warm clay-brown — the bird's distinctive coat
  bodyDark: 0x7d531f,  // darker underbelly shadow
  breast:   0xd4a55a,  // lighter breast feathers
  wing:     0x8a5e28,  // wing — slightly darker than body
  beak:     0xe8a030,  // yellow-orange beak
  eye:      0x1a1a1a,  // dark eye
  eyeRing:  0xf5e08a,  // subtle eye ring (field marking of Turdus grayi)
  leg:      0xc4862a,
  none:     null,
}

// 12 × 14 pixel art grid for the Yiguirro (facing right)
// Each row is left → right, values are colour keys
type ColourKey = keyof typeof C
const GRID: ColourKey[][] = [
  // row 0 — top of head
  [ 'none','none','body','body','body','none','none','none','none','none','none','none' ],
  // row 1 — head
  [ 'none','body','body','body','body','body','none','none','none','none','none','none' ],
  // row 2 — eye level
  [ 'none','body','eyeRing','eye','body','body','body','none','none','none','none','none' ],
  // row 3 — beak row
  [ 'beak','beak','body','body','body','body','body','body','none','none','none','none' ],
  // row 4 — neck / upper back
  [ 'none','none','body','body','wing','wing','body','body','none','none','none','none' ],
  // row 5 — back
  [ 'none','none','wing','wing','wing','wing','wing','body','none','none','none','none' ],
  // row 6 — mid body
  [ 'none','breast','breast','wing','wing','wing','wing','body','none','none','none','none' ],
  // row 7 — lower body
  [ 'none','breast','breast','breast','bodyDark','bodyDark','wing','body','body','none','none','none' ],
  // row 8 — belly
  [ 'none','breast','breast','breast','breast','bodyDark','bodyDark','body','none','none','none','none' ],
  // row 9 — tail start
  [ 'none','none','bodyDark','bodyDark','bodyDark','bodyDark','bodyDark','bodyDark','bodyDark','none','none','none' ],
  // row 10 — tail
  [ 'none','none','none','bodyDark','bodyDark','bodyDark','bodyDark','bodyDark','bodyDark','bodyDark','none','none' ],
  // row 11 — legs
  [ 'none','none','none','leg','none','none','leg','none','none','none','none','none' ],
  // row 12 — feet
  [ 'none','none','leg','leg','none','none','leg','leg','none','none','none','none' ],
]

export class YiguirroSprite extends Container {
  private _time = 0
  private _baseY = 0

  constructor() {
    super()
    this._drawPixelBird()
  }

  private _drawPixelBird(): void {
    const g = new Graphics()

    for (let row = 0; row < GRID.length; row++) {
      for (let col = 0; col < (GRID[row]?.length ?? 0); col++) {
        const key = GRID[row]?.[col]
        if (!key || key === 'none' || C[key] === null) continue
        const colour = C[key] as number
        g.rect(col * PIXEL, row * PIXEL, PIXEL, PIXEL).fill({ color: colour })
      }
    }

    this.addChild(g)

    // Set pivot to visual centre of the bird
    this.pivot.set((12 * PIXEL) / 2, (13 * PIXEL) / 2)
  }

  /** Call in the scene update loop. deltaTime keeps animation frame-rate independent. */
  tick(deltaTime: number): void {
    this._time += deltaTime * 0.06
    // Gentle idle bob — sine wave up/down 2px
    this.y = this._baseY + Math.sin(this._time) * 2
    // Subtle left-right wobble
    this.rotation = Math.sin(this._time * 1.3) * 0.04
  }

  setBasePosition(x: number, y: number): void {
    this.x = x
    this._baseY = y
    this.y = y
  }

  /** Play a quick "happy bounce" when a correct answer is given. */
  celebrate(): void {
    let t = 0
    const jump = () => {
      t++
      this.y = this._baseY - Math.abs(Math.sin(t * 0.25)) * 18
      if (t < 40) requestAnimationFrame(jump)
      else this.y = this._baseY
    }
    requestAnimationFrame(jump)
  }
}
