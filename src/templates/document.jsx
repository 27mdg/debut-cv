import texts from '../locales/index.js'
import templates, { templateInfo } from './list.js'
import './fonts.js'
import { shownCv } from './format.js'
import Engine from './engine/Engine.jsx'
import { engineFamilies } from './engine/values.js'
import { prepareFonts } from './engine/measure.js'
import { greyPhoto } from './greyPhoto.js'

if (import.meta.env.DEV) {
  for (const { id } of templates) {
    if (!texts.templates[id]) console.warn(`Template "${id}" has no name in es.js (texts.templates)`)
  }
}

/**
 * `cv` ready to draw, after loading what its PDF needs: the engine measures long words with its
 * fonts, and a black-and-white photo is made grey here. Call it, and wait, before cvDocument.
 */
export async function prepareCv(cv) {
  const look = templateInfo(cv.template)
  const [photo] = await Promise.all([
    cv.design.photoGrey && cv.personal.photo ? greyPhoto(cv.personal.photo) : cv.personal.photo,
    prepareFonts(engineFamilies(cv.design, look)),
  ])
  return photo === cv.personal.photo ? cv : { ...cv, personal: { ...cv.personal, photo } }
}

// Shared by preview, download and thumbnails, so they always match
export function cvDocument(cv) {
  return <Engine cv={shownCv(cv)} look={templateInfo(cv.template)}/>
}
