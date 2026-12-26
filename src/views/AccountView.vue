<script setup>
import { ref, reactive } from 'vue'
import { backend, DEMO } from '../product/backend.js'
import { session, signOut } from '../product/session.js'

const profile = reactive({ name: session.user?.name || '', school: session.workspace?.name || '' })
const pw = ref('')
const msg = reactive({ profile: '', pw: '', err: '' })
const busy = ref('')

async function saveProfile() {
  msg.err = msg.profile = ''
  if (!profile.school.trim()) return (msg.err = 'The school name cannot be empty.')
  busy.value = 'profile'
  try {
    await backend.updateProfile({ name: profile.name.trim() })
    if (session.user) session.user.name = profile.name.trim()
    if (session.workspace && profile.school.trim() !== session.workspace.name) session.workspace = await backend.renameWorkspace(session.workspace.id, profile.school.trim())
    msg.profile = 'Saved.'
  } catch (e) {
    msg.err = e.message
  } finally {
    busy.value = ''
  }
}
async function savePw() {
  msg.err = msg.pw = ''
  if (pw.value.length < 8) return (msg.err = 'Use a password of at least 8 characters.')
  busy.value = 'pw'
  try {
    await backend.updatePassword(pw.value)
    pw.value = ''
    msg.pw = 'Password changed.'
  } catch (e) {
    msg.err = e.message
  } finally {
    busy.value = ''
  }
}
</script>

<template>
  <main class="narrow acct">
    <header class="ph">
      <span class="eyebrow">Account</span>
      <h1 class="h2">Settings</h1>
    </header>
    <div v-if="msg.err" class="alert err" role="alert">{{ msg.err }}</div>

    <section class="card block">
      <div class="bh"><h2 class="h3">Profile</h2><p class="muted small">The school name appears on your workspace. Your brand kit in the studio controls what appears in videos.</p></div>
      <form @submit.prevent="saveProfile">
        <div class="fld"><label for="school">School or organisation</label><input id="school" v-model="profile.school" type="text" autocomplete="organization"></div>
        <div class="fld"><label for="name">Your name</label><input id="name" v-model="profile.name" type="text" autocomplete="name"></div>
        <div class="fld"><label for="email">Email</label><input id="email" :value="session.user?.email" type="email" disabled></div>
        <div class="row"><button class="btn primary sm" :disabled="busy === 'profile'">Save changes</button><span v-if="msg.profile" class="ok">{{ msg.profile }}</span></div>
      </form>
    </section>

    <section class="card block">
      <div class="bh"><h2 class="h3">Password</h2></div>
      <form @submit.prevent="savePw">
        <div class="fld"><label for="pw">New password</label><input id="pw" v-model="pw" type="password" autocomplete="new-password"><span class="hint">At least 8 characters.</span></div>
        <div class="row"><button class="btn sm" :disabled="busy === 'pw'">Change password</button><span v-if="msg.pw" class="ok">{{ msg.pw }}</span></div>
      </form>
    </section>

    <section class="card block">
      <div class="bh"><h2 class="h3">Your media</h2><p class="muted small">Photos, videos, logos and music you add in the studio are stored in this browser on this device, not in your account. To move work to another computer, use <b>Save project</b> in the studio and open the file there.</p></div>
    </section>

    <div class="row"><button class="btn sm" @click="signOut">Log out</button><span v-if="DEMO" class="muted small">Demo mode: this account exists only in this browser.</span></div>
  </main>
</template>

<style scoped>
.acct{padding:48px 0 96px}
.ph{display:grid;gap:12px;margin-bottom:28px}
.block{padding:28px;margin-bottom:20px;display:grid;grid-template-columns:240px 1fr;gap:32px}
.bh{display:grid;gap:8px;align-content:start}
.block:has(form)>.bh~*{min-width:0}
.block:not(:has(form)){grid-template-columns:1fr}
.row{display:flex;align-items:center;gap:14px}
.ok{color:var(--ok);font-size:14px;font-weight:500}
.fld input:disabled{background:var(--sand);color:var(--ink-2)}
@media(max-width:700px){.block{grid-template-columns:1fr;gap:16px}}
</style>
