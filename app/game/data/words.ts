// app/game/data/words.ts
// Educational word content — MVP (San José province)
// NOTE: This content is PRELIMINARY. Have a primary school teacher review
// syllabification and difficulty grading before public launch.
// Contact MEP curriculum advisors or UCR Education faculty for validation.

import type { SyllableWord, Province, ProvinceId } from '~/types/game'

// ─── Province definitions ─────────────────────────────────────

export const PROVINCES: Record<ProvinceId, Province> = {
  'san-jose': {
    id: 'san-jose',
    name: 'San José',
    color: 0x52b788,
    description: '¡La capital de Costa Rica! Aprende palabras de la naturaleza.',
    mechanic: 'syllable',
    unlockRequires: undefined,
  },
  heredia: {
    id: 'heredia',
    name: 'Heredia',
    color: 0x74c69d,
    description: '¡La Ciudad de las Flores! Forma oraciones completas.',
    mechanic: 'sentence',
    unlockRequires: 'san-jose',
  },
  alajuela: {
    id: 'alajuela',
    name: 'Alajuela',
    color: 0xc27c38,
    description: '¡Ciudad de los mangos! Escribe párrafos sobre Costa Rica.',
    mechanic: 'paragraph',
    unlockRequires: 'heredia',
  },
  cartago: {
    id: 'cartago',
    name: 'Cartago',
    color: 0xf9c74f,
    description: '¡La antigua capital! Vocabulario de historia costarricense.',
    mechanic: 'syllable',
    unlockRequires: 'alajuela',
  },
  guanacaste: {
    id: 'guanacaste',
    name: 'Guanacaste',
    color: 0xe09050,
    description: '¡La provincia del Guanacaste! El árbol nacional de Costa Rica.',
    mechanic: 'sentence',
    unlockRequires: 'cartago',
  },
  puntarenas: {
    id: 'puntarenas',
    name: 'Puntarenas',
    color: 0x0f3460,
    description: '¡El puerto del Pacífico! Palabras del mar y la pesca.',
    mechanic: 'sentence',
    unlockRequires: 'guanacaste',
  },
  limon: {
    id: 'limon',
    name: 'Limón',
    color: 0x2d6a4f,
    description: '¡El Caribe costarricense! Cultura y naturaleza del Atlántico.',
    mechanic: 'paragraph',
    unlockRequires: 'puntarenas',
  },
}

// Province unlock order (world map node sequence)
export const PROVINCE_ORDER: ProvinceId[] = [
  'san-jose',
  'heredia',
  'alajuela',
  'cartago',
  'guanacaste',
  'puntarenas',
  'limon',
]

// ─── San José — Syllable words (MVP Level 1) ──────────────────
// Difficulty: 1 (easy, 2-3 syllables) → shown first
// Difficulty: 2 (medium, 4 syllables)
// Words chosen for cultural/natural relevance to Costa Rica

export const SAN_JOSE_WORDS: SyllableWord[] = [
  // --- 2 syllables ---
  {
    id: 'sj-01',
    word: 'selva',
    syllables: ['sel', 'va'],
    hint: 'Bosque tropical lleno de plantas y animales',
    province: 'san-jose',
    category: 'nature',
  },
  {
    id: 'sj-02',
    word: 'volcán',
    syllables: ['vol', 'cán'],
    hint: 'Montaña de fuego que tiene lava en su interior',
    province: 'san-jose',
    category: 'geography',
  },
  {
    id: 'sj-03',
    word: 'tapir',
    syllables: ['ta', 'pir'],
    hint: 'Animal grande con nariz larga, el más pesado de Costa Rica',
    province: 'san-jose',
    category: 'animals',
  },
  {
    id: 'sj-04',
    word: 'bosque',
    syllables: ['bos', 'que'],
    hint: 'Lugar lleno de árboles donde viven muchos animales',
    province: 'san-jose',
    category: 'nature',
  },
  {
    id: 'sj-05',
    word: 'río',
    syllables: ['rí', 'o'],
    hint: 'Corriente de agua que corre hacia el mar',
    province: 'san-jose',
    category: 'nature',
  },
  // --- 3 syllables ---
  {
    id: 'sj-06',
    word: 'yiguirro',
    syllables: ['yi', 'guir', 'ro'],
    hint: 'El pájaro nacional de Costa Rica, de color café claro',
    province: 'san-jose',
    category: 'animals',
  },
  {
    id: 'sj-07',
    word: 'tortuga',
    syllables: ['tor', 'tu', 'ga'],
    hint: 'Animal con caparazón que vive en el mar y en ríos',
    province: 'san-jose',
    category: 'animals',
  },
  {
    id: 'sj-08',
    word: 'cascada',
    syllables: ['cas', 'ca', 'da'],
    hint: 'Agua que cae desde lo alto de una montaña o roca',
    province: 'san-jose',
    category: 'nature',
  },
  {
    id: 'sj-09',
    word: 'tucán',
    // Note: 'tu-cán' — 2 syllables, used as slightly harder 2-syl word
    syllables: ['tu', 'cán'],
    hint: 'Pájaro tropical de colores con un pico muy grande',
    province: 'san-jose',
    category: 'animals',
  },
  // --- 4 syllables ---
  {
    id: 'sj-10',
    word: 'mariposa',
    syllables: ['ma', 'ri', 'po', 'sa'],
    hint: 'Insecto con alas coloridas que vuela en el bosque',
    province: 'san-jose',
    category: 'animals',
  },
  {
    id: 'sj-11',
    word: 'cocodrilo',
    syllables: ['co', 'co', 'dri', 'lo'],
    hint: 'Reptil grande y verde que vive en ríos y manglares',
    province: 'san-jose',
    category: 'animals',
  },
  {
    id: 'sj-12',
    word: 'perezoso',
    syllables: ['pe', 're', 'zo', 'so'],
    hint: 'Animal que duerme mucho y vive colgado de los árboles',
    province: 'san-jose',
    category: 'animals',
  },
  {
    id: 'sj-13',
    word: 'guanacaste',
    syllables: ['gua', 'na', 'cas', 'te'],
    hint: 'El árbol nacional de Costa Rica, de frutos redondos',
    province: 'san-jose',
    category: 'nature',
  },
  {
    id: 'sj-14',
    word: 'murciélago',
    syllables: ['mur', 'cié', 'la', 'go'],
    hint: 'Mamífero que vuela de noche y ayuda a dispersar semillas',
    province: 'san-jose',
    category: 'animals',
  },
]

// MVP level sequence for San José: 5 words per session, ordered by difficulty
export const SAN_JOSE_LEVEL_1: string[] = ['sj-01', 'sj-02', 'sj-04', 'sj-07', 'sj-06']
export const SAN_JOSE_LEVEL_2: string[] = ['sj-03', 'sj-05', 'sj-08', 'sj-09', 'sj-10']
export const SAN_JOSE_LEVEL_3: string[] = ['sj-11', 'sj-12', 'sj-13', 'sj-14', 'sj-10']

// Helper: get word by ID
const ALL_WORDS: SyllableWord[] = [...SAN_JOSE_WORDS]

export function getWordById(id: string): SyllableWord | undefined {
  return ALL_WORDS.find((w) => w.id === id)
}

export function getWordsForLevel(wordIds: string[]): SyllableWord[] {
  return wordIds.map((id) => getWordById(id)).filter(Boolean) as SyllableWord[]
}

// ─── Yiguirro dialog messages ─────────────────────────────────
// Teacher-reviewable: update these after feedback session

export const YIGUIRRO_MESSAGES = {
  welcome:
    '¡Hola! Soy el Yiguirro, el pájaro nacional de Costa Rica. ¡Ayúdame a encontrar las sílabas correctas para salvar el bosque!',
  hint: '💡 Arrastra las sílabas al lugar correcto. ¡Tú puedes!',
  celebrate: [
    '¡Excelente! ¡Eso es! 🌿',
    '¡Muy bien! ¡Sabía que podías! 🐦',
    '¡Perfecto! ¡Eres muy inteligente! ⭐',
    '¡Qué bueno! ¡El bosque está más verde! 🌳',
    '¡Increíble! ¡Bravo! 🎉',
  ],
  encourage: [
    'Inténtalo de nuevo. ¡Casi lo tienes!',
    'No te rindas. ¡Sigue intentando!',
    '¡Casi! Piensa con calma y vuelve a intentar.',
  ],
  wrong: [
    'Hmm, no del todo. ¡Inténtalo otra vez!',
    'Ese orden no es correcto. ¡Tú puedes corregirlo!',
    'Casi. ¡Mueve las sílabas y vuelve a intentar!',
  ],
  levelComplete:
    '¡Completaste el nivel! ¡El bosque está más vivo gracias a ti! 🌿🐦',
  worldUnlocked: (province: string) =>
    `¡Desbloqueaste ${province}! ¡El Yiguirro vuela hacia allá! 🦅`,
}

// Random pick helper
export function randomMessage(messages: string[]): string {
  return messages[Math.floor(Math.random() * messages.length)]!
}
