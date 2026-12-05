import { View } from '@react-pdf/renderer'
import texts from '../../../locales/index.js'
import { filledSections, personalDetails, sectionTitle } from '../../format.js'
import { Signature } from '../../parts/closing.jsx'
import { CvPage } from '../page.jsx'
import { Header, Photo, Section } from '../parts.jsx'
import { detailsBlocks, sectionBlocks } from '../blocks.jsx'
import { columnSpace, pageStyle } from '../values.js'
import { darken, lighten } from '../../../data/design.js'

// Share of the page each sidebar width takes, band included
const widths = [0.29, 0.33, 0.37]
const columnGap = 22

// The colours inside the sidebar: on a strong fill the text turns light (or dark on a light accent)
function sidebarValues(v, fill) {
  // A title's band must stand out from the soft band, which has the same light tint
  if (fill === 'soft') return { ...v, titleBand: lighten(v.accent, 0.74), tagFill: '#ffffff', levelTrack: '#ffffff' }
  if (fill !== 'strong') return v
  const light = v.onAccent === '#ffffff'
  const shade = light ? darken(v.accent, 0.25) : lighten(v.accent, 0.35)
  return {
    ...v,
    ink: v.onAccent,
    muted: v.onAccentMuted,
    nameColor: v.onAccent,
    titleColor: v.onAccent,
    lineColor: v.onAccentMuted,
    linkColor: v.onAccent,
    iconColor: v.onAccent,
    photoBorderColor: v.onAccent,
    // A band behind a title: a shade of the sidebar's own colour, under the same light text
    titleBand: shade,
    levelColor: v.onAccent,
    levelTrack: shade,
    tagFill: shade,
  }
}

// «Barra lateral»: a main column, with the header at its top, and a narrower sidebar holding the
// sections the user chose (design.sidebarSections). The band runs the whole height of every page:
// a white header across it looked like a bar cut short. The main column comes first in the PDF,
// so CV-reading software reads the name, the profile and the experience first.
export default function SidebarColumns({ cv, v }) {
  const { design } = cv
  const left = design.sidebarSide === 'left'
  const fill = design.sidebarFill
  const band = v.pageWidth * widths[design.sidebarWidth - 1]
  // Without a band, the sidebar's text lines up with the page margin like the rest; on a band
  // it has the same room on both sides, so the photo and the text sit in the band's middle
  const outer = fill === 'none' ? v.marginX : 0.6 * v.marginX
  const inner = fill === 'none' ? 0 : outer
  const sideV = sidebarValues(v, fill)
  const mainWidth = v.pageWidth - band - columnGap - v.marginX
  const sideWidth = band - outer - inner
  const header = { cv, v, design, width: mainWidth }
  const main = { ...header, ...columnSpace(v, design, mainWidth) }
  const side = { cv, v: sideV, design, ...columnSpace(sideV, design, sideWidth) }

  const details = personalDetails(cv.personal)
  const sections = filledSections(cv)
  const inSidebar = (key) => design.sidebarSections.includes(key)
  const columnTop = 14 * v.sections
  const page = { ...pageStyle(v), paddingHorizontal: 0 }
  const bandColor = fill === 'strong' ? v.accent : v.accentLight
  // At the top of the sidebar, where most CVs with a sidebar have it; the name still comes first
  // in the PDF, as the main column does
  const sidebarPhoto = design.photoPlace === 'sidebar' && cv.personal.photo

  return (
    <CvPage cv={cv} v={v} style={page} clear={fill === 'none' ? {} : { [left ? 'left' : 'right']: band + columnGap }}
      room={{ left: left ? outer : v.marginX, right: left ? v.marginX : outer }}
      bands={fill === 'none' ? {} : { [left ? 'left' : 'right']: fill }}>
      {fill !== 'none' && (
        <View fixed style={{ position: 'absolute', top: 0, bottom: 0, width: band, backgroundColor: bandColor, [left ? 'left' : 'right']: 0 }}/>
      )}
      <View style={{ flexDirection: left ? 'row-reverse' : 'row' }}>
        <View style={{ width: mainWidth, [left ? 'marginLeft' : 'marginRight']: columnGap, [left ? 'marginRight' : 'marginLeft']: v.marginX }}>
          <View style={{ paddingBottom: columnTop }}>
            <Header cv={cv} details={details} ctx={header} withPhoto={!sidebarPhoto}
              bleed={{ top: v.marginY, left: left ? columnGap : v.marginX, right: left ? v.marginX : columnGap }}/>
          </View>
          {sections.filter(({ key }) => !inSidebar(key)).map((section, i) => (
            <Section key={section.key} icon={section.key} first={i === 0} title={sectionTitle(cv, section.key)} blocks={sectionBlocks(section, main)} ctx={main}/>
          ))}
          <Signature cv={cv}/>
        </View>
        <View style={{ width: band, paddingLeft: left ? outer : inner, paddingRight: left ? inner : outer, color: sideV.ink }}>
          {sidebarPhoto && (
            <View style={{ alignItems: 'center' }}>
              <Photo src={cv.personal.photo} ctx={{ ...side, width: sideWidth }} inSidebar/>
            </View>
          )}
          {details.otherDetails.length > 0 && (
            <Section first={!sidebarPhoto} icon="personal" title={texts.personal.title} blocks={detailsBlocks(details.otherDetails, side, 1)} ctx={side}/>
          )}
          {sections.filter(({ key }) => inSidebar(key)).map((section, i) => (
            <Section
              key={section.key}
              icon={section.key}
              first={i === 0 && details.otherDetails.length === 0 && !sidebarPhoto}
              title={sectionTitle(cv, section.key)}
              blocks={sectionBlocks(section, side)}
              ctx={side}
            />
          ))}
        </View>
      </View>
    </CvPage>
  )
}
