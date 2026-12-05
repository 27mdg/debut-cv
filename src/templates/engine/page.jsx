import { Document, Page } from '@react-pdf/renderer'
import Text from '../parts/Text.jsx'
import texts, { language } from '../../locales/index.js'
import { baseName } from '../../data/file.js'
import { hasText, itemsWithContent, join, pageWithFooter } from '../format.js'
import { Footer } from '../parts/closing.jsx'
import { Decoration } from './decoration.jsx'
import { textWidth } from './measure.js'

/**
 * The PDF with its details filled in (title, author, language, keywords): some CV-reading
 * software and every PDF reader show them.
 */
export function CvDocument({ cv, children }) {
  const name = join([cv.personal.firstName, cv.personal.lastName], ' ')
  const skills = itemsWithContent(cv.skills).filter((item) => !item.hidden).map((item) => item.skill)
  return (
    <Document
      title={baseName(cv)}
      author={name}
      subject={cv.personal.jobTitle}
      keywords={join(skills, ', ')}
      creator={texts.app.title}
      producer={texts.app.title}
      language={cv.language || language}
    >
      {children}
    </Document>
  )
}

/**
 * One flowing page of the CV: its size, room for the footer and, from page 2 on, the name and
 * page number in the top margin, or the bottom one under a decoration along the top (sheets
 * printed loose can be put back together).
 * `clear`: { left, right }, the page's edges kept free of coloured bands, where the page number
 * and the footer go. `room` and `bands`: free width and sidebar band at each side, for the
 * decoration (see decoration.jsx); by default the margins and no band.
 */
export function CvPage({ cv, v, style, clear = {}, room, bands, children }) {
  const name = join([cv.personal.firstName, cv.personal.lastName], ' ')
  const decorated = cv.design.decoration && cv.design.decoration !== 'none'
  // With a decoration in the side margins the footer keeps to the text's width
  const footerEdge = decorated ? Math.max(40, v.marginX) : 40
  // A decoration along the top edge takes the top margin: the page number goes to the bottom,
  // and a footer then leaves room beside it
  const { decorationPlace: place, headerFill } = cv.design
  const numberBelow = decorated && cv.design.decoration !== 'frame' && place === 'top' && headerFill === 'none'
  const numberText = (page, total) => join([hasText(name) ? name : '', texts.common.pageNumber(page, total)])
  const numberRoom = numberBelow && cv.design.pageNumbers
    ? (textWidth(numberText(10, 10), { family: v.font[0], size: 7.5 }) ?? 150) + 12
    : 0
  const numberEdge = Math.max(8, v.marginY / 2 - 5)
  return (
    <Page size={v.pageSize} style={pageWithFooter(style, cv)}>
      {children}
      <Decoration cv={cv} v={v} room={room ?? { left: v.marginX, right: v.marginX }} bands={bands}/>
      {cv.design.pageNumbers && (
        <Text
          fixed
          style={{
            position: 'absolute',
            [numberBelow ? 'bottom' : 'top']: numberEdge,
            left: clear.left ?? v.marginX,
            right: clear.right ?? v.marginX,
            fontSize: 7.5,
            textAlign: 'right',
            color: v.muted,
          }}
          render={({ pageNumber, totalPages }) => (pageNumber > 1 ? numberText(pageNumber, totalPages) : '')}
        />
      )}
      <Footer cv={cv} left={clear.left ?? footerEdge} right={(clear.right ?? footerEdge) + numberRoom}/>
    </Page>
  )
}
