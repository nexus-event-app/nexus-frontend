export const PASS_RATIO = 0.9
export const SECONDS_PER_LETTER = 11
export const HOURGLASS_SECONDS = 8
export const LETTER_TIME = SECONDS_PER_LETTER * 1000
export const RETRY_TIME = HOURGLASS_SECONDS * 1000
export const GAME_TIME = 5 * 60 * 1000
export const MODES = ['alphabet', 'keyboard']
export const COUNTDOWN_FROM = 3
export const COUNTDOWN_STEP = 800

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
    played: 0,
    choosing: false,
    secondRound: false,
    entries: questions.map(() => ({ status: 'pending', answer: '', remaining: LETTER_TIME })),
    finished: order.length === 0,
  }
}

export function isOpen(entry) {
  return (entry.status === 'pending' || entry.status === 'skipped') && entry.remaining > 0
}

export function openIndexes(game) {
  return game.order.filter((index) => isOpen(game.entries[index]))
}

export function currentIndex(game) {
  return game.order[game.step]
}

function settle(game, entry) {
  const index = currentIndex(game)
  const entries = game.entries.map((item, position) => (position === index ? { ...item, ...entry } : item))
  const updated = { ...game, entries, turn: game.turn + 1 }
  if (updated.played >= GAME_TIME) return { ...updated, finished: true }
  if (!game.secondRound && game.step + 1 < game.order.length)
    return giveLastLetterTheRest({ ...updated, step: game.step + 1 })
  const ready = game.secondRound ? updated : giveSecondChance(updated)
  if (openIndexes(ready).length === 0) return { ...ready, finished: true }
  return giveLastLetterTheRest({ ...ready, choosing: true, secondRound: true })
}

function lettersLeft(game) {
  if (game.secondRound) return openIndexes(game)
  return game.order.filter((index) => game.entries[index].status !== 'answered')
}

function giveLastLetterTheRest(game) {
  const left = lettersLeft(game)
  if (left.length !== 1) return game
  const rest = GAME_TIME - game.played
  const entries = game.entries.map((item, position) =>
    position === left[0] ? { ...item, remaining: Math.max(item.remaining, rest) } : item,
  )
  return { ...game, entries }
}

function giveSecondChance(game) {
  const entries = game.entries.map((item) =>
    item.status === 'skipped' ? { ...item, remaining: Math.max(item.remaining, RETRY_TIME) } : item,
  )
  return { ...game, entries }
}

function pick(game, index) {
  if (!game.choosing || !isOpen(game.entries[index])) return game
  return { ...game, choosing: false, step: game.order.indexOf(index), turn: game.turn + 1 }
}

export function gameReducer(game, action) {
  if (game.finished && action.type !== 'start') return game
  if (game.choosing && action.type !== 'pick' && action.type !== 'finish' && action.type !== 'start') return game
  const entry = game.entries?.[currentIndex(game)]
  switch (action.type) {
    case 'start':
      return startGame(action.questions, action.mode)
    case 'answer':
      return action.text.trim() ? settle(game, { status: 'answered', answer: action.text.trim() }) : game
    case 'skip':
      return settle(game, { status: 'skipped' })
    case 'tick': {
      const spent = Math.max(0, Math.min(action.elapsed, entry.remaining, GAME_TIME - game.played))
      const played = game.played + spent
      const remaining = played >= GAME_TIME ? 0 : entry.remaining - spent
      if (remaining > 0) {
        const entries = game.entries.map((item, position) =>
          position === currentIndex(game) ? { ...item, remaining } : item,
        )
        return { ...game, entries, played }
      }
      return settle(
        { ...game, played },
        { status: entry.status === 'pending' ? 'skipped' : entry.status, remaining: 0 },
      )
    }
    case 'pick':
      return pick(game, action.index)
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

export function revealSteps(questions, entries, order) {
  const blanks = order.filter((index) => verdictOf(questions[index], entries[index]) === 'blank')
  const answered = order.filter((index) => verdictOf(questions[index], entries[index]) !== 'blank')
  return [...(blanks.length > 0 ? [blanks] : []), ...answered.map((index) => [index])]
}

export function boardKeys({
  questions,
  entries,
  playing,
  finished,
  choosing,
  revealed,
  revealDone,
  landed,
  flying,
  flipped,
}) {
  const lastLanding = Math.max(0, ...Object.values(landed))
  return questions.map((question, position) => {
    const entry = entries[position]
    const verdict = verdictOf(question, entry)
    const isRevealed = finished && revealed.has(position)
    const hasLanded = Boolean(landed[position])
    const answered = playing && entry?.status === 'answered'
    let look = 'empty'
    let state = 'empty'
    if (isRevealed) {
      look = verdict
      state = verdict
    } else if (answered) {
      state = 'answered'
      if (hasLanded) look = 'answered'
    } else if (playing && entry?.status === 'skipped' && hasLanded) {
      look = 'blank'
      state = 'blank'
    }
    return {
      letter: question.letter,
      look,
      state,
      answer: answered && (hasLanded || isRevealed) ? entry.answer : '',
      landing: hasLanded && !flying && !finished && landed[position] === lastLanding,
      revealing: isRevealed && !revealDone,
      reviewable: revealDone && verdict !== 'correct',
      pickable: choosing && isOpen(entry),
      flipped: choosing && flipped === question.letter,
    }
  })
}

export function summarize(questions, entries) {
  const totals = { correct: 0, wrong: 0, blank: 0 }
  questions.forEach((question, index) => {
    totals[verdictOf(question, entries[index])] += 1
  })
  return totals
}

export function timeLeft(game) {
  return openIndexes(game).reduce((total, index) => total + game.entries[index].remaining, 0)
}

export function formatPlayTime(milliseconds) {
  const tenths = Math.floor(milliseconds / 100)
  const minutes = Math.floor(tenths / 600)
  const seconds = Math.floor((tenths % 600) / 10)
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths % 10}`
}
