import { hexOr, mix, onColor } from './color.js'

// A theme is the look of a template: palette, title font, emblem, animated decorations, default
// music and example text. Every theme has the same parts (title, photos, credits, follow us), so a
// new theme is only an entry here. `palette: 'brand'` derives the colours from the brand kit.
//
// font: 'fun' | 'script' | 'serif' | 'display' (see FONTS in brand.js)
// decor: names from decor.js, drawn in the order given
// music: a built-in track id from music.js
const T = (o) => o

export const THEMES = [
  T({
    key: 'wrap-hero', label: 'Hero Origin', short: 'Hero Origin', emoji: '🦸', font: 'fun', titleColor: 'ink', decor: [], music: 'cheerful', wrapped: 'comic',
    palette: { bg: '#13235b', bg2: '#13235b', accent: '#ffd23f', accent2: '#ff7a59', ink: '#ffffff', soft: '#d9d6e3', card: '#13235b', confetti: ['#ffd23f', '#ff7a59', '#ffffff'], curtain: '#13235b' },
    settings: { titleSec: 3, photoSec: 2, endSec: 5, decor: false, showCredits: true, titleFontName: 'Bebas Neue' },
    text: { kicker: 'Year Wrapped', title: 'Our Origin Story', subtitle: 'The moments that made it', captions: 'The beginning\nThe big battle\nTeam assembled\nThe victory', creditsTitle: 'By the numbers', credits: 'Missions completed: 48\nSidekicks: 12\nSuperpower: Never giving up' },
  }),
  T({
    key: 'wrap-sound', label: 'Soundtrack Year', short: 'Soundtrack Year', emoji: '🎧', font: 'fun', titleColor: 'ink', decor: [], music: 'cheerful', wrapped: 'sound',
    palette: { bg: '#2a0f4a', bg2: '#2a0f4a', accent: '#ff6f91', accent2: '#ffc75f', ink: '#ffffff', soft: '#d9d6e3', card: '#2a0f4a', confetti: ['#ff6f91', '#ffc75f', '#ffffff'], curtain: '#2a0f4a' },
    settings: { titleSec: 3, photoSec: 2, endSec: 5, decor: false, showCredits: true, titleFontName: 'Montserrat' },
    text: { kicker: 'Year Wrapped', title: 'My Year Soundtrack', subtitle: 'The moments that made it', captions: 'Opening track\nOn repeat\nGuilty pleasure\nClosing song', creditsTitle: 'By the numbers', credits: 'Top mood: Joyful\nAnthem of the year: Keep Going\nDays celebrated: 365' },
  }),
  T({
    key: 'wrap-ticket', label: 'Box Office Year', short: 'Box Office Year', emoji: '🎟️', font: 'fun', titleColor: 'ink', decor: [], music: 'cheerful', wrapped: 'ticket',
    palette: { bg: '#0f3d3e', bg2: '#0f3d3e', accent: '#e2b857', accent2: '#f4ead5', ink: '#ffffff', soft: '#d9d6e3', card: '#0f3d3e', confetti: ['#e2b857', '#f4ead5', '#ffffff'], curtain: '#0f3d3e' },
    settings: { titleSec: 3, photoSec: 2, endSec: 5, decor: false, showCredits: true, titleFontName: 'Oswald' },
    text: { kicker: 'Year Wrapped', title: 'Now Showing 2026', subtitle: 'The moments that made it', captions: 'Act one\nThe plot twist\nInterval\nGrand finale', creditsTitle: 'By the numbers', credits: 'Shows attended: 24\nBest scene: Annual celebration\nRating: 5 stars' },
  }),
  T({
    key: 'wrap-creator', label: 'Creator Year', short: 'Creator Year', emoji: '📹', font: 'fun', titleColor: 'ink', decor: [], music: 'cheerful', wrapped: 'creator',
    palette: { bg: '#141a33', bg2: '#141a33', accent: '#ff9f1c', accent2: '#2ec4b6', ink: '#ffffff', soft: '#d9d6e3', card: '#141a33', confetti: ['#ff9f1c', '#2ec4b6', '#ffffff'], curtain: '#141a33' },
    settings: { titleSec: 3, photoSec: 2, endSec: 5, decor: false, showCredits: true, titleFontName: 'Poppins' },
    text: { kicker: 'Year Wrapped', title: 'My Creator Year', subtitle: 'The moments that made it', captions: 'First upload\nBehind the scenes\nFan favourite\nBest moment', creditsTitle: 'By the numbers', credits: 'Videos made: 96\nNew followers: 2,400\nBest month: December' },
  }),
  T({
    key: 'wrap-chess', label: 'Chess Year', short: 'Chess Year', emoji: '♟️', font: 'fun', titleColor: 'ink', decor: [], music: 'cheerful', wrapped: 'chess',
    palette: { bg: '#171412', bg2: '#171412', accent: '#c9a96a', accent2: '#f1e6cf', ink: '#ffffff', soft: '#d9d6e3', card: '#171412', confetti: ['#c9a96a', '#f1e6cf', '#ffffff'], curtain: '#171412' },
    settings: { titleSec: 3, photoSec: 2, endSec: 5, decor: false, showCredits: true, titleFontName: 'Cinzel' },
    text: { kicker: 'Year Wrapped', title: 'Your Move 2026', subtitle: 'The moments that made it', captions: 'The opening\nBold sacrifice\nEndgame\nCheckmate', creditsTitle: 'By the numbers', credits: 'Games played: 120\nBrilliant moves: 14\nFavourite opening: Fresh starts' },
  }),
  T({
    key: 'recap', label: 'Year Recap', short: 'Recap', emoji: '🎬', font: 'fun', titleColor: 'ink', decor: [], music: 'cheerful', palette: 'brand', recap: true,
    settings: { titleSec: 6, photoSec: 1, rollSec: 35, blackSec: 2, outro: 'We will return in 2027', showFollow: false, showCredits: false, decor: false, titleFontName: 'Bebas Neue', textFontName: 'Poppins' },
    text: { kicker: 'Year in Review', title: '2026 Recap', subtitle: 'The final chapter', captions: '', creditsTitle: 'Thank you', credits: '# 2026\nTHE YEAR IN REVIEW\n---\nDirected by: Our Principal\nProduced by: Our Management\nWritten by: The Moments We Lived\nCinematography by: School Media Club\nMusic by: The Soundtrack of 2026\n---\nCAST\nOur Students\nOur Teachers\nOur Parents\n---\nLocation: Our School Campus\nVisual Effects: Moments in Time\n---\nSPECIAL THANKS\nTo the people who made it happen\nTo the moments that became memories\n---\nOne year.\nCountless moments.\nEndless memories.\n---\nTHE END\n© 2026 · A year to remember' },
  }),
  T({
    key: 'daily', label: 'Daily Activities', short: 'Daily', emoji: '📚', font: 'fun', titleColor: 'ink', decor: ['shapes'], music: 'cheerful', palette: 'brand',
    text: { kicker: 'Daily Diary', title: 'A Day of Learning', subtitle: 'Highlights from our classrooms today', captions: 'Morning assembly\nArt and craft hour\nScience lab fun\nStory time in the library', creditsTitle: 'Thank you', credits: 'Class teachers of Grade 3\nPhotos: School Media Club' },
  }),
  T({
    key: 'christmas', label: 'Christmas Celebration', short: 'Christmas', emoji: '🎄', font: 'script', titleColor: 'accent2', decor: ['twinkle', 'ornaments', 'snow'], music: 'bells',
    palette: { bg: '#0f3d2e', bg2: '#06201a', accent: '#e63946', accent2: '#ffd166', ink: '#ffffff', soft: '#cfe8dc', card: '#14523d', confetti: ['#e63946', '#ffd166', '#ffffff', '#2a9d8f'] },
    text: { kicker: "Season's Greetings", title: 'Merry Christmas', subtitle: 'Our Christmas celebration at school', captions: 'Carol singing\nSanta’s surprise visit\nDecorating the tree\nThe nativity play', creditsTitle: 'With love', credits: 'Organised by the Cultural Committee\nThank you, parents and teachers' },
  }),
  T({
    key: 'newyear', label: 'New Year', short: 'New Year', emoji: '🎆', font: 'display', titleColor: 'accent2', decor: ['fireworks', 'twinkle', 'confetti'], music: 'celebration',
    palette: { bg: '#0b1130', bg2: '#04061a', accent: '#f5c84c', accent2: '#ffe9a0', ink: '#ffffff', soft: '#aab4e8', card: '#18204e', confetti: ['#f5c84c', '#ffffff', '#ff6fb5', '#7cf0ff'] },
    text: { kicker: 'Welcome 2027', title: 'Happy New Year', subtitle: 'New dreams, new goals, one big family', captions: 'Countdown in the hall\nWishing cards by Grade 2\nOur new year pledge\nCelebration dance', creditsTitle: 'Cheers to a great year', credits: 'From all of us at school' },
  }),
  T({
    key: 'pongal', label: 'Pongal', short: 'Pongal', emoji: '🌾', font: 'fun', titleColor: 'accent', decor: ['rays', 'kolam', 'leaves'], music: 'cheerful',
    palette: { bg: '#2a5a1c', bg2: '#123010', accent: '#ffc53d', accent2: '#ff7a1a', ink: '#fffbea', soft: '#d8edc0', card: '#3a7426', confetti: ['#ffc53d', '#ff7a1a', '#ffffff', '#9be15d'] },
    text: { kicker: 'Harvest Festival', title: 'Happy Pongal', subtitle: 'Celebrating the harvest together', captions: 'Kolam competition\nPongal in the courtyard\nTraditional games\nCultural programme', creditsTitle: 'Thank you', credits: 'Organised by the Tamil Department\nThank you, parents' },
  }),
  T({
    key: 'diwali', label: 'Diwali / Deepavali', short: 'Diwali', emoji: '🪔', font: 'script', titleColor: 'accent', decor: ['bokeh', 'twinkle', 'diyas'], music: 'celebration',
    palette: { bg: '#2a1048', bg2: '#12061f', accent: '#ffb627', accent2: '#ff6f3c', ink: '#fff6e0', soft: '#d8bdf0', card: '#3c1a62', confetti: ['#ffb627', '#ff6f3c', '#ffffff', '#ff4fa3'] },
    text: { kicker: 'Festival of Lights', title: 'Happy Diwali', subtitle: 'Light, joy and togetherness', captions: 'Rangoli making\nDiya painting\nSweets for everyone\nSafe Diwali pledge', creditsTitle: 'Wishing you light', credits: 'Organised by the Arts Club' },
  }),
  T({
    key: 'independence', label: 'Independence Day', short: 'Aug 15', emoji: '🇮🇳', font: 'display', titleColor: 'ink', decor: ['tricolor', 'bunting', 'confetti'], music: 'inspiring',
    palette: { bg: '#0b2a52', bg2: '#061630', accent: '#ff9933', accent2: '#138808', ink: '#ffffff', soft: '#b7c9e6', card: '#13386a', confetti: ['#ff9933', '#ffffff', '#138808'], bunting: ['#ff9933', '#ffffff', '#138808'] },
    text: { kicker: '15 August', title: 'Happy Independence Day', subtitle: 'Proud to be Indian', captions: 'Flag hoisting\nMarch past\nPatriotic songs\nFancy dress parade', creditsTitle: 'Jai Hind', credits: 'Thank you, students, teachers and parents' },
  }),
  T({
    key: 'republic', label: 'Republic Day', short: 'Jan 26', emoji: '🇮🇳', font: 'display', titleColor: 'ink', decor: ['tricolor', 'rays', 'twinkle'], music: 'inspiring',
    palette: { bg: '#0b2a52', bg2: '#061630', accent: '#ff9933', accent2: '#138808', ink: '#ffffff', soft: '#b7c9e6', card: '#13386a', confetti: ['#ff9933', '#ffffff', '#138808'], bunting: ['#ff9933', '#ffffff', '#138808'] },
    text: { kicker: '26 January', title: 'Happy Republic Day', subtitle: 'Celebrating our Constitution', captions: 'Flag hoisting\nParade by the scouts\nSpeech by the head boy\nCultural programme', creditsTitle: 'Jai Hind', credits: 'Thank you, chief guest and parents' },
  }),
  T({
    key: 'sports', label: 'Sports Day', short: 'Sports', emoji: '🏆', font: 'display', titleColor: 'accent', decor: ['track', 'confetti'], music: 'energy',
    palette: { bg: '#0b3c8c', bg2: '#04173d', accent: '#ffb703', accent2: '#fb8500', ink: '#ffffff', soft: '#bcd2f5', card: '#1250b0', confetti: ['#ffb703', '#fb8500', '#ffffff', '#8ecae6'] },
    text: { kicker: 'Annual Sports Meet', title: 'Sports Day', subtitle: 'Run fast, play fair, cheer loud', captions: 'Opening march past\n100 m sprint\nTug of war\nPrize distribution', creditsTitle: 'Well played!', credits: 'Physical Education Department\nThank you, volunteers' },
  }),
  T({
    key: 'annual', label: 'Annual Day', short: 'Annual', emoji: '🎭', font: 'serif', titleColor: 'accent', decor: ['spotlights', 'curtains', 'twinkle'], music: 'inspiring',
    palette: { bg: '#2b0a14', bg2: '#12040a', accent: '#f2c14e', accent2: '#ffe7a3', ink: '#fff5e6', soft: '#e3c3b8', card: '#4a1424', confetti: ['#f2c14e', '#ffffff', '#c1121f'], curtain: '#8a0f24' },
    text: { kicker: 'Annual Day 2026', title: 'A Night to Remember', subtitle: 'Our stars on stage', captions: 'Welcome dance\nThe school play\nOrchestra performance\nAward ceremony', creditsTitle: 'Thank you', credits: 'Chief guest\nOrganising committee\nPhotos: Media Club' },
  }),
  T({
    key: 'graduation', label: 'Graduation', short: 'Graduation', emoji: '🎓', font: 'serif', titleColor: 'accent', decor: ['rays', 'twinkle', 'caps'], music: 'inspiring',
    palette: { bg: '#10214a', bg2: '#060d22', accent: '#e6b84f', accent2: '#fff1c4', ink: '#ffffff', soft: '#b8c4e4', card: '#1b3270', confetti: ['#e6b84f', '#ffffff', '#9fb3ff'] },
    text: { kicker: 'Class of 2026', title: 'Graduation Day', subtitle: 'Proud of every one of you', captions: 'Walking the stage\nCertificates\nFarewell speech\nCaps in the air', creditsTitle: 'Congratulations', credits: 'From your teachers, with love' },
  }),
  T({
    key: 'children', label: "Children's Day", short: 'Children', emoji: '🎈', font: 'fun', titleColor: 'accent', decor: ['shapes', 'balloons', 'confetti'], music: 'cheerful',
    palette: { bg: '#3a86ff', bg2: '#1f4fb8', accent: '#ffbe0b', accent2: '#ff006e', ink: '#ffffff', soft: '#dbe7ff', card: '#2f6fe0', confetti: ['#ffbe0b', '#ff006e', '#ffffff', '#8338ec', '#06d6a0'] },
    text: { kicker: '14 November', title: "Happy Children's Day", subtitle: 'Every child is a star', captions: 'Teachers on stage\nFun games\nMagic show\nTreats for all', creditsTitle: 'Stay curious', credits: 'With love from your teachers' },
  }),
  T({
    key: 'teachers', label: "Teachers' Day", short: 'Teachers', emoji: '🍎', font: 'script', titleColor: 'accent2', decor: ['hearts', 'shapes'], music: 'calm',
    palette: { bg: '#6b1d2f', bg2: '#330c17', accent: '#ff8fa3', accent2: '#ffd6a5', ink: '#fff4f0', soft: '#f2c9cf', card: '#85283d', confetti: ['#ff8fa3', '#ffd6a5', '#ffffff'] },
    text: { kicker: '5 September', title: "Happy Teachers' Day", subtitle: 'Thank you for lighting the way', captions: 'Cards from students\nStudents take the class\nCake cutting\nA song for our teachers', creditsTitle: 'With gratitude', credits: 'From the Student Council' },
  }),
  T({
    key: 'birthday', label: 'Birthday Wishes', short: 'Birthday', emoji: '🎂', font: 'fun', titleColor: 'accent', decor: ['twinkle', 'balloons', 'confetti'], music: 'celebration',
    palette: { bg: '#4a1260', bg2: '#22062e', accent: '#ff6fb5', accent2: '#ffd166', ink: '#ffffff', soft: '#e3c2f0', card: '#5e1a7a', confetti: ['#ff6fb5', '#ffd166', '#ffffff', '#7cf0ff'] },
    text: { kicker: 'Happy Birthday', title: 'Birthday Stars of the Month', subtitle: 'Wishing you a wonderful year ahead', captions: 'Aarav, Grade 2\nMeera, Grade 4\nKabir, Grade 1\nDiya, Grade 5', creditsTitle: 'Have a great year', credits: 'From all your friends and teachers' },
  }),
  T({
    key: 'trip', label: 'Field Trip', short: 'Field Trip', emoji: '🚌', font: 'fun', titleColor: 'accent', decor: ['clouds', 'shapes'], music: 'cheerful',
    palette: { bg: '#0f7c8c', bg2: '#06404a', accent: '#ffd23f', accent2: '#ff8c42', ink: '#ffffff', soft: '#c6eef2', card: '#139aad', confetti: ['#ffd23f', '#ff8c42', '#ffffff'] },
    text: { kicker: 'Field Trip', title: 'Learning Beyond the Classroom', subtitle: 'Our day at the science museum', captions: 'All aboard!\nExploring the exhibits\nLunch together\nWhat we learned', creditsTitle: 'Thank you', credits: 'Trip coordinators of Grade 6' },
  }),
  T({
    key: 'science', label: 'Science Exhibition', short: 'Science', emoji: '🔬', font: 'display', titleColor: 'accent', decor: ['bokeh', 'atoms'], music: 'inspiring',
    palette: { bg: '#0b3a4a', bg2: '#041b24', accent: '#3ddc97', accent2: '#7cf0ff', ink: '#ffffff', soft: '#b9e3ea', card: '#115266', confetti: ['#3ddc97', '#7cf0ff', '#ffffff'] },
    text: { kicker: 'Science Exhibition', title: 'Young Innovators', subtitle: 'Ideas that can change the world', captions: 'Solar car model\nWater purifier\nRobotics corner\nWinners announced', creditsTitle: 'Keep exploring', credits: 'Science Department\nJudges and parents' },
  }),
  T({
    key: 'admissions', label: 'Admissions Open', short: 'Admissions', emoji: '📢', font: 'display', titleColor: 'accent', decor: ['rays', 'shapes'], music: 'inspiring', palette: 'brand',
    text: { kicker: 'Academic Year 2027–28', title: 'Admissions Open', subtitle: 'Pre-KG to Grade 12 · Limited seats', captions: 'Smart classrooms\nSports and arts\nScience and computer labs\nSafe school transport', creditsTitle: 'Visit us', credits: 'Office hours: 9 am – 4 pm\nCall us to book a campus tour' },
  }),
  T({
    key: 'holi', label: 'Holi', short: 'Holi', emoji: '🎨', font: 'fun', titleColor: 'accent', decor: ['bokeh', 'confetti'], music: 'celebration',
    palette: { bg: '#3a0f4a', bg2: '#1a0522', accent: '#ff4fa3', accent2: '#7cf0ff', ink: '#ffffff', soft: '#e6c3f0', card: '#521a66', confetti: ['#ff4fa3', '#7cf0ff', '#ffd23f', '#3ddc97', '#ff8c42'] },
    text: { kicker: 'Festival of Colours', title: 'Happy Holi', subtitle: 'A safe and colourful celebration', captions: 'Colours everywhere\nFlower Holi\nSweets and songs\nSmiles all around', creditsTitle: 'Stay colourful', credits: 'Organised by the Arts Club' },
  }),
  T({
    key: 'eid', label: 'Eid Mubarak', short: 'Eid', emoji: '🌙', font: 'script', titleColor: 'accent', decor: ['bokeh', 'twinkle'], music: 'calm',
    palette: { bg: '#073b3a', bg2: '#021c1c', accent: '#e8c468', accent2: '#fff1bf', ink: '#ffffff', soft: '#b8dcd8', card: '#0c5250', confetti: ['#e8c468', '#ffffff', '#6fd4c4'] },
    text: { kicker: 'Festival Greetings', title: 'Eid Mubarak', subtitle: 'Peace, joy and blessings to all', captions: 'Greeting cards\nSharing sweets\nMehendi corner\nTogether as one', creditsTitle: 'Eid Mubarak', credits: 'From our school family' },
  }),
  T({
    key: 'onam', label: 'Onam', short: 'Onam', emoji: '🌼', font: 'fun', titleColor: 'accent', decor: ['kolam', 'leaves'], music: 'cheerful',
    palette: { bg: '#5a3a08', bg2: '#2a1a02', accent: '#ffc53d', accent2: '#ff7a1a', ink: '#fffbea', soft: '#f0dcb0', card: '#74500f', confetti: ['#ffc53d', '#ff7a1a', '#ffffff', '#9be15d'] },
    text: { kicker: 'Harvest Festival', title: 'Happy Onam', subtitle: 'Pookalam, sadya and smiles', captions: 'Pookalam competition\nThiruvathira dance\nOnam sadya\nTug of war', creditsTitle: 'Thank you', credits: 'Organised by the Cultural Committee' },
  }),
  T({
    key: 'celebration', label: 'Any Celebration', short: 'Celebrate', emoji: '🎉', font: 'fun', titleColor: 'accent', decor: ['rays', 'confetti'], music: 'celebration', palette: 'brand',
    text: { kicker: 'Celebration', title: 'A Special Day', subtitle: 'Moments we will always remember', captions: 'The big moment\nAll smiles\nTeam photo\nCelebrating together', creditsTitle: 'Thank you', credits: 'Thank you to everyone who made it happen' },
  }),
]

export const themeOf = (key) => THEMES.find((t) => t.key === key) || THEMES[0]

// The colours a theme draws with. Brand themes are built from the brand kit's two colours.
export function paletteOf(theme, brand = {}) {
  let P
  if (theme.palette === 'brand') {
    const primary = hexOr(brand.primary, '#1e3a8a')
    const accent = hexOr(brand.accent, '#f59e0b')
    P = {
      bg: mix(primary, '#000000', 0.15),
      bg2: mix(primary, '#000000', 0.6),
      accent,
      accent2: mix(accent, '#ffffff', 0.45),
      ink: '#ffffff',
      soft: mix(primary, '#ffffff', 0.72),
      card: mix(primary, '#ffffff', 0.1),
      confetti: [accent, '#ffffff', mix(accent, '#ffffff', 0.45), mix(primary, '#ffffff', 0.5)],
    }
  } else P = { ...theme.palette }
  P.confetti ||= [P.accent, P.accent2, '#ffffff']
  P.bunting ||= [P.accent, P.accent2, '#ffffff']
  P.curtain ||= '#8a0f24'
  P.on = onColor(P.accent)
  P.title = theme.titleColor === 'accent' ? P.accent : theme.titleColor === 'accent2' ? P.accent2 : P.ink
  return P
}
