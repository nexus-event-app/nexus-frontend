import { describe, expect, it } from 'vitest'
import { achievementBadges, badgeTier, questionLanguage, questionsFor } from './levels'
import { GAME_NAME } from '@/shared/config/gameName'

describe(`niveles de ${GAME_NAME.es}`, () => {
  it('solo el Junior y el Pro de cada temática dan insignia: plata y oro', () => {
    expect(badgeTier('basics')).toBeNull()
    expect(badgeTier('junior')).toBe('silver')
    expect(badgeTier('pro')).toBe('gold')
    expect(badgeTier('cyber-basics')).toBeNull()
    expect(badgeTier('cyber-junior')).toBe('silver')
    expect(badgeTier('cyber-pro')).toBe('gold')
  })

  it('de los logros guardados saca la mejor insignia de cada temática publicada', () => {
    expect(achievementBadges(['junior', 'pro', 'cyber-junior', 'frontend-pro', 'ai-pro', 'inventado-pro'])).toEqual([
      { themeId: 'general', levelId: 'pro', tier: 'gold' },
      { themeId: 'cyber', levelId: 'cyber-junior', tier: 'silver' },
      { themeId: 'frontend', levelId: 'frontend-pro', tier: 'gold' },
    ])
    expect(achievementBadges()).toEqual([])
  })

  it('las preguntas no llevan las respuestas: las corrige el servidor', () => {
    for (const question of questionsFor('es', 'basics')) {
      expect(Object.keys(question).sort()).toEqual(['audio', 'hint', 'letter', 'text'])
    }
  })

  it('pregunta en castellano si el idioma no tiene preguntas propias', () => {
    expect(questionLanguage('ca')).toBe('ca')
    expect(questionLanguage('fr')).toBe('es')
  })
})
