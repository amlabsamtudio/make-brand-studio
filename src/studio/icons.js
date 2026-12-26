import { FONTS } from '../brand.js'

// Social / contact icons for the "Follow us" card, drawn with canvas paths (no image files).
// Each platform is shown when the brand kit has a value for its key.
export const PLATFORMS = [
  { key: 'instagram', label: (v) => '@' + v.replace(/^@/, '') },
  { key: 'youtube', label: (v) => v },
  { key: 'facebook', label: (v) => v },
  { key: 'whatsapp', label: (v) => v },
  { key: 'website', label: (v) => v.replace(/^https?:\/\//, '').replace(/\/$/, '') },
  { key: 'phone', label: (v) => v },
]

export const activePlatforms = (brand) =>
  PLATFORMS.filter((p) => String(brand?.[p.key] || '').trim()).map((p) => ({ key: p.key, text: p.label(String(brand[p.key]).trim()) }))

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

// Draws the icon centred on (x, y), `s` pixels wide.
export function drawIcon(ctx, key, x, y, s) {
  const h = s / 2
  ctx.save()
  ctx.translate(x, y)
  if (key === 'instagram') {
    const g = ctx.createLinearGradient(-h, h, h, -h)
    g.addColorStop(0, '#feda75')
    g.addColorStop(0.35, '#fa7e1e')
    g.addColorStop(0.6, '#d62976')
    g.addColorStop(1, '#4f5bd5')
    ctx.fillStyle = g
    rr(ctx, -h, -h, s, s, s * 0.28)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = s * 0.08
    rr(ctx, -h * 0.62, -h * 0.62, s * 0.62, s * 0.62, s * 0.18)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, s * 0.15, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(s * 0.2, -s * 0.2, s * 0.045, 0, Math.PI * 2)
    ctx.fill()
  } else if (key === 'youtube') {
    ctx.fillStyle = '#ff0000'
    rr(ctx, -h, -h * 0.7, s, s * 0.7, s * 0.2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.moveTo(-s * 0.12, -s * 0.17)
    ctx.lineTo(s * 0.2, 0)
    ctx.lineTo(-s * 0.12, s * 0.17)
    ctx.closePath()
    ctx.fill()
  } else if (key === 'facebook') {
    ctx.fillStyle = '#1877f2'
    ctx.beginPath()
    ctx.arc(0, 0, h, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.font = `700 ${Math.round(s * 0.72)}px ${FONTS.body}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('f', s * 0.04, s * 0.3)
  } else if (key === 'whatsapp') {
    ctx.fillStyle = '#25d366'
    ctx.beginPath()
    ctx.arc(0, 0, h, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = s * 0.07
    ctx.beginPath()
    ctx.arc(0, 0, s * 0.27, Math.PI * 0.75, Math.PI * 2.6)
    ctx.stroke()
    phone(ctx, s * 0.5, '#fff')
  } else if (key === 'website') {
    ctx.fillStyle = '#0ea5e9'
    ctx.beginPath()
    ctx.arc(0, 0, h, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = s * 0.06
    ctx.beginPath()
    ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2)
    ctx.moveTo(-s * 0.3, 0)
    ctx.lineTo(s * 0.3, 0)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(0, 0, s * 0.13, s * 0.3, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (key === 'phone') {
    ctx.fillStyle = '#22c55e'
    ctx.beginPath()
    ctx.arc(0, 0, h, 0, Math.PI * 2)
    ctx.fill()
    phone(ctx, s * 0.62, '#fff')
  }
  ctx.restore()
}

// A telephone handset centred on the origin.
function phone(ctx, s, color) {
  ctx.save()
  ctx.rotate(-Math.PI / 4)
  ctx.fillStyle = color
  rr(ctx, -s * 0.12, -s * 0.42, s * 0.24, s * 0.84, s * 0.1)
  ctx.fill()
  rr(ctx, -s * 0.22, -s * 0.46, s * 0.3, s * 0.2, s * 0.08)
  ctx.fill()
  rr(ctx, -s * 0.22, s * 0.26, s * 0.3, s * 0.2, s * 0.08)
  ctx.fill()
  ctx.restore()
}
