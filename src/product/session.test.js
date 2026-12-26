import { describe, it, expect } from 'vitest'
import { entitlementsOf, studioKey } from './session.js'
import { TRIAL_TEMPLATES, TEMPLATE_GROUPS, PLANS } from './config.js'
import { THEMES } from '../studio/themes.js'

const now = Date.parse('2026-12-26T10:00:00Z')
const day = 864e5

describe('entitlements', () => {
  it('an active trial opens the trial templates only and allows export', () => {
    const e = entitlementsOf({ plan: 'trial', trial_ends_at: new Date(now + 3.2 * day).toISOString() }, now)
    expect(e.trialActive).toBe(true)
    expect(e.daysLeft).toBe(4)
    expect(e.canExport).toBe(true)
    expect(e.canUse('diwali')).toBe(true)
    expect(e.canUse('sports')).toBe(false)
  })
  it('the last hours of a trial still count as one day', () => {
    expect(entitlementsOf({ plan: 'trial', trial_ends_at: new Date(now + 3600e3).toISOString() }, now).daysLeft).toBe(1)
  })
  it('an ended trial blocks export but keeps trial templates open for editing', () => {
    const e = entitlementsOf({ plan: 'trial', trial_ends_at: new Date(now - day).toISOString() }, now)
    expect(e.expired).toBe(true)
    expect(e.canExport).toBe(false)
    expect(e.daysLeft).toBe(0)
    expect(e.canUse('daily')).toBe(true)
  })
  it('expired plan behaves like an ended trial', () => {
    expect(entitlementsOf({ plan: 'expired', trial_ends_at: new Date(now + day).toISOString() }, now).canExport).toBe(false)
  })
  it('pro opens everything regardless of the trial date', () => {
    const e = entitlementsOf({ plan: 'pro', trial_ends_at: new Date(now - 99 * day).toISOString() }, now)
    expect(e.canExport).toBe(true)
    expect(THEMES.every((t) => e.canUse(t.key))).toBe(true)
  })
  it('no workspace yet means no export', () => {
    expect(entitlementsOf(null, now).canExport).toBe(false)
  })
})

describe('product config', () => {
  it('trial templates and groups name real themes', () => {
    const keys = new Set(THEMES.map((t) => t.key))
    expect(TRIAL_TEMPLATES.every((k) => keys.has(k))).toBe(true)
    for (const g of TEMPLATE_GROUPS) for (const k of g.themes || []) expect(keys.has(k)).toBe(true)
  })
  it('every theme is in exactly one group', () => {
    for (const t of THEMES) expect(TEMPLATE_GROUPS.filter((g) => g.themes?.includes(t.key)).length).toBe(1)
  })
  it('has a trial and a pro plan', () => {
    expect(PLANS.map((p) => p.key)).toEqual(['trial', 'pro'])
  })
  it('studio state is kept per account', () => {
    expect(studioKey('u1')).not.toBe(studioKey('u2'))
  })
})
