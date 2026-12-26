import { FONT_LOADS } from '../brand.js'

// Templates draw text on a canvas, which does not wait for web fonts. Wait once, then draw.
let p
export const fontsReady = () =>
  (p ||= Promise.all(FONT_LOADS.map((f) => document.fonts.load(f, 'AaஅஆÉé').catch(() => null))).then(() => document.fonts.ready))
