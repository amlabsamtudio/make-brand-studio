<script setup>
import { ref, computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import TemplateThumb from '../components/TemplateThumb.vue'
import { THEMES, themeOf } from '../studio/themes.js'
import { FORMATS } from '../studio/formats.js'
import { TEMPLATE_GROUPS, TRIAL_TEMPLATES } from '../product/config.js'
import { session, entitlements, studioKey } from '../product/session.js'

const route = useRoute()
const router = useRouter()
const welcome = ref(route.query.welcome === '1')

// The studio autosaves per account; read it for "continue" and to draw thumbnails in the school's colours.
const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem(studioKey(session.user?.id)) || 'null')
  } catch {
    return null
  }
})()
// Logos live in this browser's media store, which the dashboard does not load: thumbnails show initials.
const brand = computed(() => (saved?.brand ? { ...saved.brand, logo: '' } : { name: session.workspace?.name || 'Your school' }))
const last = saved && THEMES.some((t) => t.key === saved.theme) && entitlements.value.canUse(saved.theme) ? saved.theme : null
const lastFormat = saved ? FORMATS.find((f) => f.key === saved.format) : null

const hour = new Date().getHours()
const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
const firstName = computed(() => (session.user?.name || '').split(' ')[0])

const group = ref('all')
const shown = computed(() => {
  const g = TEMPLATE_GROUPS.find((x) => x.key === group.value)
  const list = g.themes ? THEMES.filter((t) => g.themes.includes(t.key)) : THEMES
  // Available templates first.
  return [...list].sort((a, b) => entitlements.value.canUse(b.key) - entitlements.value.canUse(a.key))
})
function open(t) {
  if (entitlements.value.canUse(t.key)) router.push({ name: 'studio', params: { theme: t.key } })
  else router.push({ name: 'plans', query: { want: t.key } })
}
function dismiss() {
  welcome.value = false
  router.replace({ query: {} })
}
</script>

<template>
  <main class="wrap dash">
    <section class="head">
      <div>
        <p class="eyebrow">{{ greeting }}{{ firstName ? ', ' + firstName : '' }}</p>
        <h1 class="h2">What are we celebrating today?</h1>
      </div>
      <RouterLink :to="{ name: 'studio', params: last ? { theme: last } : {} }" class="btn primary">Open studio <span class="arrow" aria-hidden="true">→</span></RouterLink>
    </section>

    <section v-if="welcome" class="welcome card">
      <div>
        <h2 class="h3">Welcome to Make Brand</h2>
        <p>Start with the <b>Brand kit</b> in the studio: add your logo, school colours and Instagram handle. Every template picks them up automatically. Then choose an occasion and add your photos.</p>
      </div>
      <div class="welcome-actions">
        <RouterLink :to="{ name: 'studio', params: { theme: 'daily' } }" class="btn primary sm">Set up brand kit</RouterLink>
        <RouterLink to="/app/guide" class="btn sm">Read the asset guide</RouterLink>
        <button class="btn ghost sm" @click="dismiss">Dismiss</button>
      </div>
    </section>

    <section v-if="entitlements.expired" class="expired card">
      <div>
        <h2 class="h3">Your free trial has ended</h2>
        <p>Your templates and settings are safe. Move to Pro to keep exporting and unlock every template.</p>
      </div>
      <RouterLink to="/app/plans" class="btn primary sm">See plans</RouterLink>
    </section>

    <section v-if="last" class="continue card">
      <div class="cont-thumb"><TemplateThumb :theme="last" :brand="brand" /></div>
      <div class="cont-copy">
        <span class="eyebrow">Continue where you left off</span>
        <h2 class="h3">{{ themeOf(last).label }}</h2>
        <p class="muted small">{{ lastFormat ? lastFormat.label + ' · ' + lastFormat.size.join('×') : '' }}</p>
        <RouterLink :to="{ name: 'studio', params: { theme: last } }" class="btn sm">Continue editing</RouterLink>
      </div>
    </section>

    <section class="library">
      <div class="lib-head">
        <h2 class="h3">Templates</h2>
        <div class="filters" role="tablist" aria-label="Filter templates">
          <button v-for="g in TEMPLATE_GROUPS" :key="g.key" role="tab" :aria-selected="group === g.key" :class="{ on: group === g.key }" @click="group = g.key">{{ g.label }}</button>
        </div>
      </div>
      <div class="grid">
        <button v-for="t in shown" :key="t.key" class="tile" :class="{ locked: !entitlements.canUse(t.key) }" @click="open(t)">
          <div class="tile-art">
            <TemplateThumb :theme="t.key" :brand="brand" hover />
            <span v-if="!entitlements.canUse(t.key)" class="lock-badge">
              <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><rect x="2.5" y="5.5" width="7" height="5" rx="1" fill="currentColor"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
              Pro
            </span>
          </div>
          <span class="tile-name">{{ t.label }}</span>
        </button>
      </div>
      <p v-if="!entitlements.pro" class="small muted lib-note">Your trial includes {{ TRIAL_TEMPLATES.map((k) => themeOf(k).short).join(', ') }}. <RouterLink to="/app/plans" class="link">Unlock all {{ THEMES.length }}</RouterLink></p>
    </section>
  </main>
</template>

<style scoped>
.dash{padding:48px 0 96px}
.head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-bottom:32px}
.head .eyebrow{margin-bottom:12px}
.welcome,.expired{display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap;padding:24px 28px;margin-bottom:24px;border-left:3px solid var(--gold)}
.expired{border-left-color:var(--danger)}
.welcome p,.expired p{color:var(--ink-2);margin-top:6px;max-width:44em}
.welcome-actions{display:flex;gap:8px;flex-wrap:wrap}
.continue{display:flex;gap:28px;align-items:center;padding:20px;margin-bottom:48px;max-width:620px}
.cont-thumb{width:110px;flex:none}
.cont-thumb :deep(.thumb){border-radius:8px}
.cont-copy{display:grid;gap:6px;justify-items:start}
.cont-copy .btn{margin-top:8px}
.lib-head{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.filters{display:flex;flex-wrap:wrap;gap:6px}
.filters button{height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--line-2);background:transparent;font:500 13.5px var(--ui);color:var(--ink-2);cursor:pointer}
.filters button:hover{border-color:var(--ink-2)}
.filters button.on{background:var(--ink);border-color:var(--ink);color:var(--ivory)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:28px 18px}
.tile{display:grid;gap:10px;padding:0;border:0;background:none;text-align:left;cursor:pointer;font:inherit;color:inherit}
.tile-art{position:relative}
.tile :deep(.thumb){border-radius:10px;box-shadow:0 1px 2px rgba(42,29,23,.08),0 12px 26px -14px rgba(42,29,23,.35);transition:transform .2s,box-shadow .2s}
.tile:hover :deep(.thumb){transform:translateY(-3px);box-shadow:0 1px 2px rgba(42,29,23,.08),0 18px 32px -14px rgba(42,29,23,.45)}
.tile:focus-visible{outline:none}
.tile:focus-visible :deep(.thumb){outline:2px solid var(--gold);outline-offset:3px}
.tile.locked :deep(canvas){filter:saturate(.35);opacity:.75}
.lock-badge{position:absolute;top:8px;right:8px;display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;background:rgba(255,253,248,.94);color:var(--maroon);font:600 11px var(--ui);box-shadow:0 1px 3px rgba(42,29,23,.15)}
.tile-name{font:600 14px var(--ui)}
.lib-note{margin-top:32px}
</style>
