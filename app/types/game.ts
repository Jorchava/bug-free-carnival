// app/types/game.ts
// Central type definitions for El Yiguirro Escribe

// ─── Content types ────────────────────────────────────────────

export interface SyllableWord {
  id: string
  word: string
  syllables: string[]       // e.g. ['ma','ri','po','sa']
  hint: string              // shown to player before dragging
  province: ProvinceId
  category: WordCategory
}

export interface GameSentence {
  id: string
  words: string[]           // correct ordered words
  shuffledWords: string[]   // pre-shuffled for display
  hint: string
  province: ProvinceId
  difficulty: 1 | 2 | 3
}

export type WordCategory =
  | 'nature'
  | 'geography'
  | 'culture'
  | 'animals'
  | 'food'

// ─── Province / World ─────────────────────────────────────────

export type ProvinceId =
  | 'san-jose'
  | 'alajuela'
  | 'cartago'
  | 'heredia'
  | 'guanacaste'
  | 'puntarenas'
  | 'limon'

export interface Province {
  id: ProvinceId
  name: string              // display name
  color: number             // PixiJS hex color
  description: string       // short description for kids
  mechanic: LevelMechanic
  unlockRequires?: ProvinceId  // which province must be completed first
}

export type LevelMechanic = 'syllable' | 'sentence' | 'paragraph'

// ─── Level / Progress ─────────────────────────────────────────

export interface LevelConfig {
  id: string
  provinceId: ProvinceId
  levelNumber: number
  mechanic: LevelMechanic
  wordsOrSentences: string[]  // IDs of content items
  starThresholds: [number, number, number]  // % score for 1, 2, 3 stars
}

export interface LevelResult {
  levelId: string
  stars: 0 | 1 | 2 | 3
  score: number
  maxScore: number
  completedAt: number       // Date.now()
}

// ─── Game state ───────────────────────────────────────────────

export type GameScreen = 'home' | 'worldMap' | 'level' | 'results'

export type SceneKey = 'worldMap' | 'level' | 'results'

export interface GameState {
  isReady: boolean
  currentScreen: GameScreen
  currentProvinceId: ProvinceId | null
  currentLevelIndex: number
  score: number
  lives: number
  attempts: number          // per-item attempt counter
}

// ─── Drag & Drop ──────────────────────────────────────────────

export interface TileData {
  id: string
  text: string
  originalIndex: number
}

export interface DropSlotData {
  index: number
  expectedText: string | null  // null = any tile accepted (sentence mode)
}

// ─── Events (custom Pixi scene events) ───────────────────────

export interface SceneNavigateEvent {
  to: SceneKey
  data?: Record<string, unknown>
}

export interface LevelCompleteEvent {
  result: LevelResult
}

// ─── Yiguirro dialog ─────────────────────────────────────────

export interface DialogMessage {
  text: string
  type: 'hint' | 'celebrate' | 'encourage' | 'wrong' | 'info'
  duration?: number         // ms to auto-dismiss; undefined = manual
}
