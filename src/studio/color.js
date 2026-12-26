// Colour helpers. Everything takes #rrggbb (or #rgb) and never concatenates alpha onto strings.
export const isHex = (c) => typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)
export const hexOr = (c, d) => (isHex(c) ? c : d)

export const rgbOf = (c) => {
  let h = hexOr(c, '#000000').slice(1)
  if (h.length === 3) h = [...h].map((x) => x + x).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}

export const rgba = (c, a = 1) => {
  const [r, g, b] = rgbOf(c)
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`
}

export const mix = (a, b, k) => {
  const A = rgbOf(a)
  const B = rgbOf(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')
}

// Relative luminance, 0 (black) to 1 (white).
export const lum = (c) => {
  const [r, g, b] = rgbOf(c).map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Readable text colour on top of `c`.
export const onColor = (c) => (lum(c) > 0.45 ? '#1b1b22' : '#ffffff')
