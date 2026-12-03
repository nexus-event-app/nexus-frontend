export const PASS_RATIO = 0.9
export const TIME_LIMIT_SECONDS = 240

export function normalizeAnswer(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '')
}

export function isCorrect(question, text) {
  return question.answers.includes(normalizeAnswer(text))
}

export function neededToPass(total) {
  return Math.ceil(total * PASS_RATIO)
}

export function nextPending(statuses, current) {
  for (let step = 1; step <= statuses.length; step++) {
    const index = (current + step) % statuses.length
    if (statuses[index] === 'pending') return index
  }
  return -1
}

export function countOf(statuses, status) {
  return statuses.filter((value) => value === status).length
}

const C_EDGE = 8
const C_TIP = 88
const C_CORNER = 20
const C_INNER = C_EDGE + C_CORNER
const C_FAR = 100 - C_EDGE
const C_STRAIGHT_TOP = C_TIP - C_INNER
const C_STRAIGHT_SIDE = 100 - 2 * C_INNER
const C_ARC = (Math.PI * C_CORNER) / 2
const C_SEGMENTS = [
  { length: C_STRAIGHT_TOP, at: (step) => [C_TIP - step, C_EDGE] },
  { length: C_ARC, at: (step) => cornerPoint(C_INNER, C_INNER, -Math.PI / 2 - step / C_CORNER) },
  { length: C_STRAIGHT_SIDE, at: (step) => [C_EDGE, C_INNER + step] },
  { length: C_ARC, at: (step) => cornerPoint(C_INNER, 100 - C_INNER, Math.PI - step / C_CORNER) },
  { length: C_STRAIGHT_TOP, at: (step) => [C_INNER + step, C_FAR] },
]
const C_LENGTH = C_SEGMENTS.reduce((sum, segment) => sum + segment.length, 0)

function cornerPoint(centerX, centerY, angle) {
  return [centerX + Math.cos(angle) * C_CORNER, centerY + Math.sin(angle) * C_CORNER]
}

export function letterPosition(index, total) {
  let distance = total > 1 ? (index / (total - 1)) * C_LENGTH : 0
  for (const segment of C_SEGMENTS) {
    if (distance <= segment.length || segment === C_SEGMENTS.at(-1)) {
      const [left, top] = segment.at(Math.min(distance, segment.length))
      return { left: `${left}%`, top: `${top}%` }
    }
    distance -= segment.length
  }
}
