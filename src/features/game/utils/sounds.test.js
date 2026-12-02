import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CORRECT_SOUND, WRONG_SOUND } from './sounds'

describe('sonidos del rosco', () => {
  it('tiene los archivos de acierto y fallo', () => {
    expect(existsSync(`public${CORRECT_SOUND}`)).toBe(true)
    expect(existsSync(`public${WRONG_SOUND}`)).toBe(true)
  })
})
