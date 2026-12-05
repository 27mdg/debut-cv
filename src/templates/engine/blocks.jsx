import { View } from '@react-pdf/renderer'
import Text from '../parts/Text.jsx'
import texts from '../../locales/index.js'
import { hasText, itemParts, join, languageLevel, languageScore, parseRichText } from '../format.js'
import { fitWords, textWidth } from './measure.js'
import { textFont, timelineRoom } from './values.js'
import { Bullet, Segments } from './parts.jsx'

// Each section's content as blocks { key, gap, head: [], rest: [] }: the head stays together on
// one page (and the first one with the section title, see Section in parts.jsx), the rest may
// continue on the next page. `ctx` as in parts.jsx.

// A paragraph longer than this many letters is not kept with its title: kept together, a block
// taller than the page is squeezed by react-pdf and its lines drawn on top of each other
const longParagraph = 400

const bulletRoom = 10

// A description's lines (bullets, bold, links), one element per line, so they can be split
// between the block's head and the part that may flow onto the next page
function richLines(text, ctx, gap) {
  const { v, design, width } = ctx
  const hasBullet = design.bullet !== 'none'
  return parseRichText(text).map((line, i) => {
    const style = { marginTop: i === 0 ? 0 : gap }
    if (line.bullet && hasBullet) {
      return (
        <View key={i} style={[style, { flexDirection: 'row' }]}>
          <Bullet kind={design.bullet} v={v} room={bulletRoom}/>
          <Text style={{ flex: 1 }}><Segments segments={line.segments} width={width - bulletRoom} v={v}/></Text>
        </View>
      )
    }
    // An empty line keeps its height, as a gap between paragraphs
    return <Text key={i} style={style}>{line.segments.length ? <Segments segments={line.segments} width={width} v={v}/> : ' '}</Text>
  })
}

/**
 * Text split into what must stay with the section title (the first paragraph, if not too long)
 * and the rest, which may continue on the next page. → { head: [], rest: [] }
 */
function splitLines(text, lines) {
  const firstLength = text.split('\n')[0].length
  const [first, ...rest] = lines
  return firstLength > longParagraph ? { head: [], rest: lines } : { head: [first], rest }
}

// The dot of the timeline, centred on its line (blockStyle in parts.jsx) beside the first line
// `shift`: how far the row reaches left of the content (the date column)
function timelineDot(v, shift) {
  const size = 6.5
  return (
    <View
      style={{
        position: 'absolute',
        left: shift - timelineRoom + 0.5 - size / 2,
        top: (v.lineHeight * v.textSize) / 2 - size / 2,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: v.lineColor,
      }}
    />
  )
}

function entryBlock(key, item, ctx) {
  const { v, design, width, dateWidth = 0, inset = 0 } = ctx
  const parts = itemParts(key, item)
  // "Company first" swaps the two only when both exist
  const swap = design.entryOrder === 'organisation' && hasText(parts.subtitle)
  const title = swap ? parts.subtitle : parts.title
  const subtitle = swap ? parts.title : parts.subtitle
  // The date column exists only where it fits (columnSpace); elsewhere 'margin' means below
  const inColumn = dateWidth > 0 && hasText(parts.date)
  const dateRight = design.datePlace === 'right' && hasText(parts.date)
  const meta = join([subtitle, dateRight || dateWidth ? '' : parts.date, parts.place])
  const dateRoom = dateRight ? (textWidth(parts.date, { family: v.font[0], size: v.smallSize }) ?? 70) + 12 : 0
  const small = { fontSize: v.smallSize, color: v.muted, lineHeight: (v.lineHeight * v.textSize) / v.smallSize }

  const titleText = hasText(title) && <Text key="title" style={{ fontWeight: 'bold' }}>{fitWords(title, width - dateRoom, textFont(v, true))}</Text>
  const metaText = hasText(meta) && <Text key="meta" style={{ color: v.muted }}>{fitWords(meta, width, textFont(v))}</Text>
  const head = []
  if (inColumn) {
    // The row reaches out to the section's left edge: the date in its column, the title and
    // the line under it beside it (a date on two lines then sits beside both)
    head.push(
      <View key="top" style={{ flexDirection: 'row', marginLeft: -inset }}>
        {design.timeline && timelineDot(v, inset)}
        <Text style={{ ...small, width: dateWidth, marginRight: inset - dateWidth }}>
          {fitWords(parts.date, dateWidth, { family: v.font[0], size: v.smallSize })}
        </Text>
        <View style={{ flex: 1 }}>{titleText}{metaText}</View>
      </View>,
    )
  } else {
    if (titleText || dateRight) {
      head.push(
        <View key="title" style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {design.timeline && timelineDot(v, 0)}
          <View style={{ flex: 1 }}>{titleText}</View>
          {dateRight && <Text style={{ ...small, marginLeft: 12 }}>{parts.date}</Text>}
        </View>,
      )
    }
    if (metaText) head.push(metaText)
  }
  let rest = []
  if (hasText(item.description)) {
    const split = splitLines(item.description, richLines(item.description, ctx, 1.5 * v.paragraphs))
    const top = { marginTop: 3 }
    head.push(...split.head.map((line, i) => <View key={`d${i}`} style={top}>{line}</View>))
    rest = split.rest.map((line, i) => <View key={`r${i}`} style={split.head.length ? { marginTop: 1.5 * v.paragraphs } : top}>{line}</View>)
  }
  return { key: item.id, gap: 8 * v.paragraphs, head, rest, entry: true }
}

const commaField = { hobbies: 'interest', qualities: 'quality' }

const skillWord = (item) => (item.level !== '' ? texts.common.skillLevels[item.level] ?? '' : '')

function skillWithLevel(item) {
  const word = skillWord(item)
  return word ? `${item.skill} (${word})` : item.skill
}

const smallFont = (v) => ({ family: v.font[0], size: v.smallSize })

// Width in points of a level's drawing
function drawingWidth(kind, v) {
  const dot = 5 * v.scale
  return kind === 'dots' ? dot * 5 + dot * 0.6 * 4 : 46 * v.scale
}

// A level of 1–5 drawn as dots or a bar. Only ever beside the level's word: CV-reading
// software cannot read a drawing.
function levelDrawing(kind, level, v, style, barWidth = drawingWidth('bar', v)) {
  if (kind === 'dots') {
    const dot = 5 * v.scale
    return (
      <View style={[{ flexDirection: 'row' }, style]}>
        {[1, 2, 3, 4, 5].map((n) => (
          <View key={n} style={{
            width: dot, height: dot, borderRadius: dot / 2, marginLeft: n > 1 ? dot * 0.6 : 0,
            backgroundColor: n <= level ? v.levelColor : v.levelTrack,
          }}/>
        ))}
      </View>
    )
  }
  const width = barWidth
  const height = 4 * v.scale
  return (
    <View style={[{ width, height, borderRadius: height / 2, backgroundColor: v.levelTrack }, style]}>
      <View style={{ width: (width * level) / 5, height, borderRadius: height / 2, backgroundColor: v.levelColor }}/>
    </View>
  )
}

/**
 * A skill or language with its level: the name, the level's word (muted) and, if chosen, its
 * dots or bar. All on one row where they fit; otherwise the word, then the drawing, go below.
 */
function levelRow({ name, word, level, width, bold }, ctx) {
  const { v, design } = ctx
  const kind = level > 0 && design.levelDisplay !== 'word' ? design.levelDisplay : null
  // The same line height as the name, so the smaller word sits on its line
  const small = { fontSize: v.smallSize, color: v.muted, lineHeight: (v.lineHeight * v.textSize) / v.smallSize }
  const nameWidth = textWidth(name, textFont(v, bold)) ?? Infinity
  const wordWidth = hasText(word) ? textWidth(word, smallFont(v)) ?? Infinity : 0
  const drawing = kind ? drawingWidth(kind, v) + (wordWidth ? 6 : 0) : 0
  const nameText = <Text style={[{ flex: 1 }, bold && { fontWeight: 'bold' }]}>{fitWords(name, width, textFont(v, bold))}</Text>

  if (nameWidth + 10 + wordWidth + drawing <= width) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {nameText}
        {wordWidth > 0 && <Text style={[small, { marginLeft: 10 }]}>{word}</Text>}
        {kind && levelDrawing(kind, level, v, { marginLeft: wordWidth ? 6 : 10 })}
      </View>
    )
  }
  const wordBeside = wordWidth > 0 && nameWidth + 10 + wordWidth <= width
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {nameText}
        {wordBeside && <Text style={[small, { marginLeft: 10 }]}>{word}</Text>}
      </View>
      {wordWidth > 0 && !wordBeside && <Text style={small}>{fitWords(word, width, smallFont(v))}</Text>}
      {kind && levelDrawing(kind, level, v, { marginTop: 2, marginBottom: 1 }, width)}
    </View>
  )
}

// A column is not made narrower than this (points): fewer columns are drawn instead
const minCell = 110

const groupName = (group, ctx) => hasText(group.name) && (
  <Text key="name" style={{ fontWeight: 'bold', marginBottom: 2 * ctx.v.paragraphs }}>{fitWords(group.name, ctx.width, textFont(ctx.v, true))}</Text>
)

// Skills one per line, in `columns` columns; each row is its own block, so a long list flows
// onto the next page instead of being squeezed
function skillRows(groups, ctx) {
  const { v, width, design } = ctx
  const gap = 12
  const columns = Math.max(1, Math.min(design.skillsColumns, Math.floor((width + gap) / (minCell + gap))))
  const cell = (width - gap * (columns - 1)) / columns
  return groups.flatMap((group, g) => {
    const items = group.items.filter((item) => hasText(item.skill))
    const rows = []
    for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns))
    return rows.map((row, r) => ({
      key: `g${g}r${r}`,
      gap: r === 0 && g > 0 ? 5 * v.paragraphs : 2 * v.paragraphs,
      head: [
        r === 0 && groupName(group, ctx),
        <View key="row" style={{ flexDirection: 'row' }}>
          {row.map((item, i) => (
            <View key={item.id} style={{ width: cell, marginLeft: i ? gap : 0 }}>
              {levelRow({ name: item.skill, word: skillWord(item), level: Number(item.level) || 0, width: cell }, ctx)}
            </View>
          ))}
        </View>,
      ].filter(Boolean),
      rest: [],
    }))
  })
}

// Skills as small tinted labels that wrap; each line of them is its own block (measured here,
// as react-pdf cannot say where a wrapped row broke), so a long list flows onto the next page
function skillTags(groups, ctx) {
  const { v, width } = ctx
  const pad = 6 * v.scale
  const gap = 4 * v.scale
  // A one-line tag's ends are round; one that wraps in a narrow column stays a rounded box
  const radius = (v.lineHeight * v.textSize) / 2 + 1.5 * v.scale
  return groups.flatMap((group, g) => {
    const lines = [[]]
    let used = 0
    for (const item of group.items.filter((entry) => hasText(entry.skill))) {
      const label = skillWithLevel(item)
      const tagWidth = Math.min(width, (textWidth(label, textFont(v)) ?? width) + pad * 2)
      if (lines.at(-1).length && used + gap + tagWidth > width) {
        lines.push([])
        used = 0
      }
      used += (lines.at(-1).length ? gap : 0) + tagWidth
      lines.at(-1).push({ id: item.id, label })
    }
    return lines.filter((line) => line.length).map((line, l) => ({
      key: `g${g}l${l}`,
      gap: l === 0 && g > 0 ? 5 * v.paragraphs : gap,
      head: [
        l === 0 && groupName(group, ctx),
        <View key="tags" style={{ flexDirection: 'row' }}>
          {line.map((tag, i) => (
            <View key={tag.id} style={{
              marginLeft: i ? gap : 0, paddingHorizontal: pad, paddingVertical: 1.5 * v.scale,
              borderRadius: radius, backgroundColor: v.tagFill, maxWidth: width,
            }}>
              <Text>{fitWords(tag.label, width - pad * 2, textFont(v))}</Text>
            </View>
          ))}
        </View>,
      ].filter(Boolean),
      rest: [],
    }))
  })
}

// Skills grouped by category; as comma lists (the category's name first, in bold), rows or tags
function skillBlocks(list, ctx) {
  const { v, width } = ctx
  const groups = []
  for (const item of list) {
    if (item.categoryHead || groups.length === 0) groups.push({ name: item.categoryHead ?? '', items: [] })
    groups.at(-1).items.push(item)
  }
  if (ctx.design.skillsDisplay === 'columns') return skillRows(groups, ctx)
  if (ctx.design.skillsDisplay === 'tags') return skillTags(groups, ctx)
  return groups.map((group, i) => {
    const words = group.items
      .filter((item) => hasText(item.skill))
      .map(skillWithLevel)
    return {
      key: `g${i}`,
      gap: 3 * v.paragraphs,
      head: [
        <Text key="line">
          {hasText(group.name) && <Text style={{ fontWeight: 'bold' }}>{group.name}: </Text>}
          {fitWords(words.join(', '), width, textFont(v))}
        </Text>,
      ],
      rest: [],
    }
  })
}

function languageBlocks(list, ctx) {
  const { v, width, design } = ctx
  return list.filter((item) => hasText(item.language) || hasText(languageLevel(item))).map((item) => {
    const level = languageLevel(item, design.languageLevelStyle)
    const score = languageScore(item.level)
    // Dots or a bar need the language's name beside them
    const drawn = design.levelDisplay !== 'word' && score > 0 && hasText(item.language)
    return {
      key: item.id,
      gap: 3 * v.paragraphs,
      head: [
        drawn ? <View key="line">{levelRow({ name: item.language, word: level, level: score, width, bold: true }, ctx)}</View> : (
          <Text key="line">
            <Text style={{ fontWeight: 'bold' }}>{fitWords(item.language, width, textFont(v, true))}</Text>
            {hasText(level) && <Text style={{ color: v.muted }}>{hasText(item.language) ? ' — ' : ''}{level}</Text>}
          </Text>
        ),
      ],
      rest: [],
    }
  })
}

function textBlocks(text, ctx) {
  const { v } = ctx
  const { head, rest } = splitLines(text, richLines(text, ctx, 3 * v.paragraphs))
  const restGap = { marginTop: 3 * v.paragraphs }
  return [{ key: 'text', gap: 0, head, rest: rest.map((line, i) => <View key={i} style={head.length || i ? restGap : {}}>{line}</View>) }]
}

/** A filled section (see filledSections) as blocks: { key, gap, head: [], rest: [] }. */
export function sectionBlocks({ key, list, text }, ctx) {
  const { v, width } = ctx
  if (!list) return textBlocks(text, ctx)
  if (key === 'skills') return skillBlocks(list, ctx)
  if (key === 'languages') return languageBlocks(list, ctx)
  if (commaField[key]) {
    const words = list.map((item) => item[commaField[key]]).filter(hasText)
    return [{ key: 'list', gap: 0, head: [<Text key="line">{fitWords(words.join(', '), width, textFont(v))}</Text>], rest: [] }]
  }
  return list.map((item) => entryBlock(key, item, ctx))
}

/** The personal details beyond contact ('Fecha de nacimiento: …'), in two columns or one. */
export function detailsBlocks(lines, ctx, columns = 2) {
  const { v, width } = ctx
  if (columns === 1) {
    return lines.map((line, i) => ({
      key: `d${i}`,
      gap: 2 * v.paragraphs,
      head: [<Text key="line">{fitWords(line, width, textFont(v))}</Text>],
      rest: [],
    }))
  }
  const half = (width - 16) / 2
  return [{
    key: 'details',
    gap: 0,
    head: [
      <View key="grid" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {lines.map((line, i) => (
          <Text key={i} style={{ width: half, marginTop: i > 1 ? 2 * v.paragraphs : 0 }}>{fitWords(line, half, textFont(v))}</Text>
        ))}
      </View>,
    ],
    rest: [],
  }]
}
