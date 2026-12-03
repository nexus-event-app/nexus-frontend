import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALL_LEVEL_IDS, PUBLISHED_THEME_IDS, THEME_CATALOG, questionsFor } from '../data/levels'
import { isCorrect, nextPending, neededToPass, normalizeAnswer } from './letterGame'

describe('La C de commit', () => {
  it('solo publica temas que existen en el catálogo y siempre el general', () => {
    expect(PUBLISHED_THEME_IDS).toContain('general')
    for (const id of PUBLISHED_THEME_IDS) expect(THEME_CATALOG.map((theme) => theme.id)).toContain(id)
  })

  it('acepta la respuesta sin importar mayúsculas, tildes ni espacios', () => {
    const question = { answers: ['contrasena', 'pullrequest'] }
    expect(normalizeAnswer('  Contraseña ')).toBe('contrasena')
    expect(isCorrect(question, 'CONTRASEÑA')).toBe(true)
    expect(isCorrect(question, 'Pull Request')).toBe(true)
    expect(isCorrect(question, 'clave')).toBe(false)
  })

  it('pide el 90 % de aciertos para pasar de nivel', () => {
    expect(neededToPass(27)).toBe(25)
    expect(neededToPass(26)).toBe(24)
  })

  it('salta a la siguiente letra pendiente y vuelve a empezar la C', () => {
    expect(nextPending(['correct', 'pending', 'wrong', 'pending'], 1)).toBe(3)
    expect(nextPending(['pending', 'correct', 'wrong', 'correct'], 3)).toBe(0)
    expect(nextPending(['correct', 'wrong'], 0)).toBe(-1)
  })

  it.each(['es', 'ca', 'en'])('en %s, cada respuesta empieza por su letra o la contiene', (lang) => {
    for (const levelId of ALL_LEVEL_IDS) {
      const questions = questionsFor(lang, levelId)
      expect(questions).toHaveLength(lang === 'es' ? 27 : 26)
      for (const question of questions) {
        const letter = normalizeAnswer(question.letter)
        for (const answer of question.answers) {
          expect(answer).toBe(normalizeAnswer(answer))
          if (question.hint === 'starts') expect(answer.startsWith(letter), `${lang} ${levelId} ${answer}`).toBe(true)
          else expect(answer.includes(letter), `${lang} ${levelId} ${answer}`).toBe(true)
        }
      }
    }
  })

  it.each(['es', 'ca', 'en'])('en %s, cada pregunta tiene su audio grabado', (lang) => {
    for (const levelId of ALL_LEVEL_IDS) {
      for (const question of questionsFor(lang, levelId)) {
        expect(existsSync(`public${question.audio}`), question.audio).toBe(true)
      }
    }
  })
})
