// The user's brand kit: entered once, used by every template and format.

export const LOGO_SHOW = ['Every slide', 'Title & ending only', 'Photos only', 'Choose parts below', 'Nowhere']
export const LOGO_POSITIONS = ['Top left', 'Top centre', 'Top right', 'Bottom left', 'Bottom centre', 'Bottom right']
export const LOGO_SHAPES = ['Original shape', 'Circle badge']
export const PARTS = ['title', 'photo', 'credits', 'follow']

export const brandDefaults = () => ({
  // Not edited in the brand kit: the studio fills it from the workspace name. Used for file names
  // and the initials badge shown until a logo is uploaded.
  name: 'Sunrise Studio',
  logo: '',
  hideLogo: false,
  primary: '#1e3a8a',
  accent: '#f59e0b',
  instagram: 'sunrisestudio',
  youtube: '',
  facebook: '',
  whatsapp: '',
  website: 'www.sunrisestudio.in',
  phone: '',
  logoShow: 'Every slide',
  logoOnTitle: true,
  logoOnPhoto: true,
  logoOnCredits: true,
  logoOnFollow: true,
  logoPos: 'Top left',
  logoSize: 1,
  logoOpacity: 1,
  logoShape: 'Original shape',
  logoBacking: false,
})

export const BRAND_FIELDS = [
  { group: 'Brand kit', key: 'logo', label: 'Logo (PNG with transparent background works best)', type: 'image' },
  { group: 'Brand kit', key: 'hideLogo', label: 'Hide the logo on all slides', type: 'checkbox' },
  { group: 'Brand kit', key: 'primary', label: 'Brand colour', type: 'color' },
  { group: 'Brand kit', key: 'accent', label: 'Accent colour', type: 'color' },
  { group: 'Social & contact', key: 'instagram', label: 'Instagram handle (without @)', type: 'text' },
  { group: 'Social & contact', key: 'youtube', label: 'YouTube channel', type: 'text' },
  { group: 'Social & contact', key: 'facebook', label: 'Facebook page', type: 'text' },
  { group: 'Social & contact', key: 'whatsapp', label: 'WhatsApp number', type: 'text' },
  { group: 'Social & contact', key: 'website', label: 'Website', type: 'text' },
  { group: 'Social & contact', key: 'phone', label: 'Phone', type: 'text' },
  { group: 'Logo placement', key: 'logoShow', label: 'Show logo on', type: 'select', options: LOGO_SHOW },
  { group: 'Logo placement', key: 'logoOnTitle', label: 'Title card (when "Choose parts below")', type: 'checkbox' },
  { group: 'Logo placement', key: 'logoOnPhoto', label: 'Photo slides', type: 'checkbox' },
  { group: 'Logo placement', key: 'logoOnCredits', label: 'End credits', type: 'checkbox' },
  { group: 'Logo placement', key: 'logoOnFollow', label: 'Follow us card', type: 'checkbox' },
  { group: 'Logo placement', key: 'logoPos', label: 'Position', type: 'select', options: LOGO_POSITIONS },
  { group: 'Logo placement', key: 'logoSize', label: 'Size', type: 'range', min: 0.5, max: 2, step: 0.05 },
  { group: 'Logo placement', key: 'logoOpacity', label: 'Opacity', type: 'range', min: 0.2, max: 1, step: 0.05 },
  { group: 'Logo placement', key: 'logoShape', label: 'Shape', type: 'select', options: LOGO_SHAPES },
  { group: 'Logo placement', key: 'logoBacking', label: 'White backing behind the logo (for dark logos)', type: 'checkbox' },
]

// Whether the logo appears on a part ('title' | 'photo' | 'credits' | 'follow').
export function logoOn(brand, part) {
  if (brand?.hideLogo) return false
  switch (brand?.logoShow) {
    case 'Nowhere':
      return false
    case 'Title & ending only':
      return part === 'title' || part === 'credits' || part === 'follow'
    case 'Photos only':
      return part === 'photo'
    case 'Choose parts below':
      return !!brand[{ title: 'logoOnTitle', photo: 'logoOnPhoto', credits: 'logoOnCredits', follow: 'logoOnFollow' }[part]]
    default:
      return true
  }
}

// Where the logo box goes inside the safe area. `w`/`h` is the logo's drawn size.
export function logoBox(pos, safe, w, h, pad = 8) {
  const [v, hz] = String(pos || 'Top left').toLowerCase().split(' ')
  const x = hz === 'left' ? safe.x + pad : hz === 'right' ? safe.x + safe.w - w - pad : safe.x + (safe.w - w) / 2
  const y = v === 'bottom' ? safe.y + safe.h - h - pad : safe.y + pad
  return { x, y, w, h, top: v !== 'bottom', centre: hz === 'centre' }
}
