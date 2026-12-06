import initialCv from '../data/initialCv.js'
import { designChoices } from '../data/design.js'

// The ready-made looks of the template picker. A look is not code: it is a layout plus the
// customizer values that differ from the defaults (initialCv.js), with its own colour and font.
// No PDF library here, so the toolbar can read it.
// group: 'classic', 'modern', 'compact' or 'creative' (the picker's tabs).
// defaultColor: an id from `colors`, defaultFont: an id from `fonts` (src/data/design.js).
const looks = [
  {
    id: 'sobrio',
    group: 'classic',
    defaultColor: 'charcoal',
    defaultFont: 'lato',
    design: { layout: 'single', titleStyle: 'underline', titleCase: 'upper' },
  },
  {
    id: 'elegante',
    group: 'classic',
    defaultColor: 'black',
    defaultFont: 'eb-garamond',
    design: { layout: 'single', headerAlign: 'center', nameSize: 3, contactSeparator: 'bar', titleStyle: 'centered', titleCase: 'asTyped', titleSize: 3, bullet: 'dash' },
  },
  {
    id: 'europeo',
    group: 'classic',
    defaultColor: 'navy',
    defaultFont: 'open-sans',
    design: {
      layout: 'margin', marginContent: 'titles', headerFill: 'soft', titleStyle: 'plain', titleCase: 'asTyped', titleSize: 1,
      datePlace: 'below', languageLevelStyle: 'code', photoShape: 'portrait', photoSide: 'right',
    },
  },
  {
    id: 'academico',
    group: 'classic',
    defaultColor: 'navy',
    defaultFont: 'tinos',
    design: { layout: 'single', titleStyle: 'doubleLine', titleCase: 'upper', datePlace: 'margin', bullet: 'square', photoShape: 'square', linkStyle: 'full' },
  },
  {
    id: 'nitido',
    group: 'modern',
    defaultColor: 'teal',
    defaultFont: 'roboto',
    design: { layout: 'sidebar', sidebarSide: 'left', sidebarFill: 'soft', skillsDisplay: 'columns', skillsColumns: 1 },
  },
  {
    id: 'horizonte',
    group: 'modern',
    defaultColor: 'blue',
    defaultFont: 'montserrat',
    design: {
      layout: 'single', headerFill: 'strong', contactIcons: true, photoSide: 'right', photoBorder: true,
      titleStyle: 'shortLine', titleCase: 'asTyped', skillsDisplay: 'tags',
    },
  },
  {
    id: 'nocturno',
    group: 'modern',
    defaultColor: 'charcoal',
    defaultFont: 'poppins',
    design: {
      layout: 'sidebar', sidebarSide: 'left', sidebarFill: 'strong', sidebarWidth: 3, photoShape: 'rounded',
      titleStyle: 'band', titleIcons: true, skillsDisplay: 'columns', skillsColumns: 1, levelDisplay: 'bar',
    },
  },
  {
    id: 'recorrido',
    group: 'modern',
    defaultColor: 'burgundy',
    defaultFont: 'raleway',
    design: { layout: 'single', titleStyle: 'leftBar', titleCase: 'asTyped', titleIcons: true, datePlace: 'below', timeline: true, contactLayout: 'rows' },
  },
  {
    id: 'fresco',
    group: 'modern',
    defaultColor: 'forest',
    defaultFont: 'noto-sans',
    design: {
      layout: 'sidebar', sidebarSide: 'right', sidebarFill: 'soft', sidebarWidth: 1, photoPlace: 'header', photoSide: 'left',
      titleStyle: 'lineAfter', titleCase: 'asTyped', skillsDisplay: 'tags', levelDisplay: 'dots',
    },
  },
  {
    id: 'una-pagina',
    group: 'compact',
    defaultColor: 'black',
    defaultFont: 'carlito',
    design: {
      layout: 'sidebar', sidebarSide: 'left', sidebarFill: 'none', sidebarWidth: 1, nameSize: 1, titleSize: 1,
      titleStyle: 'underline', skillsDisplay: 'comma', photoSize: 1,
    },
  },
  {
    id: 'primer-empleo',
    group: 'compact',
    defaultColor: 'blue',
    defaultFont: 'lato',
    design: { layout: 'single', headerAlign: 'center', nameSize: 1, titleStyle: 'band', titleSize: 1, skillsDisplay: 'columns', skillsColumns: 3, photoSize: 1 },
  },
  {
    id: 'directo',
    group: 'compact',
    defaultColor: 'charcoal',
    defaultFont: 'arimo',
    design: {
      layout: 'single', nameSize: 1, jobTitlePlace: 'inline', contactSeparator: 'bar', titleStyle: 'lineAfter', titleSize: 1,
      bullet: 'dash', entryOrder: 'organisation', skillsDisplay: 'comma', photoSize: 1,
    },
  },
  {
    id: 'botanico',
    group: 'creative',
    defaultColor: 'forest',
    defaultFont: 'lato',
    design: {
      layout: 'single', headingFont: 'gelasio', nameSize: 3, titleStyle: 'shortLine', titleCase: 'asTyped', titleSize: 3,
      photoSide: 'right', decoration: 'leaves', decorationPlace: 'opposite', skillsDisplay: 'tags',
    },
  },
  {
    id: 'geometrico',
    group: 'creative',
    defaultColor: 'teal',
    defaultFont: 'poppins',
    design: {
      layout: 'single', headerFill: 'strong', headerShape: 'diagonal', nameSize: 3, photoShape: 'square', photoSide: 'right',
      titleStyle: 'band', titleIcons: true, decoration: 'geometric', decorationPlace: 'corner', levelDisplay: 'dots',
    },
  },
  {
    id: 'ondas',
    group: 'creative',
    defaultColor: 'blue',
    defaultFont: 'raleway',
    design: {
      layout: 'single', headerFill: 'soft', headerShape: 'curved', headerAlign: 'center', contactIcons: true,
      titleStyle: 'underline', titleCase: 'asTyped', skillsDisplay: 'columns', skillsColumns: 2, decoration: 'waves', decorationPlace: 'top',
    },
  },
  {
    id: 'estudio',
    group: 'creative',
    defaultColor: 'taupe',
    defaultFont: 'raleway',
    design: {
      layout: 'margin', nameSize: 3, headingFont: 'montserrat', contactLayout: 'column', contactIcons: true, linkStyle: 'full',
      titleStyle: 'plain', titleCase: 'upper', photoShape: 'portrait', photoSide: 'right', skillsDisplay: 'tags',
      decoration: 'dots', decorationPlace: 'corner',
    },
  },
]

// The first templates, replaced by looks: a saved CV that used one opens with the closest look
export const oldTemplateLooks = {
  minimal: 'sobrio',
  arch: 'nitido',
  banner: 'horizonte',
  contrast: 'nocturno',
  timeline: 'recorrido',
}

/**
 * `design` dressed as the look: every customizer option back to its default, then the look's
 * own values. Font and colour go back to the look's; size, spacing and date format stay the user's.
 */
export function withLook(design, look) {
  const options = Object.fromEntries(Object.keys(designChoices).map((name) => [name, initialCv.design[name]]))
  return { ...design, ...options, sidebarSections: initialCv.design.sidebarSections, ...look.design, color: '', font: '' }
}

/** Whether `design` differs from the look's own (its options, colour or font were changed). */
export function isCustomized(design, look) {
  const original = withLook(design, look)
  const names = [...Object.keys(designChoices), 'sidebarSections', 'color', 'font']
  // The sidebar's sections are a set: their order in the list means nothing
  const plain = (value) => JSON.stringify(Array.isArray(value) ? [...value].sort() : value)
  return names.some((name) => plain(design[name]) !== plain(original[name]))
}

/** A look's entry by id, or undefined. */
export function lookInfo(id) {
  return looks.find((look) => look.id === id)
}

export default looks
