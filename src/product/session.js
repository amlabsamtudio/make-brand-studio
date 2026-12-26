import { reactive, computed } from 'vue'
import { backend } from './backend.js'
import { TRIAL_TEMPLATES } from './config.js'

// The signed-in user and their workspace, shared by every view.
export const session = reactive({ ready: false, user: null, workspace: null, error: '' })

let readyPromise
export function initSession() {
  if (readyPromise) return readyPromise
  readyPromise = (async () => {
    try {
      session.user = await backend.getUser()
      if (session.user) session.workspace = await backend.getWorkspace(session.user)
    } catch (e) {
      session.error = e.message
    }
    session.ready = true
    backend.onChange(async (event, u) => {
      session.user = u
      if (!u) session.workspace = null
      else if (!session.workspace || session.workspace.owner !== u.id) {
        try {
          session.workspace = await backend.getWorkspace(u)
        } catch (e) {
          session.error = e.message
        }
      }
    })
  })()
  return readyPromise
}

export async function signOut() {
  await backend.signOut()
  // A full reload clears every per-user cache (uploaded media, the studio's state).
  window.location.assign('/')
}

// What the workspace may do. Client-side gating: it guides honest users; it is not a lock.
export function entitlementsOf(ws, now = Date.now()) {
  const plan = ws?.plan || 'trial'
  const ends = ws?.trial_ends_at ? Date.parse(ws.trial_ends_at) : 0
  const pro = plan === 'pro'
  const trialActive = plan === 'trial' && ends > now
  const daysLeft = trialActive ? Math.max(1, Math.ceil((ends - now) / 864e5)) : 0
  return {
    plan,
    pro,
    trialActive,
    expired: !pro && !trialActive,
    daysLeft,
    canUse: (theme) => pro || TRIAL_TEMPLATES.includes(theme),
    canExport: pro || trialActive,
  }
}

export const entitlements = computed(() => entitlementsOf(session.workspace))

// Each account keeps its studio state under its own key in this browser.
export const studioKey = (userId) => `make-brand-v1:${userId || 'guest'}`
