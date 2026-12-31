<script setup>
// A real rendering of a template (the same engine as the studio and the exporter), sized to its box.
// Still by default; `live` loops it while on screen, `hover` animates while the pointer is over it.
// Photo slides are skipped in the loop: with no photos added they only show the empty layout.
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { makeTemplate, defaultsFor, timeline, settledTime } from '../studio/engine.js'
import { brandDefaults } from '../studio/brandkit.js'
import { ensureArt } from '../studio/art.js'
import { provider } from '../lib/assets.js'
import { fontsReady } from '../product/fonts.js'

const props = defineProps({
  theme: { type: String, required: true },
  format: { type: String, default: 'reel' },
  brand: { type: Object, default: null },
  live: Boolean,
  hover: Boolean,
  offset: { type: Number, default: 0 }, // seconds, so several live thumbs do not move in step
  part: { type: String, default: 'title' }, // which part the still frame shows: title, credits or follow
})

const box = ref(null)
const cv = ref(null)
const tpl = computed(() => makeTemplate(props.theme, props.format, { ...brandDefaults(), ...(props.brand || {}), ...(props.brand?.logo ? {} : { hideLogo: true }) }))
const data = computed(() => defaultsFor(props.theme))
// The parts worth looping: title, end credits, follow us.
const parts = computed(() => timeline(data.value).segs.filter((s) => s.kind !== 'photo'))
const loopLen = computed(() => parts.value.reduce((a, s) => a + s.dur, 0))
const still = computed(() => settledTime(parts.value.find((s) => s.kind === props.part) || parts.value[0]))

function mapTime(t) {
  let x = ((t % loopLen.value) + loopLen.value) % loopLen.value
  for (const s of parts.value) {
    if (x < s.dur) return s.start + x
    x -= s.dur
  }
  return still.value
}

let raf = 0
let t0 = 0
let visible = false
let hovering = false
let io, ro

function paint(t) {
  const c = cv.value
  const el = box.value
  if (!c || !el) return
  const [W, H] = tpl.value.size
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = Math.max(1, Math.round(el.clientWidth * dpr))
  const h = Math.round((w * H) / W)
  if (c.width !== w || c.height !== h) {
    c.width = w
    c.height = h
  }
  const ctx = c.getContext('2d')
  ctx.setTransform(w / W, 0, 0, h / H, 0, 0)
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, W, H)
  try {
    tpl.value.draw(ctx, t, data.value, provider)
  } catch (e) {
    console.error(e)
  }
}

const animating = () => visible && (props.live || (props.hover && hovering)) && !matchMedia('(prefers-reduced-motion: reduce)').matches
function loop(now) {
  raf = 0
  if (!animating()) return paint(still.value)
  paint(mapTime((now - t0) / 1000 + props.offset))
  raf = requestAnimationFrame(loop)
}
function kick() {
  if (!raf && animating()) {
    t0 = performance.now()
    raf = requestAnimationFrame(loop)
  } else if (!animating()) paint(still.value)
}
const enter = () => {
  hovering = true
  kick()
}
const leave = () => {
  hovering = false
}

onMounted(async () => {
  await fontsReady()
  paint(still.value)
  ensureArt(data.value).then(() => !raf && paint(still.value))
  io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    kick()
  })
  io.observe(box.value)
  ro = new ResizeObserver(() => !raf && paint(still.value))
  ro.observe(box.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  io?.disconnect()
  ro?.disconnect()
})
watch(tpl, () => {
  if (!raf) paint(still.value)
  ensureArt(data.value).then(() => !raf && paint(still.value))
})
</script>

<template>
  <div ref="box" class="thumb" :style="{ aspectRatio: tpl.size[0] + ' / ' + tpl.size[1] }" @pointerenter="enter" @pointerleave="leave">
    <canvas ref="cv" :aria-label="tpl.label + ' template preview'" role="img"></canvas>
  </div>
</template>

<style scoped>
.thumb { position: relative; width: 100%; overflow: hidden; background: #efe6d6; }
canvas { display: block; width: 100%; height: 100%; }
</style>
