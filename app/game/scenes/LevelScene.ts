// app/game/scenes/LevelScene.ts
// The active gameplay scene for syllable-mechanic levels.
// Flow: load word list for province → run SyllableMechanic per word →
// accumulate score → on last word, go to ResultsScene.

import { Container, Graphics, Text } from 'pixi.js'
import { BaseScene } from './BaseScene'
import { YiguirroSprite } from '../entities/YiguirroSprite'
import { SyllableMechanic, type MechanicEvent } from '../mechanics/SyllableMechanic'
import {
  PROVINCES,
  SAN_JOSE_LEVEL_1,
  getWordsForLevel,
  YIGUIRRO_MESSAGES,
  randomMessage,
} from '../data/words'
import type { PixiGame } from '../engine/PixiGame'
import type { ProvinceId, SyllableWord } from '~/types/game'

interface LevelSceneData {
  provinceId: ProvinceId
  levelIndex: number
}

export class LevelScene extends BaseScene {
  private _game:      PixiGame
  private _yiguirro:  YiguirroSprite
  private _mechanic:  SyllableMechanic | null = null
  private _dialogBox: Container
  private _dialogText: Text
  private _hudText:   Text
  private _progressText: Text
  private _bg:        Graphics

  private _provinceId: ProvinceId = 'san-jose'
  private _words:      SyllableWord[] = []
  private _wordIndex   = 0
  private _score       = 0
  private _stars: { earned: number; total: number } = { earned: 0, total: 0 }

  constructor(game: PixiGame) {
    super()
    this._game       = game
    this._yiguirro   = new YiguirroSprite()
    this._bg         = new Graphics()
    this._dialogBox  = new Container()
    this._dialogText = new Text({ text: '', style: { fontFamily: "'Nunito', sans-serif", fontSize: 14, fill: 0x0d2818, wordWrap: true, wordWrapWidth: 380 } })
    this._hudText     = new Text({ text: '', style: { fontFamily: "'Press Start 2P', monospace", fontSize: 11, fill: 0xf9c74f } })
    this._progressText = new Text({ text: '', style: { fontFamily: "'Nunito', sans-serif", fontWeight: '800', fontSize: 12, fill: 0xd8f3dc } })
  }

  async enter(data?: Record<string, unknown>): Promise<void> {
    const sceneData = data as unknown as LevelSceneData
    this._provinceId = sceneData?.provinceId ?? 'san-jose'

    // MVP: only San José has real content; others reuse it as a content stub
    const wordIds = SAN_JOSE_LEVEL_1
    this._words   = getWordsForLevel(wordIds)
    this._wordIndex = 0
    this._score      = 0
    this._stars       = { earned: 0, total: this._words.length }

    const { width: W, height: H } = this._game.screen

    this._drawBackground(W, H)
    this._container.addChild(this._bg)

    // ── Top HUD bar ──────────────────────────────────────────────
    const hudBar = new Graphics()
    hudBar.rect(0, 0, W, 52).fill({ color: 0x0d2818, alpha: 0.85 })
    this._container.addChild(hudBar)

    this._hudText.text = `★ ${this._score}`
    this._hudText.position.set(16, 16)
    this._container.addChild(this._hudText)

    const province = PROVINCES[this._provinceId]
    const titleText = new Text({
      text: province?.name.toUpperCase() ?? '',
      style: { fontFamily: "'Press Start 2P', monospace", fontSize: 11, fill: 0xfdf7e3 },
    })
    titleText.anchor.set(0.5, 0)
    titleText.position.set(W / 2, 16)
    this._container.addChild(titleText)

    this._progressText.position.set(0, 16)
    this._updateProgressText(W)
    this._container.addChild(this._progressText)

    // Back button
    const backBtn = this._buildBackButton()
    this._container.addChild(backBtn)

    // ── Yiguirro ─────────────────────────────────────────────────
    this._yiguirro.setBasePosition(W - 70, 110)
    this._yiguirro.scale.set(2.2)
    this._container.addChild(this._yiguirro)

    // ── Dialog box (hint bubble) ────────────────────────────────
    this._buildDialogBox(W)
    this._container.addChild(this._dialogBox)

    // ── Start first word ─────────────────────────────────────────
    this._loadCurrentWord()
  }

  async exit(): Promise<void> {
    this._mechanic?.destroy()
  }

  update(deltaTime: number): void {
    this._yiguirro.tick(deltaTime)
  }

  override onResize(_width: number, _height: number): void {
    // MVP: scene rebuilds fully on next enter(); live resize mid-level is a
    // known simplification documented in docs/architecture.md.
  }

  // ── Word flow ─────────────────────────────────────────────────

  private _loadCurrentWord(): void {
    const word = this._words[this._wordIndex]
    if (!word) {
      this._goToResults()
      return
    }

    this._mechanic?.destroy()

    const exerciseLayer = new Container()
    this._container.addChild(exerciseLayer)

    const { width: W, height: H } = this._game.screen
    this._mechanic = new SyllableMechanic(
      exerciseLayer,
      this._game.stage,
      word,
      W,
      H,
    )
    this._mechanic.onEvent = (e) => this._onMechanicEvent(e, exerciseLayer)

    this._showDialog(`💡 ${word.hint}`, false)
  }

  private _onMechanicEvent(e: MechanicEvent, exerciseLayer: Container): void {
    if (e.type === 'correct') {
      const pts = SyllableMechanic.pointsFor(e.attemptsUsed)
      this._score += pts
      this._hudText.text = `★ ${this._score}`
      this._yiguirro.celebrate()
      this._showDialog(randomMessage(YIGUIRRO_MESSAGES.celebrate), true)

      if (e.attemptsUsed === 1) this._stars.earned += 1

      setTimeout(() => {
        exerciseLayer.destroy({ children: true })
        this._wordIndex++
        this._updateProgressText(this._game.screen.width)
        this._loadCurrentWord()
      }, 1400)
    } else if (e.type === 'wrong') {
      this._showDialog(randomMessage(YIGUIRRO_MESSAGES.wrong), false)
    } else if (e.type === 'revealed') {
      this._showDialog(`Así se escribe: "${e.word.word}"`, false)
      setTimeout(() => {
        exerciseLayer.destroy({ children: true })
        this._wordIndex++
        this._updateProgressText(this._game.screen.width)
        this._loadCurrentWord()
      }, 1800)
    }
  }

  private _goToResults(): void {
    const pct = this._stars.total > 0 ? this._stars.earned / this._stars.total : 0
    let stars: 0 | 1 | 2 | 3 = 0
    if (pct >= 0.9) stars = 3
    else if (pct >= 0.6) stars = 2
    else if (pct > 0) stars = 1

    // Persist progress
    this._saveProgress(stars)

    this._game.getSceneManager().goTo('results', {
      provinceId: this._provinceId,
      score: this._score,
      stars,
      maxScore: this._words.length * 100,
    })
  }

  private _saveProgress(stars: 0 | 1 | 2 | 3): void {
    try {
      const raw  = localStorage.getItem('yiguirro_progress')
      const data = raw ? JSON.parse(raw) : {}
      const existing = data[this._provinceId]?.stars ?? 0
      data[this._provinceId] = { stars: Math.max(existing, stars), lastScore: this._score }
      localStorage.setItem('yiguirro_progress', JSON.stringify(data))
    } catch {
      // localStorage unavailable (private browsing) — fail silently, non-critical
    }
  }

  // ── UI builders ──────────────────────────────────────────────

  private _updateProgressText(W: number): void {
    this._progressText.text = `Palabra ${Math.min(this._wordIndex + 1, this._words.length)} / ${this._words.length}`
    this._progressText.anchor.set(0.5, 0)
    this._progressText.position.set(W / 2, 34)
  }

  private _buildDialogBox(W: number): void {
    const boxW = Math.min(420, W - 100)
    const boxH = 64
    const bg = new Graphics()
    bg.roundRect(0, 0, boxW, boxH, 10).fill({ color: 0xfdf7e3 })
    bg.moveTo(boxW - 40, boxH).lineTo(boxW - 24, boxH + 14).lineTo(boxW - 12, boxH).fill({ color: 0xfdf7e3 })
    this._dialogBox.addChild(bg)

    this._dialogText.style.wordWrapWidth = boxW - 24
    this._dialogText.position.set(12, 10)
    this._dialogBox.addChild(this._dialogText)

    this._dialogBox.position.set(W - boxW - 24, 70)
  }

  private _showDialog(text: string, _celebrate: boolean): void {
    this._dialogText.text = text
  }

  private _buildBackButton(): Container {
    const btn = new Container()
    const bg  = new Graphics()
    bg.roundRect(0, 0, 70, 30, 6).fill({ color: 0x2d6a4f })
    btn.addChild(bg)
    const label = new Text({ text: '← Mapa', style: { fontFamily: "'Nunito', sans-serif", fontWeight: '800', fontSize: 12, fill: 0xfdf7e3 } })
    label.anchor.set(0.5)
    label.position.set(35, 15)
    btn.addChild(label)
    btn.position.set(12, this._game.screen.height - 42)
    btn.eventMode = 'static'
    btn.cursor    = 'pointer'
    btn.on('pointertap', () => this._game.getSceneManager().goTo('worldMap'))
    return btn
  }

  private _drawBackground(W: number, H: number): void {
    const g = this._bg
    g.clear()
    g.rect(0, 0, W, H).fill({ color: 0x14301f })
    // Subtle vertical gradient bands for depth
    for (let i = 0; i < 6; i++) {
      g.rect(0, (H * i) / 6, W, H / 6 + 1).fill({ color: 0x0d2818, alpha: i * 0.03 })
    }
  }
}
