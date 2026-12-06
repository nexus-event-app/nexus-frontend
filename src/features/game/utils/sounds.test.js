import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CORRECT_SOUND, WRONG_SOUND, playAnswerSound, playSkipSound } from './sounds'

describe('sonidos de La C de commit', () => {
  it('tiene los archivos de acierto y fallo', () => {
    expect(existsSync(`public${CORRECT_SOUND}`)).toBe(true)
    expect(existsSync(`public${WRONG_SOUND}`)).toBe(true)
  })
  it('los sonidos de responder y de «Siguiente» no fallan en un navegador sin audio', () => {
    expect(() => playAnswerSound()).not.toThrow()
    expect(() => playSkipSound()).not.toThrow()
  })
})
