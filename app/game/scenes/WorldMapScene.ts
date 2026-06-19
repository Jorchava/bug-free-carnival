// app/game/scenes/WorldMapScene.ts
// The world-map / province-select screen.
// Shows 7 province nodes arranged on a winding path.
// Only unlocked provinces are interactive.
// Reads progress from localStorage to determine which are unlocked.

import {
  Container, Graphics, Text,
  FederatedPointerEvent,
} from 'pixi.js'
import { BaseScene } from './BaseScene'
import { YiguirroSprite } from '../entities/YiguirroSprite'
import { PROVINCE_ORDER, PROVINCES } from '../data/words'
import type { PixiGame } from '../engine/PixiGame'
import type { ProvinceId } from '~/types/game'

// Node positions on the path (as percentage of canvas size — adapts to any resolution)
const NODE_LAYOUT: Array<{ xPct: number; yPct: number }> = [
  { xPct: 0.20, yPct: 0.75 },   // 0 San José     (start)
  { xPct: 0.36, yPct: 0.58 },   // 1 Heredia
  { xPct: 0.52, yPct: 0.68 },   // 2 Alajuela
  { xPct: 0.66, yPct: 0.50 },   // 3 Cartago
  { xPct: 0.80, yPct: 0.38 },   // 4 Guanacaste
  { xPct: 0.64, yPct: 0.28 },   // 5 Puntarenas
  { xPct: 0.82, yPct: 0.20 },   // 6 Limón
]

const NODE_R      = 28   // node circle radius
const PATH_COLOR  = 0x52b788
const LOCK_COLOR  = 0x4a4a5a

export class WorldMapScene extends BaseScene {
  private _game:     PixiGame
  private _yiguirro: YiguirroSprite
  private _nodes:    Container[] = []
  private _bg:       Graphics
  private _unlocked: Set<ProvinceId>

  constructor(game: PixiGame) {
    super()
    this._game = game
    this._bg   = new Graphics()
    this._yiguirro = new YiguirroSprite()
    this._unlocked = this._loadProgress()
  }

  async enter(_data?: Record<string, unknown>): Promise<void> {
    const { width: W, height: H } = this._game.screen

    // ── Background ──────────────────────────────────────────────
    this._drawBackground(W, H)
    this._container.addChild(this._bg)

    // ── Title ────────────────────────────────────────────────────
    const title = new Text({
      text: '¡ELIGE TU PROVINCIA!',
      style: {
        fontFamily: "'Press Start 2P', monospace",
        fontSize:   10,
        fill:       0xf9c74f,
        align:      'center',
      },
    })
    title.anchor.set(0.5, 0)
    title.position.set(W / 2, 18)
    this._container.addChild(title)

    // ── Path line between nodes ──────────────────────────────────
    const path = new Graphics()
    PROVINCE_ORDER.forEach((_, i) => {
      if (i === 0) return
      const from = NODE_LAYOUT[i - 1]!
      const to   = NODE_LAYOUT[i]!
      path
        .moveTo(from.xPct * W, from.yPct * H)
        .lineTo(to.xPct   * W, to.yPct   * H)
        .stroke({ color: PATH_COLOR, alpha: 0.35, width: 4 })
    })
    this._container.addChild(path)

    // ── Province nodes ───────────────────────────────────────────
    PROVINCE_ORDER.forEach((provinceId, i) => {
      const layout   = NODE_LAYOUT[i]!
      const province = PROVINCES[provinceId]!
      const isUnlocked = this._unlocked.has(provinceId)
      const node = this._buildNode(
        layout.xPct * W,
        layout.yPct * H,
        province.name,
        isUnlocked ? province.color : LOCK_COLOR,
        isUnlocked,
        provinceId,
        i,
      )
      this._nodes.push(node)
      this._container.addChild(node)
    })

    // ── Yiguirro on first unlocked node ─────────────────────────
    const firstIdx = PROVINCE_ORDER.findIndex((p) => this._unlocked.has(p))
    const yiguirroNode = NODE_LAYOUT[Math.max(0, firstIdx)]!
    this._yiguirro.setBasePosition(yiguirroNode.xPct * W - 30, yiguirroNode.yPct * H - 52)
    this._yiguirro.scale.set(2)
    this._container.addChild(this._yiguirro)

    // ── Subtitle hint ────────────────────────────────────────────
    const hint = new Text({
      text: 'Toca una provincia para jugar',
      style: {
        fontFamily: "'Nunito', sans-serif",
        fontWeight: '800',
        fontSize:   13,
        fill:       0xd8f3dc,
        align:      'center',
      },
    })
    hint.anchor.set(0.5, 1)
    hint.position.set(W / 2, H - 14)
    this._container.addChild(hint)
  }

  async exit(): Promise<void> {
    // Fade could go here — keeping simple for MVP
  }

  update(deltaTime: number): void {
    this._yiguirro.tick(deltaTime)
  }

  override onResize(width: number, height: number): void {
    // Rebuild on resize — simple approach for MVP
    this._container.removeChildren()
    this._nodes = []
    this._bg    = new Graphics()
    this.enter()
  }

  // ── Background ───────────────────────────────────────────────

  private _drawBackground(W: number, H: number): void {
    const g = this._bg
    g.clear()

    // Sky gradient (approximate with rectangles)
    const bands = 8
    for (let i = 0; i < bands; i++) {
      const t     = i / bands
      const color = this._lerpColor(0x0f3460, 0x1b4332, t)
      g.rect(0, (H * i) / bands, W, H / bands + 1).fill({ color })
    }

    // Mountain silhouettes — Volcán Poás & Irazú hinted
    g.moveTo(0, H * 0.55)
      .lineTo(W * 0.15, H * 0.25)
      .lineTo(W * 0.28, H * 0.45)
      .lineTo(W * 0.40, H * 0.18)
      .lineTo(W * 0.55, H * 0.42)
      .lineTo(W, H * 0.35)
      .lineTo(W, H)
      .lineTo(0, H)
      .closePath()
      .fill({ color: 0x0d3320, alpha: 0.7 })

    // Foreground forest line
    g.rect(0, H * 0.85, W, H * 0.15).fill({ color: 0x0d2818 })

    // Stars / fireflies in the sky
    for (let s = 0; s < 30; s++) {
      const sx = Math.random() * W
      const sy = Math.random() * H * 0.35
      g.circle(sx, sy, 1).fill({ color: 0xfdf7e3, alpha: 0.6 + Math.random() * 0.4 })
    }
  }

  // ── Node builder ─────────────────────────────────────────────

  private _buildNode(
    x: number,
    y: number,
    name: string,
    color: number,
    unlocked: boolean,
    provinceId: ProvinceId,
    index: number,
  ): Container {
    const node = new Container()

    // Outer glow ring (unlocked only)
    if (unlocked) {
      const glow = new Graphics()
      glow.circle(0, 0, NODE_R + 6).fill({ color, alpha: 0.25 })
      node.addChild(glow)
    }

    // Main circle
    const circle = new Graphics()
    circle.circle(0, 0, NODE_R).fill({ color })
    if (unlocked) {
      circle.circle(0, 0, NODE_R).stroke({ color: 0xfdf7e3, width: 2, alpha: 0.7 })
    }
    node.addChild(circle)

    // Province number or lock icon
    const label = new Text({
      text: unlocked ? String(index + 1) : '🔒',
      style: {
        fontFamily: "'Press Start 2P', monospace",
        fontSize:   unlocked ? 12 : 14,
        fill:       0xfdf7e3,
        align:      'center',
      },
    })
    label.anchor.set(0.5)
    node.addChild(label)

    // Province name below the node
    const nameText = new Text({
      text: name,
      style: {
        fontFamily: "'Nunito', sans-serif",
        fontWeight: '800',
        fontSize:   11,
        fill:       unlocked ? 0xd8f3dc : 0x6b6b7b,
        align:      'center',
      },
    })
    nameText.anchor.set(0.5, 0)
    nameText.position.set(0, NODE_R + 6)
    node.addChild(nameText)

    // Stars row (progress indicator)
    const stars = this._buildStars(provinceId)
    stars.position.set(0, NODE_R + 22)
    node.addChild(stars)

    node.position.set(x, y)

    // Interactivity for unlocked nodes
    if (unlocked) {
      node.eventMode = 'static'
      node.cursor    = 'pointer'

      node.on('pointerover', () => {
        circle.clear()
        circle
          .circle(0, 0, NODE_R + 3).fill({ color })
          .circle(0, 0, NODE_R + 3).stroke({ color: 0xf9c74f, width: 3 })
        node.scale.set(1.08)
      })

      node.on('pointerout', () => {
        circle.clear()
        circle
          .circle(0, 0, NODE_R).fill({ color })
          .circle(0, 0, NODE_R).stroke({ color: 0xfdf7e3, width: 2, alpha: 0.7 })
        node.scale.set(1)
      })

      node.on('pointertap', () => {
        this._onProvinceSelected(provinceId)
      })
    }

    return node
  }

  private _buildStars(provinceId: ProvinceId): Container {
    const c        = new Container()
    const progress = this._loadProvinceProgress(provinceId)
    const stars    = progress?.stars ?? 0
    for (let i = 0; i < 3; i++) {
      const s = new Text({
        text: '★',
        style: {
          fontSize: 11,
          fill:     i < stars ? 0xf9c74f : 0x4a4a5a,
        },
      })
      s.anchor.set(0.5, 0)
      s.position.set((i - 1) * 16, 0)
      c.addChild(s)
    }
    return c
  }

  // ── Navigation ────────────────────────────────────────────────

  private _onProvinceSelected(provinceId: ProvinceId): void {
    this._game.getSceneManager().goTo('level', { provinceId, levelIndex: 0 })
  }

  // ── Progress (localStorage) ───────────────────────────────────

  private _loadProgress(): Set<ProvinceId> {
    try {
      const raw = localStorage.getItem('yiguirro_progress')
      const data: Record<string, { stars: number }> = raw ? JSON.parse(raw) : {}
      // San José always unlocked; others unlock when previous has ≥1 star
      const unlocked = new Set<ProvinceId>(['san-jose'])
      PROVINCE_ORDER.forEach((id, i) => {
        if (i === 0) return
        const prevId  = PROVINCE_ORDER[i - 1]!
        const prevData = data[prevId]
        if (prevData && prevData.stars >= 1) unlocked.add(id)
      })
      return unlocked
    } catch {
      return new Set(['san-jose'])
    }
  }

  private _loadProvinceProgress(id: ProvinceId): { stars: number } | null {
    try {
      const raw  = localStorage.getItem('yiguirro_progress')
      const data = raw ? JSON.parse(raw) : {}
      return data[id] ?? null
    } catch {
      return null
    }
  }

  // ── Colour utility ────────────────────────────────────────────

  private _lerpColor(a: number, b: number, t: number): number {
    const ar = (a >> 16) & 0xff, ag = (a >> 8) & 0xff, ab = a & 0xff
    const br = (b >> 16) & 0xff, bg = (b >> 8) & 0xff, bb = b & 0xff
    const r  = Math.round(ar + (br - ar) * t)
    const g  = Math.round(ag + (bg - ag) * t)
    const bv = Math.round(ab + (bb - ab) * t)
    return (r << 16) | (g << 8) | bv
  }
}
