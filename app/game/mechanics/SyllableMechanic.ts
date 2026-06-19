// app/game/mechanics/SyllableMechanic.ts
// Manages one syllable-ordering exercise inside a LevelScene.
// Responsibilities:
//   1. Layout syllable tiles (shuffled) in the tile bank
//   2. Layout empty answer slots
//   3. Wire up DragDropSystem
//   4. Check the answer when all slots are filled
//   5. Emit typed events so LevelScene can react (celebrate, try again, advance)

import { Container, Graphics, Text } from 'pixi.js'
import { LetterTile } from '../entities/LetterTile'
import { DragDropSystem, type DropSlot } from './DragDropSystem'
import type { SyllableWord } from '~/types/game'

export type MechanicEvent =
  | { type: 'correct';   word: SyllableWord; attemptsUsed: number }
  | { type: 'wrong';     word: SyllableWord; attemptsUsed: number }
  | { type: 'revealed';  word: SyllableWord }  // auto-shown after max attempts

const MAX_ATTEMPTS = 3
const TILE_W       = 90
const TILE_H       = 54
const TILE_GAP     = 14
const SLOT_W       = 90
const SLOT_H       = 54

// Fisher-Yates shuffle (pure, no mutation of source)
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export class SyllableMechanic {
  private _container:  Container
  private _stage:      Container      // root stage for DragDrop pointer events
  private _word:       SyllableWord
  private _tiles:      LetterTile[]   = []
  private _slots:      DropSlot[]     = []
  private _slotGraphics: Graphics
  private _dnd:        DragDropSystem
  private _attempts    = 0
  private _stageW:     number
  private _stageH:     number

  // External event handler — LevelScene assigns this
  onEvent: ((e: MechanicEvent) => void) | null = null

  constructor(
    container: Container,
    stage: Container,
    word: SyllableWord,
    stageWidth: number,
    stageHeight: number,
  ) {
    this._container = container
    this._stage     = stage
    this._word      = word
    this._stageW    = stageWidth
    this._stageH    = stageHeight

    this._slotGraphics = new Graphics()
    this._container.addChild(this._slotGraphics)

    this._dnd = new DragDropSystem(this._stage, {
      onDrop: this._onTileDrop.bind(this),
      onMiss: (_tile) => { /* tile auto-returns to bank — no action needed */ },
    })

    this._build()
  }

  // ── Layout ────────────────────────────────────────────────────

  private _build(): void {
    const syllables = this._word.syllables
    const shuffled  = shuffle(syllables)

    // ── Answer slots (centred, upper portion of play area) ─────
    const slotCount    = syllables.length
    const totalSlotW   = slotCount * SLOT_W + (slotCount - 1) * TILE_GAP
    const slotStartX   = (this._stageW - totalSlotW) / 2
    const slotY        = this._stageH * 0.42

    for (let i = 0; i < slotCount; i++) {
      const slot: DropSlot = {
        index:    i,
        x:        slotStartX + i * (SLOT_W + TILE_GAP),
        y:        slotY,
        width:    SLOT_W,
        height:   SLOT_H,
        visual:   this._slotGraphics,
        occupant: null,
      }
      this._slots.push(slot)
      this._dnd.registerSlot(slot)
    }
    this._dnd.drawSlots()

    // ── Tile bank (centred, lower portion of play area) ────────
    const bankY    = this._stageH * 0.70
    const totalW   = shuffled.length * TILE_W + (shuffled.length - 1) * TILE_GAP
    const bankX    = (this._stageW - totalW) / 2

    shuffled.forEach((syl, idx) => {
      const x = bankX + idx * (TILE_W + TILE_GAP)
      const tile = new LetterTile({
        text:       syl,
        index:      idx,
        x,
        y:          bankY,
        tileWidth:  TILE_W,
        tileHeight: TILE_H,
      })
      this._container.addChild(tile)
      this._tiles.push(tile)
      this._dnd.registerTile(tile)
    })
  }

  // ── Answer checking ───────────────────────────────────────────

  private _onTileDrop(_tile: LetterTile, _slotIndex: number): void {
    // Only check once ALL slots are filled
    const allFilled = this._slots.every((s) => s.occupant !== null)
    if (!allFilled) return

    this._attempts++

    const correct = this._slots.every((slot, i) => {
      const expected = this._word.syllables[i]
      return slot.occupant?.syllableText === expected
    })

    if (correct) {
      // Mark all tiles green
      this._slots.forEach((s) => s.occupant?.markCorrect())
      this.onEvent?.({ type: 'correct', word: this._word, attemptsUsed: this._attempts })
    } else {
      if (this._attempts >= MAX_ATTEMPTS) {
        // Reveal correct answer, then advance
        this._revealAnswer()
        this.onEvent?.({ type: 'revealed', word: this._word })
      } else {
        // Mark wrong tiles, shake, reset
        this._slots.forEach((s) => {
          const expected = this._word.syllables[this._slots.indexOf(s)]
          if (s.occupant?.syllableText !== expected) s.occupant?.markWrong()
        })
        setTimeout(() => {
          this._dnd.resetAll()
          this._tiles.forEach((t) => t.resetAppearance())
        }, 900)
        this.onEvent?.({ type: 'wrong', word: this._word, attemptsUsed: this._attempts })
      }
    }
  }

  private _revealAnswer(): void {
    // Place each correct syllable into its slot visually
    this._dnd.resetAll()
    const correct = this._word.syllables
    this._slots.forEach((slot, i) => {
      const tile = this._tiles.find((t) => t.syllableText === correct[i] && t.slotIndex < 0)
      if (!tile) return
      tile.x        = slot.x + (SLOT_W - tile.tileWidth)  / 2
      tile.y        = slot.y + (SLOT_H - tile.tileHeight) / 2
      tile.slotIndex = slot.index
      slot.occupant  = tile
      tile.markCorrect()
    })
  }

  // ── Scoring helper ────────────────────────────────────────────
  /** Points for this word based on number of attempts used. */
  static pointsFor(attemptsUsed: number): number {
    if (attemptsUsed === 1) return 100
    if (attemptsUsed === 2) return 60
    if (attemptsUsed === 3) return 30
    return 0
  }

  // ── Cleanup ───────────────────────────────────────────────────
  destroy(): void {
    this._dnd.destroy()
    this._slotGraphics.destroy()
    this._tiles.forEach((t) => t.destroy())
    this._tiles  = []
    this._slots  = []
  }
}
