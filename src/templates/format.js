import texts from '../locales/index.js'
import { isCustomKey } from '../data/sections.js'

// Shared by every template, so each one only deals with layout.

/**
 * { month: '3', year: '2024' } → '03/2024' ('numeric'), 'mar 2024' ('short') or 'marzo 2024' ('long').
 * No month → '2024'. No year → ''.
 */
export function formatDate(date, dateFormat) {
  // Some sections have a single date and no end
  if (!date?.year) return ''
  if (!date.month) return date.year
  const names = texts.common.dateMonths[dateFormat]
  if (!names) return date.month.padStart(2, '0') + '/' + date.year
  return texts.common.monthYear(names[date.month - 1], date.year)
}

// '03/2021 – Presente', '2019 – 2023', just one of them, or ''
function dateRange(item, dateFormat) {
  const start = formatDate(item.start, dateFormat)
  const end = item.current ? texts.common.current : formatDate(item.end, dateFormat)
  return [start, end].filter(Boolean).join(' – ')
}

// '1995-04-12' → '12/04/1995'
// '1990-05-04' → '04/05/1990' in Spanish, '05/04/1990' in US English (the language's date order)
export function formatBirthDate(date) {
  if (!date) return ''
  const [y, m, d] = date.split('-')
  const parts = { d, m, y }
  return [...texts.datePicker.order].map((part) => parts[part]).join(texts.datePicker.separator)
}

// In points: the room the footer (parts/closing.jsx) takes at the bottom of every page
const footerSpace = 36

/**
 * The page's own style plus the room for the footer, if there is one, so the content never
 * runs under it. `pageStyle` is the template's style for <Page>.
 */
export function pageWithFooter(pageStyle, cv) {
  if (!hasText(cv.footer)) return pageStyle
  const bottom = pageStyle.paddingBottom ?? pageStyle.paddingVertical ?? pageStyle.padding ?? 0
  return [pageStyle, { paddingBottom: bottom + footerSpace }]
}

/**
 * A language's level and its official certificate, e.g. 'C1 – Avanzado · Cambridge C1 Advanced',
 * or ''. `style` 'code' writes only 'C1' ('Nativo' has no code and stays a word).
 */
export function languageLevel(item, style = 'word') {
  const code = style === 'code' && item.level !== 'native' && item.level in texts.common.languageLevels
  return join([code ? item.level : texts.common.languageLevels[item.level], item.certificate])
}

// Language levels on the skills' scale of 1–5, for dots and bars. CEFR has six steps: the two
// basic ones share the first dot, so B2, the level most job offers ask for, keeps its own.
const languageScale = { A1: 1, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5, native: 5 }

/** A language level as 1–5, or 0 when there is none. */
export function languageScore(level) {
  return languageScale[level] ?? 0
}

/** The title a section has in the CV: the one the user wrote, or the usual one. */
export function sectionTitle(cv, key) {
  const custom = cv.sectionSettings?.[key]?.title
  if (hasText(custom)) return custom.trim()
  return isCustomKey(key) ? texts.customSection.untitled : texts[key].title
}

// Bold (**text**) or a link ([text](address)), the only formatting inside a line
const inlineMarks = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
const bulletMark = /^\s*[-•]\s+/

function segmentsOf(line) {
  const segments = []
  let last = 0
  for (const match of line.matchAll(inlineMarks)) {
    if (match.index > last) segments.push({ text: line.slice(last, match.index) })
    segments.push(match[1] !== undefined ? { text: match[1], bold: true } : { text: match[2], href: match[3] })
    last = match.index + match[0].length
  }
  if (last < line.length) segments.push({ text: line.slice(last) })
  return segments
}

/**
 * Descriptions are stored as text with a few marks: '- ' starts a bullet, **bold**, [text](link).
 * Plain text from older CVs stays valid. → [{ bullet, segments: [{ text, bold?, href? }] }], one per line.
 */
export function parseRichText(text) {
  return text.replace(/\s+$/, '').split('\n').map((line) => {
    const bullet = bulletMark.test(line)
    return { bullet, segments: segmentsOf(bullet ? line.replace(bulletMark, '') : line) }
  })
}

// The same text without marks, for one-line summaries
export function plainText(text) {
  return parseRichText(text).map((line) => line.segments.map((s) => s.text).join('')).join('\n')
}

// 'ana.es' → 'https://ana.es', so a link typed without its beginning still opens
export function fullUrl(address) {
  return /^[a-z][a-z0-9+.-]*:/i.test(address) ? address : `https://${address}`
}

// true if the text has more than whitespace
export function hasText(text) {
  return typeof text === 'string' && text.trim() !== ''
}

// join(['ana@mail.com', '', 'Madrid']) → 'ana@mail.com · Madrid'
export function join(parts, separator = ' · ') {
  return parts.filter(hasText).join(separator)
}

// Which fields of each section's items are the title and the subtitle; the rest use
// position + employer (experience, internships, activities…)
const itemTitles = {
  education: ['degree', 'school'],
  courses: ['course'],
  certificates: ['certificate'],
  projects: ['project', 'role'],
  awards: ['award', 'issuer'],
  publications: ['publication', 'publisher'],
  // Several fields: joined with commas ('Jefa de equipo, Estudio X')
  references: ['referee', ['position', 'employer']],
}

/**
 * An item split into the pieces templates place: { title, subtitle, date, place }.
 * `place` is the city, or else the link (projects) or the contact (references).
 */
export function itemParts(key, item) {
  const [title, subtitle] = itemTitles[key] ?? (isCustomKey(key) ? ['title', 'subtitle'] : ['position', 'employer'])
  return {
    title: item[title] ?? '',
    subtitle: Array.isArray(subtitle) ? join(subtitle.map((name) => item[name]), ', ') : (subtitle && item[subtitle]) ?? '',
    date: item.dates ?? '',
    // Where and how, and the item's link; references put their contact there instead
    place: join([item.city, item.grade, texts.common.workModes[item.workMode], texts.common.schedules[item.schedule], item.link])
      || join([item.email, item.phone]),
  }
}

// Title and detail of an item in two lines, e.g. ['Designer — Studio X', '03/2021 – Presente · Madrid']
export function itemSummary(key, item) {
  const { title, subtitle, date, place } = itemParts(key, item)
  return [join([title, subtitle], ' — '), join([date, place])]
}

// What an anonymous CV leaves out: whatever hints at age, gender, origin, health or identity.
// The city stays, as employers need to know where the person can work.
const anonymousHidden = [
  'photo', 'birthDate', 'birthPlace', 'gender', 'maritalStatus', 'nationality', 'disability',
  'address', 'postalCode', 'idNumber',
]

// 'Ana María' → 'A. M.'
function initials(name) {
  return name.trim().split(/\s+/).filter(Boolean).map((word) => `${word[0].toUpperCase()}.`).join(' ')
}

/**
 * The CV as the PDF and the file name show it: with "CV anónimo" on, without the data above and
 * with the name as initials. The form keeps everything, so switching it off brings it all back.
 */
export function shownCv(cv) {
  if (!cv.anonymous) return cv
  const personal = { ...cv.personal, firstName: initials(cv.personal.firstName), lastName: initials(cv.personal.lastName) }
  for (const name of anonymousHidden) personal[name] = ''
  return { ...cv, personal }
}

// { fullName, contact: [{ key, type, label, text }], otherDetails: ['Label: value'] }, without empty ones.
// `type` lets templates pick an icon (PdfIcon); `key` is unique, as there can be several links.
export function personalDetails(personal) {
  const p = personal
  const address = join([p.address, join([p.postalCode, p.city], ' ')], ', ')
  const otherDetails = [
    [texts.personal.birthDate, formatBirthDate(p.birthDate)],
    [texts.personal.birthPlace, p.birthPlace],
    [texts.personal.nationality, p.nationality],
    [texts.personal.drivingLicense, p.drivingLicense],
    [texts.personal.gender, p.gender],
    [texts.personal.maritalStatus, p.maritalStatus],
    [texts.personal.availability, p.availability],
    [texts.personal.ownVehicle, p.ownVehicle],
    [texts.personal.workPermit, p.workPermit],
    [texts.personal.idNumber, p.idNumber],
    [texts.personal.travel, p.travel],
    [texts.personal.disability, p.disability],
    ...itemsWithContent(p.customFields).map((field) => [field.label, field.value]),
  ]
    .filter(([, value]) => hasText(value))
    .map(([label, value]) => (hasText(label) ? `${label}: ${value}` : value))

  const contact = (type, text) => ({ key: type, type, label: texts.personal[type], text })
  const links = (p.links ?? []).map((link) => ({
    key: link.id,
    // The icon: web addresses share the globe, an unknown kind gets a chain link
    type: { portfolio: 'website', other: 'link' }[link.type] ?? link.type,
    label: texts.links.types[link.type] ?? texts.links.types.other,
    text: link.url,
  }))
  return {
    fullName: join([p.firstName, p.lastName], ' '),
    contact: [
      contact('phone', p.phone), contact('email', p.email), ...links,
      // Only the city (the usual case now): labelled as such, not as an address
      { ...contact('address', address), label: hasText(p.address) ? texts.personal.address : texts.personal.city },
    ]
      .filter((c) => hasText(c.text)),
    otherDetails,
  }
}

// The sections that have something to show, in the user's order:
// [{ key, text }] for profile and achievements, [{ key, list }] for the rest. Sections the user
// hid (sectionSettings) are left out, and so are hidden items (`item.hidden`).
// Each dated item gets its dates already written (`dates`) in the chosen format, so the
// templates do not need to know about it.
// Skills of the same category next to each other (categories in order of first appearance);
// the first of each group carries `categoryHead`, the title templates draw above it. Skills with
// no category go first: at the end they would look like part of the last group.
function groupByCategory(list) {
  const category = (item) => (item.category ?? '').trim()
  if (!list.some((item) => category(item))) return list
  const order = ['', ...new Set(list.map(category).filter(Boolean))]
  return order.flatMap((name) => list
    .filter((item) => category(item) === name)
    .map((item, i) => (i === 0 && name ? { ...item, categoryHead: name } : item)))
}

function skillsFor(cv, list) {
  // The user can leave the levels out of the CV (switch in the form)
  const levels = cv.sectionSettings?.skills?.hideLevel ? list.map((item) => ({ ...item, level: '' })) : list
  return groupByCategory(levels)
}

export function filledSections(cv) {
  const withDates = (item) => (item.start ? { ...item, dates: dateRange(item, cv.design.dateFormat) } : item)
  return cv.sectionOrder
    .filter((key) => !cv.sectionSettings?.[key]?.hidden)
    .map((key) => {
      if (key === 'references' && cv.referencesOnRequest) return { key, text: texts.references.onRequestText }
      if (!Array.isArray(cv[key])) return { key, text: cv[key] }
      const list = itemsWithContent(cv[key]).filter((item) => !item.hidden).map(withDates)
      return { key, list: key === 'skills' ? skillsFor(cv, list) : list }
    })
    .filter((section) => (section.list ? section.list.length > 0 : hasText(section.text)))
}

function hasContent(item) {
  return Object.entries(item).some(([name, value]) => {
    // `hidden` is a setting, not something the user wrote
    if (name === 'id' || name === 'hidden') return false
    if (typeof value === 'string') return hasText(value)
    if (typeof value === 'object') return value.year !== '' // a date without a year is not shown
    return Boolean(value) // `current` or a numeric level
  })
}

// Removes the items the user added but left empty
export function itemsWithContent(list) {
  return list.filter(hasContent)
}
