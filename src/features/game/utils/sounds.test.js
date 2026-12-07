import { GAME_NAME } from '@/shared/config/gameName'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  CORRECT_SOUND,
  WRONG_SOUND,
  playAnswerSound,
  playCountdownSound,
  playLevelFailedSound,
  playLevelPassedSound,
  playSkipSound,
  playTimeoutSound,
} from './sounds'

describe(`sonidos de ${GAME_NAME.es}`, () => {
  it('tiene los archivos de acierto y fallo', () => {
    expect(existsSync(`public${CORRECT_SOUND}`)).toBe(true)
    expect(existsSync(`public${WRONG_SOUND}`)).toBe(true)
  })
  it('los sonidos de la partida no fallan en un navegador sin audio', () => {
    expect(() => playAnswerSound()).not.toThrow()
    expect(() => playSkipSound()).not.toThrow()
    expect(() => playTimeoutSound()).not.toThrow()
    expect(() => playCountdownSound(3)).not.toThrow()
    expect(() => playCountdownSound(0)).not.toThrow()
    expect(() => playLevelPassedSound()).not.toThrow()
    expect(() => playLevelFailedSound()).not.toThrow()
  })
})
