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

export function letterPosition(index, total, radius) {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2
  return { left: `${50 + Math.cos(angle) * radius}%`, top: `${50 + Math.sin(angle) * radius}%` }
}
