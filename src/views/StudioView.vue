<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { BRAND, FONT_LOADS } from '../brand.js'
import { THEMES, themeOf, paletteOf } from '../studio/themes.js'
import { FORMATS } from '../studio/formats.js'
import { BRAND_FIELDS, brandDefaults } from '../studio/brandkit.js'
import { FIELDS, makeTemplate, defaultsFor, normalizeData, collectIds, audioPlan, pieceAt, handleAt, drawSelection, kindAt, DESIGN_KEYS } from '../studio/engine.js'
import { ensureMusic, useMusicPreview, MUSIC_UPLOAD } from '../studio/music.js'
import { useClock } from '../lib/useClock.js'
import { resolveImageUrls } from '../lib/imageUrl.js'
import { artFor, ensureArt, artIds } from '../studio/art.js'
import { setAssetScope, hydrate, prune, exportAssets, importAssets, provider, getAsset, assetTick } from '../lib/assets.js'
import { exportCaps, pickMethod, exportBlocker, renderVideo, recordVideo, renderStill, keepAwake } from '../lib/exporter.js'
import { download, fileSlug, sizeStatus } from '../lib/files.js'
import { saveFile, needsTapToSave } from '../lib/save.js'
import { isHandheld } from '../lib/device.js'
import { zipBytes } from '../lib/zip.js'
import StageCanvas from '../components/StageCanvas.vue'
import TransportBar from '../components/TransportBar.vue'
import FieldEditor from '../components/FieldEditor.vue'
import Wordmark from '../components/Wordmark.vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { session, entitlements, studioKey } from '../product/session.js'
import { DEMO } from '../product/backend.js'

const route = useRoute()
const router = useRouter()
const storeKey = studioKey(session.user?.id)
setAssetScope(session.user?.id)
const ent = entitlements
const caps = exportCaps()
const canExport = caps.fast || caps.rec
const clone = (o) => JSON.parse(JSON.stringify(o))

const project = reactive({
  theme: THEMES[0].key,
  format: FORMATS[0].key,
  brand: brandDefaults(),
  data: Object.fromEntries(THEMES.map((t) => [t.key, defaultsFor(t.key)])),
})
const ui = reactive({ safe: false, sound: true, method: 'auto', tab: 'edit' })
const ready = ref(null) // { blob, name } or { files, name } of the last finished export
const message = reactive({ text: '', err: false })
const notify = (text, err = false) => Object.assign(message, { text, err })
const fontsReady = ref(false)
const exporting = ref(false)
const renderInfo = reactive({ p: 0, text: '' })
let cancelled = false

// Restore the last session. Uploaded media comes back separately from IndexedDB (see onMounted).
try {
  const s = JSON.parse(localStorage.getItem(storeKey) || 'null')
  if (s) {
    for (const t of THEMES) if (s.data && s.data[t.key]) project.data[t.key] = normalizeData(defaultsFor(t.key), s.data[t.key])
    if (THEMES.some((t) => t.key === s.theme)) project.theme = s.theme
    if (FORMATS.some((f) => f.key === s.format)) project.format = s.format
    project.brand = normalizeData(brandDefaults(), s.brand)
    // Work saved before the built-in art existed gets it too, unless the school added its own look.
    if (!s.art)
      for (const t of THEMES) {
        const d = project.data[t.key]
        if (!d.bgImage && !d.pieces.length) Object.assign(d, artFor(t.key))
      }
    if (typeof s.sound === 'boolean') ui.sound = s.sound
  }
} catch {
  /* corrupt or unavailable storage: start fresh */
}
// The brand name is not edited in the studio: it always follows the workspace (Account settings).
if (session.workspace?.name) project.brand.name = session.workspace.name
// /app/studio/diwali opens that template (if the plan allows it).
const wanted = THEMES.find((t) => t.key === route.params.theme)
if (wanted && ent.value.canUse(wanted.key)) project.theme = wanted.key
if (!ent.value.canUse(project.theme)) project.theme = THEMES.find((t) => ent.value.canUse(t.key)).key

// clone() reads every brand field, so any brand edit rebuilds the template and repaints.
const tpl = computed(() => makeTemplate(project.theme, project.format, clone(project.brand)))
const data = computed(() => project.data[project.theme])
const total = computed(() => tpl.value.duration(data.value))
// Paused at the very start, the title has not animated in yet: show its settled frame instead.
const stageT = computed(() => (!clock.playing.value && clock.t.value < 0.001 ? tpl.value.thumbTime(data.value) : clock.t.value))
const clock = useClock(() => total.value)
useMusicPreview(() => data.value, clock.playing, clock.t, computed(() => ui.sound))

const groupsOf = (fields) => {
  const out = []
  for (const f of fields) {
    let g = out.find((x) => x.name === f.group)
    if (!g) out.push((g = { name: f.group, fields: [] }))
    g.fields.push(f)
  }
  return out
}
// Fields marked `recap` appear only on the Year Recap template.
const groups = computed(() => groupsOf(FIELDS.filter((f) => !f.recap || THEMES.find((t) => t.key === project.theme)?.recap)))
// Template buttons show the theme's own colours instead of an emoji.
const swatch = (key) => {
  const P = paletteOf(themeOf(key), project.brand)
  return `linear-gradient(135deg, ${P.bg} 0 55%, ${P.accent} 55% 100%)`
}
const brandGroups = groupsOf(BRAND_FIELDS)
const status = computed(() => sizeStatus(tpl.value, total.value))
const wantsSound = computed(() => ui.sound && audioPlan(tpl.value, data.value, total.value).length > 0)
const method = computed(() => pickMethod(caps, wantsSound.value, ui.method))
const methodText = computed(() => {
  if (method.value === 'fast') return caps.fastAudio || !wantsSound.value ? 'Fast export: renders offline, usually quicker than real time.' : 'Fast export without sound: this browser cannot encode audio offline.'
  if (method.value === 'record') return 'Real-time recording: takes as long as the video. Keep this screen on and stay on this page.'
  return ''
})
const musicNote = computed(() => (data.value.music === MUSIC_UPLOAD && !data.value.audio ? 'Choose a music file below, or pick a built-in track.' : ''))

// Built-in art is fetched when a template that uses it is shown (also after reset or loading a file).
watch(() => artIds(data.value).join(), () => ensureArt(data.value), { immediate: true })

// Built-in tracks are generated the first time they are chosen.
watch(() => data.value.music, (m) => ensureMusic(m), { immediate: true })
watch([data, () => project.brand], () => clock.pause(), { deep: true })
watch(total, (v) => {
  if (clock.t.value >= v) clock.t.value = Math.max(0, v - 0.001)
})

let saveTimer
watch(
  [project, () => ui.sound],
  () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(storeKey, JSON.stringify({ theme: project.theme, format: project.format, brand: project.brand, sound: ui.sound, data: project.data, art: 1 }))
      } catch {
        /* storage full or blocked: autosave is best effort */
      }
    }, 400)
  },
  { deep: true },
)

function setTheme(key) {
  if (exporting.value || key === project.theme) return
  if (!ent.value.canUse(key)) return router.push({ name: 'plans', query: { want: key } })
  clock.seekTime(0)
  project.theme = key
  router.replace({ name: 'studio', params: { theme: key } })
  notify('')
}
function setFormat(key) {
  if (exporting.value || key === project.format) return
  project.format = key
  notify('')
}

// ---- Pieces: select, drag, resize and rotate on the preview.
const sel = ref(-1)
const selected = computed(() => (sel.value >= 0 ? data.value.pieces?.[sel.value] || null : null))
let drag = null
const clamp01 = (v) => Math.min(1.2, Math.max(-0.2, v))
const overlay = computed(() => {
  const p = selected.value
  if (!p || exporting.value) return null
  const [W, H] = tpl.value.size
  return (ctx) => drawSelection(ctx, p, W, H, provider)
})
const overlayKey = computed(() => `${sel.value}:${project.theme}:${exporting.value}`)
watch(() => project.theme, () => (sel.value = -1))
watch(() => (data.value.pieces || []).length, (n) => {
  if (sel.value >= n) sel.value = -1
})

function onStagePointer({ type, x, y }) {
  if (exporting.value) return
  const d = data.value
  const [W, H] = tpl.value.size
  if (type === 'down') {
    clock.pause()
    const p = selected.value
    const mode = p ? handleAt(p, W, H, provider, x, y) : ''
    if (p && mode) {
      const cx = p.x * W
      const cy = p.y * H
      drag = { mode, p, cx, cy, dist: Math.hypot(x - cx, y - cy) || 1, size: p.size }
      return
    }
    const i = pieceAt(d, W, H, provider, x, y, kindAt(d, stageT.value))
    sel.value = i
    if (i >= 0) {
      const q = d.pieces[i]
      drag = { mode: 'move', p: q, ox: x - q.x * W, oy: y - q.y * H }
      ui.tab = 'view'
    } else drag = null
  } else if (type === 'move' && drag) {
    const p = drag.p
    if (drag.mode === 'move') {
      p.x = +clamp01((x - drag.ox) / W).toFixed(4)
      p.y = +clamp01((y - drag.oy) / H).toFixed(4)
    } else if (drag.mode === 'resize') {
      p.size = +Math.min(1.5, Math.max(0.02, (drag.size * Math.hypot(x - drag.cx, y - drag.cy)) / drag.dist)).toFixed(4)
    } else if (drag.mode === 'rotate') {
      let deg = (Math.atan2(x - drag.cx, -(y - drag.cy)) * 180) / Math.PI
      deg = Math.round(deg)
      for (const snap of [-180, -90, 0, 90, 180]) if (Math.abs(deg - snap) < 4) deg = snap
      p.rot = deg
    }
  } else if (type === 'up') drag = null
}

function addPiece() {
  const d = data.value
  d.pieces = d.pieces || []
  d.pieces.push({ image: '', emoji: tpl.value.emoji, x: 0.5, y: 0.5, size: 0.18, rot: 0, opacity: 1, flip: false, layer: 'In front', show: 'All slides', anim: 'None' })
  sel.value = d.pieces.length - 1
}

// Warn once per picture when a piece has no transparent pixels: it would show as a box.
const checked = new Set()
function opaque(bmp) {
  const c = document.createElement('canvas')
  const k = Math.min(1, 160 / Math.max(bmp.width, bmp.height))
  c.width = Math.max(1, Math.round(bmp.width * k))
  c.height = Math.max(1, Math.round(bmp.height * k))
  const x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(bmp, 0, 0, c.width, c.height)
  const px = x.getImageData(0, 0, c.width, c.height).data
  for (let i = 3; i < px.length; i += 4) if (px[i] < 250) return false
  return true
}
watch(
  () => [assetTick.value, (data.value.pieces || []).map((p) => p.image).join(',')],
  () => {
    for (const p of data.value.pieces || []) {
      const a = getAsset(p.image)
      if (!a || !a.bitmap || checked.has(p.image)) continue
      checked.add(p.image)
      try {
        if (opaque(a.bitmap)) notify(`"${a.name}" has no transparent background, so it will show as a rectangle. Use a PNG with a transparent background for a clean cut-out.`, true)
      } catch {
        /* unreadable image: skip the check */
      }
    }
  },
)

// ---- Template designs: the look of a template (background, pieces, emblem, music, timing) shared as one file.
async function exportDesign() {
  const d = clone(data.value)
  const design = Object.fromEntries(DESIGN_KEYS.map((k) => [k, d[k]]))
  const ids = collectIds(FIELDS.filter((f) => DESIGN_KEYS.includes(f.key)), design)
  const assets = await exportAssets([...ids])
  const name = `${project.theme}-design-${fileSlug(project.brand.name)}.json`
  deliver(new Blob([JSON.stringify({ app: BRAND.fileApp, kind: 'design', version: 1, theme: project.theme, design, assets })], { type: 'application/json' }), name)
  notify(`Template design ready: ${name}. Anyone can import it to get this look; their own text and photos stay.`)
}

async function applyDesign(o, fileName) {
  try {
    await importAssets(o.assets)
  } catch {
    notify('Some pictures in the design could not be restored.', true)
  }
  const cur = project.data[o.theme] || defaultsFor(o.theme)
  const picked = Object.fromEntries(DESIGN_KEYS.filter((k) => o.design[k] !== undefined).map((k) => [k, o.design[k]]))
  const merged = normalizeData(defaultsFor(o.theme), { ...clone(cur), ...picked })
  const failed = await resolveImageUrls(FIELDS, merged)
  project.data[o.theme] = merged
  project.theme = o.theme
  sel.value = -1
  clock.seekTime(0)
  notify(`Applied the design from ${fileName} to "${themeOf(o.theme).label}". Your text and photos were kept.${failed.length ? ` Could not load: ${failed.join('; ')}.` : ''}`, failed.length > 0)
}

const baseName = () => `${fileSlug(project.brand.name)}-${project.theme}-${fileSlug(tpl.value.fileName(data.value))}`

// Every finished file waits behind Share / Save on phones (a share sheet needs a fresh tap); computers download straight away.
function deliver(blob, name) {
  ready.value = { blob, name }
  if (!needsTapToSave(blob, name)) download(blob, name)
}
function deliverMany(files, zipName) {
  const canShareAll = isHandheld() && navigator.canShare && (() => {
    try {
      return navigator.canShare({ files })
    } catch {
      return false
    }
  })()
  if (canShareAll) {
    ready.value = { files, name: `${files.length} images` }
    return
  }
  return Promise.all(files.map(async (f) => ({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) }))).then((items) => deliver(new Blob([zipBytes(items)], { type: 'application/zip' }), zipName))
}
async function shareReady() {
  const r = ready.value
  if (!r) return
  if (r.files) {
    try {
      await navigator.share({ files: r.files, title: r.name })
      notify('Sent to the share sheet. Choose Save Images, or share straight to Instagram.')
    } catch (e) {
      if (e && e.name !== 'AbortError') notify('Sharing failed. Try again.', true)
    }
    return
  }
  const how = await saveFile(r.blob, r.name)
  if (how === 'shared') notify(`Sent ${r.name} to the share sheet. Choose Save Video / Save Image, or share to Instagram.`)
  else if (how === 'downloaded') notify('Saved ' + r.name)
}
function downloadReady() {
  const r = ready.value
  if (!r) return
  if (r.files) r.files.forEach((f, i) => setTimeout(() => download(f, f.name), i * 300))
  else download(r.blob, r.name)
}

const blocked = () => (ent.value.canExport ? false : (notify('Your free trial has ended. Upgrade to Pro to keep exporting; your work is safe.', true), true))
const cancelExport = () => {
  cancelled = true
}

async function exportVideo() {
  if (exporting.value || blocked()) return
  if (!canExport) return notify(exportBlocker(caps), true)
  cancelled = false
  clock.pause()
  ui.tab = 'view'
  ready.value = null
  exporting.value = true
  renderInfo.p = 0
  renderInfo.text = 'Preparing…'
  notify(renderInfo.text)
  const started = performance.now()
  const t = tpl.value
  const d = clone(data.value)
  const total = t.duration(d)
  await ensureMusic(d.music)
  const wanted = ui.sound && audioPlan(t, d, total).length > 0
  let used = method.value
  const onProgress = (p, phase) => {
    renderInfo.p = p
    if (phase === 'Recording') renderInfo.text = `Recording ${Math.min(total, Math.round(p * (total + 0.3)))} of ${Math.round(total)} s · keep this screen on`
    else {
      const left = p > 0.03 ? Math.ceil(((performance.now() - started) * (1 - p)) / p / 1000) : 0
      renderInfo.text = phase === 'Rendering' ? `Rendering ${Math.round(p * 100)}%` + (left ? ` · about ${left >= 60 ? Math.ceil(left / 60) + ' min' : left + ' s'} left` : '') : phase + '…'
    }
    notify(renderInfo.text)
  }
  const args = { tpl: t, data: d, sound: ui.sound, isCancelled: () => cancelled, onProgress }
  const release = await keepAwake()
  try {
    let out
    try {
      out = used === 'record' ? await recordVideo(args) : await renderVideo(args)
    } catch (e) {
      if (used === 'fast' && !cancelled && caps.rec && ui.method === 'auto') {
        notify('Fast export is not working on this device. Recording in real time instead…')
        used = 'record'
        renderInfo.p = 0
        out = await recordVideo(args)
      } else throw e
    }
    const name = `${baseName()}-${t.format}.${out.ext}`
    deliver(out.blob, name)
    const note = !ui.sound ? 'Sound was off, so the video is silent.' : wanted && !out.audio ? 'Sound could not be added on this device, so the video is silent.' : ''
    notify(`Ready: ${name} (${t.size[0]}×${t.size[1]}). ${note}`.trim(), !!note)
  } catch (e) {
    notify(cancelled ? 'Export cancelled.' : e.message || 'Export failed.', true)
  } finally {
    release()
    exporting.value = false
  }
}

async function exportCarousel() {
  if (exporting.value || blocked()) return
  const t = tpl.value
  const d = clone(data.value)
  const n = Math.min(20, t.slides(d)) // Instagram takes up to 20 images per post
  exporting.value = true
  ready.value = null
  try {
    const files = []
    for (let i = 0; i < n; i++) {
      renderInfo.p = i / n
      renderInfo.text = `Slide ${i + 1} of ${n}`
      const blob = await renderStill({ tpl: t.slide(i), data: d, time: 0 })
      files.push(new File([blob], `${baseName()}-${String(i + 1).padStart(2, '0')}.jpg`, { type: 'image/jpeg' }))
    }
    await deliverMany(files, `${baseName()}-carousel.zip`)
    notify(`Carousel ready: ${n} slides (${t.size[0]}×${t.size[1]}). Post them together as one Instagram carousel.`)
  } catch (e) {
    notify(e.message || 'Could not make the carousel.', true)
  } finally {
    exporting.value = false
  }
}

async function exportStill(kind) {
  if (exporting.value || blocked()) return
  const t = tpl.value
  const d = clone(data.value)
  try {
    const blob = await renderStill({ tpl: kind === 'collage' ? t.collage() : t.slide(0), data: d, time: 0 })
    const name = `${baseName()}-${kind === 'collage' ? 'post' : 'cover'}.jpg`
    deliver(blob, name)
    notify(`${kind === 'collage' ? 'Single post' : 'Cover'} ready: ${name} (${t.size[0]}×${t.size[1]}).`)
  } catch (e) {
    notify(e.message || 'Could not save the image.', true)
  }
}

async function save() {
  const d = clone(data.value)
  notify('Saving…')
  const ids = collectIds(FIELDS, d, collectIds(BRAND_FIELDS, project.brand))
  const assets = await exportAssets([...ids])
  const name = `${baseName()}.json`
  deliver(new Blob([JSON.stringify({ app: BRAND.fileApp, version: 1, theme: project.theme, format: project.format, brand: clone(project.brand), data: d, assets })], { type: 'application/json' }), name)
  notify('Project ready: ' + name + ' (photos, logo and music are included).')
}

function loadFile(file) {
  if (!file) return
  const r = new FileReader()
  r.onload = async () => {
    let o
    try {
      o = JSON.parse(r.result)
    } catch (x) {
      return notify('Invalid JSON: ' + x.message, true)
    }
    if (o && o.theme && THEMES.some((t) => t.key === o.theme) && !ent.value.canUse(o.theme)) return notify(`This file uses the "${themeOf(o.theme).label}" template, which is part of Pro.`, true)
    if (o && o.app === BRAND.fileApp && o.kind === 'design' && THEMES.some((t) => t.key === o.theme) && o.design && typeof o.design === 'object') return applyDesign(o, file.name)
    if (!o || o.app !== BRAND.fileApp || !THEMES.some((t) => t.key === o.theme) || typeof o.data !== 'object') return notify('This is not a Make Brand project or design file.', true)
    try {
      await importAssets(o.assets)
    } catch {
      notify('Loaded, but some media could not be restored.', true)
    }
    const d = normalizeData(defaultsFor(o.theme), o.data)
    notify('Loading images from links…')
    const failed = await resolveImageUrls(FIELDS, d)
    project.data[o.theme] = d
    project.theme = o.theme
    if (FORMATS.some((f) => f.key === o.format)) project.format = o.format
    if (o.brand && typeof o.brand === 'object') {
      const b = normalizeData(brandDefaults(), o.brand)
      failed.push(...(await resolveImageUrls(BRAND_FIELDS, b)))
      project.brand = b
    }
    clock.seekTime(0)
    const bad = failed.length ? ` Could not load ${failed.length} image link${failed.length === 1 ? '' : 's'}: ${failed.join('; ')}.` : ''
    notify(`Loaded ${file.name} into "${themeOf(o.theme).label}".${bad}`, !!bad)
  }
  r.onerror = () => notify('Could not read the file.', true)
  r.readAsText(file)
}

function resetTemplate() {
  if (!window.confirm(`Reset "${tpl.value.label}" to its example text? Your photos and text for it will be cleared.`)) return
  project.data[project.theme] = defaultsFor(project.theme)
  clock.seekTime(0)
  notify('Template reset.')
}

const setTab = (tab) => {
  if (tab === 'edit') clock.pause()
  ui.tab = tab
}

function onKey(e) {
  if (e.key === 'Escape') {
    if (exporting.value) cancelled = true
    else sel.value = -1
    return
  }
  if (exporting.value) return
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'SUMMARY'].includes(e.target.tagName)) return
  const p = selected.value
  if (p) {
    const step = e.shiftKey ? 0.02 : 0.004
    const moves = { ArrowLeft: ['x', -step], ArrowRight: ['x', step], ArrowUp: ['y', -step], ArrowDown: ['y', step] }
    if (moves[e.key]) {
      e.preventDefault()
      const [k, dv] = moves[e.key]
      p[k] = +clamp01(p[k] + dv).toFixed(4)
      return
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      data.value.pieces.splice(sel.value, 1)
      sel.value = -1
      return
    }
  }
  if (e.code === 'Space') {
    e.preventDefault()
    clock.toggle()
  } else if (e.key === 'r' || e.key === 'R') clock.play(0)
}

onMounted(async () => {
  document.body.classList.add('studio-mode')
  document.addEventListener('keydown', onKey)
  Promise.all(FONT_LOADS.map((f) => document.fonts.load(f, 'AaஅஆÉé').catch(() => null))).finally(() => (fontsReady.value = true))
  const ids = collectIds(BRAND_FIELDS, project.brand)
  for (const t of THEMES) collectIds(FIELDS, project.data[t.key], ids)
  await hydrate([...ids].filter((id) => !id.startsWith('art:')))
  prune(ids)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  document.body.classList.remove('studio-mode')
})
</script>

<template>
  <div class="app" :data-tab="ui.tab" :class="{ exporting }">
    <aside class="panel" aria-label="Editor" :inert="exporting">
      <div class="phead">
        <RouterLink to="/app" class="back" aria-label="Back to workspace">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </RouterLink>
        <Wordmark small />
        <span v-if="ent.trialActive" class="trial-chip" :title="`Free trial: ${ent.daysLeft} days left`">Trial · {{ ent.daysLeft }}d</span>
        <span v-else-if="ent.expired" class="trial-chip off">Trial ended</span>
      </div>

      <div class="kinds" role="tablist" aria-label="Format">
        <button v-for="f in FORMATS" :key="f.key" role="tab" :aria-selected="f.key === project.format" :class="{ on: f.key === project.format }" @click="setFormat(f.key)">
          {{ f.label }}<span>{{ f.hint }}</span>
        </button>
      </div>

      <div class="pbody">
        <div class="lh tpl-h">Template</div>
        <div class="tpls" role="tablist" aria-label="Template">
          <button v-for="t in THEMES" :key="t.key" role="tab" :aria-selected="t.key === project.theme" :class="{ on: t.key === project.theme, locked: !ent.canUse(t.key) }" :title="ent.canUse(t.key) ? t.label : t.label + ' (Pro)'" @click="setTheme(t.key)">
            <span class="sw" :style="{ background: swatch(t.key) }" aria-hidden="true"></span>{{ t.short }}
            <svg v-if="!ent.canUse(t.key)" class="lock" viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="5.5" width="7" height="5" rx="1" fill="currentColor"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
          </button>
        </div>
        <div class="tname">{{ tpl.label }} <span>{{ tpl.size[0] }}×{{ tpl.size[1] }}</span></div>

        <details v-for="g in brandGroups" :key="'b-' + g.name" class="brand" :open="g.name === 'Brand kit'">
          <summary>{{ g.name }}</summary>
          <FieldEditor v-for="f in g.fields" :key="f.key" :field="f" :obj="project.brand" @notify="notify" />
          <p v-if="g.name === 'Logo placement'" class="help">The logo stays inside the area that Instagram's and YouTube's buttons don't cover. Turn on "Show platform safe area" under View &amp; sound to see it.</p>
        </details>

        <details v-for="g in groups" :key="project.theme + g.name" :open="g.name === 'Title' || g.name === 'Photos'">
          <summary>{{ g.name }}</summary>
          <p v-if="g.name === 'Music'" class="help">Built-in tracks are made by the studio itself, so there are no copyright claims on Instagram or YouTube.</p>
          <p v-if="g.name === 'Music' && musicNote" class="note warn">{{ musicNote }}</p>
          <template v-if="g.name === 'My pieces'">
            <button class="wide primary" @click="addPiece">+ Add a piece</button>
            <p class="help">Click a piece on the preview to select it. Drag to move, corner dot to resize, top dot to rotate. Arrow keys nudge (Shift for bigger steps), Delete removes, Esc deselects.</p>
            <p v-if="selected" class="note">Selected: piece {{ sel + 1 }}</p>
          </template>
          <p v-if="g.name === 'Background'" class="help">Upload any picture (1080×1920 for Reels) to replace the theme background. The theme animations can stay on top or be turned off.</p>
          <FieldEditor v-for="f in g.fields" :key="f.key" :field="f" :obj="data" @notify="notify" @seek="clock.seekTime" />
        </details>

        <details open>
          <summary>Export</summary>
          <p v-if="ent.expired" class="note warn">Your free trial has ended. <RouterLink to="/app/plans">See plans</RouterLink> to keep exporting.</p>
          <p class="note" :class="status.level">{{ status.text }}</p>
          <button class="primary wide" :disabled="exporting || !canExport" @click="exportVideo">Export video (MP4)</button>
          <button class="wide" :disabled="exporting" @click="exportCarousel">Carousel: one JPG per slide</button>
          <button class="wide" :disabled="exporting" @click="exportStill('collage')">Single post: title + 4 photos (JPG)</button>
          <button class="wide" :disabled="exporting" @click="exportStill('cover')">Cover image (JPG)</button>
          <p v-if="canExport" class="help">{{ methodText }}</p>
          <template v-if="caps.fast && caps.rec">
            <label for="method">Export method</label>
            <select id="method" v-model="ui.method">
              <option value="auto">Automatic (recommended)</option>
              <option value="fast">Fast (offline)</option>
              <option value="record">Real-time recording</option>
            </select>
          </template>
          <p v-if="!canExport" class="note warn">{{ exportBlocker(caps) }}</p>
        </details>

        <details>
          <summary>Share template design</summary>
          <p class="help">Exports only the look of this template: background, pieces, emblem, photo style, music and timing. Give the file to a client or branch as a ready template; when they load it (Load project), their own text and photos stay.</p>
          <div class="btnrow"><button @click="exportDesign">Export this design</button></div>
        </details>

        <details>
          <summary>Save &amp; load project</summary>
          <div class="btnrow">
            <label class="btn primary">Load project (JSON)<input type="file" accept="application/json,.json" hidden @change="loadFile($event.target.files[0]); $event.target.value = ''"></label>
            <button @click="save">Save project</button>
          </div>
          <p class="help">Saving writes one file with your photos, logo and music inside, so you can open it on another device. Load also accepts a template design file.</p>
          <div class="btnrow"><button class="danger" @click="resetTemplate">Reset this template</button></div>
        </details>

        <details>
          <summary>View &amp; sound</summary>
          <label class="chk"><input type="checkbox" v-model="ui.safe"> Show platform safe area</label>
          <label class="chk"><input type="checkbox" v-model="ui.sound"> Sound on (preview and export)</label>
          <p class="help">Space plays or pauses, R restarts, Esc cancels an export.</p>
        </details>
      </div>

      <div class="pfoot"><div class="msg" :class="{ err: message.err }" role="status" aria-live="polite">{{ message.text }}</div></div>
    </aside>

    <main class="view">
      <StageCanvas :tpl="tpl" :data="data" :t="stageT" :playing="clock.playing.value" :ready="fontsReady" :safe="ui.safe" :overlay="overlay" :overlay-key="overlayKey" @pointer="onStagePointer" />
      <TransportBar
        :playing="clock.playing.value"
        :t="clock.t.value"
        :total="total"
        :can-export="canExport"
        :exporting="exporting"
        @toggle="clock.toggle"
        @restart="clock.play(0)"
        @seek="clock.seek"
        @export="exportVideo"
      />
      <div v-if="ready && !exporting" class="ready" role="status">
        <span class="rname">{{ ready.name }}</span>
        <button class="primary" @click="shareReady">Share / Save</button>
        <button @click="downloadReady">Download</button>
        <button class="mini" aria-label="Dismiss" @click="ready = null">✕</button>
      </div>
      <div v-if="exporting" class="render" role="status">
        <div class="render-bar"><i :style="{ width: renderInfo.p * 100 + '%' }"></i></div>
        <span>{{ renderInfo.text }}</span>
        <button @click="cancelExport">Cancel</button>
      </div>
    </main>

    <nav class="tabs" role="tablist" aria-label="Studio view">
      <button role="tab" :aria-selected="ui.tab === 'edit'" @click="setTab('edit')">Edit</button>
      <button role="tab" :aria-selected="ui.tab === 'view'" @click="setTab('view')">Preview</button>
    </nav>
  </div>
</template>
