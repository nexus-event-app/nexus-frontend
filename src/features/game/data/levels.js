import { backendQuestions, backendSolutions } from './themes/backend'
import { cyberQuestions, cyberSolutions } from './themes/cyber'
import { frontendQuestions, frontendSolutions } from './themes/frontend'
import { generalQuestions, generalSolutions } from './themes/general'

export const THEME_CATALOG = [
  { id: 'general', levels: ['basics', 'junior', 'pro'] },
  { id: 'cyber', levels: ['cyber-basics', 'cyber-junior', 'cyber-pro'] },
  { id: 'frontend', levels: ['frontend-basics', 'frontend-junior', 'frontend-pro'] },
  { id: 'backend', levels: ['backend-basics', 'backend-junior', 'backend-pro'] },
]

export const PUBLISHED_THEME_IDS = ['general', 'cyber', 'frontend', 'backend']

export const THEMES = THEME_CATALOG.filter((theme) => PUBLISHED_THEME_IDS.includes(theme.id))

export const ALL_LEVEL_IDS = THEME_CATALOG.flatMap((theme) => theme.levels)

export const LEVEL_IDS = THEME_CATALOG[0].levels

export function levelsOf(themeId) {
  return (THEME_CATALOG.find((theme) => theme.id === themeId) ?? THEME_CATALOG[0]).levels
}

export function themeOf(levelId) {
  return (THEME_CATALOG.find((theme) => theme.levels.includes(levelId)) ?? THEME_CATALOG[0]).id
}

export function firstOpenLevel(passed, themeId = 'general') {
  return levelsOf(themeId).find((id) => !passed.includes(id))
}

const QUESTION_SETS = [generalQuestions, cyberQuestions, frontendQuestions, backendQuestions]
const SOLUTION_SETS = [generalSolutions, cyberSolutions, frontendSolutions, backendSolutions]

const BY_LANGUAGE = Object.fromEntries(
  ['es', 'ca', 'en'].map((lang) => [lang, Object.assign({}, ...QUESTION_SETS.map((set) => set[lang]))]),
)

const SOLUTIONS = Object.assign({}, ...SOLUTION_SETS.map((set) => set.all))

const SOLUTIONS_BY_LANGUAGE = Object.fromEntries(
  ['es', 'ca', 'en'].map((lang) => [lang, Object.assign({}, ...SOLUTION_SETS.map((set) => set[lang]))]),
)

export function solutionFor(lang, answer) {
  return SOLUTIONS_BY_LANGUAGE[lang]?.[answer] ?? SOLUTIONS[answer] ?? answer
}

const LETTER_FILE_NAMES = { Ñ: 'enye' }

export function audioPath(lang, levelId, letter) {
  return `/audio/c-de-commit/${lang}/${levelId}-${LETTER_FILE_NAMES[letter] ?? letter.toLowerCase()}.mp3`
}

export function questionsFor(lang, levelId) {
  const language = BY_LANGUAGE[lang] ? lang : 'es'
  return BY_LANGUAGE[language][levelId].map(([letter, hint, text, answers]) => ({
    letter,
    hint,
    text,
    answers,
    solution: solutionFor(language, answers[0]),
    audio: audioPath(language, levelId, letter),
  }))
}
