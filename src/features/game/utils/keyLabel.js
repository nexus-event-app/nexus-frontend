const USABLE = 0.82
const LINE_HEIGHT = 1.1
const LARGEST = 0.22
const COMFORTABLE = 0.13
const SPLIT_LARGEST = 0.15
const MEASURE_SIZE = 100

function glyphWidth(glyph) {
  if (glyph === ' ') return 0.25
  if (glyph === '-') return 0.33
  if ("ijlft!.,:;'|".includes(glyph)) return 0.32
  if (glyph === 'r') return 0.4
  if ('mw'.includes(glyph)) return 0.86
  if ('MW'.includes(glyph)) return 0.92
  if (/\d/.test(glyph)) return 0.58
  if (glyph !== glyph.toLowerCase()) return 0.68
  return 0.57
}

export function estimateWidth(text) {
  return [...text].reduce((total, glyph) => total + glyphWidth(glyph), 0)
}

export function createCanvasMeasure(font = 'Ubuntu') {
  const context = document.createElement('canvas').getContext?.('2d')
  if (!context) return null
  context.font = `700 ${MEASURE_SIZE}px ${font}`
  return (text) => context.measureText(text).width / MEASURE_SIZE
}

function splitPieces(text) {
  return text
    .trim()
    .split(/\s+/)
    .flatMap((word) => word.split(/(?<=-)/))
    .filter(Boolean)
}

function halve(piece, measure) {
  const glyphs = [...piece]
  if (glyphs.length < 6) return [measure(piece)]
  const middle = Math.ceil(glyphs.length / 2)
  return [measure(`${glyphs.slice(0, middle).join('')}-`), measure(glyphs.slice(middle).join(''))]
}

function lineCount(widths, scale, space) {
  let lines = 1
  let used = 0
  for (const width of widths) {
    if (used > 0 && (used + space + width) * scale > USABLE) {
      lines += 1
      used = width
    } else {
      used += (used > 0 ? space : 0) + width
    }
  }
  return lines
}

function largestScale(widths, space) {
  let scale = Math.min(LARGEST, USABLE / Math.max(...widths))
  while (lineCount(widths, scale, space) * LINE_HEIGHT * scale > USABLE) scale *= 0.95
  return scale
}

export function keyLabelScale(text, measure = estimateWidth) {
  const pieces = splitPieces(text)
  if (pieces.length === 0) return LARGEST
  const space = measure(' ')
  const whole = largestScale(pieces.map(measure), space)
  if (whole >= COMFORTABLE) return whole
  const split = largestScale(
    pieces.flatMap((piece) => halve(piece, measure)),
    space,
  )
  return Math.max(whole, Math.min(SPLIT_LARGEST, split))
}

export function keyLabelSize(text, measure) {
  return `max(0.5rem, calc(var(--key) * ${keyLabelScale(text, measure).toFixed(3)}))`
}
