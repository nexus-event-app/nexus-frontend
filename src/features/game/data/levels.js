import { aiQuestions } from './themes/ai'
import { backendQuestions } from './themes/backend'
import { cyberQuestions } from './themes/cyber'
import { dataQuestions } from './themes/data'
import { frontendQuestions } from './themes/frontend'
import { generalQuestions } from './themes/general'

export const THEME_CATALOG = [
  { id: 'general', levels: ['basics', 'junior', 'pro'] },
  { id: 'cyber', levels: ['cyber-basics', 'cyber-junior', 'cyber-pro'] },
  { id: 'frontend', levels: ['frontend-basics', 'frontend-junior', 'frontend-pro'] },
  { id: 'backend', levels: ['backend-basics', 'backend-junior', 'backend-pro'] },
  { id: 'ai', levels: ['ai-basics', 'ai-junior', 'ai-pro'] },
  { id: 'data', levels: ['data-basics', 'data-junior', 'data-pro'] },
]

export const PUBLISHED_THEME_IDS = ['general', 'cyber', 'frontend', 'backend', 'ai', 'data']

export const THEMES = THEME_CATALOG.filter((theme) => PUBLISHED_THEME_IDS.includes(theme.id))

export const ALL_LEVEL_IDS = THEME_CATALOG.flatMap((theme) => theme.levels)

export function levelsOf(themeId) {
  return (THEME_CATALOG.find((theme) => theme.id === themeId) ?? THEME_CATALOG[0]).levels
}

function themeOf(levelId) {
  return (THEME_CATALOG.find((theme) => theme.levels.includes(levelId)) ?? THEME_CATALOG[0]).id
}

export function firstOpenLevel(passed, themeId = 'general') {
  return levelsOf(themeId).find((id) => !passed.includes(id))
}

const QUESTION_SETS = [
  generalQuestions,
  cyberQuestions,
  frontendQuestions,
  backendQuestions,
  aiQuestions,
  dataQuestions,
]
const BY_LANGUAGE = Object.fromEntries(
  ['es', 'ca', 'en'].map((lang) => [lang, Object.assign({}, ...QUESTION_SETS.map((set) => set[lang]))]),
)

const LETTER_FILE_NAMES = { Ñ: 'enye' }

export function audioPath(lang, levelId, letter) {
  return `/audio/c-de-commit/${lang}/${levelId}-${LETTER_FILE_NAMES[letter] ?? letter.toLowerCase()}.mp3`
}

export function questionLanguage(lang) {
  return BY_LANGUAGE[lang] ? lang : 'es'
}

export function questionsFor(lang, levelId) {
  const language = questionLanguage(lang)
  return BY_LANGUAGE[language][levelId].map(([letter, hint, text]) => ({
    letter,
    hint,
    text,
    audio: audioPath(language, levelId, letter),
  }))
}

export function badgeTier(levelId) {
  const [, junior, pro] = levelsOf(themeOf(levelId))
  if (levelId === pro) return 'gold'
  if (levelId === junior) return 'silver'
  return null
}

export function achievementBadges(achievements = []) {
  return THEMES.flatMap((theme) => {
    const best = [...theme.levels].reverse().find((levelId) => badgeTier(levelId) && achievements.includes(levelId))
    return best ? [{ themeId: theme.id, levelId: best, tier: badgeTier(best) }] : []
  })
}
