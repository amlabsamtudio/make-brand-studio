import { ref, watch } from 'vue'
import { addVirtual, getAsset, assetTick } from '../lib/assets.js'

// Built-in music: short loopable tracks synthesised in the browser with an OfflineAudioContext.
// They are original (generated from the note data below), so a video using them carries no
// third-party copyright. Each is rendered once on demand, turned into a WAV blob and registered as
// an in-memory asset with the id `music:<name>`, so preview and export treat it exactly like an
// uploaded file. They are never stored in IndexedDB or embedded in saved projects.

export const MUSIC_NONE = 'None'
export const MUSIC_UPLOAD = 'My upload'
const RATE = 44100

const C = [60, 64, 67]
const G = [55, 59, 62]
const Am = [57, 60, 64]
const F = [53, 57, 60]
const Dm = [50, 53, 57]
const Em = [52, 55, 59]

// bars: one chord per bar. Instruments are switched on per track.
export const TRACKS = {
  Cheerful: { bpm: 112, bars: [C, G, Am, F, C, G, F, G], arp: 'pluck', bass: 'half', kick: 'half', clap: true, hats: 8, gain: 0.9 },
  'Festive Bells': { bpm: 120, bars: [C, Am, F, G, C, Am, Dm, G], pad: true, bass: 'half', hats: 16, shaker: true, melody: 'bells', gain: 0.9 },
  Celebration: { bpm: 124, bars: [Am, F, C, G, Am, F, C, G], stabs: true, bass: 'eighth', kick: 'four', clap: true, hats: 8, gain: 0.85 },
  'Calm Piano': { bpm: 76, bars: [C, Em, Am, F, C, G, F, G], arp: 'piano', pad: true, bass: 'whole', gain: 1 },
  Inspiring: { bpm: 96, bars: [F, C, G, Am, F, C, G, G], arp: 'piano', pad: true, bass: 'half', kick: 'half', hats: 8, gain: 0.9 },
  'Sports Energy': { bpm: 140, bars: [Am, Am, F, G, Am, Am, F, G], stabs: true, bass: 'eighth', kick: 'four', clap: true, hats: 16, gain: 0.8 },
}
export const MUSIC_OPTIONS = [MUSIC_NONE, ...Object.keys(TRACKS), MUSIC_UPLOAD]

// An original bell tune, as scale degrees of C major over 8 bars of 8 eighth-notes (null = rest).
const BELLS = [
  [76, null, 79, null, 81, 79, 76, null], [72, null, 76, null, 77, 76, 72, null],
  [77, null, 81, null, 84, 81, 77, null], [79, null, 74, null, 79, null, null, null],
  [76, null, 79, null, 81, 79, 76, null], [72, null, 76, null, 77, 76, 72, null],
  [74, 77, 81, 77, 74, null, 77, null], [79, 77, 76, 74, 72, null, null, null],
]

const hz = (m) => 440 * 2 ** ((m - 69) / 12)
export const builtinId = (name) => 'music:' + name
export const isBuiltinId = (id) => typeof id === 'string' && id.startsWith('music:')
export const trackSeconds = (name) => {
  const tr = TRACKS[name]
  return tr ? (tr.bars.length * 4 * 60) / tr.bpm : 0
}

function env(g, t, a, peak, decay) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(peak, t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + decay)
}

function tone(ctx, out, type, f, t, a, peak, decay, filter = 0) {
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.value = f
  const g = ctx.createGain()
  env(g, t, a, peak, decay)
  if (filter) {
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = filter
    o.connect(lp)
    lp.connect(g)
  } else o.connect(g)
  g.connect(out)
  o.start(t)
  o.stop(t + a + decay + 0.05)
}

function noise(ctx) {
  const b = ctx.createBuffer(1, RATE, RATE)
  const d = b.getChannelData(0)
  let s = 12345
  for (let i = 0; i < d.length; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff // deterministic noise
    d[i] = (s / 0x7fffffff) * 2 - 1
  }
  return b
}

function hit(ctx, out, nb, t, hp, peak, decay) {
  const src = ctx.createBufferSource()
  src.buffer = nb
  const f = ctx.createBiquadFilter()
  f.type = 'highpass'
  f.frequency.value = hp
  const g = ctx.createGain()
  env(g, t, 0.002, peak, decay)
  src.connect(f)
  f.connect(g)
  g.connect(out)
  src.start(t)
  src.stop(t + decay + 0.05)
}

function kick(ctx, out, t) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.setValueAtTime(150, t)
  o.frequency.exponentialRampToValueAtTime(45, t + 0.15)
  env(g, t, 0.003, 0.9, 0.3)
  o.connect(g)
  g.connect(out)
  o.start(t)
  o.stop(t + 0.4)
}

// Renders one track into an AudioBuffer.
export async function renderTrack(name) {
  const tr = TRACKS[name]
  if (!tr) return null
  const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext
  const secs = trackSeconds(name)
  const ctx = new Offline(1, Math.ceil(secs * RATE), RATE)
  const out = ctx.createGain()
  out.gain.value = tr.gain
  const comp = ctx.createDynamicsCompressor()
  out.connect(comp)
  comp.connect(ctx.destination)
  const nb = noise(ctx)
  const beat = 60 / tr.bpm
  const bar = beat * 4

  tr.bars.forEach((chord, b) => {
    const t0 = b * bar
    if (tr.pad) chord.forEach((m) => [-6, 6].forEach((det) => {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = hz(m)
      o.detune.value = det
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 900
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.linearRampToValueAtTime(0.035, t0 + 0.4)
      g.gain.setValueAtTime(0.035, t0 + bar - 0.2)
      g.gain.linearRampToValueAtTime(0.0001, t0 + bar)
      o.connect(lp)
      lp.connect(g)
      g.connect(out)
      o.start(t0)
      o.stop(t0 + bar + 0.05)
    }))
    if (tr.arp) {
      const notes = [...chord, chord[0] + 12, chord[2], chord[1], chord[0] + 12, chord[1] + 12]
      for (let i = 0; i < 8; i++) {
        const t = t0 + i * (beat / 2)
        const m = notes[i % notes.length] + 12
        if (tr.arp === 'pluck') tone(ctx, out, 'triangle', hz(m), t, 0.005, 0.22, 0.35, 3000)
        else {
          tone(ctx, out, 'sine', hz(m), t, 0.005, 0.2, 1.1)
          tone(ctx, out, 'triangle', hz(m), t, 0.005, 0.06, 0.6, 2000)
        }
      }
    }
    if (tr.stabs) for (let i = 0; i < 4; i++) chord.forEach((m) => tone(ctx, out, 'sawtooth', hz(m + 12), t0 + i * beat + beat / 2, 0.005, 0.06, 0.18, 2500))
    if (tr.bass) {
      const step = tr.bass === 'eighth' ? beat / 2 : tr.bass === 'half' ? beat * 2 : bar
      for (let t = t0; t < t0 + bar - 0.001; t += step) tone(ctx, out, 'triangle', hz(chord[0] - 12), t, 0.01, 0.4, Math.min(step, 0.9), 600)
    }
    for (let i = 0; i < 4; i++) {
      const t = t0 + i * beat
      if (tr.kick === 'four' || (tr.kick === 'half' && i % 2 === 0)) kick(ctx, out, t)
      if (tr.clap && i % 2 === 1) hit(ctx, out, nb, t, 1200, 0.35, 0.16)
    }
    if (tr.hats) for (let i = 0; i < tr.hats; i++) {
      const t = t0 + i * (bar / tr.hats)
      hit(ctx, out, nb, t, 7000, tr.shaker ? 0.08 + (i % 2) * 0.04 : i % 2 ? 0.1 : 0.06, tr.shaker ? 0.06 : 0.04)
    }
    if (tr.melody === 'bells') BELLS[b % BELLS.length].forEach((m, i) => {
      if (m == null) return
      const t = t0 + i * (beat / 2)
      tone(ctx, out, 'sine', hz(m), t, 0.003, 0.22, 1.2)
      tone(ctx, out, 'sine', hz(m) * 2.76, t, 0.003, 0.06, 0.5)
    })
  })
  return ctx.startRendering()
}

// 16-bit mono WAV.
export function wavBlob(buffer) {
  const data = buffer.getChannelData(0)
  const bytes = new ArrayBuffer(44 + data.length * 2)
  const v = new DataView(bytes)
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  v.setUint32(4, 36 + data.length * 2, true)
  str(8, 'WAVE')
  str(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, buffer.sampleRate, true)
  v.setUint32(28, buffer.sampleRate * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  str(36, 'data')
  v.setUint32(40, data.length * 2, true)
  for (let i = 0; i < data.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true)
  return new Blob([bytes], { type: 'audio/wav' })
}

const pending = new Map()
// Makes sure a built-in track exists as an asset. Resolves to its id, or '' for no music.
export function ensureMusic(name) {
  if (!TRACKS[name]) return Promise.resolve('')
  const id = builtinId(name)
  if (getAsset(id)) return Promise.resolve(id)
  if (!pending.has(id)) {
    pending.set(
      id,
      renderTrack(name)
        .then((buf) => addVirtual(id, wavBlob(buf), name + '.wav'))
        .then(() => id)
        .catch(() => {
          pending.delete(id)
          return ''
        }),
    )
  }
  return pending.get(id)
}

// The asset id that plays for this template's settings, or '' for silence.
export function musicId(d) {
  if (!d || d.music === MUSIC_NONE) return ''
  if (d.music === MUSIC_UPLOAD) return d.audio || ''
  return TRACKS[d.music] ? builtinId(d.music) : ''
}

// Plays the music alongside the preview clock, honouring start offset, loop and volume.
export function useMusicPreview(getData, playing, t, enabled) {
  const el = ref(null)
  let cur = ''
  const sync = () => {
    const id = musicId(getData())
    if (id === cur && el.value) return
    const a = getAsset(id)
    if (el.value) el.value.pause()
    el.value = null
    cur = a ? id : ''
    if (a && a.kind === 'audio') el.value = new Audio(a.url)
  }
  watch([playing, enabled, assetTick, () => musicId(getData())], () => {
    sync()
    const a = el.value
    if (!a) return
    if (playing.value && enabled.value) {
      const d = getData()
      a.volume = Math.min(1, Math.max(0, +d.musicVol || 0))
      a.loop = d.musicLoop !== false
      const dur = a.duration || 0
      let at = (+d.musicStart || 0) + t.value
      if (dur && a.loop) at %= dur
      if (!dur || at < dur) {
        a.currentTime = at
        a.play().catch(() => {})
      }
    } else a.pause()
  })
}
