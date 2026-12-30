import { describe, it, expect } from 'vitest'
import { THEMES, paletteOf } from './themes.js'
import { FORMATS } from './formats.js'
import { brandDefaults, logoOn, logoBox, LOGO_POSITIONS } from './brandkit.js'
import { makeTemplate, defaultsFor, timeline, segAt, normalizeData, audioPlan, FIELDS, collectIds } from './engine.js'
import { musicId, TRACKS, MUSIC_OPTIONS, trackSeconds } from './music.js'
import { DECOR_NAMES } from './decor.js'
import { isHex } from './color.js'
import { crc32, zipBytes } from '../lib/zip.js'

// A canvas context that accepts every call and records text, so draw() can run in Node.
function fakeCtx() {
  const calls = { text: [], images: 0, errors: [] }
  const grad = { addColorStop: () => {} }
  const state = { font: '10px sans-serif', globalAlpha: 1 }
  const ctx = new Proxy(state, {
    get(target, key) {
      if (key === 'calls') return calls
      if (key === 'measureText') return (s) => ({ width: String(s).length * (parseFloat(/(\d+(\.\d+)?)px/.exec(target.font)?.[1]) || 10) * 0.55 })
      if (key === 'fillText') return (s, x, y) => {
        if (![x, y].every(Number.isFinite)) calls.errors.push(`fillText at ${x},${y}: ${s}`)
        calls.text.push(String(s))
      }
      if (key === 'drawImage') return (...a) => {
        if (!a.slice(1).every(Number.isFinite)) calls.errors.push('drawImage NaN')
        calls.images++
      }
      if (/^create(Linear|Radial)Gradient$/.test(key)) return (...a) => {
        if (!a.every(Number.isFinite)) calls.errors.push(`${key} NaN`)
        return grad
      }
      if (key in target) return target[key]
      return () => {}
    },
    set(target, key, v) {
      if (key === 'globalAlpha' && !Number.isFinite(v)) calls.errors.push('globalAlpha NaN')
      target[key] = v
      return true
    },
  })
  return ctx
}
const photo = { width: 1600, height: 1200 }
const logo = { width: 600, height: 200 }
const assets = (withMedia) => ({ img: (id) => (withMedia && id ? (id === 'logo' ? logo : photo) : null), gray: () => null, video: () => null })

describe('themes', () => {
  it('have unique keys, valid colours and known decorations', () => {
    expect(new Set(THEMES.map((t) => t.key)).size).toBe(THEMES.length)
    for (const t of THEMES) {
      const P = paletteOf(t, brandDefaults())
      for (const k of ['bg', 'bg2', 'accent', 'accent2', 'ink', 'soft', 'card', 'on', 'title']) expect(isHex(P[k]), `${t.key}.${k}`).toBe(true)
      P.confetti.forEach((c) => expect(isHex(c)).toBe(true))
      t.decor.forEach((d) => expect(DECOR_NAMES).toContain(d))
      expect(MUSIC_OPTIONS).toContain(defaultsFor(t.key).music)
      expect(defaultsFor(t.key).title).toBeTruthy()
    }
  })
  it('includes the Christmas template with Christmas decorations', () => {
    const x = THEMES.find((t) => t.key === 'christmas')
    expect(x.decor).toEqual(expect.arrayContaining(['snow', 'ornaments']))
  })
  it('brand themes follow the brand colours', () => {
    const P = paletteOf(THEMES.find((t) => t.key === 'daily'), { ...brandDefaults(), accent: '#00ff00' })
    expect(P.accent).toBe('#00ff00')
  })
})

describe('timeline', () => {
  it('is title, photos, credits, follow us, end to end', () => {
    const d = { ...defaultsFor('daily'), photos: ['a', 'b', 'c'], titleSec: 3, photoSec: 2, endSec: 3 }
    const tl = timeline(d)
    expect(tl.segs.map((s) => s.kind)).toEqual(['title', 'photo', 'photo', 'photo', 'credits', 'follow'])
    expect(tl.total).toBe(3 + 6 + 3 + 3)
    expect(segAt(tl, 3.5).kind).toBe('photo')
    expect(segAt(tl, 14.9).kind).toBe('follow')
  })
  it('drops credits and follow us when switched off or empty', () => {
    const d = { ...defaultsFor('daily'), credits: '', showFollow: false }
    expect(timeline(d).segs.map((s) => s.kind)).toEqual(['title', 'photo'])
  })
  it('clamps bad timing values', () => {
    const tl = timeline({ ...defaultsFor('daily'), titleSec: 'x', photoSec: 999 })
    expect(tl.segs[0].dur).toBe(3)
    expect(tl.segs[1].dur).toBe(10)
  })
})

describe('drawing', () => {
  for (const f of FORMATS) {
    for (const th of THEMES) {
      it(`${th.key} in ${f.key} draws every moment without errors`, () => {
        for (const withMedia of [false, true]) {
          for (const style of ['Framed', 'Full screen', 'Polaroid']) {
            const brand = { ...brandDefaults(), logo: withMedia ? 'logo' : '', youtube: 'Sunrise TV', facebook: 'sunrise', phone: '+91 98765 43210' }
            const tpl = makeTemplate(th.key, f.key, brand)
            const d = { ...defaultsFor(th.key), photoStyle: style, photos: withMedia ? ['p1', 'p2', 'p3', 'p4', 'p5'] : [] }
            const total = tpl.duration(d)
            const ctx = fakeCtx()
            for (let i = 0; i <= 24; i++) tpl.draw(ctx, (total * i) / 24 - (i === 24 ? 0.001 : 0), d, assets(withMedia))
            for (let i = 0; i < tpl.slides(d); i++) tpl.slide(i).draw(ctx, 0, d, assets(withMedia))
            tpl.collage().draw(ctx, 0, d, assets(withMedia))
            expect(ctx.calls.errors).toEqual([])
            expect(ctx.calls.text.join(' ')).toContain(withMedia ? '' : 'ADD PHOTOS')
          }
        }
      })
    }
  }
  it('shows the title, captions, credits and handle', () => {
    const tpl = makeTemplate('christmas', 'reel', brandDefaults())
    const d = { ...defaultsFor('christmas'), photos: ['p1'] }
    const ctx = fakeCtx()
    for (let i = 0; i < tpl.slides(d); i++) tpl.slide(i).draw(ctx, 0, d, assets(true))
    const all = ctx.calls.text.join(' | ')
    expect(all).toContain('Merry')
    expect(all).toContain('Carol singing')
    expect(all).toContain('Organised by the Cultural Committee')
    expect(all).toContain('@sunrisestudio')
  })
})

describe('logo placement', () => {
  it('follows the "show on" choice', () => {
    const b = brandDefaults()
    expect(['title', 'photo', 'credits', 'follow'].every((p) => logoOn(b, p))).toBe(true)
    expect(logoOn({ ...b, logoShow: 'Nowhere' }, 'title')).toBe(false)
    expect(logoOn({ ...b, logoShow: 'Photos only' }, 'photo')).toBe(true)
    expect(logoOn({ ...b, logoShow: 'Photos only' }, 'title')).toBe(false)
    expect(logoOn({ ...b, logoShow: 'Title & ending only' }, 'photo')).toBe(false)
    const custom = { ...b, logoShow: 'Choose parts below', logoOnTitle: false, logoOnPhoto: true, logoOnCredits: false, logoOnFollow: true }
    expect(['title', 'photo', 'credits', 'follow'].map((p) => logoOn(custom, p))).toEqual([false, true, false, true])
  })
  it('keeps every position inside the safe area', () => {
    for (const f of FORMATS) for (const pos of LOGO_POSITIONS) {
      const b = logoBox(pos, f.safe, 200, 90)
      expect(b.x).toBeGreaterThanOrEqual(f.safe.x)
      expect(b.y).toBeGreaterThanOrEqual(f.safe.y)
      expect(b.x + b.w).toBeLessThanOrEqual(f.safe.x + f.safe.w)
      expect(b.y + b.h).toBeLessThanOrEqual(f.safe.y + f.safe.h)
    }
  })
  it('draws the logo image only on the chosen parts', () => {
    const d = { ...defaultsFor('daily'), photos: [] }
    const count = (logoShow) => {
      const tpl = makeTemplate('daily', 'reel', { ...brandDefaults(), logo: 'logo', logoShow })
      const ctx = fakeCtx()
      tpl.slide(0).draw(ctx, 0, d, { img: (id) => (id === 'logo' ? logo : null) })
      return ctx.calls.images
    }
    expect(count('Every slide')).toBe(1)
    expect(count('Photos only')).toBe(0)
  })
})

describe('music', () => {
  it('picks a built-in track, an upload or nothing', () => {
    expect(musicId({ music: 'Cheerful' })).toBe('music:Cheerful')
    expect(musicId({ music: 'My upload', audio: 'a123' })).toBe('a123')
    expect(musicId({ music: 'My upload', audio: '' })).toBe('')
    expect(musicId({ music: 'None' })).toBe('')
  })
  it('plans the track under the whole video, looped, from the chosen start', () => {
    const d = { ...defaultsFor('daily'), music: 'Calm Piano', musicStart: 4, musicVol: 0.5 }
    const [p] = audioPlan(null, d, 20)
    expect(p).toMatchObject({ id: 'music:Calm Piano', start: 0, dur: 20, loop: true, gain: 0.5, offset: 4 })
    expect(audioPlan(null, { ...d, music: 'None' }, 20)).toEqual([])
  })
  it('every track is a whole number of bars', () => {
    for (const name of Object.keys(TRACKS)) expect(trackSeconds(name)).toBeGreaterThan(8)
  })
})

describe('data', () => {
  it('normalizes saved data over defaults and drops wrong types', () => {
    const d = normalizeData(defaultsFor('daily'), { title: 'Hi', photos: ['a', 3, 'b'], titleSec: '5', junk: 1 })
    expect(d.title).toBe('Hi')
    expect(d.photos).toEqual(['a', 'b'])
    expect(d.titleSec).toBe(3)
    expect(d.junk).toBeUndefined()
  })
  it('collects photo and music ids', () => {
    const ids = collectIds(FIELDS, { ...defaultsFor('daily'), bgImage: '', pieces: [], photos: ['p1', 'p2'], audio: 'm1' })
    expect([...ids].sort()).toEqual(['m1', 'p1', 'p2'])
  })
})

describe('zip', () => {
  it('computes the standard CRC-32', () => {
    expect(crc32(new TextEncoder().encode('The quick brown fox jumps over the lazy dog'))).toBe(0x414fa339)
  })
  it('writes a well-formed archive', () => {
    const z = zipBytes([{ name: 'a.txt', bytes: new TextEncoder().encode('hello') }])
    const v = new DataView(z.buffer)
    expect(v.getUint32(0, true)).toBe(0x04034b50)
    expect(v.getUint32(z.length - 22, true)).toBe(0x06054b50)
    expect(v.getUint16(z.length - 12, true)).toBe(1)
  })
})

import { pieceAt, handleAt, normalizePiece, pieceVisible, DESIGN_KEYS, newPiece } from './engine.js'

describe('own background and pieces', () => {
  const A = { img: (id) => (id === 'bg' ? { width: 1080, height: 1920 } : id === 'star' ? { width: 400, height: 200 } : null) }
  it('draws a custom background and pieces in every part without errors', () => {
    for (const f of FORMATS) {
      const tpl = makeTemplate('diwali', f.key, brandDefaults())
      const d = {
        ...defaultsFor('diwali'),
        bgImage: 'bg',
        bgFit: 'Fit whole image',
        emblemImage: 'star',
        pieces: [
          { ...newPiece(), image: 'star', x: 0.2, y: 0.8, anim: 'Sway', layer: 'Behind photos & text' },
          { ...newPiece(), emoji: '🪔', show: 'Photos only', anim: 'Float', flip: true },
          { ...newPiece(), emoji: '', image: '' },
        ],
      }
      const ctx = fakeCtx()
      const total = tpl.duration(d)
      for (let i = 0; i < 20; i++) tpl.draw(ctx, (total * i) / 20, d, A)
      tpl.collage().draw(ctx, 0, d, A)
      expect(ctx.calls.errors).toEqual([])
      expect(ctx.calls.images).toBeGreaterThan(20)
    }
  })
  it('finds the topmost visible piece under the pointer, honouring rotation', () => {
    const d = { pieces: [{ ...newPiece(), x: 0.5, y: 0.5, size: 0.2 }, { ...newPiece(), x: 0.52, y: 0.5, size: 0.2, show: 'Photos only' }] }
    expect(pieceAt(d, 1080, 1920, A, 560, 960, 'photo')).toBe(1)
    expect(pieceAt(d, 1080, 1920, A, 560, 960, 'title')).toBe(0)
    expect(pieceAt(d, 1080, 1920, A, 100, 100, 'title')).toBe(-1)
    const wide = { pieces: [{ ...newPiece(), image: 'star', x: 0.5, y: 0.5, size: 0.4, rot: 90 }] } // 432 × 216, turned upright
    expect(pieceAt(wide, 1080, 1920, A, 540, 960 + 200, 'title')).toBe(0)
    expect(pieceAt(wide, 1080, 1920, A, 540 + 200, 960, 'title')).toBe(-1)
  })
  it('finds the resize and rotate handles', () => {
    const p = { ...newPiece(), x: 0.5, y: 0.5, size: 0.2 } // 216 px square at 540, 960
    expect(handleAt(p, 1080, 1920, A, 540 + 108, 960 + 108)).toBe('resize')
    expect(handleAt(p, 1080, 1920, A, 540, 960 - 108 - 70)).toBe('rotate')
    expect(handleAt(p, 1080, 1920, A, 540, 960)).toBe('')
  })
  it('normalizes saved pieces and keeps them through normalizeData', () => {
    const d = normalizeData(defaultsFor('pongal'), { pieces: [{ x: 'a', size: 9, layer: 'nope', emoji: '🌾' }, 'junk', null] })
    expect(d.pieces).toHaveLength(1)
    expect(d.pieces[0]).toMatchObject({ x: 0.5, size: 1.5, layer: 'In front', emoji: '🌾' })
    expect(normalizePiece({}).show).toBe('All slides')
  })
  it('shows pieces on the chosen parts', () => {
    expect(pieceVisible({ show: 'Ending only' }, 'follow')).toBe(true)
    expect(pieceVisible({ show: 'Ending only' }, 'photo')).toBe(false)
    expect(pieceVisible({ show: 'Title & ending' }, 'credits')).toBe(true)
  })
  it('a design carries the look but not the content', () => {
    expect(DESIGN_KEYS).toEqual(expect.arrayContaining(['bgImage', 'pieces', 'emblemImage', 'music']))
    for (const k of ['title', 'photos', 'captions', 'credits']) expect(DESIGN_KEYS).not.toContain(k)
  })
  it('collects piece and background images for saving', () => {
    const ids = collectIds(FIELDS, { ...defaultsFor('daily'), bgImage: 'bg', pieces: [{ ...newPiece(), image: 'star' }] })
    expect([...ids].sort()).toEqual(['bg', 'star'])
  })
})

import { darkText } from './engine.js'
describe('text on your own background', () => {
  const A = (b) => ({ img: (id) => (id ? { width: 10, height: 10 } : null), brightness: () => b })
  it('turns dark on bright backgrounds in Auto, and follows a manual choice', () => {
    const d = { ...defaultsFor('diwali'), bgImage: 'bg', bgDim: 0 }
    expect(darkText(d, A(0.9))).toBe(true)
    expect(darkText(d, A(0.2))).toBe(false)
    expect(darkText({ ...d, bgDim: 0.6 }, A(0.9))).toBe(false)
    expect(darkText({ ...d, bgText: 'Light text' }, A(0.9))).toBe(false)
    expect(darkText({ ...d, bgText: 'Dark text' }, A(0.1))).toBe(true)
    expect(darkText({ ...d, bgImage: '' }, A(0.9))).toBe(false)
  })
})

describe('text style', () => {
  it('defaults to the template style and shares the choice in designs', () => {
    const d = defaultsFor('daily')
    expect(d.textColor + d.titleFontName + d.textFontName).toBe('')
    expect(DESIGN_KEYS).toEqual(expect.arrayContaining(['textColor', 'titleFontName', 'textFontName']))
  })
})

describe('year recap ending', () => {
  it('holds the roll, then black, then the closing message', () => {
    const tl = timeline({ ...defaultsFor('recap'), photos: ['a'] })
    expect(tl.segs.map((s) => s.kind).slice(-2)).toEqual(['black', 'outro'])
    expect(tl.segs.filter((s) => s.kind === 'photo')).toHaveLength(35)
    expect(tl.total).toBe(6 + 35 + 2 + 3)
  })
})
