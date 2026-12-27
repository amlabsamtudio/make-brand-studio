<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { PLANS, CONTACT_EMAIL, TRIAL_TEMPLATES } from '../product/config.js'
import { session, entitlements } from '../product/session.js'
import { THEMES, themeOf } from '../studio/themes.js'

const route = useRoute()
const wanted = computed(() => (THEMES.some((t) => t.key === route.query.want) ? themeOf(route.query.want) : null))
const ends = computed(() => (session.workspace?.trial_ends_at ? new Date(session.workspace.trial_ends_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : ''))
const mail = computed(() => {
  if (!CONTACT_EMAIL) return ''
  const subject = `Make Brand Pro for ${session.workspace?.name || 'our school'}`
  const body = `Hello,\n\nWe would like to move ${session.workspace?.name || 'our school'} to Make Brand Pro.\n\nAccount email: ${session.user?.email || ''}\n`
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})
const current = computed(() => (entitlements.value.pro ? 'pro' : 'trial'))
</script>

<template>
  <main class="narrow plans-page">
    <header class="ph">
      <span class="eyebrow">Plan &amp; billing</span>
      <h1 class="h2">Your plan</h1>
    </header>

    <div v-if="wanted && !entitlements.canUse(wanted.key)" class="alert info">
      <b>{{ wanted.label }}</b> is part of Pro. Your trial includes {{ TRIAL_TEMPLATES.map((k) => themeOf(k).short).join(', ') }}.
    </div>

    <section class="status card">
      <div>
        <span class="muted small">Current plan</span>
        <h2 class="h3">{{ entitlements.pro ? 'Pro' : 'Free trial' }}</h2>
      </div>
      <div class="status-r">
        <template v-if="entitlements.trialActive"><b>{{ entitlements.daysLeft }}</b> {{ entitlements.daysLeft === 1 ? 'day' : 'days' }} left · ends {{ ends }}</template>
        <template v-else-if="entitlements.expired"><span class="bad">Ended on {{ ends }}</span></template>
        <template v-else>Active</template>
      </div>
    </section>

    <div class="plans">
      <article v-for="p in PLANS" :key="p.key" class="plan card" :class="{ current: p.key === current }">
        <header>
          <div class="ptop"><h3 class="h3">{{ p.name }}</h3><span v-if="p.key === current" class="chip maroon">Current</span></div>
          <div class="price"><b>{{ p.price || 'Talk to us' }}</b><span>{{ p.period }}</span></div>
          <p v-if="p.alt">{{ p.alt }}</p>
        </header>
        <ul><li v-for="pt in p.points" :key="pt">{{ pt }}</li></ul>
        <template v-if="p.key === 'pro' && !entitlements.pro">
          <a v-if="mail" :href="mail" class="btn primary block">Request Pro</a>
          <p v-else class="small muted">To move to Pro, contact the team that set up your account.</p>
        </template>
      </article>
    </div>
    <p class="small muted foot">Pro is switched on by our team once your school confirms. Your work carries over.</p>
  </main>
</template>

<style scoped>
.plans-page{padding:48px 0 96px}
.ph{display:grid;gap:12px;margin-bottom:28px}
.status{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding:22px 26px;margin-bottom:28px}
.status-r{color:var(--ink-2)}
.status-r b{font-size:20px;color:var(--ink)}
.bad{color:var(--danger);font-weight:600}
.plans{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.plan{display:grid;gap:20px;align-content:start;padding:28px}
.plan.current{border-color:var(--maroon)}
.ptop{display:flex;justify-content:space-between;align-items:center}
.price{display:flex;align-items:baseline;gap:10px;margin-top:6px}
.price b{font:500 34px/1 var(--serif)}
.price span{color:var(--muted);font-size:13.5px}
.plan ul{list-style:none;padding:0;display:grid;gap:10px}
.plan li{position:relative;padding-left:22px;color:var(--ink-2);font-size:15px}
.plan li::before{content:"";position:absolute;left:2px;top:.6em;width:6px;height:6px;transform:rotate(45deg);border:1.5px solid var(--gold)}
.foot{margin-top:24px}
@media(max-width:700px){.plans{grid-template-columns:1fr}}
</style>
