export const PASS_RATIO = 0.9
export const SECONDS_PER_LETTER = 11
export const HOURGLASS_SECONDS = 8
export const LETTER_TIME = SECONDS_PER_LETTER * 1000
export const MODES = ['alphabet', 'keyboard']

export const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
]

export const KEYBOARD_LETTERS = KEY_ROWS.flat()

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

export function playOrder(questions, mode) {
  if (mode !== 'keyboard') return questions.map((_, index) => index)
  return KEYBOARD_LETTERS.map((letter) => questions.findIndex((question) => question.letter === letter)).filter(
    (index) => index !== -1,
  )
}

export function startGame(questions, mode) {
  const order = playOrder(questions, mode)
  return {
    order,
    step: 0,
    turn: 0,
    entries: questions.map(() => ({ status: 'pending', answer: '', remaining: LETTER_TIME })),
    finished: order.length === 0,
  }
}

function isOpen(entry) {
  return (entry.status === 'pending' || entry.status === 'skipped') && entry.remaining > 0
}

export function nextStep(game) {
  const { order, step, entries } = game
  for (let offset = 1; offset <= order.length; offset++) {
    const candidate = (step + offset) % order.length
    if (isOpen(entries[order[candidate]])) return candidate
  }
  return -1
}

export function currentIndex(game) {
  return game.order[game.step]
}

function settle(game, entry) {
  const index = currentIndex(game)
  const entries = game.entries.map((item, position) => (position === index ? { ...item, ...entry } : item))
  const updated = { ...game, entries, turn: game.turn + 1 }
  const step = nextStep(updated)
  return step === -1 ? { ...updated, finished: true } : { ...updated, step }
}

export function gameReducer(game, action) {
  if (game.finished && action.type !== 'start') return game
  const entry = game.entries?.[currentIndex(game)]
  switch (action.type) {
    case 'start':
      return startGame(action.questions, action.mode)
    case 'answer':
      return action.text.trim() ? settle(game, { status: 'answered', answer: action.text.trim() }) : game
    case 'skip':
      return settle(game, { status: 'skipped' })
    case 'tick': {
      const remaining = Math.max(0, entry.remaining - action.elapsed)
      if (remaining > 0) {
        const entries = game.entries.map((item, position) =>
          position === currentIndex(game) ? { ...item, remaining } : item,
        )
        return { ...game, entries }
      }
      return settle(game, { status: entry.status === 'pending' ? 'skipped' : entry.status, remaining: 0 })
    }
    case 'finish':
      return { ...game, finished: true }
    default:
      return game
  }
}

export function verdictOf(question, entry) {
  if (entry?.status !== 'answered') return 'blank'
  return isCorrect(question, entry.answer) ? 'correct' : 'wrong'
}

export function summarize(questions, entries) {
  const totals = { correct: 0, wrong: 0, blank: 0 }
  questions.forEach((question, index) => {
    totals[verdictOf(question, entries[index])] += 1
  })
  return totals
}
