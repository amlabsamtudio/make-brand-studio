import { createRouter, createWebHistory } from 'vue-router'
import { session, initSession } from './product/session.js'

const routes = [
  { path: '/', name: 'home', component: () => import('./views/LandingView.vue'), meta: { title: 'Reels and posts for schools' } },
  { path: '/login', name: 'login', component: () => import('./views/AuthView.vue'), props: { mode: 'login' }, meta: { guest: true, title: 'Log in' } },
  { path: '/register', name: 'register', component: () => import('./views/AuthView.vue'), props: { mode: 'register' }, meta: { guest: true, title: 'Start your free trial' } },
  { path: '/forgot', name: 'forgot', component: () => import('./views/AuthView.vue'), props: { mode: 'forgot' }, meta: { guest: true, title: 'Reset your password' } },
  // Reached from the reset email: Supabase signs the user in from the link, so this is not guest-only.
  { path: '/reset-password', name: 'reset', component: () => import('./views/AuthView.vue'), props: { mode: 'reset' }, meta: { title: 'Choose a new password' } },
  {
    path: '/app',
    component: () => import('./views/AppShell.vue'),
    meta: { auth: true },
    children: [
      { path: '', name: 'dashboard', component: () => import('./views/DashboardView.vue'), meta: { title: 'Workspace' } },
      { path: 'plans', name: 'plans', component: () => import('./views/PlansView.vue'), meta: { title: 'Plans' } },
      { path: 'account', name: 'account', component: () => import('./views/AccountView.vue'), meta: { title: 'Account' } },
      { path: 'guide', name: 'guide', component: () => import('./views/GuideView.vue'), meta: { title: 'Asset guide' } },
    ],
  },
  // The studio is full screen, outside the workspace shell.
  { path: '/app/studio/:theme?', name: 'studio', component: () => import('./views/StudioView.vue'), meta: { auth: true, title: 'Studio' } },
  { path: '/:rest(.*)*', redirect: '/' },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (to, from, saved) => saved || (to.hash ? { el: to.hash, behavior: 'smooth', top: 72 } : { top: 0 }),
})

router.beforeEach(async (to) => {
  await initSession()
  if (to.meta.auth && !session.user) return { name: 'login', query: { next: to.fullPath } }
  if (to.meta.guest && session.user) return { name: 'dashboard' }
})
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Make Brand` : 'Make Brand'
})
