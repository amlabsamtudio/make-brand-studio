// Built-in backgrounds and set pieces (public/art). Like the built-in music they are in-memory
// assets: project data holds only the id, and they are never stored or exported.
import { addVirtual, getAsset } from '../lib/assets.js'

const piece = (name, x, y, size) => ({ image: 'art:' + name, emoji: '', x, y, size, rot: 0, opacity: 1, flip: false, layer: 'Behind', show: 'Title & ending', anim: 'None' })
const look = (bg, decor, pieces) => ({ bgImage: 'art:' + bg, bgDim: 0, decor, pieces })

// Fresh objects each call, because the studio edits pieces in place.
export function artFor(themeKey) {
  if (themeKey === 'pongal') return look('bg-pongal', false, [piece('pongal-1', 0.26, 0.84, 0.46), piece('pongal-2', 0.74, 0.85, 0.44)])
  if (themeKey === 'christmas') return look('bg-christmas', true, [piece('christmas-1', 0.29, 0.86, 0.5), piece('christmas-2', 0.78, 0.83, 0.36)])
  if (themeKey === 'daily') return look('bg-temple', false, [piece('andal', 0.17, 0.83, 0.25), piece('vishnu', 0.83, 0.83, 0.27)])
  return {}
}

const pending = new Map()
function load(id) {
  if (!pending.has(id)) {
    pending.set(
      id,
      fetch(`${import.meta.env.BASE_URL}art/${id.slice(4)}.webp`)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.statusText))))
        // Some servers send no image type for .webp, so set it here.
        .then((b) => addVirtual(id, new Blob([b], { type: 'image/webp' }), id.slice(4)))
        .catch(() => pending.delete(id)),
    )
  }
  return pending.get(id)
}

export const artIds = (d) => [d.bgImage, ...(d.pieces || []).map((p) => p.image)].filter((id) => id && id.startsWith('art:'))
export const ensureArt = (d) => Promise.all(artIds(d).filter((id) => !getAsset(id)).map(load))
