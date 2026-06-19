// app/game/scenes/ResultsScene.ts
// Shown after completing a level. Displays stars earned, score,
// and gives the player two paths forward: replay or return to map.

import { Container, Graphics, Text } from 'pixi.js'
import { BaseScene } from './BaseScene'
import { YiguirroSprite } from '../entities/YiguirroSprite'
import { PROVINCES, YIGUIRRO_MESSAGES } from '../data/words'
import type { PixiGame } from '../engine/PixiGame'
import type { ProvinceId } from '~/types/game'

interface ResultsSceneData {
  provinceId: ProvinceId
  score: number
  maxScore: number
  stars: 0 | 1 | 2 | 3
}

export class ResultsScene extends BaseScene {
  private _game: PixiGame
  private _yiguirro: YiguirroSprite

  constructor(game: PixiGame) {
    super()
    this._game     = game
    this._yiguirro = new YiguirroSprite()
  }

  async enter(data?: Record<string, unknown>): Promise<void> {
    const d = data as unknown as ResultsSceneData
    const { width: W, height: H } = this._game.screen

    // ── Background ──────────────────────────────────────────────
    const bg = new Graphics()
    bg.rect(0, 0, W, H).fill({ color: 0x0d2818 })
    // Radial-ish glow behind the card using layered circles
    for (let r = 320; r > 0; r -= 40) {
      bg.circle(W / 2, H * 0.38, r).fill({ color: 0x1b4332, alpha: 0.06 })
    }
    this._container.addChild(bg)

    // ── Card panel ───────────────────────────────────────────────
    const cardW = Math.min(420, W - 64)
    const cardH = 360
    const cardX = (W - cardW) / 2
    const cardY = (H - cardH) / 2

    const card = new Graphics()
    card.roundRect(cardX, cardY, cardW, cardH, 12).fill({ color: 0x1b4332 })
    card.roundRect(cardX, cardY, cardW, cardH, 12).stroke({ color: 0x52b788, width: 3 })
    this._container.addChild(card)

    // ── Title ────────────────────────────────────────────────────
    const province = PROVINCES[d?.provinceId ?? 'san-jose']
    const title = new Text({
      text: '¡NIVEL COMPLETO!',
      style: { fontFamily: "'Press Start 2P', monospace", fontSize: 14, fill: 0xf9c74f, align: 'center' },
    })
    title.anchor.set(0.5, 0)
    title.position.set(W / 2, cardY + 28)
    this._container.addChild(title)

    const subtitle = new Text({
      text: province?.name ?? '',
      style: { fontFamily: "'Nunito', sans-serif", fontWeight: '800', fontSize: 16, fill: 0xd8f3dc },
    })
    subtitle.anchor.set(0.5, 0)
    subtitle.position.set(W / 2, cardY + 62)
    this._container.addChild(subtitle)

    // ── Yiguirro celebrating ─────────────────────────────────────
    this._yiguirro.setBasePosition(W / 2, cardY + 130)
    this._yiguirro.scale.set(3)
    this._container.addChild(this._yiguirro)
    this._yiguirro.celebrate()

    // ── Stars ────────────────────────────────────────────────────
    const starsRow = new Container()
    const earned = d?.stars ?? 0
    for (let i = 0; i < 3; i++) {
      const star = new Text({
        text: '★',
        style: { fontSize: 42, fill: i < earned ? 0xf9c74f : 0x4a4a5a },
      })
      star.anchor.set(0.5)
      star.position.set((i - 1) * 56, 0)
      starsRow.addChild(star)
    }
    starsRow.position.set(W / 2, cardY + 200)
    this._container.addChild(starsRow)

    // ── Score ────────────────────────────────────────────────────
    const scoreText = new Text({
      text: `Puntaje: ${d?.score ?? 0} / ${d?.maxScore ?? 0}`,
      style: { fontFamily: "'Nunito', sans-serif", fontWeight: '700', fontSize: 14, fill: 0xd8f3dc },
    })
    scoreText.anchor.set(0.5, 0)
    scoreText.position.set(W / 2, cardY + 230)
    this._container.addChild(scoreText)

    // ── Message ──────────────────────────────────────────────────
    const msg = new Text({
      text: YIGUIRRO_MESSAGES.levelComplete,
      style: {
        fontFamily: "'Nunito', sans-serif",
        fontSize: 12,
        fill: 0xd8f3dc,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: cardW - 48,
      },
    })
    msg.anchor.set(0.5, 0)
    msg.position.set(W / 2, cardY + 256)
    this._container.addChild(msg)

    // ── Buttons ──────────────────────────────────────────────────
    const replayBtn = this._buildButton('🔁 Jugar de nuevo', 0x2d6a4f, () => {
      this._game.getSceneManager().goTo('level', { provinceId: d?.provinceId, levelIndex: 0 })
    })
    replayBtn.position.set(cardX + 24, cardY + cardH - 56)
    this._container.addChild(replayBtn)

    const mapBtn = this._buildButton('🗺️ Mapa', 0x52b788, () => {
      this._game.getSceneManager().goTo('worldMap')
    })
    mapBtn.position.set(cardX + cardW - 24 - 150, cardY + cardH - 56)
    this._container.addChild(mapBtn)
  }

  async exit(): Promise<void> {}

  update(deltaTime: number): void {
    this._yiguirro.tick(deltaTime)
  }

  private _buildButton(label: string, color: number, onTap: () => void): Container {
    const btn = new Container()
    const bg  = new Graphics()
    bg.roundRect(0, 0, 150, 42, 8).fill({ color })
    btn.addChild(bg)
    const text = new Text({
      text: label,
      style: { fontFamily: "'Nunito', sans-serif", fontWeight: '800', fontSize: 13, fill: 0xfdf7e3 },
    })
    text.anchor.set(0.5)
    text.position.set(75, 21)
    btn.addChild(text)
    btn.eventMode = 'static'
    btn.cursor    = 'pointer'
    btn.on('pointertap', onTap)
    btn.on('pointerover', () => btn.scale.set(1.04))
    btn.on('pointerout', () => btn.scale.set(1))
    return btn
  }
}
