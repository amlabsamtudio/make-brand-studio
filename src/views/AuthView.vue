<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Wordmark from '../components/Wordmark.vue'
import TemplateThumb from '../components/TemplateThumb.vue'
import { backend, DEMO, GOOGLE } from '../product/backend.js'
import { session } from '../product/session.js'
import { TRIAL_DAYS } from '../product/config.js'

const props = defineProps({ mode: { type: String, required: true } })
const route = useRoute()
const router = useRouter()

const form = reactive({ name: '', school: '', email: '', password: '' })
const busy = ref(false)
const error = ref('')
const done = ref('') // success message that replaces the form
const showPw = ref(false)
watch(() => props.mode, () => {
  error.value = ''
  done.value = ''
})

const copy = computed(() => ({
  login: { title: 'Welcome back', sub: 'Log in to your school workspace.', cta: 'Log in' },
  register: { title: 'Start your free trial', sub: `${TRIAL_DAYS} days, five templates, every export format. No card needed.`, cta: 'Create account' },
  forgot: { title: 'Reset your password', sub: 'Enter the email you signed up with and we will send you a link.', cta: 'Send reset link' },
  reset: { title: 'Choose a new password', sub: 'At least 8 characters.', cta: 'Save password' },
})[props.mode])

const emailOk = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
function check() {
  if (props.mode === 'register' && !form.school.trim()) return 'Enter your school or organisation name.'
  if (props.mode === 'register' && !form.name.trim()) return 'Enter your name.'
  if (props.mode !== 'reset' && !emailOk.value) return 'Enter a valid email address.'
  if (props.mode !== 'forgot' && form.password.length < (props.mode === 'login' ? 1 : 8)) return props.mode === 'login' ? 'Enter your password.' : 'Use a password of at least 8 characters.'
  return ''
}
const next = () => (typeof route.query.next === 'string' && route.query.next.startsWith('/app') ? route.query.next : '/app')

async function submit() {
  error.value = check()
  if (error.value) return
  busy.value = true
  try {
    const email = form.email.trim()
    if (props.mode === 'login') {
      await backend.signIn({ email, password: form.password })
      await waitForWorkspace()
      router.replace(next())
    } else if (props.mode === 'register') {
      const r = await backend.signUp({ email, password: form.password, name: form.name.trim(), school: form.school.trim() })
      if (r.needsConfirmation) done.value = `We sent a confirmation link to ${email}. Open it to activate your workspace.`
      else {
        await waitForWorkspace()
        router.replace('/app?welcome=1')
      }
    } else if (props.mode === 'forgot') {
      await backend.sendReset(email)
      done.value = DEMO ? 'Demo mode sends no email. Connect Supabase to send real reset links.' : `If an account exists for ${email}, a reset link is on its way. Check your inbox and spam folder.`
    } else if (props.mode === 'reset') {
      await backend.updatePassword(form.password)
      done.value = 'Your password has been changed.'
    }
  } catch (e) {
    error.value = e.message || 'Something went wrong. Please try again.'
  } finally {
    busy.value = false
  }
}
// The session store loads the workspace on its own after sign-in; wait briefly so the dashboard opens filled.
async function waitForWorkspace() {
  for (let i = 0; i < 30 && !(session.user && session.workspace); i++) await new Promise((r) => setTimeout(r, 100))
}
async function google() {
  error.value = ''
  try {
    await backend.signInWithGoogle()
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <div class="auth">
    <aside class="side kolam-bg">
      <RouterLink to="/" aria-label="Make Brand home"><Wordmark light /></RouterLink>
      <div class="side-art" aria-hidden="true">
        <div class="phone"><TemplateThumb theme="pongal" live /></div>
      </div>
      <blockquote class="side-note">
        <p>From the morning assembly to the annual day, in your school's own colours.</p>
      </blockquote>
    </aside>

    <main class="pane">
      <div class="pane-top">
        <RouterLink to="/" class="mobile-mark" aria-label="Make Brand home"><Wordmark small /></RouterLink>
        <span v-if="mode === 'login'" class="small muted">New here? <RouterLink to="/register" class="link">Start a free trial</RouterLink></span>
        <span v-else-if="mode === 'register'" class="small muted">Have an account? <RouterLink to="/login" class="link">Log in</RouterLink></span>
      </div>

      <div class="form-wrap">
        <div v-if="DEMO" class="alert info"><b>Demo mode.</b> Accounts are stored only in this browser until Supabase is connected.</div>
        <h1 class="h2">{{ copy.title }}</h1>
        <p class="sub">{{ copy.sub }}</p>

        <div v-if="done" class="done">
          <div class="alert ok">{{ done }}</div>
          <RouterLink v-if="mode === 'reset'" to="/app" class="btn primary block">Go to your workspace</RouterLink>
          <RouterLink v-else to="/login" class="btn block">Back to log in</RouterLink>
        </div>

        <form v-else novalidate @submit.prevent="submit">
          <div v-if="error" class="alert err" role="alert">{{ error }}</div>

          <template v-if="GOOGLE && (mode === 'login' || mode === 'register')">
            <button type="button" class="btn block google" @click="google">
              <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"/></svg>
              Continue with Google
            </button>
            <div class="rule or"><span>or with email</span></div>
          </template>

          <template v-if="mode === 'register'">
            <div class="fld">
              <label for="school">School or organisation</label>
              <input id="school" v-model="form.school" type="text" autocomplete="organization" placeholder="Sunrise Public School">
            </div>
            <div class="fld">
              <label for="name">Your name</label>
              <input id="name" v-model="form.name" type="text" autocomplete="name">
            </div>
          </template>
          <div v-if="mode !== 'reset'" class="fld">
            <label for="email">Email</label>
            <input id="email" v-model="form.email" type="email" autocomplete="email" inputmode="email" placeholder="you@school.edu.in">
          </div>
          <div v-if="mode !== 'forgot'" class="fld">
            <div class="label-row">
              <label for="password">{{ mode === 'reset' ? 'New password' : 'Password' }}</label>
              <RouterLink v-if="mode === 'login'" to="/forgot" class="small link">Forgot password?</RouterLink>
            </div>
            <div class="pw">
              <input id="password" v-model="form.password" :type="showPw ? 'text' : 'password'" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'">
              <button type="button" :aria-pressed="showPw" @click="showPw = !showPw">{{ showPw ? 'Hide' : 'Show' }}</button>
            </div>
            <span v-if="mode !== 'login'" class="hint">At least 8 characters.</span>
          </div>

          <button class="btn primary block" type="submit" :disabled="busy">{{ busy ? 'Please wait…' : copy.cta }}</button>

          <p v-if="mode === 'register'" class="fine">By creating an account you agree to use only photos and media your school has permission to publish.</p>
          <p v-if="mode === 'forgot'" class="fine"><RouterLink to="/login" class="link">Back to log in</RouterLink></p>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
.auth{display:grid;grid-template-columns:minmax(380px,44%) 1fr;min-height:100vh;min-height:100dvh}
.side{display:flex;flex-direction:column;padding:36px 48px;color:#FBF6EC;position:relative;overflow:hidden}
.side a{text-decoration:none;align-self:flex-start}
.side-art{flex:1;display:grid;place-items:center;padding:32px 0}
.side-art .phone{width:min(240px,60%);background:#14100d}
.side-note{margin:0}
.side-note p{font:italic 500 26px/1.3 var(--serif);max-width:20em;color:#F3E6CC}

.pane{display:flex;flex-direction:column;padding:28px clamp(24px,5vw,64px)}
.pane-top{display:flex;justify-content:flex-end;align-items:center;gap:16px;min-height:40px}
.mobile-mark{display:none;margin-right:auto;text-decoration:none}
.form-wrap{width:100%;max-width:400px;margin:auto;padding:40px 0}
.sub{color:var(--ink-2);margin:10px 0 28px}
.label-row{display:flex;justify-content:space-between;align-items:baseline}
.fine{margin-top:18px;font-size:13px;color:var(--muted);line-height:1.5}
.google{gap:10px;margin-bottom:6px}
.or{margin:18px 0;font-size:12.5px;color:var(--muted)}
.or span{white-space:nowrap}
.or::before,.or::after{content:"";flex:1;height:1px;background:var(--line-2)}
.done .btn{margin-top:4px}

@media(max-width:860px){
  .auth{grid-template-columns:1fr}
  .side{display:none}
  .mobile-mark{display:block}
}
</style>
