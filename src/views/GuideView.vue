<script setup>
import { RouterLink } from 'vue-router'

const sections = [
  {
    id: 'logo',
    title: 'Your logo',
    lead: 'Use your school’s original logo file, never a redrawn or AI-made version.',
    specs: [
      ['File', 'PNG with a transparent background. SVG works if your browser shows it.'],
      ['Size', 'At least 600 px on the longest side; 1000 px is ideal.'],
      ['Shape', 'Any shape. Square or round logos also suit the Circle badge.'],
      ['Colours', 'A dark logo can disappear on a dark template. Turn on the white backing behind the logo to fix that.'],
    ],
    tips: [
      'Trim empty space around the logo before uploading, so the size setting means what it says.',
      'At 100% the corner logo is 92 px tall on a reel and 190 px on the Follow us card. Size goes from 50% to 200%.',
      'Placement options: every slide, title and ending only, photos only, or choose parts one by one.',
    ],
  },
  {
    id: 'background',
    title: 'Backgrounds',
    lead: 'Replace a template’s background with your own festival artwork or a photo of the campus.',
    specs: [
      ['Reel / Short', '1080 × 1920 px (9:16)'],
      ['Post 4:5', '1080 × 1350 px'],
      ['Post 1:1', '1080 × 1080 px'],
      ['File', 'JPG or PNG, under 5 MB.'],
    ],
    tips: [
      'Keep the middle calm: titles and photos sit there. Put the decoration towards the edges.',
      'On a reel, Instagram covers the top 220 px and the bottom 400 px with its own buttons. Nothing important there.',
      'Use Darken the background to quieten a busy picture. Text colour follows the picture automatically, or set it to Light or Dark.',
      'Choose Fill (crop) to cover the frame, or Fit whole image to show all of it.',
    ],
  },
  {
    id: 'pieces',
    title: 'Pieces and decorations',
    lead: 'Diyas, kolam, stars, your mascot: small cut-out pictures placed on top of any template.',
    specs: [
      ['File', 'PNG with a transparent background, always.'],
      ['Size', '400 to 800 px on the longest side.'],
      ['Count', 'Two to five pieces per template looks considered; more looks busy.'],
    ],
    tips: [
      'A JPG or a PNG without transparency shows as a rectangle. The studio warns you when that happens.',
      'Drag to move, the corner dot to resize, the top dot to rotate. Arrow keys nudge, Delete removes.',
      'Show each piece on every slide or only on the title, photos or ending. Set it Behind photos to frame them.',
      'Float, Sway and Twinkle add gentle motion. Use one kind of motion per design.',
    ],
  },
]
const dont = [
  'Do not use logos, characters or artwork you do not have the rights to.',
  'Use only photos of students whose guardians have agreed to publication.',
  'Do not use music you hold no licence for. The built-in tracks are always safe.',
]
</script>

<template>
  <main class="guide">
    <div class="wrap g-in">
      <aside class="toc">
        <span class="eyebrow">Asset guide</span>
        <nav aria-label="On this page">
          <a v-for="s in sections" :key="s.id" :href="'#' + s.id">{{ s.title }}</a>
          <a href="#rules">Ground rules</a>
        </nav>
      </aside>
      <article>
        <h1 class="h2">Preparing your logo, backgrounds and pieces</h1>
        <p class="lede">What to upload so every reel looks sharp and stays clear of Instagram’s buttons.</p>

        <section v-for="s in sections" :id="s.id" :key="s.id" class="sec">
          <div class="rule"><i></i></div>
          <h2 class="h3">{{ s.title }}</h2>
          <p class="sec-lead">{{ s.lead }}</p>
          <dl class="specs card">
            <div v-for="[k, v] in s.specs" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
          </dl>
          <ul class="tips">
            <li v-for="t in s.tips" :key="t">{{ t }}</li>
          </ul>
        </section>

        <section id="rules" class="sec">
          <div class="rule"><i></i></div>
          <h2 class="h3">Ground rules</h2>
          <ul class="tips dont">
            <li v-for="t in dont" :key="t">{{ t }}</li>
          </ul>
          <RouterLink :to="{ name: 'studio' }" class="btn primary">Open the studio</RouterLink>
        </section>
      </article>
    </div>
  </main>
</template>

<style scoped>
.guide{padding:48px 0 96px}
.g-in{display:grid;grid-template-columns:200px minmax(0,720px);gap:64px}
.toc{position:sticky;top:96px;align-self:start;display:grid;gap:16px}
.toc nav{display:grid;gap:2px;border-left:1px solid var(--line-2)}
.toc a{padding:6px 14px;font-size:14px;color:var(--ink-2);text-decoration:none;margin-left:-1px;border-left:1px solid transparent}
.toc a:hover{color:var(--maroon);border-left-color:var(--maroon)}
article>.lede{margin:14px 0 8px}
.sec{padding-top:40px;scroll-margin-top:80px}
.sec .rule{margin-bottom:28px}
.sec-lead{color:var(--ink-2);margin:8px 0 20px}
.specs{padding:4px 0;margin:0 0 20px}
.specs div{display:grid;grid-template-columns:150px 1fr;gap:16px;padding:13px 22px}
.specs div+div{border-top:1px solid var(--line)}
.specs dt{font-weight:600;font-size:14px}
.specs dd{margin:0;color:var(--ink-2);font-size:14.5px}
.tips{padding:0;list-style:none;display:grid;gap:12px;margin-bottom:12px}
.tips li{position:relative;padding-left:24px;color:var(--ink-2)}
.tips li::before{content:"";position:absolute;left:2px;top:.62em;width:6px;height:6px;transform:rotate(45deg);border:1.5px solid var(--gold)}
.dont li::before{border-color:var(--maroon);background:var(--maroon)}
.dont{margin-bottom:28px}
@media(max-width:860px){.g-in{grid-template-columns:1fr}.toc{display:none}.specs div{grid-template-columns:110px 1fr}}
</style>
