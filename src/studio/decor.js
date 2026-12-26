import { rgba } from './color.js'

// Animated decorations. Every function is pure in (t, W, H, P): positions come from a hash of the
// index, never from Math.random or a clock, so any frame can be redrawn exactly (preview = export).
// "back" decorations sit behind the content; "front" ones (snow, confetti…) fall over everything.

const TAU = Math.PI * 2
export const rnd = (i, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}
const wrap = (v, span) => ((v % span) + span) % span

function sparkle(ctx, x, y, r) {
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.quadraticCurveTo(x, y, x, y + r)
  ctx.quadraticCurveTo(x, y, x - r, y)
  ctx.quadraticCurveTo(x, y, x, y - r)
  ctx.fill()
}

function heart(ctx, x, y, s) {
  ctx.beginPath()
  ctx.moveTo(x, y + s * 0.35)
  ctx.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.5, y - s, x, y - s * 0.45)
  ctx.bezierCurveTo(x + s * 0.5, y - s, x + s, y - s * 0.3, x, y + s * 0.35)
  ctx.fill()
}

const DECOR = {
  snow: {
    layer: 'front',
    draw(ctx, t, W, H, P, k) {
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 70; i++) {
        const speed = (40 + rnd(i, 1) * 80) * k
        const y = wrap(rnd(i, 2) * (H + 40) + t * speed, H + 40) - 20
        const x = rnd(i, 3) * W + Math.sin(t * 0.8 + i) * 22 * k
        ctx.globalAlpha = 0.45 + rnd(i, 4) * 0.45
        ctx.beginPath()
        ctx.arc(x, y, (2.5 + rnd(i, 5) * 5.5) * k, 0, TAU)
        ctx.fill()
      }
    },
  },
  twinkle: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      for (let i = 0; i < 28; i++) {
        ctx.globalAlpha = 0.15 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7))
        ctx.fillStyle = i % 3 ? P.accent2 : '#ffffff'
        sparkle(ctx, rnd(i, 1) * W, rnd(i, 2) * H, (8 + (i % 4) * 6) * k)
      }
    },
  },
  ornaments: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      const xs = [0.05, 0.14, 0.24, 0.76, 0.86, 0.95]
      const reach = H > W * 1.5 ? 1 : 0.35 // posts have little room above the content
      xs.forEach((fx, i) => {
        const len = (50 + rnd(i, 1) * 140) * k * reach
        const r = (24 + rnd(i, 2) * 16) * k
        const a = Math.sin(t * 1.3 + i) * 0.08
        const x0 = fx * W
        const bx = x0 + Math.sin(a) * len
        const by = Math.cos(a) * len
        ctx.strokeStyle = rgba(P.accent2, 0.8)
        ctx.lineWidth = 2 * k
        ctx.beginPath()
        ctx.moveTo(x0, 0)
        ctx.lineTo(bx, by)
        ctx.stroke()
        ctx.fillStyle = P.accent2
        ctx.fillRect(bx - r * 0.25, by - 4 * k, r * 0.5, 10 * k)
        const c = [P.accent, P.accent2, '#ffffff'][i % 3]
        const g = ctx.createRadialGradient(bx - r * 0.35, by + r * 0.6, r * 0.1, bx, by + r, r)
        g.addColorStop(0, '#ffffff')
        g.addColorStop(0.25, c)
        g.addColorStop(1, rgba(c, 0.75))
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(bx, by + r, r, 0, TAU)
        ctx.fill()
      })
    },
  },
  fireworks: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      const period = 2.6
      for (let b = 0; b < 5; b++) {
        const tt = t + b * 0.52
        const cycle = Math.floor(tt / period)
        const p = (tt % period) / period
        if (p > 0.7) continue
        const q = p / 0.7
        const cx = (0.12 + rnd(b * 7 + cycle, 1) * 0.76) * W
        const cy = (0.08 + rnd(b * 7 + cycle, 2) * 0.34) * H
        const R = (140 + rnd(b, 3) * 100) * k * (1 - (1 - q) ** 3)
        const c = P.confetti[(b + cycle) % P.confetti.length]
        ctx.fillStyle = c
        ctx.globalAlpha = 1 - q
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * TAU
          ctx.beginPath()
          ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R + q * q * 40 * k, 4.5 * k, 0, TAU)
          ctx.fill()
        }
      }
    },
  },
  kolam: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      const R = 230 * k
      ;[[0, 0], [W, 0], [0, H], [W, H]].forEach(([cx, cy], n) => {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(t * 0.12 * (n % 2 ? -1 : 1))
        ctx.globalAlpha = 0.4
        ;[0.35, 0.62, 0.9].forEach((f, ring) => {
          const count = 10 + ring * 8
          ctx.fillStyle = [P.accent, '#ffffff', P.accent2][ring]
          for (let i = 0; i < count; i++) {
            const a = (i / count) * TAU
            ctx.beginPath()
            ctx.arc(Math.cos(a) * R * f, Math.sin(a) * R * f, 5 * k, 0, TAU)
            ctx.fill()
          }
        })
        ctx.strokeStyle = P.accent
        ctx.lineWidth = 3 * k
        for (let i = 0; i < 8; i++) {
          ctx.save()
          ctx.rotate((i / 8) * TAU)
          ctx.beginPath()
          ctx.ellipse(R * 0.48, 0, R * 0.2, R * 0.08, 0, 0, TAU)
          ctx.stroke()
          ctx.restore()
        }
        ctx.restore()
      })
    },
  },
  bunting: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      garland(ctx, t, W, k, (x, y, i, sway) => {
        ctx.fillStyle = P.bunting[i % P.bunting.length]
        ctx.beginPath()
        ctx.moveTo(x - 26 * k, y)
        ctx.lineTo(x + 26 * k, y)
        ctx.lineTo(x + sway * 6 * k, y + 58 * k)
        ctx.closePath()
        ctx.fill()
      })
    },
  },
  leaves: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      garland(ctx, t, W, k, (x, y, i, sway) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(sway * 0.1)
        ctx.fillStyle = i % 2 ? '#3f8f2a' : '#5fb236'
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(20 * k, 34 * k, 0, 78 * k)
        ctx.quadraticCurveTo(-20 * k, 34 * k, 0, 0)
        ctx.fill()
        ctx.restore()
      })
    },
  },
  diyas: {
    layer: 'front',
    draw(ctx, t, W, H, P, k) {
      const n = 5
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n) * W
        const y = H - 46 * k
        const g = ctx.createRadialGradient(x, y - 40 * k, 0, x, y - 40 * k, 110 * k)
        g.addColorStop(0, 'rgba(255,200,80,0.45)')
        g.addColorStop(1, 'rgba(255,200,80,0)')
        ctx.fillStyle = g
        ctx.fillRect(x - 110 * k, y - 150 * k, 220 * k, 220 * k)
        ctx.fillStyle = '#c4581b'
        ctx.beginPath()
        ctx.ellipse(x, y, 52 * k, 26 * k, 0, 0, Math.PI)
        ctx.fill()
        ctx.fillStyle = '#e07a2e'
        ctx.beginPath()
        ctx.ellipse(x, y, 52 * k, 9 * k, 0, 0, TAU)
        ctx.fill()
        const f = 1 + 0.12 * Math.sin(t * 11 + i * 2.1)
        ctx.fillStyle = '#ffd166'
        ctx.beginPath()
        ctx.moveTo(x, y - 62 * k * f)
        ctx.quadraticCurveTo(x + 16 * k, y - 18 * k, x, y - 6 * k)
        ctx.quadraticCurveTo(x - 16 * k, y - 18 * k, x, y - 62 * k * f)
        ctx.fill()
        ctx.fillStyle = '#fff3c4'
        ctx.beginPath()
        ctx.ellipse(x, y - 20 * k, 5 * k, 11 * k, 0, 0, TAU)
        ctx.fill()
      }
    },
  },
  tricolor: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      const bands = ['#ff9933', '#ffffff', '#138808']
      const wave = (y0, dir) => {
        bands.forEach((c, b) => {
          ctx.fillStyle = c
          ctx.globalAlpha = 0.9
          ctx.beginPath()
          const top = y0 + dir * b * 26 * k
          for (let x = 0; x <= W; x += 20 * k) {
            const y = top + Math.sin(x / (160 * k) + t * 1.6) * 12 * k
            if (x === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          for (let x = W; x >= 0; x -= 20 * k) ctx.lineTo(x, top + dir * 26 * k + Math.sin(x / (160 * k) + t * 1.6) * 12 * k)
          ctx.closePath()
          ctx.fill()
        })
      }
      wave(-14 * k, 1)
      wave(H + 14 * k, -1)
    },
  },
  track: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      ctx.strokeStyle = rgba('#ffffff', 0.16)
      ctx.lineWidth = 4 * k
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.ellipse(W / 2, H + 120 * k, W * 0.55 + i * 70 * k, 260 * k + i * 70 * k, 0, Math.PI, TAU)
        ctx.stroke()
      }
      ctx.lineWidth = 5 * k
      for (let i = 0; i < 14; i++) {
        const y = rnd(i, 1) * H
        const len = (120 + rnd(i, 2) * 220) * k
        const x = wrap(rnd(i, 3) * W + t * (500 + rnd(i, 4) * 400) * k, W + len) - len
        ctx.strokeStyle = rgba(i % 2 ? P.accent : '#ffffff', 0.2)
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + len, y)
        ctx.stroke()
      }
    },
  },
  confetti: {
    layer: 'front',
    draw(ctx, t, W, H, P, k) {
      for (let i = 0; i < 48; i++) {
        const span = H + 120 * k
        const y = wrap(rnd(i, 2) * span + t * (70 + rnd(i, 3) * 110) * k, span) - 60 * k
        const x = rnd(i, 1) * W + Math.sin(t * 1.4 + i) * 18 * k
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(t * (1 + rnd(i, 4) * 2) + i)
        ctx.globalAlpha = 0.8
        ctx.fillStyle = P.confetti[i % P.confetti.length]
        ctx.fillRect(-7 * k, -12 * k, 14 * k, 24 * k)
        ctx.restore()
      }
    },
  },
  curtains: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      const cw = W * 0.12
      for (const side of [0, 1]) {
        const x0 = side ? W - cw : 0
        const g = ctx.createLinearGradient(x0, 0, x0 + cw, 0)
        for (let f = 0; f <= 4; f++) {
          g.addColorStop(f / 4, f % 2 ? P.curtain : '#3d0410')
        }
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(x0, 0)
        ctx.lineTo(x0 + cw, 0)
        const sway = Math.sin(t * 0.9 + side) * 8 * k
        ctx.quadraticCurveTo(x0 + cw * (side ? 0.2 : 0.8) + sway, H * 0.5, x0 + cw * (side ? 0.6 : 0.4), H)
        ctx.lineTo(side ? W : 0, H)
        ctx.closePath()
        ctx.fill()
      }
      ctx.fillStyle = P.curtain
      ctx.fillRect(0, 0, W, 40 * k)
      for (let x = 0; x < W; x += 90 * k) {
        ctx.beginPath()
        ctx.arc(x + 45 * k, 40 * k, 45 * k, 0, Math.PI)
        ctx.fill()
      }
      ctx.fillStyle = P.accent
      ctx.fillRect(0, 36 * k, W, 6 * k)
    },
  },
  spotlights: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      ;[0, 1].forEach((s) => {
        const x0 = s ? W * 0.85 : W * 0.15
        const a = Math.sin(t * 0.6 + s * 2) * 0.25 + (s ? -0.25 : 0.25)
        ctx.save()
        ctx.translate(x0, -20 * k)
        ctx.rotate(a)
        const g = ctx.createLinearGradient(0, 0, 0, H)
        g.addColorStop(0, 'rgba(255,245,210,0.3)')
        g.addColorStop(1, 'rgba(255,245,210,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(-30 * k, 0)
        ctx.lineTo(30 * k, 0)
        ctx.lineTo(260 * k, H * 1.1)
        ctx.lineTo(-260 * k, H * 1.1)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      })
    },
  },
  caps: {
    layer: 'front',
    draw(ctx, t, W, H, P, k) {
      for (let i = 0; i < 6; i++) {
        const span = H + 300 * k
        const y = span - wrap(rnd(i, 1) * span + t * (90 + rnd(i, 2) * 70) * k, span) - 150 * k
        const x = (0.08 + rnd(i, 3) * 0.84) * W
        const s = (34 + rnd(i, 4) * 16) * k
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(Math.sin(t * 1.5 + i) * 0.5)
        ctx.globalAlpha = 0.85
        ctx.fillStyle = '#111827'
        ctx.beginPath()
        ctx.moveTo(0, -s * 0.55)
        ctx.lineTo(s, 0)
        ctx.lineTo(0, s * 0.55)
        ctx.lineTo(-s, 0)
        ctx.closePath()
        ctx.fill()
        ctx.fillRect(-s * 0.45, 0, s * 0.9, s * 0.5)
        ctx.strokeStyle = P.accent
        ctx.lineWidth = 3 * k
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(s * 0.8, s * 0.2)
        ctx.lineTo(s * 0.8, s * 0.75)
        ctx.stroke()
        ctx.restore()
      }
    },
  },
  balloons: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      for (let i = 0; i < 9; i++) {
        const span = H + 400 * k
        const y = span - wrap(rnd(i, 1) * span + t * (50 + rnd(i, 2) * 50) * k, span) - 120 * k
        const x = (0.05 + rnd(i, 3) * 0.9) * W + Math.sin(t + i) * 20 * k
        const rx = (40 + rnd(i, 4) * 14) * k
        const c = P.confetti[i % P.confetti.length]
        ctx.globalAlpha = 0.85
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'
        ctx.lineWidth = 2 * k
        ctx.beginPath()
        ctx.moveTo(x, y + rx * 1.25)
        ctx.quadraticCurveTo(x + 14 * k, y + rx * 2, x, y + rx * 3)
        ctx.stroke()
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.ellipse(x, y, rx, rx * 1.22, 0, 0, TAU)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.35)'
        ctx.beginPath()
        ctx.ellipse(x - rx * 0.35, y - rx * 0.45, rx * 0.18, rx * 0.3, -0.5, 0, TAU)
        ctx.fill()
      }
    },
  },
  hearts: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      for (let i = 0; i < 16; i++) {
        const span = H + 200 * k
        const y = span - wrap(rnd(i, 1) * span + t * (30 + rnd(i, 2) * 40) * k, span) - 100 * k
        ctx.globalAlpha = 0.28
        ctx.fillStyle = i % 2 ? P.accent : P.accent2
        heart(ctx, rnd(i, 3) * W + Math.sin(t + i) * 16 * k, y, (24 + rnd(i, 4) * 26) * k)
      }
    },
  },
  shapes: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      for (let i = 0; i < 18; i++) {
        const x = rnd(i, 1) * W + Math.sin(t * 0.7 + i) * 24 * k
        const y = rnd(i, 2) * H + Math.cos(t * 0.6 + i) * 24 * k
        const s = (18 + rnd(i, 3) * 26) * k
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(t * 0.4 * (i % 2 ? 1 : -1) + i)
        ctx.globalAlpha = 0.25
        const c = [P.accent, P.accent2, '#ffffff'][i % 3]
        ctx.fillStyle = c
        ctx.strokeStyle = c
        ctx.lineWidth = 6 * k
        const kind = i % 4
        ctx.beginPath()
        if (kind === 0) {
          ctx.arc(0, 0, s, 0, TAU)
          ctx.fill()
        } else if (kind === 1) {
          ctx.moveTo(0, -s)
          ctx.lineTo(s, s * 0.8)
          ctx.lineTo(-s, s * 0.8)
          ctx.closePath()
          ctx.fill()
        } else if (kind === 2) {
          ctx.rect(-s * 0.8, -s * 0.8, s * 1.6, s * 1.6)
          ctx.stroke()
        } else {
          ctx.moveTo(-s * 1.2, 0)
          for (let q = 1; q <= 4; q++) ctx.quadraticCurveTo(-s * 1.2 + (q - 0.5) * s * 0.6, q % 2 ? -s * 0.5 : s * 0.5, -s * 1.2 + q * s * 0.6, 0)
          ctx.stroke()
        }
        ctx.restore()
      }
    },
  },
  clouds: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 6; i++) {
        const s = (60 + rnd(i, 1) * 50) * k
        const x = wrap(rnd(i, 2) * W + t * (12 + rnd(i, 3) * 18) * k, W + s * 4) - s * 2
        const y = (0.05 + rnd(i, 4) * 0.85) * H
        ctx.globalAlpha = 0.16
        ctx.beginPath()
        ctx.arc(x, y, s, 0, TAU)
        ctx.arc(x + s * 0.9, y + s * 0.2, s * 0.75, 0, TAU)
        ctx.arc(x - s * 0.9, y + s * 0.25, s * 0.65, 0, TAU)
        ctx.fill()
      }
    },
  },
  atoms: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      ;[[0.13, 0.12, 1], [0.88, 0.5, 0.8], [0.15, 0.86, 0.9]].forEach(([fx, fy, sc], n) => {
        const cx = fx * W
        const cy = fy * H
        const R = 130 * k * sc
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(t * 0.15 + n)
        ctx.globalAlpha = 0.35
        ctx.strokeStyle = P.accent2
        ctx.lineWidth = 3 * k
        for (let o = 0; o < 3; o++) {
          ctx.save()
          ctx.rotate((o / 3) * Math.PI)
          ctx.beginPath()
          ctx.ellipse(0, 0, R, R * 0.36, 0, 0, TAU)
          ctx.stroke()
          const a = t * (1.6 + o * 0.3) + o
          ctx.fillStyle = P.accent
          ctx.beginPath()
          ctx.arc(Math.cos(a) * R, Math.sin(a) * R * 0.36, 8 * k, 0, TAU)
          ctx.fill()
          ctx.restore()
        }
        ctx.fillStyle = P.accent
        ctx.beginPath()
        ctx.arc(0, 0, 14 * k, 0, TAU)
        ctx.fill()
        ctx.restore()
      })
    },
  },
  bokeh: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      for (let i = 0; i < 24; i++) {
        const span = H + 300 * k
        const r = (30 + rnd(i, 1) * 90) * k
        const y = wrap(rnd(i, 2) * span - t * (10 + rnd(i, 3) * 22) * k, span) - 150 * k
        ctx.globalAlpha = 0.07 + rnd(i, 5) * 0.08
        ctx.fillStyle = P.confetti[i % P.confetti.length]
        ctx.beginPath()
        ctx.arc(rnd(i, 4) * W, y, r, 0, TAU)
        ctx.fill()
      }
    },
  },
  rays: {
    layer: 'back',
    draw(ctx, t, W, H, P, k) {
      const cx = W / 2
      const cy = H * 0.36
      const L = Math.max(W, H) * 1.5
      ctx.globalAlpha = 0.07
      ctx.fillStyle = P.accent2
      for (let i = 0; i < 24; i += 2) {
        const a0 = (i / 24) * TAU + t * 0.05
        const a1 = ((i + 1) / 24) * TAU + t * 0.05
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(a0) * L, cy + Math.sin(a0) * L)
        ctx.lineTo(cx + Math.cos(a1) * L, cy + Math.sin(a1) * L)
        ctx.fill()
      }
    },
  },
}

// Two short garlands from the top corners, leaving the centre (logo, heading) clear.
function garland(ctx, t, W, k, piece) {
  for (const [x0, x1] of [[0, W * 0.38], [W * 0.62, W]]) {
    const sag = 60 * k
    const yAt = (x) => 8 * k + sag * Math.sin((Math.PI * (x - x0)) / (x1 - x0))
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'
    ctx.lineWidth = 2 * k
    ctx.beginPath()
    for (let x = x0; x <= x1; x += 10 * k) {
      if (x === x0) ctx.moveTo(x, yAt(x))
      else ctx.lineTo(x, yAt(x))
    }
    ctx.stroke()
    let i = 0
    for (let x = x0 + 30 * k; x < x1 - 20 * k; x += 64 * k) piece(x, yAt(x), i, Math.sin(t * 2 + i++))
  }
}

export const DECOR_NAMES = Object.keys(DECOR)

// Draws the named decorations of one layer.
export function drawDecor(ctx, names, layer, t, W, H, P) {
  const k = W / 1080
  for (const n of names || []) {
    const d = DECOR[n]
    if (!d || d.layer !== layer) continue
    ctx.save()
    d.draw(ctx, t, W, H, P, k)
    ctx.restore()
  }
}
