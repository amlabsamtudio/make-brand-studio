import { FONTS } from '../brand.js'
import { clamp, easeOut, easeBack, text, cover } from '../lib/draw.js'
import { rgba, mix, lum } from './color.js'
import { themeOf, paletteOf } from './themes.js'
import { drawDecor } from './decor.js'
import { artFor } from './art.js'
import { wrappedScene } from './wrapped.js'
import { recapScene, outroScene } from './recap.js'
import { TITLE_FONTS, TEXT_FONTS, fontInfo } from './fontList.js'
import { drawIcon, activePlatforms } from './icons.js'
import { formatOf } from './formats.js'
import { logoOn, logoBox } from './brandkit.js'
import { MUSIC_OPTIONS, musicId } from './music.js'

// The engine behind every template. A video is a list of segments laid end to end:
//   [title] [photo 1] [photo 2] … [end credits] [follow us]
// Each segment fades its content in and out over the theme's background, which runs continuously
// (with its animated decorations) underneath. drawFrame() is pure in its arguments: no clocks, no
// Math.random, so the preview, the MP4 export, the carousel and the cover all draw the same frame.

export const PHOTO_STYLES = ['Framed', 'Full screen', 'Polaroid']
const FADE = 0.35
const THEME_MUSIC = { cheerful: 'Cheerful', bells: 'Festive Bells', celebration: 'Celebration', calm: 'Calm Piano', inspiring: 'Inspiring', energy: 'Sports Energy' }
const num = (v, d, lo, hi) => (Number.isFinite(+v) && v !== '' && v !== null ? Math.min(hi, Math.max(lo, +v)) : d)

// ---------------------------------------------------------------- data

export const BG_FITS = ['Fill (crop)', 'Fit whole image']
export const BG_TEXT = ['Auto', 'Light text', 'Dark text']
export const PIECE_LAYERS = ['In front', 'Behind photos & text']
export const PIECE_SHOW = ['All slides', 'Title only', 'Photos only', 'Ending only', 'Title & ending']
export const PIECE_ANIMS = ['None', 'Float', 'Sway', 'Pulse', 'Spin', 'Twinkle']
export const newPiece = () => ({ image: '', emoji: '✨', x: 0.5, y: 0.5, size: 0.18, rot: 0, opacity: 1, flip: false, layer: PIECE_LAYERS[0], show: PIECE_SHOW[0], anim: PIECE_ANIMS[0] })
export const PIECE_FIELDS = [
  { key: 'image', label: 'Picture (transparent PNG works best)', type: 'image' },
  { key: 'emoji', label: 'Or an emoji (used when there is no picture)', type: 'text' },
  { key: 'size', label: 'Size', type: 'range', min: 0.03, max: 1, step: 0.01 },
  { key: 'x', label: 'Left ↔ right', type: 'range', min: 0, max: 1, step: 0.005 },
  { key: 'y', label: 'Top ↕ bottom', type: 'range', min: 0, max: 1, step: 0.005 },
  { key: 'rot', label: 'Rotation (degrees)', type: 'number', min: -180, max: 180, step: 5 },
  { key: 'opacity', label: 'Opacity', type: 'range', min: 0.1, max: 1, step: 0.05 },
  { key: 'flip', label: 'Mirror (flip left ↔ right)', type: 'checkbox' },
  { key: 'layer', label: 'Layer', type: 'select', options: PIECE_LAYERS },
  { key: 'show', label: 'Show on', type: 'select', options: PIECE_SHOW },
  { key: 'anim', label: 'Animation', type: 'select', options: PIECE_ANIMS },
]

// The template's look, as opposed to the day's content: what a shared template design carries.
export const DESIGN_KEYS = ['bgImage', 'bgFit', 'bgDim', 'bgText', 'decor', 'emoji', 'emblemImage', 'pieces', 'textColor', 'titleFontName', 'textFontName', 'photoStyle', 'music', 'audio', 'musicVol', 'musicStart', 'musicLoop', 'titleSec', 'photoSec', 'endSec']

export function defaultsFor(themeKey) {
  const th = themeOf(themeKey)
  return {
    kicker: '',
    title: '',
    subtitle: '',
    date: '',
    photos: [],
    captions: '',
    photoStyle: 'Framed',
    showCredits: true,
    creditsTitle: 'Thank you',
    credits: '',
    showFollow: true,
    followTitle: 'Follow us for more',
    cta: 'Like · Share · Follow',
    emoji: '',
    decor: true,
    titleSec: 3,
    photoSec: 2.5,
    endSec: 3,
    music: THEME_MUSIC[th.music] || 'Cheerful',
    audio: '',
    musicVol: 0.7,
    musicStart: 0,
    musicLoop: true,
    bgImage: '',
    bgFit: 'Fill (crop)',
    bgDim: 0.25,
    bgText: 'Auto',
    emblemImage: '',
    pieces: [],
    textColor: '',
    rollSec: 0,
    blackSec: 0,
    outro: '',
    titleFontName: '',
    textFontName: '',
    ...th.text,
    ...artFor(themeKey),
    ...th.settings,
  }
}

export const FIELDS = [
  { group: 'Title', key: 'kicker', label: 'Small heading (e.g. Daily Diary)', type: 'text' },
  { group: 'Title', key: 'title', label: 'Title', type: 'text' },
  { group: 'Title', key: 'subtitle', label: 'Subtitle', type: 'textarea' },
  { group: 'Title', key: 'date', label: 'Date or class line (optional)', type: 'text' },
  { group: 'Photos', key: 'photos', label: 'Photos (select several at once)', type: 'images' },
  { group: 'Photos', key: 'captions', label: 'Captions: one line per photo, in the same order', type: 'textarea' },
  { group: 'Photos', key: 'photoStyle', label: 'Photo style', type: 'select', options: PHOTO_STYLES },
  { group: 'End credits', key: 'showCredits', label: 'Show end credits', type: 'checkbox' },
  { group: 'End credits', key: 'creditsTitle', label: 'Heading', type: 'text' },
  { group: 'End credits', key: 'credits', label: 'Credits: one line each', type: 'textarea' },
  { group: 'Follow us', key: 'showFollow', label: 'Show the Follow us card', type: 'checkbox' },
  { group: 'Follow us', key: 'followTitle', label: 'Heading', type: 'text' },
  { group: 'Follow us', key: 'cta', label: 'Call to action', type: 'text' },
  { group: 'Music', key: 'music', label: 'Music track', type: 'select', options: MUSIC_OPTIONS },
  { group: 'Music', key: 'audio', label: 'Your music file (used when the track is "My upload")', type: 'audio' },
  { group: 'Music', key: 'musicVol', label: 'Volume', type: 'range', min: 0, max: 1, step: 0.05 },
  { group: 'Music', key: 'musicStart', label: 'Start the music from (seconds into the track)', type: 'number', min: 0, max: 600, step: 1 },
  { group: 'Music', key: 'musicLoop', label: 'Loop the music if the video is longer', type: 'checkbox' },
  { group: 'Background', key: 'bgImage', label: 'Your own background image (empty = theme background)', type: 'image' },
  { group: 'Background', key: 'bgFit', label: 'Background fit', type: 'select', options: BG_FITS },
  { group: 'Background', key: 'bgDim', label: 'Darken the background (keeps text readable)', type: 'range', min: 0, max: 0.8, step: 0.05 },
  { group: 'Background', key: 'bgText', label: 'Text colour on your background', type: 'select', options: BG_TEXT },
  { group: 'Background', key: 'decor', label: 'Theme animations (snow, diyas, confetti…)', type: 'checkbox' },
  { group: 'Background', key: 'emblemImage', label: 'Emblem picture in the centre of the title (optional)', type: 'image' },
  { group: 'Text style', key: 'textColor', label: 'Text colour', type: 'swatches' },
  { group: 'Text style', key: 'titleFontName', label: 'Title font', type: 'font', options: TITLE_FONTS },
  { group: 'Text style', key: 'textFontName', label: 'Text font', type: 'font', options: TEXT_FONTS },
  { group: 'Scrolling credits', key: 'credits', label: 'One line each. "# Heading", "Role: Name", or --- for a divider', type: 'textarea', recap: true },
  { group: 'Scrolling credits', key: 'rollSec', label: 'Scroll time (seconds): higher is slower', type: 'number', min: 10, max: 90, step: 5, recap: true },
  { group: 'Ending', key: 'blackSec', label: 'Black screen (seconds)', type: 'number', min: 0, max: 5, step: 0.5, recap: true },
  { group: 'Ending', key: 'outro', label: 'Closing message', type: 'textarea', recap: true },
  { group: 'My pieces', key: 'pieces', label: 'Your own items on top of the template. Drag them on the preview; drag the corner dot to resize, the top dot to rotate.', type: 'list', itemLabel: 'Piece', newItem: newPiece(), noAdd: true, fields: PIECE_FIELDS },
  { group: 'Look & timing', key: 'titleSec', label: 'Title card (seconds)', type: 'number', min: 1.5, max: 10, step: 0.5 },
  { group: 'Look & timing', key: 'photoSec', label: 'Each photo (seconds)', type: 'number', min: 0.5, max: 10, step: 0.5 },
  { group: 'Look & timing', key: 'endSec', label: 'Credits and Follow us (seconds each)', type: 'number', min: 1.5, max: 10, step: 0.5 },
]

// Saved data merged over fresh defaults; values of the wrong type are dropped.
export function normalizeData(base, saved) {
  const out = { ...base }
  if (!saved || typeof saved !== 'object') return out
  for (const k of Object.keys(base)) {
    const v = saved[k]
    if (v === undefined || typeof v !== typeof base[k] || Array.isArray(v) !== Array.isArray(base[k])) continue
    if (k === 'pieces') out[k] = v.filter((x) => x && typeof x === 'object' && !Array.isArray(x)).map(normalizePiece)
    else out[k] = Array.isArray(v) ? v.filter((x) => typeof x === 'string') : v
  }
  return out
}

export function normalizePiece(p) {
  const base = newPiece()
  const out = { ...base }
  for (const k of Object.keys(base)) if (p[k] !== undefined && typeof p[k] === typeof base[k]) out[k] = p[k]
  out.x = num(out.x, 0.5, -0.2, 1.2)
  out.y = num(out.y, 0.5, -0.2, 1.2)
  out.size = num(out.size, 0.18, 0.02, 1.5)
  out.opacity = num(out.opacity, 1, 0, 1)
  out.rot = num(out.rot, 0, -360, 360)
  if (!PIECE_LAYERS.includes(out.layer)) out.layer = base.layer
  if (!PIECE_SHOW.includes(out.show)) out.show = base.show
  if (!PIECE_ANIMS.includes(out.anim)) out.anim = base.anim
  return out
}

// Every asset id a set of fields refers to.
export function collectIds(fields, obj, ids = new Set()) {
  for (const f of fields) {
    const v = obj?.[f.key]
    if (['image', 'video', 'audio'].includes(f.type) && v) ids.add(v)
    else if (f.type === 'images' && Array.isArray(v)) v.forEach((x) => x && ids.add(x))
    else if (f.type === 'list' && Array.isArray(v)) v.forEach((item) => collectIds(f.fields, item, ids))
  }
  return ids
}

export const photosOf = (d) => (Array.isArray(d.photos) ? d.photos.filter(Boolean) : [])
export const captionsOf = (d) => String(d.captions || '').split('\n').map((s) => s.trim())
export const creditLines = (d) => String(d.credits || '').split('\n').map((s) => s.trim()).filter(Boolean)

// ---------------------------------------------------------------- timeline

export function timeline(d) {
  const segs = []
  let t = 0
  const push = (kind, dur, i = 0) => {
    segs.push({ kind, start: t, dur, i })
    t += dur
  }
  push('title', num(d.titleSec, 3, 1.5, 10))
  const n = Math.max(1, photosOf(d).length) // with no photos, one placeholder slide shows the layout
  const each = num(d.photoSec, 2.5, 0.5, 10)
  // With scrolling credits, photos repeat until the roll has had time to be read.
  const slides = d.rollSec ? Math.max(n, Math.ceil(num(d.rollSec, 35, 10, 90) / each)) : n
  for (let i = 0; i < slides; i++) push('photo', each, i)
  if (d.showCredits && creditLines(d).length) push('credits', num(d.endSec, 3, 1.5, 10))
  if (d.blackSec > 0) push('black', num(d.blackSec, 2, 0.5, 5))
  if (String(d.outro || '').trim()) push('outro', 3)
  if (d.showFollow) push('follow', num(d.endSec, 3, 1.5, 10))
  return { segs, total: t }
}

export function segAt(tl, t) {
  const s = tl.segs
  for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].start) return s[i]
  return s[0]
}

// The time of a settled frame of each segment (carousel slides, cover).
export const settledTime = (seg) => seg.start + Math.max(seg.dur * 0.5, seg.dur - FADE - 0.05)

export function audioPlan(tpl, d, total) {
  const id = musicId(d)
  if (!id) return []
  return [{ id, start: 0, dur: total, loop: d.musicLoop !== false, gain: num(d.musicVol, 0.7, 0, 1), fadeOut: Math.min(1.5, total / 4), offset: num(d.musicStart, 0, 0, 600), music: true }]
}

// ---------------------------------------------------------------- text helpers

function wrap(ctx, str, font, maxW) {
  ctx.save()
  ctx.font = font
  const lines = []
  for (const para of String(str || '').split('\n')) {
    let line = ''
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const tryLine = line ? line + ' ' + w : w
      if (line && ctx.measureText(tryLine).width > maxW) {
        lines.push(line)
        line = w
      } else line = tryLine
    }
    if (line) lines.push(line)
  }
  ctx.restore()
  return lines
}

// Largest size (down to min) at which the text fits in maxLines lines of maxW.
function fit(ctx, str, mk, maxW, maxLines, size, min) {
  let s = size
  let lines = wrap(ctx, str, mk(s), maxW)
  const tooWide = () => {
    ctx.save()
    ctx.font = mk(s)
    const r = lines.some((l) => ctx.measureText(l).width > maxW)
    ctx.restore()
    return r
  }
  while (s > min && (lines.length > maxLines || tooWide())) {
    s = Math.max(min, s - Math.max(2, Math.round(s * 0.06)))
    lines = wrap(ctx, str, mk(s), maxW)
  }
  return { lines: lines.slice(0, maxLines), size: s, font: mk(s) }
}

function lines(ctx, block, x, top, lh, opts) {
  block.lines.forEach((l, i) => text(ctx, l, x, top + i * lh + block.size * 0.8, { font: block.font, ...opts }))
}

// The chosen text font for the frame being drawn (set in context()).
let bodyFamily = FONTS.body
const family = (name) => `"${name}", ${FONTS.body}`
const scripty = (th, d) => (fontInfo(d.titleFontName) ? fontInfo(d.titleFontName).script : th.font === 'script')
const titleFont = (th, d) => (size) => {
  const chosen = fontInfo(d.titleFontName)
  const weight = chosen ? chosen.weight : th.font === 'serif' ? 700 : 400
  return `${weight} ${Math.round(scripty(th, d) ? size * 1.3 : size)}px ${chosen ? family(d.titleFontName) : FONTS[th.font] || FONTS.fun}`
}
const body = (w) => (s) => `${w} ${Math.round(s)}px ${bodyFamily}`

function pill(ctx, str, cx, cy, size, bg, fg, alpha = 1) {
  if (!str) return 0
  const font = `700 ${Math.round(size)}px ${bodyFamily}`
  ctx.save()
  ctx.font = font
  ctx.letterSpacing = size * 0.12 + 'px'
  const w = ctx.measureText(str).width + size * 1.8
  ctx.restore()
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(cx - w / 2, cy - size * 0.95, w, size * 1.9, size * 0.95)
  ctx.fill()
  ctx.restore()
  text(ctx, str, cx, cy + size * 0.36, { font, color: fg, spacing: size * 0.12, alpha })
  return w
}

// The emblem mark: only the user's own picture. With no picture there is no emblem at all
// (an emoji in a circle looked like a stand-in logo next to the school's real one).
const markOf = (d, th, A) => ({ img: A.img(d.emblemImage) })

function markInCircle(ctx, mark, cx, cy, r, alpha = 1) {
  if (mark && mark.img) {
    ctx.save()
    ctx.globalAlpha *= alpha
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.clip()
    cover(ctx, mark.img, cx - r, cy - r, r * 2, r * 2, { label: '' })
    ctx.restore()
  }
}

function emblem(ctx, P, mark, cx, cy, r, t, pop = 1) {
  if (!mark || !mark.img) return
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(pop, pop)
  const g = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.6)
  g.addColorStop(0, rgba(P.accent, 0.35))
  g.addColorStop(1, rgba(P.accent, 0))
  ctx.fillStyle = g
  ctx.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 3.2)
  ctx.fillStyle = P.card
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = r * 0.06
  ctx.strokeStyle = P.accent
  ctx.stroke()
  ctx.lineWidth = r * 0.02
  ctx.strokeStyle = rgba(P.accent, 0.5)
  ctx.beginPath()
  ctx.arc(0, 0, r * (1.13 + 0.03 * Math.sin(t * 2)), 0, Math.PI * 2)
  ctx.stroke()
  markInCircle(ctx, mark, 0, 0, r * 0.94)
  ctx.restore()
}

// ---------------------------------------------------------------- logo

const initials = (name) =>
  String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0])
    .join('')
    .toUpperCase() || '★'

// The drawn size of the logo for a base height.
function logoDims(brand, A, base) {
  const img = A.img(brand.logo)
  const h = base * num(brand.logoSize, 1, 0.5, 2)
  if (!img || brand.logoShape === 'Circle badge') return { img, w: h, h, circle: true }
  const iw = img.width || img.naturalWidth || 1
  const ih = img.height || img.naturalHeight || 1
  const w = Math.min(h * 3.2, (h * iw) / ih)
  return { img, w, h: Math.min(h, (w * ih) / iw), circle: false }
}

function drawLogo(ctx, brand, A, P, x, y, dims, alpha = 1) {
  const { img, w, h, circle } = dims
  ctx.save()
  ctx.globalAlpha *= alpha * num(brand.logoOpacity, 1, 0.2, 1)
  if (circle) {
    const r = w / 2
    ctx.beginPath()
    ctx.arc(x + r, y + r, r, 0, Math.PI * 2)
    ctx.fillStyle = img ? '#ffffff' : P.accent
    ctx.shadowColor = 'rgba(0,0,0,.35)'
    ctx.shadowBlur = r * 0.3
    ctx.fill()
    ctx.shadowColor = 'transparent'
    if (img) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(x + r, y + r, r * 0.92, 0, Math.PI * 2)
      ctx.clip()
      cover(ctx, img, x + r * 0.08, y + r * 0.08, r * 1.84, r * 1.84, { label: '' })
      ctx.restore()
    } else text(ctx, initials(brand.name), x + r, y + r * 1.02, { font: `700 ${Math.round(r * 0.8)}px ${FONTS.body}`, color: P.on, baseline: 'middle' })
  } else {
    if (brand.logoBacking) {
      const pad = h * 0.14
      ctx.fillStyle = '#ffffff'
      ctx.shadowColor = 'rgba(0,0,0,.3)'
      ctx.shadowBlur = h * 0.2
      ctx.beginPath()
      ctx.roundRect(x - pad, y - pad, w + pad * 2, h + pad * 2, pad * 1.4)
      ctx.fill()
      ctx.shadowColor = 'transparent'
    } else {
      ctx.shadowColor = 'rgba(0,0,0,.35)'
      ctx.shadowBlur = h * 0.12
    }
    ctx.drawImage(img, x, y, w, h)
  }
  ctx.restore()
}

// The corner logo for a part. Returns the vertical space it takes at the top and bottom of the safe area.
function cornerLogo(ctx, brand, A, P, safe, part, u, alpha) {
  if (!logoOn(brand, part)) return { top: 0, bottom: 0 }
  const dims = logoDims(brand, A, 92 * u)
  const box = logoBox(brand.logoPos, safe, dims.w, dims.h, 6 * u)
  drawLogo(ctx, brand, A, P, box.x, box.y, dims, alpha)
  const space = dims.h + (brand.logoBacking ? 30 : 22) * u
  return box.top ? { top: space, bottom: 0 } : { top: 0, bottom: space }
}

// ---------------------------------------------------------------- scenes

function background(ctx, W, H, P, d, A) {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, P.bg)
  g.addColorStop(1, P.bg2)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const img = A && d && A.img(d.bgImage)
  if (img) {
    // The user's own background replaces the theme's gradient (which still shows around a fitted image).
    cover(ctx, img, 0, 0, W, H, { fit: d.bgFit === 'Fit whole image' ? 'contain' : 'cover', label: '' })
    const dim = num(d.bgDim, 0.25, 0, 0.8)
    if (dim > 0) {
      ctx.fillStyle = `rgba(0,0,0,${dim})`
      ctx.fillRect(0, 0, W, H)
    }
    return
  }
  const r = ctx.createRadialGradient(W / 2, H * 0.36, 0, W / 2, H * 0.36, Math.max(W, H) * 0.6)
  r.addColorStop(0, rgba(P.accent, 0.2))
  r.addColorStop(1, rgba(P.accent, 0))
  ctx.fillStyle = r
  ctx.fillRect(0, 0, W, H)
}

// Lays out items (each { h, draw(top) }) centred vertically in [top, top + height].
function stack(items, top, height, gap) {
  const list = items.filter(Boolean)
  const total = list.reduce((s, it) => s + it.h, 0) + gap * Math.max(0, list.length - 1)
  let y = top + Math.max(0, (height - total) / 2)
  for (const it of list) {
    it.draw(y)
    y += it.h + gap
  }
  return total
}

function titleScene(ctx, c) {
  const { W, P, th, d, brand, u, an, lt, t } = c
  const area = c.area
  const cx = W / 2
  const tf = titleFont(th, d)
  const mw = c.safe.w - 40 * u
  const title = fit(ctx, d.title || th.label, tf, mw, 3, 118 * u, 44 * u)
  const tlh = title.size * (scripty(th, d) ? 1.25 : 1.08)
  const sub = d.subtitle ? fit(ctx, d.subtitle, body(500), mw, 2, 44 * u, 26 * u) : null
  let r = 118 * u
  const mark = markOf(d, th, c.A)
  const items = () => [
    mark.img && { h: r * 2.3, draw: (y) => emblem(ctx, P, mark, cx, y + r * 1.15, r, t, c.still ? 1 : 0.4 + 0.6 * easeBack(clamp((lt - 0.15) / 0.7))) },
    d.kicker && { h: 62 * u, draw: (y) => pill(ctx, String(d.kicker).toUpperCase(), cx, y + 31 * u, 26 * u, P.accent, P.on, an(0.45, 0.5)) },
    { h: title.lines.length * tlh, draw: (y) => lines(ctx, title, cx, y + (1 - an(0.6, 0.6)) * 30 * u, tlh, { color: P.title, alpha: an(0.6, 0.6), shadow: { color: 'rgba(0,0,0,.35)', blur: 18 * u, y: 4 * u } }) },
    sub && { h: sub.lines.length * sub.size * 1.3, draw: (y) => lines(ctx, sub, cx, y, sub.size * 1.3, { color: P.ink, alpha: an(0.85, 0.6) }) },
    d.date && { h: 40 * u, draw: (y) => text(ctx, d.date, cx, y + 30 * u, { font: body(600)(32 * u), color: P.accent2, spacing: 2 * u, alpha: an(1, 0.6) }) },
  ]
  const measure = () => items().filter(Boolean).reduce((s, it) => s + it.h + 26 * u, -26 * u)
  const over = measure() - area.h
  if (over > 0) r = Math.max(56 * u, r - over / 2.3)
  stack(items(), area.top, area.h, 26 * u)
}

function photoScene(ctx, c, seg) {
  const { W, H, P, th, d, u, an, lt, A, safe } = c
  const ids = photosOf(d)
  const img = A.img(ids[seg.i])
  const caption = captionsOf(d)[seg.i] || ''
  const p = c.still ? 0.5 : clamp(lt / seg.dur)
  const zoom = seg.i % 2 ? 1.12 - 0.08 * p : 1.04 + 0.08 * p
  const fx = 0.5 + (seg.i % 3 === 0 ? -1 : seg.i % 3 === 1 ? 1 : 0) * 0.15 * (p - 0.5)
  const style = PHOTO_STYLES.includes(d.photoStyle) ? d.photoStyle : 'Framed'
  const cx = W / 2
  const total = Math.max(1, ids.length)

  if (style === 'Full screen') {
    // Drawn in two passes: the picture under the corner logo, then the caption once the logo's room is known.
    if (seg.captionOnly) return fullCaption(ctx, c, caption)
    cover(ctx, img, 0, 0, W, H, { zoom, fx, label: 'ADD PHOTOS' })
    const g = ctx.createLinearGradient(0, H * 0.5, 0, H)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, 'rgba(0,0,0,.7)')
    ctx.fillStyle = g
    ctx.fillRect(0, H * 0.5, W, H * 0.5)
    const tg = ctx.createLinearGradient(0, 0, 0, H * 0.2)
    tg.addColorStop(0, 'rgba(0,0,0,.35)')
    tg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = tg
    ctx.fillRect(0, 0, W, H * 0.2)
    return
  }
  photoCard(ctx, c, seg, { img, caption, zoom, fx, style, total })
}

function fullCaption(ctx, c, caption) {
  const { W, P, d, u, an, safe } = c
  const cx = W / 2
  {
    const bottom = safe.y + safe.h - c.logo.bottom
    const cap = caption ? fit(ctx, caption, body(700), safe.w - 40 * u, 3, 56 * u, 30 * u) : null
    const ch = cap ? cap.lines.length * cap.size * 1.25 : 0
    const a = an(0.2, 0.5)
    if (cap) lines(ctx, cap, cx, bottom - ch - 20 * u + (1 - a) * 24 * u, cap.size * 1.25, { color: '#ffffff', alpha: a, shadow: { color: 'rgba(0,0,0,.6)', blur: 14 * u, y: 3 * u } })
    if (d.kicker) pill(ctx, String(d.kicker).toUpperCase(), cx, bottom - ch - 70 * u, 24 * u, P.accent, P.on, a)
  }
}

function photoCard(ctx, c, seg, { img, caption, zoom, fx, style, total }) {
  const { W, P, th, d, u, an, safe } = c
  const cx = W / 2
  const top = c.area.top
  const cap = caption ? fit(ctx, caption, style === 'Polaroid' ? (s) => `400 ${Math.round(s)}px ${fontInfo(d.textFontName) ? bodyFamily : FONTS.fun}` : body(600), safe.w - 60 * u, 2, 50 * u, 28 * u) : null
  const dots = total > 1 && total <= 14

  if (style === 'Polaroid') {
    const avail = c.area.h - (dots ? 50 * u : 10 * u)
    const pw = Math.min(safe.w * 0.86, avail / 1.2)
    const ph = pw * 1.2
    const border = pw * 0.05
    const capH = ph - pw - border // the white strip under the photo
    const pcx = cx
    const pcy = top + avail / 2
    const a = an(0, 0.5)
    const rot = (seg.i % 2 ? 1 : -1) * 0.045 + (c.still ? 0 : (1 - a) * 0.12)
    ctx.save()
    ctx.globalAlpha *= a
    ctx.translate(pcx, pcy)
    ctx.rotate(rot)
    ctx.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a)
    ctx.shadowColor = 'rgba(0,0,0,.45)'
    ctx.shadowBlur = 40 * u
    ctx.shadowOffsetY = 18 * u
    ctx.fillStyle = '#fbf8f1'
    ctx.beginPath()
    ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 10 * u)
    ctx.fill()
    ctx.shadowColor = 'transparent'
    cover(ctx, img, -pw / 2 + border, -ph / 2 + border, pw - border * 2, pw - border * 2, { zoom, fx, label: 'ADD PHOTOS' })
    if (cap) {
      const lh = cap.size * 1.15
      lines(ctx, cap, 0, ph / 2 - capH / 2 - (cap.lines.length * lh) / 2, lh, { color: '#2b2b33' })
    }
    ctx.fillStyle = rgba(P.accent2, 0.75)
    ctx.rotate(-0.06)
    ctx.fillRect(-90 * u, -ph / 2 - 26 * u, 180 * u, 52 * u)
    ctx.restore()
  } else {
    const capH = cap ? cap.lines.length * cap.size * 1.3 + 30 * u : 10 * u
    const ch = c.area.h - capH - (dots ? 44 * u : 0)
    const a = an(0, 0.5)
    const s = 0.94 + 0.06 * a
    const bw = 10 * u
    ctx.save()
    ctx.globalAlpha *= a
    ctx.translate(cx, top + ch / 2)
    ctx.scale(s, s)
    ctx.translate(-cx, -(top + ch / 2))
    ctx.shadowColor = 'rgba(0,0,0,.45)'
    ctx.shadowBlur = 40 * u
    ctx.shadowOffsetY = 16 * u
    ctx.fillStyle = P.accent
    ctx.beginPath()
    ctx.roundRect(safe.x, top, safe.w, ch, 40 * u)
    ctx.fill()
    ctx.shadowColor = 'transparent'
    cover(ctx, img, safe.x + bw, top + bw, safe.w - bw * 2, ch - bw * 2, { radius: 32 * u, zoom, fx, label: 'ADD PHOTOS' })
    emblem(ctx, P, markOf(d, th, c.A), safe.x + safe.w - 56 * u, top + 56 * u, 46 * u, c.t)
    ctx.restore()
    if (cap) {
      const ca = an(0.25, 0.5)
      lines(ctx, cap, cx, top + ch + 26 * u + (1 - ca) * 20 * u, cap.size * 1.3, { color: P.ink, alpha: ca })
    }
  }
  if (dots) {
    const y = c.area.top + c.area.h - 14 * u
    const gap = 30 * u
    const x0 = cx - ((total - 1) * gap) / 2
    for (let i = 0; i < total; i++) {
      ctx.fillStyle = i === seg.i ? P.accent : rgba(P.ink, 0.3)
      ctx.beginPath()
      ctx.arc(x0 + i * gap, y, (i === seg.i ? 9 : 6) * u, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function creditsScene(ctx, c) {
  const { W, P, th, d, u, an } = c
  const cx = W / 2
  const list = creditLines(d)
  const head = fit(ctx, d.creditsTitle || 'Thank you', titleFont(th, d), c.safe.w - 40 * u, 2, 96 * u, 40 * u)
  const hlh = head.size * (scripty(th, d) ? 1.25 : 1.08)
  const room = c.area.h - 300 * u - head.lines.length * hlh
  const size = Math.max(24 * u, Math.min(46 * u, room / Math.max(1, list.length) / 1.55))
  const blocks = list.map((l) => fit(ctx, l, body(500), c.safe.w - 60 * u, 2, size, size * 0.7))
  stack(
    [
      markOf(d, th, c.A).img && { h: 110 * u, draw: (y) => markInCircle(ctx, markOf(d, th, c.A), cx, y + 55 * u, 52 * u, an(0, 0.5)) },
      { h: head.lines.length * hlh, draw: (y) => lines(ctx, head, cx, y, hlh, { color: P.title, alpha: an(0.15, 0.5) }) },
      {
        h: 8 * u,
        draw: (y) => {
          const w = 180 * u * an(0.3, 0.5)
          ctx.fillStyle = P.accent
          ctx.beginPath()
          ctx.roundRect(cx - w / 2, y, w, 8 * u, 4 * u)
          ctx.fill()
        },
      },
      ...blocks.map((b, i) => ({
        h: b.lines.length * b.size * 1.3,
        draw: (y) => {
          const a = an(0.45 + i * 0.15, 0.45)
          lines(ctx, b, cx, y + (1 - a) * 18 * u, b.size * 1.3, { color: P.ink, alpha: a })
        },
      })),
    ],
    c.area.top,
    c.area.h,
    24 * u,
  )
}

function followScene(ctx, c) {
  const { W, P, th, d, brand, u, an, A, t } = c
  const cx = W / 2
  const plats = activePlatforms(brand)
  // Instagram is listed like every other platform, first.
  const rows = plats.slice(0, 6)
  const head = fit(ctx, d.followTitle || 'Follow us', titleFont(th, d), c.safe.w - 40 * u, 2, 88 * u, 40 * u)
  const hlh = head.size * (scripty(th, d) ? 1.25 : 1.08)
  const showLogo = logoOn(brand, 'follow')
  const dims = logoDims(brand, A, 190 * u)
  const rowH = 74 * u
  const labelFont = body(500)(36 * u)
  ctx.save()
  ctx.font = labelFont
  const labelW = Math.min(c.safe.w - 140 * u, Math.max(0, ...rows.map((r) => ctx.measureText(r.text).width)))
  ctx.restore()
  stack(
    [
      showLogo
        ? { h: dims.h, draw: (y) => drawLogo(ctx, brand, A, P, cx - dims.w / 2, y, dims, an(0, 0.5)) }
        : markOf(d, th, A).img && { h: 190 * u, draw: (y) => emblem(ctx, P, markOf(d, th, A), cx, y + 95 * u, 82 * u, t) },
      { h: head.lines.length * hlh, draw: (y) => lines(ctx, head, cx, y, hlh, { color: P.title, alpha: an(0.25, 0.5) }) },
      rows.length && {
        h: rows.length * rowH,
        draw: (y) => {
          const bw = 64 * u + 22 * u + labelW
          const x0 = cx - bw / 2
          rows.forEach((r, i) => {
            const a = an(0.55 + i * 0.1, 0.45)
            ctx.save()
            ctx.globalAlpha *= a
            drawIcon(ctx, r.key, x0 + 32 * u, y + i * rowH + rowH / 2, 58 * u)
            ctx.restore()
            const f = fit(ctx, r.text, body(500), labelW, 1, 36 * u, 22 * u)
            text(ctx, f.lines[0] || '', x0 + 86 * u, y + i * rowH + rowH / 2 + f.size * 0.35, { font: f.font, color: P.ink, align: 'left', alpha: a })
          })
        },
      },
      d.cta && { h: 44 * u, draw: (y) => text(ctx, d.cta, cx, y + 34 * u, { font: body(600)(34 * u), color: P.soft, spacing: 2 * u, alpha: an(0.9, 0.5) }) },
    ],
    c.area.top,
    c.area.h,
    26 * u,
  )
}

// ---------------------------------------------------------------- pieces

export function pieceVisible(p, kind) {
  switch (p.show) {
    case 'Title only':
      return kind === 'title'
    case 'Photos only':
      return kind === 'photo'
    case 'Ending only':
      return kind === 'credits' || kind === 'follow'
    case 'Title & ending':
      return kind !== 'photo'
    default:
      return true
  }
}

// A piece's drawn size and centre (without animation), in canvas pixels.
export function pieceGeom(p, W, H, A) {
  const img = A.img(p.image)
  const w = num(p.size, 0.18, 0.02, 1.5) * W
  const iw = img ? img.width || img.naturalWidth || 1 : 1
  const ih = img ? img.height || img.naturalHeight || 1 : 1
  const h = img ? (w * ih) / iw : w
  return { img, w, h, cx: num(p.x, 0.5, -0.2, 1.2) * W, cy: num(p.y, 0.5, -0.2, 1.2) * H, rot: (num(p.rot, 0, -360, 360) * Math.PI) / 180 }
}

function drawPiece(ctx, p, i, W, H, A, t, alpha) {
  const g = pieceGeom(p, W, H, A)
  if (!g.img && !String(p.emoji || '').trim()) return
  let { cx, cy, rot } = g
  let s = 1
  let a = num(p.opacity, 1, 0, 1) * alpha
  if (p.anim === 'Float') cy += Math.sin(t * 1.5 + i) * H * 0.008
  else if (p.anim === 'Sway') rot += Math.sin(t * 1.8 + i) * 0.1
  else if (p.anim === 'Pulse') s = 1 + 0.06 * Math.sin(t * 3 + i)
  else if (p.anim === 'Spin') rot += t * 0.6
  else if (p.anim === 'Twinkle') a *= 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7))
  ctx.save()
  ctx.globalAlpha *= a
  ctx.translate(cx, cy)
  ctx.rotate(rot)
  ctx.scale(p.flip ? -s : s, s)
  if (g.img) ctx.drawImage(g.img, -g.w / 2, -g.h / 2, g.w, g.h)
  else text(ctx, String(p.emoji).trim(), 0, 0, { font: `${Math.round(g.w * 0.86)}px ${FONTS.emoji}`, baseline: 'middle' })
  ctx.restore()
}

// layer: 'back' (behind the photos and text) or 'front'. Pieces on every slide stay solid through
// transitions; pieces tied to one part fade with it.
function drawPieces(ctx, d, A, W, H, t, layer, kind, partAlpha) {
  if (!Array.isArray(d.pieces) || !A) return
  d.pieces.forEach((p, i) => {
    if (!p || (p.layer === PIECE_LAYERS[1]) !== (layer === 'back') || !pieceVisible(p, kind)) return
    drawPiece(ctx, p, i, W, H, A, t, p.show === 'All slides' ? 1 : partAlpha)
  })
}

// Canvas point -> the piece's own unrotated coordinates.
function local(g, x, y) {
  const dx = x - g.cx
  const dy = y - g.cy
  const c = Math.cos(-g.rot)
  const s = Math.sin(-g.rot)
  return [dx * c - dy * s, dx * s + dy * c]
}

// The topmost visible piece under (x, y), or -1.
export function pieceAt(d, W, H, A, x, y, kind) {
  const list = Array.isArray(d.pieces) ? d.pieces : []
  const order = [...list.keys()].sort((a, b) => (list[a].layer === PIECE_LAYERS[1]) - (list[b].layer === PIECE_LAYERS[1]) || b - a)
  for (const i of order) {
    const p = list[i]
    if (!pieceVisible(p, kind)) continue
    const g = pieceGeom(p, W, H, A)
    const [lx, ly] = local(g, x, y)
    if (Math.abs(lx) <= g.w / 2 + 10 && Math.abs(ly) <= g.h / 2 + 10) return i
  }
  return -1
}

const HANDLE = 26
const handles = (g) => ({ resize: [g.w / 2, g.h / 2], rotate: [0, -g.h / 2 - 70] })

// 'resize' | 'rotate' | '' for a point near the selected piece's handles.
export function handleAt(p, W, H, A, x, y) {
  const g = pieceGeom(p, W, H, A)
  const [lx, ly] = local(g, x, y)
  for (const [name, [hx, hy]] of Object.entries(handles(g))) if (Math.hypot(lx - hx, ly - hy) <= HANDLE * 1.6) return name
  return ''
}

// The selection outline drawn over the preview (never exported).
export function drawSelection(ctx, p, W, H, A) {
  const g = pieceGeom(p, W, H, A)
  const h = handles(g)
  ctx.save()
  ctx.translate(g.cx, g.cy)
  ctx.rotate(g.rot)
  ctx.strokeStyle = '#ff7a59'
  ctx.lineWidth = 4
  ctx.setLineDash([14, 10])
  ctx.strokeRect(-g.w / 2, -g.h / 2, g.w, g.h)
  ctx.setLineDash([])
  ctx.beginPath()
  ctx.moveTo(0, -g.h / 2)
  ctx.lineTo(...h.rotate)
  ctx.stroke()
  for (const [hx, hy] of Object.values(h)) {
    ctx.beginPath()
    ctx.arc(hx, hy, HANDLE, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

// Which part ('title' | 'photo' | 'credits' | 'follow') is on screen at time t.
export const kindAt = (d, t) => segAt(timeline(d), t).kind

// ---------------------------------------------------------------- frames

function context(ctx, W, H, d, brand, A, th, fmt) {
  const safe = fmt.safe
  bodyFamily = fontInfo(d.textFontName) ? family(d.textFontName) : FONTS.body
  return { ctx, W, H, d, brand: brand || {}, A, th, P: withTextColor(withTextTone(paletteOf(th, brand), d, A), d.textColor), safe, u: Math.min(1, safe.h / 1200) }
}

// Whether text on the user's own background should be dark. 'Auto' measures the picture (after darkening).
export function darkText(d, A) {
  if (!d.bgImage || !A.img(d.bgImage)) return false
  if (d.bgText === 'Dark text') return true
  if (d.bgText === 'Light text') return false
  const b = A.brightness ? A.brightness(d.bgImage) : null
  return b != null && b * (1 - num(d.bgDim, 0.25, 0, 0.8)) > 0.55
}

function withTextTone(P, d, A) {
  if (!darkText(d, A)) return P
  return { ...P, ink: '#2a1d17', soft: '#5b4a3f', title: lum(P.title) > 0.35 ? mix(P.title, '#000000', 0.5) : P.title }
}

// A colour chosen by the school wins over the theme's text colours. Pills and ornaments keep the theme.
function withTextColor(P, c) {
  return /^#[0-9a-f]{6}$/i.test(c || '') ? { ...P, title: c, ink: c, soft: c, accent2: c } : P
}

// Draws one segment at local time lt. `still` draws the settled frame (no entrance animation).
function drawSegment(ctx, c, seg, lt, t, still) {
  const { W, H, P, th, d } = c
  c.t = t
  c.lt = lt
  c.still = still
  c.an = (start, dur) => (still ? 1 : easeOut(clamp((lt - start) / dur)))
  if (seg.kind === 'black' || seg.kind === 'outro') {
    outroScene(ctx, c, seg, titleFont(th, d))
    return
  }
  if (th.wrapped && seg.kind !== 'follow') {
    wrappedScene(ctx, c, seg, th.wrapped, photosOf(d), captionsOf(d), titleFont(th, d), bodyFamily, () => cornerLogo(ctx, c.brand, c.A, P, c.safe, seg.kind, c.u, 1))
    return
  }
  if (th.recap && (seg.kind === 'title' || seg.kind === 'photo')) {
    recapScene(ctx, c, seg, photosOf(d), titleFont(th, d), bodyFamily)
    cornerLogo(ctx, c.brand, c.A, P, c.safe, seg.kind, c.u, 1)
    return
  }
  background(ctx, W, H, P, d, c.A)
  if (d.decor) drawDecor(ctx, th.decor, 'back', t, W, H, P)
  const partAlpha = still ? 1 : Math.min(seg.start === 0 ? 1 : easeOut(clamp(lt / FADE)), seg === c.tl.segs[c.tl.segs.length - 1] ? 1 : clamp((seg.dur - lt) / FADE))
  drawPieces(ctx, d, c.A, W, H, t, 'back', seg.kind, partAlpha)
  const alpha = partAlpha
  ctx.save()
  ctx.globalAlpha = alpha
  const full = seg.kind === 'photo' && d.photoStyle === 'Full screen'
  if (full) photoScene(ctx, { ...c, logo: { top: 0, bottom: 0 }, area: { top: c.safe.y, h: c.safe.h } }, seg)
  // The logo is drawn first so the scene knows how much room it took; the full-screen photo is
  // painted before it, so the logo sits on top of the picture.
  const logo = seg.kind === 'follow' ? { top: 0, bottom: 0 } : cornerLogo(ctx, c.brand, c.A, P, c.safe, seg.kind, c.u, 1)
  const area = { top: c.safe.y + logo.top, h: c.safe.h - logo.top - logo.bottom }
  const cc = { ...c, logo, area }
  if (full) photoScene(ctx, cc, { ...seg, captionOnly: true })
  if (seg.kind === 'title') titleScene(ctx, cc)
  else if (seg.kind === 'photo' && !full) photoScene(ctx, cc, seg)
  else if (seg.kind === 'credits') creditsScene(ctx, cc)
  else if (seg.kind === 'follow') followScene(ctx, cc)
  ctx.restore()
  drawPieces(ctx, d, c.A, W, H, t, 'front', seg.kind, partAlpha)
  if (d.decor) drawDecor(ctx, th.decor, 'front', t, W, H, P)
}

export function drawFrame(ctx, W, H, t, d, brand, A, th, fmt) {
  const c = context(ctx, W, H, d, brand, A, th, fmt)
  c.tl = timeline(d)
  const seg = segAt(c.tl, t)
  drawSegment(ctx, c, seg, t - seg.start, t, false)
}

// A settled still of segment `index` (a carousel slide).
export function drawSlide(ctx, W, H, index, d, brand, A, th, fmt) {
  const c = context(ctx, W, H, d, brand, A, th, fmt)
  c.tl = timeline(d)
  const seg = c.tl.segs[Math.min(index, c.tl.segs.length - 1)]
  drawSegment(ctx, c, seg, seg.dur, settledTime(seg), true)
}

// A single post: title and up to four photos in one image.
export function drawCollage(ctx, W, H, d, brand, A, th, fmt) {
  const c = context(ctx, W, H, d, brand, A, th, fmt)
  const { P, u, safe } = c
  c.t = 1.5
  background(ctx, W, H, P, d, A)
  if (d.decor) drawDecor(ctx, th.decor, 'back', 1.5, W, H, P)
  drawPieces(ctx, d, A, W, H, 1.5, 'back', 'title', 1)
  const logo = cornerLogo(ctx, c.brand, A, P, safe, 'title', u, 1)
  const top = safe.y + logo.top
  const bottom = safe.y + safe.h - logo.bottom
  const cx = W / 2
  const tf = titleFont(th, d)
  const title = fit(ctx, d.title || th.label, tf, safe.w - 40 * u, 2, 92 * u, 40 * u)
  const tlh = title.size * (scripty(th, d) ? 1.25 : 1.08)
  let y = top + 10 * u
  if (d.kicker) {
    pill(ctx, String(d.kicker).toUpperCase(), cx, y + 30 * u, 24 * u, P.accent, P.on)
    y += 76 * u
  }
  lines(ctx, title, cx, y, tlh, { color: P.title, shadow: { color: 'rgba(0,0,0,.35)', blur: 16 * u, y: 4 * u } })
  y += title.lines.length * tlh + 24 * u
  const handle = activePlatforms(c.brand).find((p) => p.key === 'instagram')
  const footer = handle || c.brand.website ? 70 * u : 0
  const gh = bottom - footer - y
  const ids = photosOf(d).slice(0, 4)
  const n = Math.max(ids.length, 1)
  const gap = 16 * u
  const R = 26 * u
  const x0 = safe.x
  const gw = safe.w
  const cells =
    n === 1 ? [[0, 0, 1, 1]]
    : n === 2 ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]]
    : n === 3 ? [[0, 0, 1, 0.58], [0, 0.58, 0.5, 0.42], [0.5, 0.58, 0.5, 0.42]]
    : [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]]
  cells.forEach(([fx, fy, fw, fh], i) => {
    const x = x0 + fx * gw + (fx ? gap / 2 : 0)
    const yy = y + fy * gh + (fy ? gap / 2 : 0)
    const w = fw * gw - (fw < 1 ? gap / 2 : 0)
    const h = fh * gh - (fh < 1 ? gap / 2 : 0)
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,.4)'
    ctx.shadowBlur = 24 * u
    ctx.fillStyle = P.accent
    ctx.beginPath()
    ctx.roundRect(x, yy, w, h, R)
    ctx.fill()
    ctx.restore()
    cover(ctx, A.img(ids[i]), x + 6 * u, yy + 6 * u, w - 12 * u, h - 12 * u, { radius: R - 4 * u, label: 'ADD PHOTOS' })
  })
  emblem(ctx, P, markOf(d, th, A), x0 + gw - 50 * u, y + 50 * u, 42 * u, 1.5)
  if (footer) {
    const parts = [handle && handle.text, c.brand.website].filter(Boolean).join('   ·   ')
    const f = fit(ctx, parts, body(600), safe.w - 100 * u, 1, 34 * u, 20 * u)
    if (handle) {
      ctx.save()
      ctx.font = f.font
      const w = ctx.measureText(parts).width
      ctx.restore()
      drawIcon(ctx, 'instagram', cx - w / 2 - 34 * u, bottom - 34 * u, 40 * u)
      text(ctx, parts, cx + 10 * u, bottom - 34 * u + f.size * 0.35, { font: f.font, color: P.ink })
    } else text(ctx, parts, cx, bottom - 34 * u + f.size * 0.35, { font: f.font, color: P.ink })
  }
  drawPieces(ctx, d, A, W, H, 1.5, 'front', 'title', 1)
  if (d.decor) drawDecor(ctx, th.decor, 'front', 1.5, W, H, P)
}

// ---------------------------------------------------------------- the template object

// What the stage and the exporter need: size, fps, duration(), draw(ctx, t, data, assets).
export function makeTemplate(themeKey, formatKey, brand) {
  const th = themeOf(themeKey)
  const fmt = formatOf(formatKey)
  const [W, H] = fmt.size
  return {
    key: th.key,
    label: th.label,
    short: th.short,
    emoji: th.emoji,
    kind: fmt.key === 'reel' ? 'short' : 'post',
    format: fmt.key,
    size: [W, H],
    safe: fmt.safe,
    fps: 30,
    fields: FIELDS,
    defaults: () => defaultsFor(th.key),
    duration: (d) => timeline(d).total,
    thumbTime: (d) => settledTime(timeline(d).segs[0]),
    fileName: (d) => d.title || th.label,
    draw: (ctx, t, d, A) => drawFrame(ctx, W, H, t, d, brand, A, th, fmt),
    slides: (d) => timeline(d).segs.length,
    // Templates for single stills, in the shape renderStill() expects.
    slide: (i) => ({ size: [W, H], duration: () => 1, draw: (ctx, t, d, A) => drawSlide(ctx, W, H, i, d, brand, A, th, fmt) }),
    collage: () => ({ size: [W, H], duration: () => 1, draw: (ctx, t, d, A) => drawCollage(ctx, W, H, d, brand, A, th, fmt) }),
  }
}
