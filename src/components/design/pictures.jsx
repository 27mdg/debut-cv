// Tiny pages for the option tiles: grey lines are text, the darker ones titles, the tinted area
// a coloured fill. Drawn by hand, like the other icons.

function Page({ children }) {
  return (
    <svg viewBox="0 0 40 52" width="40" height="52" aria-hidden="true">
      <rect className="pic-sheet" x="0.5" y="0.5" width="39" height="51" rx="2"/>
      {children}
    </svg>
  )
}

// Text lines from `y` down, `count` of them, between x1 and x2
function Lines({ x1, x2, y, count, gap = 4 }) {
  return Array.from({ length: count }, (_, i) => (
    <line key={i} className="pic-text" x1={x1} x2={i === count - 1 ? x1 + (x2 - x1) * 0.6 : x2} y1={y + i * gap} y2={y + i * gap}/>
  ))
}

function Title({ x, y, width = 9 }) {
  return <line className="pic-title" x1={x} x2={x + width} y1={y} y2={y}/>
}

// The contact details under the name: short pieces in one line, two lines or a column
export function ContactPicture({ layout }) {
  const piece = (x, y, width) => <line key={`${x}-${y}`} className="pic-strong" x1={x} x2={x + width} y1={y} y2={y}/>
  const pieces = {
    row: [piece(5, 16, 6), piece(13, 16, 8), piece(23, 16, 5), piece(30, 16, 5)],
    rows: [piece(5, 16, 8), piece(15, 16, 10), piece(27, 16, 6), piece(5, 20, 12)],
    column: [piece(5, 16, 10), piece(5, 20, 14), piece(5, 24, 9), piece(5, 28, 12)],
  }[layout]
  return (
    <Page>
      <Title x={5} y={8} width={18}/>
      {pieces}
      <Lines x1={5} x2={35} y={layout === 'column' ? 38 : 30} count={layout === 'column' ? 2 : 4}/>
    </Page>
  )
}

// A section title in each style, with two lines of text under it
export function TitlePicture({ style }) {
  const centred = style === 'centered'
  const x = { leftBar: 9, band: 8 }[style] ?? 5
  const title = centred ? <Title x={14} y={12} width={12}/> : <Title x={x} y={12} width={style === 'lineAfter' ? 12 : 16}/>
  const decoration = {
    underline: <line className="pic-strong" x1="5" x2="35" y1="17" y2="17"/>,
    shortLine: <line className="pic-accent" x1="5" x2="12" y1="17.5" y2="17.5"/>,
    lineAfter: <line className="pic-strong" x1="20" x2="35" y1="12" y2="12"/>,
    centered: <><line className="pic-strong" x1="5" x2="11" y1="12" y2="12"/><line className="pic-strong" x1="29" x2="35" y1="12" y2="12"/></>,
    leftBar: <line className="pic-accent" x1="5.5" x2="5.5" y1="9" y2="15"/>,
    band: <rect className="pic-fill" x="4" y="8" width="32" height="8" rx="1.5"/>,
    doubleLine: <><line className="pic-strong" x1="5" x2="35" y1="7" y2="7"/><line className="pic-strong" x1="5" x2="35" y1="17" y2="17"/></>,
  }[style]
  return (
    <svg viewBox="0 0 40 32" width="40" height="32" aria-hidden="true">
      <rect className="pic-sheet" x="0.5" y="0.5" width="39" height="31" rx="2"/>
      {decoration}
      {title}
      <Lines x1={5} x2={35} y={23} count={2} gap={4}/>
    </svg>
  )
}

// An entry with its date (the darker piece) on the right, under the title or in a column
export function DatePicture({ place }) {
  const column = place === 'margin'
  const x = column ? 15 : 5
  return (
    <svg viewBox="0 0 40 32" width="40" height="32" aria-hidden="true">
      <rect className="pic-sheet" x="0.5" y="0.5" width="39" height="31" rx="2"/>
      <Title x={x} y={8} width={column ? 13 : 14}/>
      {place === 'right' && <line className="pic-strong" x1="27" x2="35" y1="8" y2="8"/>}
      {place === 'below' && <line className="pic-strong" x1="5" x2="14" y1="13" y2="13"/>}
      {column && <><line className="pic-strong" x1="4" x2="11" y1="8" y2="8"/><line className="pic-strong" x1="4" x2="9" y1="12" y2="12"/></>}
      <Lines x1={x} x2={35} y={place === 'below' ? 19 : 14} count={place === 'below' ? 3 : 4}/>
    </svg>
  )
}

function Small({ children }) {
  return (
    <svg viewBox="0 0 40 32" width="40" height="32" aria-hidden="true">
      <rect className="pic-sheet" x="0.5" y="0.5" width="39" height="31" rx="2"/>
      {children}
    </svg>
  )
}

// Skills as a running list, in two columns or as tags
export function SkillsPicture({ display }) {
  const piece = (x, y, width, key) => <line key={key} className="pic-strong" x1={x} x2={x + width} y1={y} y2={y}/>
  if (display === 'tags') {
    const tags = [[4, 7, 13], [19, 7, 9], [30, 7, 6], [4, 16, 9], [15, 16, 15], [4, 25, 12], [18, 25, 9]]
    return (
      <Small>
        {tags.map(([x, y, width]) => <rect key={`${x}-${y}`} className="pic-fill" x={x} y={y} width={width} height="6" rx="3"/>)}
        {tags.map(([x, y, width]) => piece(x + 2.5, y + 3, width - 5, `t${x}-${y}`))}
      </Small>
    )
  }
  if (display === 'columns') {
    return (
      <Small>
        {[8, 14, 20, 26].flatMap((y, i) => [piece(5, y, 9 + (i % 2) * 3, `a${y}`), piece(22, y, 11 - (i % 2) * 3, `b${y}`)])}
      </Small>
    )
  }
  return (
    <Small>
      {piece(5, 9, 8, 1)}{piece(16, 9, 11, 2)}{piece(30, 9, 5, 3)}
      {piece(5, 15, 12, 4)}{piece(20, 15, 6, 5)}{piece(29, 15, 6, 6)}
      {piece(5, 21, 7, 7)}{piece(15, 21, 9, 8)}
    </Small>
  )
}

// A level: the word alone, or the word with dots or a bar
export function LevelPicture({ kind }) {
  const rows = [[9, 4], [18, 2], [27, 3]]
  return (
    <Small>
      {rows.map(([y, level]) => (
        <g key={y}>
          <line className="pic-strong" x1="5" x2="12" y1={y} y2={y}/>
          <line className="pic-text" x1={kind === 'word' ? 24 : 15} x2={kind === 'word' ? 35 : 20} y1={y} y2={y}/>
          {kind === 'dots' && [0, 1, 2, 3, 4].map((n) => (
            <circle key={n} className={n < level ? 'pic-dot' : 'pic-track'} cx={23.5 + n * 2.9} cy={y} r="1.2"/>
          ))}
          {kind === 'bar' && (
            <>
              <rect className="pic-track" x="23" y={y - 1.2} width="12.5" height="2.4" rx="1.2"/>
              <rect className="pic-dot" x="23" y={y - 1.2} width={(12.5 * level) / 5} height="2.4" rx="1.2"/>
            </>
          )}
        </g>
      ))}
    </Small>
  )
}

// The photo's shape on its own, with a person inside
export function PhotoShapePicture({ shape }) {
  const frame = {
    circle: <circle className="pic-photo" cx="20" cy="26" r="14"/>,
    rounded: <rect className="pic-photo" x="6" y="12" width="28" height="28" rx="7"/>,
    square: <rect className="pic-photo" x="6" y="12" width="28" height="28"/>,
    portrait: <rect className="pic-photo" x="9" y="7" width="22" height="38" rx="2"/>,
  }[shape]
  return (
    <svg viewBox="0 0 40 52" width="40" height="52" aria-hidden="true">
      {frame}
      <circle className="pic-person" cx="20" cy="22" r="5"/>
      <path className="pic-person" d="M11 36c1.5-4.5 5-7 9-7s7.5 2.5 9 7z"/>
    </svg>
  )
}

// A page with each decoration down its right edge (or the frame around it)
export function DecorationPicture({ motif }) {
  const drawing = {
    leaves: (
      <>
        <path className="pic-line" d="M37 2Q31 14 35 30"/>
        <path className="pic-deco" d="M35.5 6q-7-2-8.5 3q6 2.5 8.5-3z"/>
        <path className="pic-deco-mid" d="M33.6 12q6-1 5 5q-5.5 0-5-5z"/>
        <path className="pic-deco" d="M33.2 18q-6.5-1-7 4q6 1.5 7-4z"/>
        <path className="pic-deco-mid" d="M34.2 24q5.5 0 4 5q-5-1-4-5z"/>
      </>
    ),
    geometric: (
      <>
        <circle className="pic-deco-light" cx="34" cy="8" r="5.5"/>
        <circle className="pic-line" cx="34.5" cy="19.5" r="2.6"/>
        <path className="pic-deco" d="M31 25l6 2.5-5 3.5z"/>
      </>
    ),
    waves: (
      <>
        <path className="pic-line" d="M31 2q2.5 4 0 8t0 8t0 8"/>
        <path className="pic-line" d="M34.5 2q2.5 4 0 8t0 8t0 8t0 6"/>
        <path className="pic-line" d="M38 2q-1 4 0 8t0 8"/>
      </>
    ),
    dots: [4, 8, 12, 16, 20, 24, 28].flatMap((y) => [29, 33, 37].map((x) => {
      const r = 1.5 - Math.hypot(38 - x, y - 2) / 22
      return r > 0.45 ? <circle key={`${x}-${y}`} className="pic-deco" cx={x} cy={y} r={r}/> : null
    })),
    frame: <rect className="pic-line" x="2.5" y="2.5" width="35" height="47" rx="1"/>,
  }[motif]
  const right = motif === 'none' || motif === 'frame' ? 33 : 26
  return (
    <Page>
      {drawing}
      <Title x={6} y={9} width={14}/>
      <Title x={6} y={19}/><Lines x1={6} x2={right} y={24} count={2}/>
      <Title x={6} y={35}/><Lines x1={6} x2={right} y={40} count={2}/>
    </Page>
  )
}

export function LayoutPicture({ layout }) {
  if (layout === 'margin') {
    return (
      <Page>
        <Title x={5} y={8} width={18}/>
        <Title x={5} y={18} width={7}/><Lines x1={16} x2={35} y={18} count={3}/>
        <Title x={5} y={33} width={7}/><Lines x1={16} x2={35} y={33} count={3}/>
      </Page>
    )
  }
  if (layout === 'sidebar') {
    return (
      <Page>
        <Title x={5} y={8} width={18}/>
        <rect className="pic-fill" x="1" y="13" width="13" height="38"/>
        <Lines x1={4} x2={11} y={19} count={3}/>
        <Lines x1={4} x2={11} y={34} count={2}/>
        <Title x={18} y={19}/><Lines x1={18} x2={35} y={24} count={2}/>
        <Title x={18} y={35}/><Lines x1={18} x2={35} y={40} count={2}/>
      </Page>
    )
  }
  return (
    <Page>
      <Title x={5} y={8} width={18}/>
      <Title x={5} y={17}/><Lines x1={5} x2={35} y={22} count={2}/>
      <Title x={5} y={32}/><Lines x1={5} x2={35} y={37} count={3}/>
    </Page>
  )
}
