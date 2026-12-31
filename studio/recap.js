// Year Recap: a moving photo wall with the title, then quick warm cuts with film credits rolling.
// Credits lines: "# Big heading", "Role: Name", "---" for a rule, anything else is plain.
import { clamp, cover, text } from '../lib/draw.js'

function grade(ctx, W, H) {
  ctx.fillStyle = 'rgba(190,90,20,.18)'
  ctx.fillRect(0, 0, W, H)
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(0,0,0,.7)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
}

export function recapScene(ctx, c, seg, ids, font, bodyFamily) {
  const { W, H, d, A, lt, t, still, tl } = c
  const unit = Math.min(W, H) / 1080
  const p = still ? 0.5 : clamp(lt / seg.dur)
  ctx.fillStyle = '#0b0705'
  ctx.fillRect(0, 0, W, H)

  if (seg.kind === 'title') {
    const cols = W > H ? 4 : 3
    const w = W / cols
    const h = w * 0.68
    const rows = Math.ceil(H / h) + 2
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.scale(1.35 - 0.3 * p, 1.35 - 0.3 * p)
    ctx.translate(-W / 2, -H / 2)
    for (let col = 0; col < cols; col++) {
      const drift = (col % 2 ? 1 : -1) * (p - 0.5) * h * 1.6
      for (let row = -1; row < rows; row++) {
        const i = (row + 1) * cols + col
        cover(ctx, A.img(ids.length ? ids[i % ids.length] : undefined), col * w + 8, row * h + drift + 8, w - 16, h - 16, { label: '' })
      }
    }
    ctx.restore()
    ctx.fillStyle = `rgba(0,0,0,${0.3 + 0.35 * p})`
    ctx.fillRect(0, 0, W, H)
    grade(ctx, W, H)
    const words = String(d.title || '').split(/\s+/).filter(Boolean)
    const size = Math.min(300 * unit, (H * 0.6) / Math.max(1, words.length))
    words.forEach((word, i) => {
      ctx.font = font(size)
      const s = size * Math.min(1, (W * 0.88) / ctx.measureText(word).width)
      text(ctx, word.toUpperCase(), W / 2, H / 2 + (i - (words.length - 1) / 2) * size * 0.98, { font: font(s), color: d.textColor || '#eee3b4', baseline: 'middle', shadow: 'rgba(0,0,0,.6)' })
    })
    return
  }

  cover(ctx, A.img(ids.length ? ids[seg.i % ids.length] : undefined), 0, 0, W, H, { zoom: seg.i % 2 ? 1.16 - 0.1 * p : 1.05 + 0.1 * p })
  grade(ctx, W, H)
  const side = ctx.createLinearGradient(W * 0.45, 0, W, 0)
  side.addColorStop(0, 'rgba(0,0,0,0)')
  side.addColorStop(1, 'rgba(0,0,0,.8)')
  ctx.fillStyle = side
  ctx.fillRect(0, 0, W, H)

  // One continuous roll across all the photo slides.
  const photos = tl.segs.filter((s) => s.kind === 'photo')
  const start = photos[0].start
  const span = photos.reduce((n, s) => n + s.dur, 0)
  const roll = clamp((t - start) / span)
  const rows = []
  for (const line of String(d.credits || '').split('\n').map((s) => s.trim()).filter(Boolean)) {
    if (line === '---') rows.push({ rule: true, h: 90 })
    else if (line.startsWith('#')) rows.push({ str: line.slice(1).trim(), size: 56, color: '#ffd21f', h: 90 })
    else {
      const [role, ...name] = line.split(':')
      if (name.length) rows.push({ str: role.toUpperCase(), size: 30, h: 40 }, { str: name.join(':').trim(), size: 30, h: 74 })
      else rows.push({ str: line, size: 30, h: 48 })
    }
  }
  const k = unit * (W > H ? 1 : 0.9)
  const total = rows.reduce((n, r) => n + r.h * k, 0)
  const right = W > H ? W - 90 * unit : c.safe.x + c.safe.w
  // Ends with the last line off the top, so nothing is left when the black screen starts.
  let y = H * 0.6 - roll * (total + H * 0.62)
  for (const r of rows) {
    const h = r.h * k
    if (y > -h && y < H + h) {
      ctx.fillStyle = '#fff'
      if (r.rule) ctx.fillRect(right - 90 * k, y + h / 2, 90 * k, 3)
      else {
        const f = `700 ${Math.round(r.size * k)}px ${bodyFamily}`
        ctx.font = f
        const fit = Math.min(1, (W * 0.55) / ctx.measureText(r.str).width)
        text(ctx, r.str, right, y + h / 2, { font: `700 ${Math.round(r.size * k * fit)}px ${bodyFamily}`, color: r.color || d.textColor || '#fff', align: 'right', baseline: 'middle', shadow: 'rgba(0,0,0,.7)' })
      }
    }
    y += h
  }

  // Flash on each cut.
  if (!still && lt < 0.12) {
    ctx.fillStyle = `rgba(255,240,210,${0.5 * (1 - lt / 0.12)})`
    ctx.fillRect(0, 0, W, H)
  }
}

// The black pause after the credits, then the closing message fading in.
export function outroScene(ctx, c, seg, font) {
  const { W, H, d, lt, still } = c
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)
  if (seg.kind !== 'outro') return
  const lines = String(d.outro || '').split('\n').map((s) => s.trim()).filter(Boolean)
  const size = 80 * (Math.min(W, H) / 1080)
  lines.forEach((line, i) => {
    ctx.font = font(size)
    const s = size * Math.min(1, (W * 0.88) / ctx.measureText(line).width)
    text(ctx, line, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.4, { font: font(s), color: d.textColor || '#eee3b4', baseline: 'middle', alpha: still ? 1 : clamp(lt / 0.8) })
  })
}
