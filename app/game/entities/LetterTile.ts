// app/game/entities/LetterTile.ts
// A draggable tile displaying one syllable or word.
// Drawn entirely with PIXI.Graphics (no external sprites needed for MVP).
// 8-bit / pixel-art aesthetic using chunky colours and no anti-aliasing.

import { Container, Graphics, Text } from 'pixi.js'

export interface TileOptions {
  text: string
  index: number
  x: number
  y: number
  tileWidth?: number
  tileHeight?: number
  fontSize?: number
}

// Colour palette (mirrors SCSS tokens for consistency)
const COLORS = {
  default: 0x2d6a4f,
  hover:   0x52b788,
  drag:    0x74c69d,
  correct: 0x1e6e42,
  wrong:   0x9b2226,
  shadow:  0x000000,
}

export class LetterTile extends Container {
  private _bg: Graphics
  private _label: Text

  private _tileW: number
  private _tileH: number
  private _syllableText: string
  private _index: number

  /** Pixel position before dragging began — used to snap back on miss. */
  originalX = 0
  originalY = 0

  /** Which answer slot this tile is currently snapped to (-1 = none). */
  slotIndex = -1

  isDragging = false

  constructor(opts: TileOptions) {
    super()

    this._syllableText = opts.text
    this._index        = opts.index
    this._tileW        = opts.tileWidth  ?? 88
    this._tileH        = opts.tileHeight ?? 52
    this.originalX     = opts.x
    this.originalY     = opts.y

    // ── Background ──────────────────────────────────────────
    this._bg = new Graphics()
    this._drawBg(COLORS.default)
    this.addChild(this._bg)

    // ── Syllable label ──────────────────────────────────────
    this._label = new Text({
      text: opts.text,
      style: {
        fontFamily: "'Press Start 2P', monospace",
        fontSize:   opts.fontSize ?? 13,
        fill:       0xfdf7e3,
        align:      'center',
        wordWrap:   true,
        wordWrapWidth: this._tileW - 12,
      },
    })
    this._label.anchor.set(0.5)
    this._label.position.set(this._tileW / 2, this._tileH / 2)
    this.addChild(this._label)

    this.position.set(opts.x, opts.y)
    this._makeInteractive()
  }

  // ── Drawing ──────────────────────────────────────────────────
  private _drawBg(fillColor: number, outlineColor?: number): void {
    const g  = this._bg
    const w  = this._tileW
    const h  = this._tileH
    const r  = 4   // pixel-art corner radius

    g.clear()

    // Drop shadow (shifted 3px right+down)
    g.roundRect(3, 3, w, h, r).fill({ color: COLORS.shadow, alpha: 0.45 })

    // Main tile body
    g.roundRect(0, 0, w, h, r).fill({ color: fillColor })

    // Top highlight strip (gives a "raised" look)
    g.roundRect(3, 2, w - 6, 5, 1).fill({ color: 0xffffff, alpha: 0.18 })

    // Optional outline
    if (outlineColor !== undefined) {
      g.roundRect(0, 0, w, h, r).stroke({ color: outlineColor, width: 2.5 })
    }
  }

  // ── Interactivity ────────────────────────────────────────────
  private _makeInteractive(): void {
    this.eventMode = 'static'
    this.cursor    = 'grab'

    this.on('pointerover', () => {
      if (!this.isDragging) {
        this._drawBg(COLORS.hover)
        this.scale.set(1.06)
      }
    })

    this.on('pointerout', () => {
      if (!this.isDragging) {
        this._drawBg(COLORS.default)
        this.scale.set(1)
      }
    })
  }

  // ── Public state changes ─────────────────────────────────────
  setDragging(active: boolean): void {
    this.isDragging = active
    this.cursor = active ? 'grabbing' : 'grab'
    if (active) {
      this._drawBg(COLORS.drag)
      this.scale.set(1.12)
      this.alpha = 0.9
    } else {
      this._drawBg(COLORS.default)
      this.scale.set(1)
      this.alpha = 1
    }
  }

  markCorrect(): void {
    this._drawBg(COLORS.correct, 0x52b788)
    this.eventMode = 'none'
    this.cursor    = 'default'
    this.scale.set(1)
  }

  markWrong(): void {
    this._drawBg(COLORS.wrong)
    // Brief shake animation via ticker
    let elapsed = 0
    const shakeHandler = () => {
      elapsed++
      this.x = this.originalX + Math.sin(elapsed * 1.2) * 6
      if (elapsed > 18) {
        this.x = this.originalX
        this._drawBg(COLORS.default)
      }
    }
    // Attach one-shot animation (caller should ensure ticker access or use a tween)
    // For simplicity, we use a manual loop via requestAnimationFrame
    const rafLoop = () => {
      shakeHandler()
      if (elapsed <= 18) requestAnimationFrame(rafLoop)
    }
    requestAnimationFrame(rafLoop)
  }

  resetAppearance(): void {
    this._drawBg(COLORS.default)
    this.scale.set(1)
    this.alpha = 1
  }

  // ── Accessors ────────────────────────────────────────────────
  get syllableText(): string { return this._syllableText }
  get tileIndex():    number { return this._index }
  get tileWidth():    number { return this._tileW }
  get tileHeight():   number { return this._tileH }
}
