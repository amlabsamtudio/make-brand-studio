import { createClient } from '@supabase/supabase-js'

// Accounts and workspaces. With VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY set, everything goes to
// Supabase. Without them the app runs in demo mode: accounts live in this browser's localStorage,
// which is fine for trying the product and never for real users (the UI says so).

const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const DEMO = !(URL_ && KEY)
export const GOOGLE = !DEMO && import.meta.env.VITE_AUTH_GOOGLE === '1'

const origin = () => (typeof window === 'undefined' ? '' : window.location.origin)
const friendly = (e) => {
  const m = String(e?.message || e || 'Something went wrong.')
  if (/invalid login credentials/i.test(m)) return 'That email and password do not match.'
  if (/email not confirmed/i.test(m)) return 'Please confirm your email first. We sent you a link when you signed up.'
  if (/already registered|already been registered/i.test(m)) return 'An account with this email already exists. Try logging in.'
  if (/password should be at least/i.test(m)) return 'Use a password of at least 8 characters.'
  if (/rate limit/i.test(m)) return 'Too many attempts. Please wait a minute and try again.'
  return m
}

// ---------------------------------------------------------------- Supabase

function supabaseBackend() {
  const sb = createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  const user = (u) => (u ? { id: u.id, email: u.email, name: u.user_metadata?.full_name || '', school: u.user_metadata?.school_name || '' } : null)
  return {
    async getUser() {
      const { data } = await sb.auth.getSession()
      return user(data.session?.user)
    },
    onChange(fn) {
      const { data } = sb.auth.onAuthStateChange((event, session) => fn(event, user(session?.user)))
      return () => data.subscription.unsubscribe()
    },
    async signUp({ email, password, name, school }) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name, school_name: school }, emailRedirectTo: origin() + '/app' } })
      if (error) throw new Error(friendly(error))
      // With "Confirm email" on (Supabase's default) there is no session until the link is clicked.
      return { needsConfirmation: !data.session }
    },
    async signIn({ email, password }) {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (error) throw new Error(friendly(error))
    },
    async signInWithGoogle() {
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: origin() + '/app' } })
      if (error) throw new Error(friendly(error))
    },
    async signOut() {
      await sb.auth.signOut()
    },
    async sendReset(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: origin() + '/reset-password' })
      if (error) throw new Error(friendly(error))
    },
    async updatePassword(password) {
      const { error } = await sb.auth.updateUser({ password })
      if (error) throw new Error(friendly(error))
    },
    async updateProfile({ name }) {
      const { error } = await sb.auth.updateUser({ data: { full_name: name } })
      if (error) throw new Error(friendly(error))
    },
    async getWorkspace(u) {
      let { data, error } = await sb.from('workspaces').select('*').eq('owner', u.id).maybeSingle()
      if (error) throw new Error(friendly(error))
      if (!data) {
        // The signup trigger normally creates it; this covers accounts made before the trigger existed.
        const ins = await sb.from('workspaces').insert({ owner: u.id, name: u.school || 'My workspace' }).select('*').single()
        if (ins.error) throw new Error(friendly(ins.error))
        data = ins.data
      }
      return data
    },
    async renameWorkspace(id, name) {
      const { data, error } = await sb.from('workspaces').update({ name }).eq('id', id).select('*').single()
      if (error) throw new Error(friendly(error))
      return data
    },
  }
}

// ---------------------------------------------------------------- demo (this browser only)

function demoBackend() {
  const K_USERS = 'mb-demo-users'
  const K_SESSION = 'mb-demo-session'
  const K_WS = 'mb-demo-workspaces'
  const read = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d
    } catch {
      return d
    }
  }
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v))
  const listeners = new Set()
  const emit = (event, u) => listeners.forEach((fn) => fn(event, u))
  const hash = async (s) => {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mb-demo:' + s))
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
  }
  const pub = (u) => (u ? { id: u.id, email: u.email, name: u.name, school: u.school } : null)
  const current = () => {
    const id = read(K_SESSION, null)
    return Object.values(read(K_USERS, {})).find((u) => u.id === id) || null
  }
  const delay = () => new Promise((r) => setTimeout(r, 350))
  return {
    async getUser() {
      return pub(current())
    },
    onChange(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    async signUp({ email, password, name, school }) {
      await delay()
      email = email.trim().toLowerCase()
      const users = read(K_USERS, {})
      if (users[email]) throw new Error(friendly('already registered'))
      if (password.length < 8) throw new Error(friendly('Password should be at least'))
      const u = { id: 'demo-' + crypto.randomUUID(), email, name, school, pw: await hash(password) }
      users[email] = u
      write(K_USERS, users)
      write(K_SESSION, u.id)
      emit('SIGNED_IN', pub(u))
      return { needsConfirmation: false }
    },
    async signIn({ email, password }) {
      await delay()
      const u = read(K_USERS, {})[email.trim().toLowerCase()]
      if (!u || u.pw !== (await hash(password))) throw new Error(friendly('Invalid login credentials'))
      write(K_SESSION, u.id)
      emit('SIGNED_IN', pub(u))
    },
    async signInWithGoogle() {
      throw new Error('Google sign-in needs Supabase.')
    },
    async signOut() {
      localStorage.removeItem(K_SESSION)
      emit('SIGNED_OUT', null)
    },
    async sendReset() {
      await delay() // nothing is emailed in demo mode; the view explains this
    },
    async updatePassword(password) {
      const u = current()
      if (!u) throw new Error('Open the reset link again.')
      if (password.length < 8) throw new Error(friendly('Password should be at least'))
      const users = read(K_USERS, {})
      users[u.email].pw = await hash(password)
      write(K_USERS, users)
    },
    async updateProfile({ name }) {
      const u = current()
      const users = read(K_USERS, {})
      users[u.email].name = name
      write(K_USERS, users)
      emit('USER_UPDATED', pub(users[u.email]))
    },
    async getWorkspace(u) {
      const all = read(K_WS, {})
      if (!all[u.id]) {
        const ends = new Date(Date.now() + 14 * 864e5).toISOString()
        all[u.id] = { id: 'ws-' + u.id, owner: u.id, name: u.school || 'My workspace', plan: 'trial', trial_ends_at: ends, created_at: new Date().toISOString() }
        write(K_WS, all)
      }
      return all[u.id]
    },
    async renameWorkspace(id, name) {
      const all = read(K_WS, {})
      const w = Object.values(all).find((x) => x.id === id)
      w.name = name
      write(K_WS, all)
      return w
    },
  }
}

export const backend = DEMO ? demoBackend() : supabaseBackend()
