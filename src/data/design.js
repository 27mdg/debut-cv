// This file does not import the PDF library, so the menus load fast.

// Free fonts only, served from our own site (GDPR). `hint`: the paid font it resembles,
// for the menu ("Arimo (tipo Arial)").
// To add one: `npm install @fontsource/<id>`, add it here and its CSS in FontMenu.jsx.
export const fonts = [
  // Helvetica is built into every PDF reader: no file needed
  { id: 'helvetica', name: 'Helvetica', family: 'Helvetica', css: 'Helvetica, Arial, sans-serif' },
  { id: 'arimo', name: 'Arimo', hint: 'Arial', family: 'Arimo', css: "'Arimo', sans-serif" },
  { id: 'carlito', name: 'Carlito', hint: 'Calibri', family: 'Carlito', css: "'Carlito', sans-serif" },
  { id: 'cousine', name: 'Cousine', hint: 'Courier New', family: 'Cousine', css: "'Cousine', monospace" },
  { id: 'eb-garamond', name: 'EB Garamond', family: 'EB Garamond', css: "'EB Garamond', serif" },
  { id: 'gelasio', name: 'Gelasio', hint: 'Georgia', family: 'Gelasio', css: "'Gelasio', serif" },
  { id: 'lato', name: 'Lato', family: 'Lato', css: "'Lato', sans-serif" },
  { id: 'montserrat', name: 'Montserrat', family: 'Montserrat', css: "'Montserrat', sans-serif" },
  { id: 'noto-sans', name: 'Noto Sans', family: 'Noto Sans', css: "'Noto Sans', sans-serif" },
  { id: 'noto-serif', name: 'Noto Serif', family: 'Noto Serif', css: "'Noto Serif', serif" },
  { id: 'open-sans', name: 'Open Sans', family: 'Open Sans', css: "'Open Sans', sans-serif" },
  { id: 'poppins', name: 'Poppins', family: 'Poppins', css: "'Poppins', sans-serif" },
  { id: 'raleway', name: 'Raleway', family: 'Raleway', css: "'Raleway', sans-serif" },
  { id: 'roboto', name: 'Roboto', family: 'Roboto', css: "'Roboto', sans-serif" },
  { id: 'tinos', name: 'Tinos', hint: 'Times New Roman', family: 'Tinos', css: "'Tinos', serif" },
]

// The PDF family with a font's extended Latin letters (registered in templates/fonts.js)
export function extendedFamily(family) {
  return `${family} Ext`
}

// The last resort for a letter missing from both files of a font (Lato has no ș, ř or ş):
// Noto Sans has every Latin letter
const lastResort = extendedFamily('Noto Sans')

/** The PDF families to draw `font` with, in order: each letter comes from the first that has it. */
export function fontFamilies(font) {
  return [font.family, extendedFamily(font.id === 'helvetica' ? 'Arimo' : font.family), lastResort]
}

// An empty `design.font` means the template's own font
export function fontOf(design, defaultFont) {
  const id = design.font || defaultFont
  return fonts.find((f) => f.id === id) ?? fonts[0]
}

// Multipliers for steps 1–5 (3 is normal); each template applies them to its own sizes
export const steps = {
  size: [0.85, 0.92, 1, 1.08, 1.16],
  paragraphs: [0.35, 0.65, 1, 1.5, 2],
  sections: [0.4, 0.7, 1, 1.4, 1.8],
  margins: [0.5, 0.75, 1, 1.3, 1.6],
}

export const lineHeight = { min: 1, max: 2, step: 0.05 }

// The customizer's options («Modo diseño») and the values each one accepts. Every option is a
// short fixed list, so no combination can draw a broken CV. Their defaults are in initialCv.js;
// a look (src/templates/looks.js) changes some of them.
export const designChoices = {
  layout: ['single', 'margin', 'sidebar'],
  // '' = the usual size where the CV's language is spoken
  pageSize: ['', 'A4', 'LETTER'],
  pageNumbers: [true, false],

  sidebarSide: ['left', 'right'],
  sidebarWidth: [1, 2, 3],
  headerPlace: ['top', 'sidebar'],
  sidebarFill: ['none', 'soft', 'strong'],
  // What the narrow left column of the 'margin' layout holds
  marginContent: ['titles', 'dates'],
  timeline: [false, true],

  headerAlign: ['left', 'center'],
  headerFill: ['none', 'soft', 'strong'],
  nameSize: [1, 2, 3],
  jobTitlePlace: ['below', 'inline'],
  contactLayout: ['row', 'rows', 'column'],
  contactSeparator: ['dot', 'bar', 'bullet'],
  contactIcons: [false, true],
  linkStyle: ['short', 'full'],

  photoShape: ['circle', 'rounded', 'square', 'portrait'],
  photoSize: [1, 2, 3],
  photoBorder: [false, true],
  photoGrey: [false, true],
  photoSide: ['left', 'right'],
  // Only for the 'sidebar' layout: at the top of the sidebar, or in the header beside the name
  photoPlace: ['sidebar', 'header'],

  titleStyle: ['plain', 'underline', 'shortLine', 'lineAfter', 'leftBar', 'band', 'doubleLine', 'centered'],
  titleCase: ['asTyped', 'upper'],
  titleSize: [1, 2, 3],
  titleIcons: [false, true],

  datePlace: ['right', 'below', 'margin'],
  entryOrder: ['title', 'organisation'],
  bullet: ['dot', 'dash', 'square', 'arrow', 'none'],
  entryDivider: [false, true],

  skillsDisplay: ['comma', 'columns', 'tags'],
  skillsColumns: [1, 2, 3],
  // Whether levels show at all is sectionSettings.skills.hideLevel; a drawing always comes with
  // the level's word, as CV-reading software cannot read drawings
  levelDisplay: ['word', 'dots', 'bar'],
  languageLevelStyle: ['word', 'code'],

  accentName: [true, false],
  accentTitles: [true, false],
  accentLines: [true, false],
  accentIcons: [true, false],
  accentLinks: [false, true],
  // '' = the same font as the text
  headingFont: ['', ...fonts.map((f) => f.id)],

  decoration: ['none', 'leaves', 'geometric', 'waves', 'dots', 'frame'],
  decorationStrength: [1, 2],
  decorationPlace: ['corner', 'opposite', 'top'],
  headerShape: ['straight', 'curved', 'diagonal'],
}

// Order of the date format menu; the formatting itself is formatDate in src/templates/format.js
export const dateFormats = ['short', 'long', 'numeric']

// One accent colour per option; each template derives the tones it needs from it
// The colours most advised for CVs, most advised first: navy and blue (trust), charcoal and black
// (serious, print well), dark greens (calm; health, environment, tech), burgundy as an accent and
// taupe (Estudio's own). Bright, orange and near-duplicate shades were left out; any other colour
// is the custom one. A saved id that is no longer here falls back to the template's colour.
export const colors = [
  { id: 'navy', value: '#233a5c' },
  { id: 'blue', value: '#1f5fa8' },
  { id: 'charcoal', value: '#3d434b' },
  { id: 'black', value: '#111111' },
  { id: 'forest', value: '#3F5B4C' },
  { id: 'teal', value: '#2c5f5d' },
  { id: 'burgundy', value: '#8c2f39' },
  { id: 'taupe', value: '#a5806d' },
]

function channels(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

function toHex(values) {
  return '#' + values.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')
}

// Mixes a colour with white: amount 0 = the same colour, 1 = white
export function lighten(hex, amount) {
  return toHex(channels(hex).map((c) => c + (255 - c) * amount))
}

// Mixes a colour with black: amount 0 = the same colour, 1 = black
export function darken(hex, amount) {
  return toHex(channels(hex).map((c) => c * (1 - amount)))
}

// A custom colour can be very light, so text on it must switch to dark to stay readable
function isLight(hex) {
  const [r, g, b] = channels(hex)
  return 0.299 * r + 0.587 * g + 0.114 * b > 165
}

function accentOf(design, defaultColor) {
  if (design.color === 'custom' && /^#[0-9a-f]{6}$/i.test(design.customColor)) {
    return design.customColor
  }
  const color = colors.find((c) => c.id === design.color) ?? colors.find((c) => c.id === defaultColor)
  return color.value
}

// Turns cv.design into the numbers and colours the templates use.
// `template`: its entry in src/templates/list.js (default colour and font).
export function designValues(design, template) {
  const font = fontOf(design, template.defaultFont)
  const accent = accentOf(design, template.defaultColor)
  const light = isLight(accent)
  // An invalid saved value (file edited by hand) is treated as normal
  const step = (list, n) => list[n - 1] ?? 1
  return {
    font: fontFamilies(font),
    scale: step(steps.size, design.size),
    lineHeight: design.lineHeight,
    paragraphs: step(steps.paragraphs, design.paragraphs),
    sections: step(steps.sections, design.sections),
    margins: step(steps.margins, design.margins),
    accent,
    accentLight: lighten(accent, 0.88),
    accentSoft: lighten(accent, 0.6),
    accentDark: darken(accent, 0.35),
    // Text drawn on top of the accent colour
    onAccent: light ? '#222222' : '#ffffff',
    onAccentMuted: light ? '#555555' : lighten(accent, 0.7),
    // A light accent is unreadable as text on white, so templates use this instead
    accentText: light ? darken(accent, 0.55) : accent,
  }
}
