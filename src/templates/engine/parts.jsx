import { Fragment } from 'react'
import { View, Image, Link, Svg, Path } from '@react-pdf/renderer'
import Text from '../parts/Text.jsx'
import { fullUrl, hasText } from '../format.js'
import { PdfIcon, SectionIcon } from '../parts/icons.jsx'
import { fitWords, fittingSize, textWidth } from './measure.js'
import { textFont, timelineRoom } from './values.js'

// The components every layout is built from. `ctx` = { cv, v (engineValues), design, width },
// where `width` is the column's text width in points (long words are split to fit it).

const bulletGlyphs = { dot: '•', dash: '–', arrow: '›' }

// The square is drawn: the fonts' basic letters have no square glyph
/** A description line's bullet; `room` is the width it takes. */
export function Bullet({ kind, v, room }) {
  if (kind === 'square') {
    return (
      <View style={{ width: room, paddingTop: (v.textSize * v.lineHeight) / 2 - 1.6 }}>
        <View style={{ width: 3.2, height: 3.2, backgroundColor: v.ink }}/>
      </View>
    )
  }
  return <Text style={{ width: room }}>{bulletGlyphs[kind]}</Text>
}

/** A line's text, bold parts and links, with words too long for `width` split. */
export function Segments({ segments, width, v }) {
  return segments.map((s, i) => {
    if (s.href) {
      return (
        <Link key={i} src={fullUrl(s.href)} style={{ color: v.linkColor, textDecoration: 'underline' }}>
          {fitWords(s.text, width, textFont(v))}
        </Link>
      )
    }
    if (s.bold) return <Text key={i} style={{ fontWeight: 'bold' }}>{fitWords(s.text, width, textFont(v, true))}</Text>
    return fitWords(s.text, width, textFont(v))
  })
}

// Uppercase titles take this much extra room per letter
const titleSpacing = 0.5
// Where a line beside the title has no room (the narrow title column of «Columna de títulos»,
// or a long word in a narrow sidebar), these styles become the ones they point to
const narrowStyles = { lineAfter: 'underline', centered: 'plain' }
// Width each style's drawing takes from the title's text, in points
const styleRoom = { leftBar: 10, band: 14, lineAfter: 30, centered: 60 }
// Below this column width (points) a centred title has no room for a line on each side
const centredMinWidth = 220

// `width`: the room for the title; in a narrow margin column it shrinks a little so that its
// longest word fits whole ("EXTRACURRICULARES") instead of being split. `icon`: the section's key.
function SectionTitle({ title, icon, ctx, width, margin }) {
  const { v, design } = ctx
  const upper = design.titleCase === 'upper'
  const shown = upper ? title.toUpperCase() : title
  const longest = shown.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '')
  const font = { family: v.headingFont[0], size: [10, 11, 12.5][design.titleSize - 1] * v.scale, bold: true }
  const iconSize = font.size * 1.1
  const iconRoom = design.titleIcons ? iconSize + 6 : 0
  const roomFor = (style) => width - (styleRoom[style] ?? 0) - iconRoom - (upper ? titleSpacing * longest.length : 0)
  // A word that would have to shrink below the smallest size, or be split, drops the side lines
  const fits = (style) => textWidth(longest, { ...font, size: font.size * 0.8 }) <= roomFor(style)
  const narrow = narrowStyles[design.titleStyle]
  // A whole narrow column (a sidebar) drops the centred title's lines, so its titles all match
  const crowded = design.titleStyle === 'centered' && width < centredMinWidth
  const style = narrow && (margin || crowded || !fits(design.titleStyle)) ? narrow : design.titleStyle
  const room = roomFor(style)
  const size = fittingSize(longest, room, font, 0.8)
  // Without its lines a centred title stays centred; only the title column aligns it left
  const centred = design.titleStyle === 'centered' && !margin
  const text = (
    <Text
      style={{
        flexShrink: 1,
        fontFamily: v.headingFont,
        fontSize: size,
        fontWeight: 'bold',
        lineHeight: 1.25,
        // Wider spacing would make CV-reading software read "P E R F I L"
        letterSpacing: upper ? titleSpacing : 0,
        color: v.titleColor,
        textAlign: centred ? 'center' : 'left',
      }}
    >
      {fitWords(shown, room, { ...font, size })}
    </Text>
  )
  // The icon is only a drawing beside the title, which stays real text
  const label = design.titleIcons ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
      <View style={{ marginRight: 6 }}><SectionIcon section={icon} size={iconSize} color={v.iconColor}/></View>
      {text}
    </View>
  ) : text
  const line = (extra) => <View style={{ height: 0.8, backgroundColor: v.lineColor, ...extra }}/>
  const beside = { flexGrow: 1, minWidth: 16 }

  if (style === 'underline') return <View>{label}{line({ marginTop: 3 })}</View>
  if (style === 'doubleLine') return <View>{line({ marginBottom: 3 })}{label}{line({ marginTop: 3 })}</View>
  if (style === 'shortLine') {
    return <View>{label}<View style={{ width: 26, height: 2, marginTop: 4, backgroundColor: v.lineColor }}/></View>
  }
  if (style === 'lineAfter') {
    return <View style={{ flexDirection: 'row', alignItems: 'center' }}>{label}{line({ ...beside, marginLeft: 10 })}</View>
  }
  if (style === 'centered') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {line({ ...beside, marginRight: 10 })}{label}{line({ ...beside, marginLeft: 10 })}
      </View>
    )
  }
  if (style === 'leftBar') {
    return (
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 3, marginRight: 7, borderRadius: 1, backgroundColor: v.lineColor }}/>
        {label}
      </View>
    )
  }
  if (style === 'band') {
    return <View style={{ paddingVertical: 3, paddingHorizontal: 7, borderRadius: 2, backgroundColor: v.titleBand }}>{label}</View>
  }
  return centred ? <View style={{ alignItems: 'center' }}>{label}</View> : label
}

// The look of a block in a column with a timeline: entries hang from a line on their left,
// which runs through the gaps between them (so the gap is padding, not margin)
function blockStyle(block, ctx, gap) {
  const { v, design, inset = 0 } = ctx
  if (!design.timeline || !block.entry) return { marginLeft: inset, marginTop: gap }
  return {
    marginLeft: inset - timelineRoom,
    paddingLeft: timelineRoom - 1,
    paddingTop: gap,
    borderLeftWidth: 1,
    borderLeftColor: v.lineColor,
  }
}

// A thin line above an entry (not the first), halfway through the gap
function Divider({ v, gap }) {
  return <View style={{ height: 0.6, marginTop: gap / 2, marginBottom: gap / 2, backgroundColor: v.lineColor, opacity: 0.35 }}/>
}

/**
 * A section: its title stays on the same page as the first block's head (never alone at the
 * bottom of a page); every block's head is kept together and the rest flows across pages.
 * With `margin` (the title column's width, in points) the title goes in a column on the left
 * and the content beside it. `ctx.inset` (columnSpace in values.js) is where the content starts,
 * from the section's left edge, and `ctx.width` its width. `icon`: the section's key, for its
 * icon beside the title.
 */
export function Section({ title, icon, blocks, ctx, first = false, margin = 0 }) {
  if (blocks.length === 0) return null
  const [one, ...others] = blocks
  const inset = ctx.inset ?? 0
  const divided = (block) => ctx.design.entryDivider && block.entry
  // Every piece of content is indented on its own, rather than the whole column being one box
  // beside the title, so that the content can still flow across pages
  const rest = (block) => block.rest.length > 0 && <View style={blockStyle(block, ctx, 0)}>{block.rest}</View>
  const firstHead = <View style={blockStyle(one, ctx, margin ? 0 : 5)}>{one.head}</View>
  return (
    <View style={{ marginTop: first ? 0 : 15 * ctx.v.sections }}>
      <View wrap={false} style={margin ? { flexDirection: 'row' } : {}}>
        <View style={margin ? { width: margin } : {}}>
          <SectionTitle title={title} icon={icon} ctx={ctx} width={margin || ctx.width + inset} margin={margin > 0}/>
        </View>
        {/* Beside the title, the content's own inset counts from the title column's end */}
        {margin ? <View style={{ flex: 1, marginLeft: -margin }}>{firstHead}</View> : firstHead}
      </View>
      {rest(one)}
      {others.map((block) => (
        <Fragment key={block.key}>
          <View wrap={false} style={blockStyle(block, ctx, divided(block) ? 0 : block.gap)}>
            {divided(block) && <Divider v={ctx.v} gap={block.gap}/>}
            {block.head}
          </View>
          {rest(block)}
        </Fragment>
      ))}
    </View>
  )
}

// 'https://www.ana.es/' → 'ana.es': shorter, and still opens (the link keeps the full address)
function shortLink(address) {
  return address.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')
}

function contactHref(item) {
  if (item.type === 'email') return `mailto:${item.text.trim()}`
  if (item.type === 'phone') return `tel:${item.text.replace(/[^\d+]/g, '')}`
  if (item.type === 'address') return null
  return fullUrl(item.text.trim())
}

const separators = { dot: '·', bar: '|', bullet: '•' }

function isLink(item) {
  return item.type !== 'email' && item.type !== 'phone' && item.type !== 'address'
}

// One contact detail, split to fit `width`; it opens (mail, phone, web) where it can
function ContactText({ item, ctx, width }) {
  const { v, design } = ctx
  const shown = isLink(item) && design.linkStyle !== 'full' ? shortLink(item.text) : item.text.trim()
  const text = fitWords(shown, width, textFont(v))
  const href = contactHref(item)
  return href ? <Link src={href} style={{ color: v.ink, textDecoration: 'none' }}>{text}</Link> : text
}

// Contact details on one line that wraps between them, with the chosen separator
function ContactLine({ contact, ctx, width, align }) {
  const { v, design } = ctx
  const separator = `   ${separators[design.contactSeparator]}   `
  return (
    <Text style={{ color: v.ink, textAlign: align }}>
      {contact.map((item, i) => (
        <Fragment key={item.key}>
          {i > 0 && <Text style={{ color: v.muted }}>{separator}</Text>}
          <ContactText item={item} ctx={ctx} width={width}/>
        </Fragment>
      ))}
    </Text>
  )
}

// With icons, each detail is its own little row (an icon cannot sit inside a line of text);
// the icons part them, so no separator. The text stays real text beside each drawing.
function ContactIcons({ contact, ctx, width, centred }) {
  const { v } = ctx
  const size = v.textSize
  const room = size + 5
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: centred ? 'center' : 'flex-start', columnGap: 16, rowGap: 3 }}>
      {contact.map((item) => (
        <View key={item.key} style={{ flexDirection: 'row', alignItems: 'center', maxWidth: width }}>
          <PdfIcon name={item.type} size={size} color={v.iconColor}/>
          <Text style={{ marginLeft: 5, flexShrink: 1, color: v.ink }}>
            <ContactText item={item} ctx={ctx} width={width - room}/>
          </Text>
        </View>
      ))}
    </View>
  )
}

// One line, two (phone, email and city; then the links) or one detail per line
function Contact({ contact, ctx, width, centred }) {
  const { design } = ctx
  const groups = design.contactLayout === 'column'
    ? contact.map((item) => [item])
    : design.contactLayout === 'rows'
      ? [contact.filter((item) => !isLink(item)), contact.filter(isLink)].filter((group) => group.length > 0)
      : [contact]
  return (
    <View style={{ marginTop: 6, alignItems: centred ? 'center' : 'flex-start' }}>
      {groups.map((group, i) => (
        <View key={group[0].key} style={{ marginTop: i > 0 ? 3 : 0, maxWidth: width }}>
          {design.contactIcons
            ? <ContactIcons contact={group} ctx={ctx} width={width} centred={centred}/>
            : <ContactLine contact={group} ctx={ctx} width={width} align={centred ? 'center' : 'left'}/>}
        </View>
      ))}
    </View>
  )
}

const photoSizes = [72, 92, 112]
// At the top of a sidebar the photo is the column's first thing: a share of its width
const sidebarPhotoShares = [0.6, 0.8, 1]

/** The photo with its shape, size and border; `inSidebar`: at the top of a sidebar (never wider than it). */
export function Photo({ src, ctx, inSidebar = false }) {
  const { v, design } = ctx
  const size = inSidebar ? ctx.width * sidebarPhotoShares[design.photoSize - 1] : photoSizes[design.photoSize - 1]
  const height = design.photoShape === 'portrait' ? (size * 4) / 3 : size
  const radius = { circle: size / 2, rounded: 12, square: 0, portrait: 4 }[design.photoShape]
  return (
    <Image
      src={src}
      style={{
        width: size,
        height,
        borderRadius: radius,
        objectFit: 'cover',
        ...(design.photoBorder ? { borderWidth: 1.5, borderColor: v.photoBorderColor } : {}),
      }}
    />
  )
}

// On the strong fill the header's text turns light (or dark on a light accent), like the sidebar's
function onFill(v) {
  return { ...v, ink: v.onAccent, muted: v.onAccentMuted, nameColor: v.onAccent, titleColor: v.onAccent, iconColor: v.onAccent, linkColor: v.onAccent, photoBorderColor: v.onAccent }
}

/**
 * Name, job title, contact and photo (unless `withPhoto` is false: the sidebar has it). Grows
 * with a long name instead of cutting it. `bleed` ({ top, left, right }, in points): how far a header fill reaches out to the page's
 * edges from the header's own box.
 */
export function Header({ cv, details, ctx, bleed, withPhoto = true }) {
  const fill = ctx.design.headerFill
  if (fill === 'none') return <HeaderContent cv={cv} details={details} ctx={ctx} withPhoto={withPhoto}/>
  const inner = fill === 'strong' ? { ...ctx, v: onFill(ctx.v) } : ctx
  const colour = fill === 'strong' ? ctx.v.accent : ctx.v.accentLight
  return (
    <View style={{ marginTop: -bleed.top, marginLeft: -bleed.left, marginRight: -bleed.right }}>
      <View style={{ paddingTop: bleed.top, paddingLeft: bleed.left, paddingRight: bleed.right, paddingBottom: 18, backgroundColor: colour }}>
        <HeaderContent cv={cv} details={details} ctx={inner} withPhoto={withPhoto}/>
      </View>
      <HeaderEdge shape={ctx.design.headerShape} width={ctx.width + bleed.left + bleed.right} colour={colour} scale={ctx.v.scale}/>
    </View>
  )
}

// The fill's lower edge as a curve or a slope, hanging below the coloured box: it takes room of
// its own, so the header's text never sits on the part that turns white
function HeaderEdge({ shape, width, colour, scale }) {
  if (shape !== 'curved' && shape !== 'diagonal') return null
  const depth = Math.round(22 * scale)
  const w = Math.round(width * 100) / 100
  const d = shape === 'curved'
    ? `M0 0 L${w} 0 Q${w / 2} ${depth * 2} 0 0 Z`
    : `M0 0 L${w} 0 L0 ${depth} Z`
  return (
    // A hair of overlap, so no light seam shows between the box and its edge
    <Svg width={w} height={depth} viewBox={`0 0 ${w} ${depth}`} style={{ marginTop: -0.5 }}>
      <Path d={d} fill={colour}/>
    </Svg>
  )
}

function HeaderContent({ cv, details, ctx, withPhoto }) {
  const { v, design, width } = ctx
  const photo = withPhoto && cv.personal.photo
  const photoRoom = photo ? photoSizes[design.photoSize - 1] + 18 : 0
  const centred = design.headerAlign === 'center'
  const textRoom = centred ? width : width - photoRoom
  const nameFont = { family: v.headingFont[0], size: [22, 26, 30][design.nameSize - 1] * v.scale, bold: true }
  const nameSize = fittingSize(details.fullName, textRoom, nameFont, 0.8)
  const jobTitle = cv.personal.jobTitle
  const jobSize = 12 * v.scale
  const jobFont = { ...textFont(v), size: jobSize }
  const separator = `   ${separators[design.contactSeparator]}   `
  // Only when both fit on one line: otherwise the name itself would break to make room
  const inline = design.jobTitlePlace === 'inline' && hasText(jobTitle) && hasText(details.fullName)
    && textWidth(details.fullName, { ...nameFont, size: nameSize }) + textWidth(separator + jobTitle.trim(), jobFont) <= textRoom
  return (
    <View
      style={{
        // The name comes first in the PDF (read first); the photo is drawn before it where needed
        flexDirection: centred ? 'column-reverse' : design.photoSide === 'left' ? 'row-reverse' : 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <View style={centred ? { alignItems: 'center', marginTop: photo ? 10 : 0 } : { flex: 1, alignItems: 'flex-start' }}>
        {hasText(details.fullName) && (
          <Text style={{ fontFamily: v.headingFont, fontSize: nameSize, fontWeight: 'bold', lineHeight: 1.15, color: v.nameColor, textAlign: centred ? 'center' : 'left' }}>
            {fitWords(details.fullName, textRoom, { ...nameFont, size: nameSize })}
            {/* On the name's line: smaller, after a separator */}
            {inline && (
              <Text style={{ fontFamily: v.font, fontSize: jobSize, fontWeight: 'normal', color: v.titleColor }}>
                {separator}{fitWords(jobTitle, textRoom, jobFont)}
              </Text>
            )}
          </Text>
        )}
        {hasText(jobTitle) && !inline && (
          <Text style={{ marginTop: 3, fontSize: jobSize, color: v.titleColor, textAlign: centred ? 'center' : 'left' }}>
            {fitWords(jobTitle, textRoom, jobFont)}
          </Text>
        )}
        {details.contact.length > 0 && <Contact contact={details.contact} ctx={ctx} width={textRoom} centred={centred}/>}
      </View>
      {photo && (
        <View style={centred ? {} : { marginLeft: design.photoSide === 'right' ? 18 : 0, marginRight: design.photoSide === 'left' ? 18 : 0 }}>
          <Photo src={photo} ctx={ctx}/>
        </View>
      )}
    </View>
  )
}
