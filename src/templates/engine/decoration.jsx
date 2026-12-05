import { Circle, Path, Rect, Svg, View } from '@react-pdf/renderer'
import { darken, lighten } from '../../data/design.js'
import { hasText } from '../format.js'

// Decorations (cv.design.decoration): our own drawings in pale shades of the accent, repeated on
// every page. They only ever go where text never does: the strips of page margin at each side
// (beside the content and beyond it) and the edge above the page number, so nothing a reader or
// CV-reading software needs is covered. Where the header has a background the top is taken, so
// the drawings move to the bottom.

// Space kept between a drawing and the text area, in points
const gap = 6

// A pale shade of the accent that shows on the background behind it: the white page, a soft
// sidebar band or a strong one. `light`: an even paler second shade, for layered drawings.
function shades(v, background, strength, probe) {
  // Tests paint the drawings magenta, a colour no CV uses, to find them on the page
  if (probe) return { main: '#ff00ff', light: '#ff00ff' }
  const medium = strength === 2
  if (background === 'strong') {
    const darkText = v.onAccent !== '#ffffff'
    const shade = (amount) => (darkText ? darken(v.accent, amount) : lighten(v.accent, amount))
    return { main: shade(medium ? 0.45 : 0.28), light: shade(medium ? 0.3 : 0.18) }
  }
  if (background === 'soft') {
    return { main: lighten(v.accent, medium ? 0.5 : 0.68), light: lighten(v.accent, medium ? 0.64 : 0.78) }
  }
  return { main: lighten(v.accent, medium ? 0.58 : 0.78), light: lighten(v.accent, medium ? 0.74 : 0.87) }
}

const n = (value) => Math.round(value * 100) / 100

// A leaf from `base` to `tip` (page points), `width` across at its middle
function leafPath(base, tip, width) {
  const [bx, by] = base
  const [tx, ty] = tip
  const length = Math.hypot(tx - bx, ty - by) || 1
  const [px, py] = [(-(ty - by) / length) * width, ((tx - bx) / length) * width]
  const [mx, my] = [(bx + tx) / 2, (by + ty) / 2]
  return `M${n(bx)} ${n(by)} Q${n(mx + px)} ${n(my + py)} ${n(tx)} ${n(ty)} Q${n(mx - px)} ${n(my - py)} ${n(bx)} ${n(by)} Z`
}

// The drawing for one corner, along the side strip: `to(u, t)` turns local coordinates (u: in
// from the page's side edge, t: along it from the corner) into page points. `room`: how far in
// it may reach (u), `length`: how far along (t).
function cornerShapes(motif, to, room, length, colour, key) {
  const pt = (u, t) => to(u, t).map(n).join(' ')
  const shapes = []
  if (motif === 'leaves') {
    const stemU = (t) => room * (0.3 + 0.12 * Math.sin((t / length) * Math.PI * 1.4))
    let stem = `M${pt(stemU(-6), -6)}`
    for (let t = 6; t <= length; t += 6) stem += ` L${pt(stemU(t), t)}`
    shapes.push(<Path key={`${key}s`} d={stem} stroke={colour.main} strokeWidth={1.1} fill="none"/>)
    const count = Math.max(4, Math.round(length / (room * 0.9)))
    for (let i = 0; i < count; i++) {
      const t = (length * (i + 0.6)) / (count + 0.4)
      const u = stemU(t)
      const size = room * 0.95 * (1 - (i / count) * 0.45)
      // Leaves point away from the corner, alternately in towards the page and out over the edge
      const inward = i % 2 === 0
      const tipU = inward ? Math.min(room - 1, u + size * 0.66) : u - size * 0.66
      const tip = [tipU, t + size * 0.78]
      shapes.push(<Path key={`${key}l${i}`} d={leafPath(to(u, t), to(...tip), size * 0.24)} fill={i % 3 === 1 ? colour.light : colour.main}/>)
    }
  } else if (motif === 'geometric') {
    const big = room * 1.05
    const [cx, cy] = to(-room * 0.15, room * 0.75)
    shapes.push(<Circle key={`${key}c1`} cx={n(cx)} cy={n(cy)} r={n(big)} fill={colour.light}/>)
    const [rx, ry] = to(room * 0.5, room * 2.55)
    shapes.push(<Circle key={`${key}c2`} cx={n(rx)} cy={n(ry)} r={n(room * 0.3)} fill="none" stroke={colour.main} strokeWidth={1.4}/>)
    const t0 = room * 3.35
    shapes.push(<Path key={`${key}t`} d={`M${pt(room * 0.15, t0)} L${pt(room * 0.85, t0 + room * 0.35)} L${pt(room * 0.2, t0 + room * 0.85)} Z`} fill={colour.main}/>)
    const [dx, dy] = to(room * 0.55, room * 4.55)
    if (room * 4.7 < length) shapes.push(<Circle key={`${key}c3`} cx={n(dx)} cy={n(dy)} r={n(room * 0.12)} fill={colour.main}/>)
  } else if (motif === 'waves') {
    // A pale wave of colour coming in from the edge, and three lines following it
    const swell = (t) => room * (0.16 + 0.07 * Math.sin(t / (room * 0.6)))
    let fill = `M${pt(0, -4)}`
    for (let t = -4; t <= length * 0.8; t += 4) fill += ` L${pt(swell(t) * (1 - t / length), t)}`
    fill += ` L${pt(0, length * 0.8)} Z`
    shapes.push(<Path key={`${key}f`} d={fill} fill={colour.light}/>)
    for (let line = 0; line < 3; line++) {
      const base = room * (0.22 + line * 0.27)
      const end = length * (1 - line * 0.22)
      const wave = (t) => base + room * 0.09 * Math.sin(t / (room * 0.45) + line)
      let d = `M${pt(wave(-4), -4)}`
      for (let t = 4; t <= end; t += 4) d += ` L${pt(wave(t), t)}`
      shapes.push(<Path key={`${key}w${line}`} d={d} stroke={colour.main} strokeWidth={line === 1 ? 2 : 1.3} fill="none"/>)
    }
  } else if (motif === 'dots') {
    const step = Math.max(6, room / 4.2)
    for (let u = step / 2; u <= room; u += step) {
      for (let t = step / 2; t <= length; t += step) {
        // Larger near the corner, fading away from it
        const fade = 1 - Math.hypot(u / room, t / length) * 0.85
        const r = step * 0.24 * fade
        if (r < 0.5 || u + r > room) continue
        const [x, y] = to(u, t)
        shapes.push(<Circle key={`${key}d${n(u)}-${n(t)}`} cx={n(x)} cy={n(y)} r={n(r)} fill={colour.main}/>)
      }
    }
  }
  return shapes
}

// The drawing along a whole edge, `band` points deep: `to(s, d)` turns local coordinates (s:
// along the edge, d: in from it) into page points
function edgeShapes(motif, to, width, band, colour, key) {
  const pt = (s, d) => to(s, d).map(n).join(' ')
  const shapes = []
  if (motif === 'waves') {
    for (const [layer, depth, fill] of [[0, 1, colour.light], [1, 0.6, colour.main]]) {
      const edge = (s) => band * depth * (0.72 + 0.28 * Math.sin(s / 38 + layer * 2))
      let d = `M${pt(0, 0)}`
      for (let s = 0; s <= width; s += 6) d += ` L${pt(s, edge(s))}`
      d += ` L${pt(width, 0)} Z`
      shapes.push(<Path key={`${key}w${layer}`} d={d} fill={fill}/>)
    }
  } else if (motif === 'leaves') {
    // A gently waving stem with leaves leaning alternately towards the edge and away from it
    const stem = (s) => band * (0.5 + 0.12 * Math.sin(s / 60))
    let d = `M${pt(0, stem(0))}`
    for (let s = 6; s <= width; s += 6) d += ` L${pt(s, stem(s))}`
    shapes.push(<Path key={`${key}s`} d={d} stroke={colour.main} strokeWidth={1} fill="none"/>)
    const size = Math.min(band * 0.95, 30)
    for (let s = size * 0.4, i = 0; s < width; s += size * 0.85, i++) {
      const side = i % 2 === 0 ? -1 : 1
      const tipD = Math.max(1, Math.min(band - 1, stem(s) + side * size * 0.55))
      shapes.push(<Path key={`${key}l${i}`} d={leafPath(to(s, stem(s)), to(s + size * 0.7, tipD), size * 0.17)} fill={i % 3 === 1 ? colour.light : colour.main}/>)
    }
  } else if (motif === 'geometric') {
    const size = band * 1.3
    for (let s = 0, i = 0; s < width; s += size, i++) {
      shapes.push(<Path key={`${key}t${i}`} d={`M${pt(s, 0)} L${pt(s + size, 0)} L${pt(s + size / 2, band * 0.6)} Z`} fill={i % 2 ? colour.light : colour.main}/>)
    }
  } else if (motif === 'dots') {
    const step = Math.max(6, band * 0.55)
    for (let d = step / 2, row = 0; d <= band; d += step, row++) {
      for (let s = step / 2 + (row % 2) * (step / 2); s < width; s += step) {
        const [x, y] = to(s, d)
        shapes.push(<Circle key={`${key}d${row}-${n(s)}`} cx={n(x)} cy={n(y)} r={n(step * 0.22 * (1 - row * 0.3))} fill={colour.main}/>)
      }
    }
  }
  return shapes
}

/**
 * The CV's decoration, drawn on every page in the free margins. `room`: { left, right }, the
 * free width at each side of the page (the margin, or a sidebar band's outer padding);
 * `bands`: { left, right }, 'soft' or 'strong' where a sidebar band runs down that side.
 */
export function Decoration({ cv, v, room, bands = {} }) {
  const { decoration: motif, decorationStrength: strength, decorationPlace: place } = cv.design
  if (!motif || motif === 'none') return null
  const W = v.pageWidth
  const H = v.pageHeight
  const probe = cv.design.decorationProbe
  const colourOn = (side) => shades(v, bands[side], strength, probe)
  // A header background fills the top of page 1, so the drawings go to the bottom instead
  const top = cv.design.headerFill === 'none'
  const footer = hasText(cv.footer)
  const shapes = []

  if (motif === 'frame') {
    // Between the page's edge and the page number; a little closer to the edge with a footer
    const numberTop = Math.max(8, v.marginY / 2 - 5)
    const inset = Math.max(3.5, Math.min(16, v.marginY / 2 - 12, numberTop - 4.5, footer ? 7 : 16))
    const colour = shades(v, null, strength, probe)
    shapes.push(<Rect key="f" x={inset} y={inset} width={W - inset * 2} height={H - inset * 2} fill="none" stroke={colour.main} strokeWidth={strength === 2 ? 1.6 : 0.9}/>)
    if (strength === 2) shapes.push(<Rect key="f2" x={inset + 3} y={inset + 3} width={W - inset * 2 - 6} height={H - inset * 2 - 6} fill="none" stroke={colour.light} strokeWidth={0.6}/>)
  } else if (place === 'top') {
    // The whole top margin (the page number moves to the bottom, see CvPage) or, at the
    // bottom, below the footer
    const band = top || !footer ? v.marginY - gap : 9
    const to = top ? (s, d) => [s, d] : (s, d) => [s, H - d]
    shapes.push(...edgeShapes(motif, to, W, Math.max(5, band), shades(v, null, strength, probe), 'e'))
  } else {
    // One corner on the side without a sidebar band; «opposite» adds the facing one
    const first = bands.right && !bands.left ? 'left' : 'right'
    const second = first === 'right' ? 'left' : 'right'
    const corners = place === 'opposite'
      ? [[first, top ? 'top' : 'bottom'], [second, 'bottom']]
      : [[first, top ? 'top' : 'bottom']]
    const length = H * 0.28
    for (const [side, end] of corners) {
      const reach = room[side] - gap
      if (reach < 8) continue
      const to = (u, t) => [side === 'right' ? W - u : u, end === 'top' ? t : H - t]
      shapes.push(...cornerShapes(motif, to, reach, length, colourOn(side), `${side}${end}`))
    }
  }

  return (
    <View fixed style={{ position: 'absolute', top: 0, left: 0, width: W, height: H }}>
      <Svg width={W} height={H} viewBox={`0 0 ${n(W)} ${n(H)}`}>{shapes}</Svg>
    </View>
  )
}
