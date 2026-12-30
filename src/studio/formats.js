// What you can make. Every format is drawn by the same engine; only the canvas size and the
// safe area change. The safe area is where key content stays: on vertical video the platform's
// own UI covers the top (account, audio) and the bottom (caption, buttons).
export const FORMATS = [
  { key: 'reel', label: 'Reel / Short', hint: '9:16 · video, story', size: [1080, 1920], safe: { x: 60, y: 220, w: 960, h: 1300 } },
  { key: 'portrait', label: 'Post 4:5', hint: '1080×1350 · feed', size: [1080, 1350], safe: { x: 60, y: 60, w: 960, h: 1230 } },
  { key: 'square', label: 'Post 1:1', hint: '1080×1080 · feed', size: [1080, 1080], safe: { x: 60, y: 60, w: 960, h: 960 } },
  { key: 'landscape', label: 'Video 16:9', hint: '1920×1080 · YouTube', size: [1920, 1080], safe: { x: 80, y: 60, w: 1760, h: 960 } },
]

export const formatOf = (key) => FORMATS.find((f) => f.key === key) || FORMATS[0]
