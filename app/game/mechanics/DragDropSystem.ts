// app/game/mechanics/DragDropSystem.ts
// Generic pointer-based drag-and-drop for PixiJS v8.
// Works on mouse and touch (pointer events unify both).
// Used by SyllableMechanic to move LetterTiles into answer slots.

import { Container, Graphics, FederatedPointerEvent } from 'pixi.js'
import type { LetterTile } from '../entities/LetterTile'

export interface DropSlot {
  index: number
  x: number
  y: number
  width: number
  height: number
  visual: Graphics       // the empty-slot rectangle drawn on stage
  occupant: LetterTile | null
}

export interface DragDropCallbacks {
  /** A tile was successfully dropped into a slot. */
  onDrop: (tile: LetterTile, slotIndex: number) => void
  /** A tile was released but missed every slot — returned to origin. */
  onMiss: (tile: LetterTile) => void
}

// Max pixel distance from slot centre to count as a hit
const SNAP_RADIUS = 70

export class DragDropSystem {
  private _stage: Container
  private _tiles:  LetterTile[] = []
  private _slots:  DropSlot[]   = []
  private _active: LetterTile | null = null
  private _offsetX = 0
  private _offsetY = 0
  private _callbacks: DragDropCallbacks

  constructor(stage: Container, callbacks: DragDropCallbacks) {
    this._stage     = stage
    this._callbacks = callbacks

    // Stage-level pointer listeners handle move and release globally
    this._stage.on('pointermove',      this._onMove,      this)
    this._stage.on('pointerup',        this._onRelease,   this)
    this._stage.on('pointerupoutside', this._onRelease,   this)
  }

  // ── Registration ─────────────────────────────────────────────

  registerTile(tile: LetterTile): void {
    this._tiles.push(tile)
    tile.on('pointerdown', (e: FederatedPointerEvent) => this._onPickUp(tile, e))
  }

  registerSlot(slot: DropSlot): void {
    this._slots.push(slot)
  }

  // ── Pointer handlers ─────────────────────────────────────────

  private _onPickUp(tile: LetterTile, e: FederatedPointerEvent): void {
    // If already slotted, vacate the slot
    if (tile.slotIndex >= 0) {
      const prev = this._slots[tile.slotIndex]
      if (prev) {
        prev.occupant = null
        this._setSlotVisualState(prev, 'empty')
      }
      tile.slotIndex = -1
    }

    this._active = tile
    tile.setDragging(true)

    const pos       = e.getLocalPosition(this._stage)
    this._offsetX   = pos.x - tile.x
    this._offsetY   = pos.y - tile.y

    // Bring to front of stage
    this._stage.addChild(tile)
    e.stopPropagation()
  }

  private _onMove(e: FederatedPointerEvent): void {
    if (!this._active) return
    const pos     = e.getLocalPosition(this._stage)
    this._active.x = pos.x - this._offsetX
    this._active.y = pos.y - this._offsetY
  }

  private _onRelease(_e: FederatedPointerEvent): void {
    if (!this._active) return
    const tile = this._active
    this._active = null

    // Find nearest empty slot within snap radius
    const tileCX = tile.x + tile.tileWidth  / 2
    const tileCY = tile.y + tile.tileHeight / 2

    let best: DropSlot | null = null
    let bestDist = SNAP_RADIUS

    for (const slot of this._slots) {
      if (slot.occupant !== null) continue   // already taken
      const slotCX = slot.x + slot.width  / 2
      const slotCY = slot.y + slot.height / 2
      const dist   = Math.hypot(tileCX - slotCX, tileCY - slotCY)
      if (dist < bestDist) { bestDist = dist; best = slot }
    }

    tile.setDragging(false)

    if (best) {
      // Snap tile centre to slot centre
      tile.x        = best.x + (best.width  - tile.tileWidth)  / 2
      tile.y        = best.y + (best.height - tile.tileHeight) / 2
      tile.slotIndex = best.index
      best.occupant  = tile
      this._setSlotVisualState(best, 'filled')
      this._callbacks.onDrop(tile, best.index)
    } else {
      // Return to bank position
      tile.x        = tile.originalX
      tile.y        = tile.originalY
      tile.slotIndex = -1
      this._callbacks.onMiss(tile)
    }
  }

  // ── Slot visuals ─────────────────────────────────────────────

  private _setSlotVisualState(slot: DropSlot, state: 'empty' | 'filled'): void {
    slot.visual.clear()
    const { x, y, width: w, height: h } = slot
    if (state === 'empty') {
      slot.visual
        .roundRect(x, y, w, h, 4)
        .fill({ color: 0x0d2818, alpha: 0.6 })
        .stroke({ color: 0x52b788, width: 2 })
    } else {
      slot.visual
        .roundRect(x, y, w, h, 4)
        .fill({ color: 0x1e6e42, alpha: 0.4 })
        .stroke({ color: 0x74c69d, width: 2 })
    }
  }

  /** Draw all slots in their initial empty state. */
  drawSlots(): void {
    for (const slot of this._slots) {
      this._setSlotVisualState(slot, 'empty')
    }
  }

  /** Reset a specific slot (e.g. after a wrong attempt). */
  clearSlot(index: number): void {
    const slot = this._slots[index]
    if (!slot) return
    if (slot.occupant) {
      slot.occupant.x        = slot.occupant.originalX
      slot.occupant.y        = slot.occupant.originalY
      slot.occupant.slotIndex = -1
      slot.occupant.resetAppearance()
      slot.occupant = null
    }
    this._setSlotVisualState(slot, 'empty')
  }

  /** Reset all slots and return all tiles to their original positions. */
  resetAll(): void {
    for (let i = 0; i < this._slots.length; i++) this.clearSlot(i)
  }

  // ── Cleanup ──────────────────────────────────────────────────

  destroy(): void {
    this._stage.off('pointermove',      this._onMove,    this)
    this._stage.off('pointerup',        this._onRelease, this)
    this._stage.off('pointerupoutside', this._onRelease, this)
    this._tiles  = []
    this._slots  = []
    this._active = null
  }
}
