// "Wrapped" year-in-review templates. Each has a title card, numbered photo cards and a stats card.
// Stats come from the credits box, one "Label: Value" per line. All artwork here is original.
import { clamp, easeOut, cover, text } from '../lib/draw.js'

function backdrop(ctx, kind, W, H, P, t) {
  ctx.fillStyle = P.bg
  ctx.fillRect(0, 0, W, H)
  ctx.save()
  ctx.fillStyle = ctx.strokeStyle = P.accent
  ctx.globalAlpha = 0.14
  if (kind === 'comic') {
    // halftone dots, growing toward the bottom
    for (let y = 30; y < H; y += 48) for (let x = 30 + ((y / 48) % 2) * 24; x < W; x += 48) ctx.fillRect(x, y, 4 + (14 * y) / H, 4 + (14 * y) / H)
  } else if (kind === 'sound') {
    const w = W / 24
    for (let i = 0; i < 24; i++) {
      const h = H * (0.03 + 0.08 * Math.abs(Math.sin(t * 2 + i * 0.7)))
      ctx.fillRect(i * w + 6, H - h, w - 12, h)
      ctx.fillRect(i * w + 6, 0, w - 12, h * 0.6)
    }
  } else if (kind === 'ticket') {
    ctx.globalAlpha = 0.35
    for (let x = 30; x < W; x += 70) {
      ctx.fillRect(x, 30, 36, 46)
      ctx.fillRect(x, H - 76, 36, 46)
    }
  } else if (kind === 'creator') {
    ctx.lineWidth = 3
    for (let x = (t * 30) % 120; x < W + H; x += 120) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x - H, H)
      ctx.stroke()
    }
  } else {
    const s = W / 8
    for (let y = 0; y * s < H; y++) for (let x = y % 2; x < 8; x += 2) ctx.fillRect(x * s, y * s, s, s)
  }
  ctx.restore()
}

export function wrappedScene(ctx, c, seg, kind, ids, captions, font, bodyFamily, drawLogo) {
  const { W, H, P, d, A, safe, lt, t, still } = c
  const u = Math.min(W, safe.h) / 1080
  const cx = W / 2
  const a = still ? 1 : easeOut(clamp(lt / 0.5))
  backdrop(ctx, kind, W, H, P, t)
  // Lay everything out in the room the school or brand logo leaves free.
  const logo = drawLogo()
  const top = safe.y + logo.top
  const room = safe.h - logo.top - logo.bottom
  const line = (str, y, size, color, f = font) => {
    ctx.font = f(size)
    const s = size * Math.min(1, (safe.w * 0.92) / ctx.measureText(str).width)
    text(ctx, str, cx, y, { font: f(s), color: d.textColor || color, baseline: 'middle', alpha: a })
  }
  const small = (s) => `600 ${Math.round(s)}px ${bodyFamily}`
  const mid = top + room / 2

  if (seg.kind === 'title') {
    const words = String(d.title || '').split(/\s+/).filter(Boolean)
    let size = Math.min(190 * u, (room * 0.62) / Math.max(1, words.length))
    ctx.font = font(size)
    size *= Math.min(1, (safe.w * 0.92) / Math.max(1, ...words.map((w) => ctx.measureText(w.toUpperCase()).width)))
    const step = size * 1.05
    const half = (words.length * step) / 2
    line(String(d.kicker || ''), mid - half - 60 * u, 48 * u, P.accent2, small)
    words.forEach((w, i) => line(w.toUpperCase(), mid - half + (i + 0.5) * step + (1 - a) * 80, size, P.ink))
    line(String(d.subtitle || ''), mid + half + 70 * u, 44 * u, P.soft, small)
  } else if (seg.kind === 'photo') {
    const size = Math.min(safe.w * 0.9, room - 320 * u)
    const x = cx - size / 2
    const y = mid - size / 2 - 10 * u + (1 - a) * 60
    ctx.fillStyle = P.accent
    ctx.fillRect(x + 22 * u, y + 22 * u, size, size)
    cover(ctx, A.img(ids[seg.i]), x, y, size, size, { zoom: 1 + 0.08 * (still ? 0.5 : clamp(lt / seg.dur)) })
    line(`#${seg.i + 1}`, y - 80 * u, 100 * u, P.accent2)
    line(captions[seg.i] || '', y + size + 110 * u, 56 * u, P.ink, small)
  } else {
    const rows = String(d.credits || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 6)
    const step = Math.min(260 * u, (room - 220 * u) / Math.max(1, rows.length))
    line(String(d.creditsTitle || ''), top + 80 * u, 90 * u, P.accent)
    rows.forEach((r, i) => {
      const [label, ...value] = r.split(':')
      const y = mid - ((rows.length - 1) / 2) * step + i * step + 70 * u
      line(value.length ? label.toUpperCase() : '', y - step * 0.22, step * 0.19, P.soft, small)
      line(value.length ? value.join(':').trim() : label, y + step * 0.14, step * 0.42, P.ink)
    })
  }
}
