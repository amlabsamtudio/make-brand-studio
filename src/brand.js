// The studio's own identity (not the user's brand kit, which lives in src/studio/brandkit.js).
export const BRAND = {
  name: 'Make Brand',
  studio: 'Make Brand Studio',
  tagline: 'Your moments, beautifully branded.',
  watermark: '',
  storeKey: 'make-brand-v1',
  fileApp: 'make-brand',
  // The IndexedDB store holding uploaded media. Renaming it orphans anything already uploaded.
  assetDb: 'make-brand-studio',
}

import { LIST_LOADS } from './studio/fontList.js'

// Tamil is bundled (Noto Sans Tamil) so captions render the same on every device; other Indic
// scripts use the system font when one exists.
const INDIC = '"Noto Sans Tamil","Noto Sans Malayalam","Noto Sans Telugu","Noto Sans Kannada","Noto Sans Devanagari"'
const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji"'
export const FONTS = {
  script: `"Great Vibes", ${INDIC}, cursive`,
  serif: `"Cinzel", ${INDIC}, Georgia, serif`,
  display: `"Bebas Neue", ${INDIC}, Impact, sans-serif`,
  body: `"Poppins", ${INDIC}, system-ui, sans-serif`,
  fun: `"Lilita One", "Poppins", ${INDIC}, sans-serif`,
  emoji: `${EMOJI}, system-ui, sans-serif`,
}

// Canvas text only uses a web font once it has been loaded.
export const FONT_LOADS = [
  ...LIST_LOADS,
  '400 64px "Great Vibes"',
  '600 40px "Cinzel"',
  '700 40px "Cinzel"',
  '400 64px "Bebas Neue"',
  '400 30px "Poppins"',
  '500 30px "Poppins"',
  '600 30px "Poppins"',
  '700 30px "Poppins"',
  '400 64px "Lilita One"',
  '400 30px "Noto Sans Tamil"',
  '700 30px "Noto Sans Tamil"',
]
