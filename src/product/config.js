// Product settings in one place. Change these, not the views.

// Length of the free trial. The database sets the real end date (supabase/schema.sql, 3 days):
// keep the two in step.
export const TRIAL_DAYS = 3

// Templates a school can use during the trial. Everything else needs the Pro plan.
export const TRIAL_TEMPLATES = ['daily', 'diwali', 'pongal', 'christmas', 'newyear']

// Template groups for the library filters.
export const TEMPLATE_GROUPS = [
  { key: 'all', label: 'All templates' },
  { key: 'festival', label: 'Festivals', themes: ['christmas', 'newyear', 'pongal', 'diwali', 'holi', 'eid', 'onam'] },
  { key: 'wrapped', label: 'Wrapped', themes: ['wrap-hero', 'wrap-sound', 'wrap-ticket', 'wrap-creator', 'wrap-chess'] },
  { key: 'event', label: 'School events', themes: ['daily', 'sports', 'annual', 'recap', 'graduation', 'children', 'teachers', 'birthday', 'trip', 'science'] },
  { key: 'national', label: 'National days', themes: ['independence', 'republic'] },
  { key: 'announce', label: 'Announcements', themes: ['admissions', 'celebration'] },
]

// Plans shown on the landing page and the Plans page. `price: null` shows "Talk to us".
export const PLANS = [
  {
    key: 'trial',
    name: 'Free trial',
    price: 'Free',
    period: `for ${TRIAL_DAYS} days`,
    points: [`${TRIAL_TEMPLATES.length} templates, including Diwali and Pongal`, 'Reels, Shorts, feed posts and carousels', 'Your logo, colours, music and decorations', 'Your own backgrounds and design sharing'],
  },
  {
    key: 'pro',
    name: 'Pro',
    price: '₹2,999',
    period: 'per workspace, per year',
    alt: 'Or ₹399 a month. Yearly saves 37%.',
    points: ['Every template: festivals, school events, national days', 'New templates as they are added'],
  },
]

// Where "Request upgrade" goes. Leave empty to show a note instead of a link.
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || ''
