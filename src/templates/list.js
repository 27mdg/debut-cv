import looks from './looks.js'

// Everything the picker offers, in its order; the first one is the default. Every template is a
// look (looks.js), drawn by the engine in engine/. Separate from document.jsx so the toolbar does
// not load the PDF library.
const templates = looks

export function templateInfo(id) {
  return templates.find((t) => t.id === id) ?? templates[0]
}

export default templates
