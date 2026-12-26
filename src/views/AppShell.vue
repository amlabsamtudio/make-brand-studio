<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import Wordmark from '../components/Wordmark.vue'
import { session, entitlements, signOut } from '../product/session.js'
import { DEMO } from '../product/backend.js'

const menu = ref(false)
const menuEl = ref(null)
const initials = computed(() => {
  const s = (session.user?.name || session.user?.email || '?').trim()
  const parts = s.split(/[\s@.]+/).filter(Boolean)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase()
})
const close = (e) => {
  if (menu.value && menuEl.value && !menuEl.value.contains(e.target)) menu.value = false
}
const esc = (e) => e.key === 'Escape' && (menu.value = false)
onMounted(() => {
  document.addEventListener('pointerdown', close)
  document.addEventListener('keydown', esc)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', close)
  document.removeEventListener('keydown', esc)
})
</script>

<template>
  <div class="shell">
    <div v-if="DEMO" class="demo-bar"><b>Demo mode</b> · accounts are kept in this browser only. Add your Supabase keys to go live.</div>
    <header class="top">
      <div class="wrap top-in">
        <RouterLink to="/app" class="home" aria-label="Workspace home"><Wordmark small /></RouterLink>
        <span class="sep" aria-hidden="true"></span>
        <span class="ws">{{ session.workspace?.name || 'Workspace' }}</span>
        <nav class="tabs" aria-label="Workspace">
          <RouterLink to="/app" exact-active-class="on">Templates</RouterLink>
          <RouterLink to="/app/guide" active-class="on">Asset guide</RouterLink>
          <RouterLink to="/app/plans" active-class="on">Plans</RouterLink>
        </nav>
        <div class="right">
          <RouterLink v-if="entitlements.trialActive" to="/app/plans" class="trial">
            <span class="dot" aria-hidden="true"></span>{{ entitlements.daysLeft }} {{ entitlements.daysLeft === 1 ? 'day' : 'days' }} left in trial
          </RouterLink>
          <RouterLink v-else-if="entitlements.expired" to="/app/plans" class="trial off">Trial ended · Upgrade</RouterLink>
          <span v-else class="chip maroon">Pro</span>
          <div ref="menuEl" class="me">
            <button class="avatar" :aria-expanded="menu" aria-haspopup="menu" aria-label="Account menu" @click="menu = !menu">{{ initials }}</button>
            <div v-if="menu" class="menu card" role="menu">
              <div class="who">
                <b>{{ session.user?.name || 'Your account' }}</b>
                <span>{{ session.user?.email }}</span>
              </div>
              <RouterLink to="/app/account" role="menuitem" @click="menu = false">Account settings</RouterLink>
              <RouterLink to="/app/plans" role="menuitem" @click="menu = false">Plan &amp; billing</RouterLink>
              <RouterLink to="/" role="menuitem" @click="menu = false">Make Brand website</RouterLink>
              <button role="menuitem" @click="signOut">Log out</button>
            </div>
          </div>
        </div>
      </div>
    </header>
    <RouterView />
  </div>
</template>

<style scoped>
.shell{min-height:100vh}
.top{position:sticky;top:0;z-index:20;background:var(--paper);border-bottom:1px solid var(--line)}
.top-in{display:flex;align-items:center;gap:16px;height:64px}
.home{text-decoration:none}
.sep{width:1px;height:22px;background:var(--line-2)}
.ws{font:600 14.5px var(--ui);color:var(--ink-2);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tabs{display:flex;gap:4px;margin-left:16px;align-self:stretch}
.tabs a{display:flex;align-items:center;padding:0 12px;font:500 14.5px var(--ui);color:var(--muted);text-decoration:none;border-bottom:2px solid transparent;margin-bottom:-1px}
.tabs a:hover{color:var(--ink)}
.tabs a.on{color:var(--ink);border-bottom-color:var(--maroon)}
.right{display:flex;align-items:center;gap:14px;margin-left:auto}
.trial{display:inline-flex;align-items:center;gap:8px;font:500 13.5px var(--ui);color:var(--ink-2);text-decoration:none;padding:6px 12px;border-radius:999px;background:var(--gold-tint)}
.trial:hover{color:var(--ink)}
.trial .dot{width:6px;height:6px;border-radius:50%;background:var(--gold)}
.trial.off{background:#F8E4DF;color:var(--danger);font-weight:600}
.me{position:relative}
.avatar{width:36px;height:36px;border-radius:50%;border:0;background:var(--maroon);color:#FBF6EC;font:600 13px var(--ui);cursor:pointer;letter-spacing:.5px}
.avatar:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.menu{position:absolute;right:0;top:calc(100% + 8px);width:250px;padding:6px;display:grid}
.menu a,.menu button{display:block;text-align:left;padding:9px 12px;border-radius:8px;font:500 14px var(--ui);color:var(--ink);text-decoration:none;background:none;border:0;cursor:pointer}
.menu a:hover,.menu button:hover{background:var(--sand)}
.menu button{color:var(--danger)}
.who{display:grid;padding:10px 12px 12px;margin-bottom:4px;border-bottom:1px solid var(--line)}
.who b{font-weight:600;font-size:14px}
.who span{font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis}
@media(max-width:860px){
  .tabs,.sep,.ws{display:none}
  .trial{font-size:12.5px}
}
</style>
