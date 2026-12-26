// Google Fonts offered for titles and text, bundled through @fontsource so exports work offline.
// [name, title weight, weights to load, kind]
const LIST = [
  ['Poppins', 700, [400, 500, 600, 700], 'text'],
  ['Montserrat', 700, [500, 600, 700], 'text'],
  ['Raleway', 700, [500, 600, 700], 'text'],
  ['Nunito', 700, [500, 600, 700], 'text'],
  ['Oswald', 700, [500, 600, 700], 'text'],
  ['Lora', 700, [500, 600, 700], 'text'],
  ['Playfair Display', 700, [500, 600, 700], 'text'],
  ['Merriweather', 700, [400, 700], 'text'],
  ['Cinzel', 700, [600, 700], 'title'],
  ['Bebas Neue', 400, [400], 'title'],
  ['Lilita One', 400, [400], 'title'],
  ['Great Vibes', 400, [400], 'script'],
  ['Dancing Script', 700, [700], 'script'],
  ['Pacifico', 400, [400], 'script'],
]
export const TITLE_FONTS = LIST.map((f) => f[0])
export const TEXT_FONTS = LIST.filter((f) => f[3] === 'text').map((f) => f[0])
export const fontInfo = (name) => {
  const f = LIST.find((x) => x[0] === name)
  return f && { weight: f[1], script: f[3] === 'script' }
}
export const LIST_LOADS = LIST.flatMap(([n, , ws]) => ws.map((w) => `${w} 40px "${n}"`))

export const TEXT_COLORS = [
  ['White', '#ffffff'], ['Cream', '#fdf3dc'], ['Gold', '#f5c518'], ['Orange', '#ff6b3d'], ['Red', '#c62828'], ['Pink', '#d81b60'],
  ['Maroon', '#6e1e2b'], ['Purple', '#4a148c'], ['Blue', '#0d47a1'], ['Green', '#1b5e20'], ['Brown', '#4e342e'], ['Black', '#1a1a1a'],
]
