export function fileSlug(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'video'
}

export function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}

export const fmtClock = (s) => {
  s = Math.max(0, s)
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

// Length advice for the format being made.
export function sizeStatus(tpl, sec) {
  const s = Math.round(sec)
  if (tpl && tpl.kind === 'short') {
    if (s <= 60) return { level: 'ok', text: `${s}s: fits Reels, YouTube Shorts and Stories.` }
    if (s <= 90) return { level: 'ok', text: `${s}s: fits Reels and Shorts. Stories split it into 60s parts.` }
    if (s <= 180) return { level: 'warn', text: `${s}s: Reels and Shorts allow up to 3 min, but short reels travel further. Try fewer photos or less time per photo.` }
    return { level: 'bad', text: `${s}s is longer than Reels and Shorts allow (3 min).` }
  }
  if (s <= 60) return { level: 'ok', text: `${s}s video post. For a photo post, use Carousel or Single post below.` }
  return { level: 'warn', text: `${s}s: feed videos post as Reels on Instagram. Consider a carousel instead.` }
}
