import { GAME_NAME } from '@/shared/config/gameName'
import { existsSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  CORRECT_SOUND,
  WRONG_SOUND,
  playAnswerSound,
  playCorrectSound,
  playCountdownSound,
  playLevelFailedSound,
  playLevelPassedSound,
  playSkipSound,
  playTimeoutSound,
  unlockSounds,
} from './sounds'

function fakeAudioContext() {
  const started = []
  const node = () => ({ connect: (next) => next ?? node(), gain: { value: 1 } })
  class FakeAudioContext {
    state = 'suspended'
    currentTime = 0
    sampleRate = 44100
    destination = {}
    resume = vi.fn(() => {
      this.state = 'running'
      return Promise.resolve()
    })
    createBuffer = (channels, length) => ({ length })
    createGain = node
    decodeAudioData = vi.fn(() => Promise.resolve({ length: 1000, decoded: true }))
    createBufferSource = () => {
      const source = { ...node(), buffer: null }
      source.start = () => started.push(source.buffer)
      return source
    }
  }
  return { FakeAudioContext, started }
}

describe(`sonidos de ${GAME_NAME.es}`, () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('tiene los archivos de acierto y fallo', () => {
    expect(existsSync(`public${CORRECT_SOUND}`)).toBe(true)
    expect(existsSync(`public${WRONG_SOUND}`)).toBe(true)
  })

  it('los sonidos de la partida no fallan en un navegador sin audio', () => {
    expect(() => unlockSounds()).not.toThrow()
    expect(() => playCorrectSound()).not.toThrow()
    expect(() => playAnswerSound()).not.toThrow()
    expect(() => playSkipSound()).not.toThrow()
    expect(() => playTimeoutSound()).not.toThrow()
    expect(() => playCountdownSound(3)).not.toThrow()
    expect(() => playCountdownSound(0)).not.toThrow()
    expect(() => playLevelPassedSound()).not.toThrow()
    expect(() => playLevelFailedSound()).not.toThrow()
  })

  it('al empezar despierta el audio del móvil y deja listos los sonidos de acierto y fallo', async () => {
    const { FakeAudioContext, started } = fakeAudioContext()
    const fetchFile = vi.fn(() => Promise.resolve({ arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }))
    const audioSession = { type: 'auto' }
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('fetch', fetchFile)
    vi.stubGlobal('navigator', { ...navigator, audioSession })

    unlockSounds()
    expect(audioSession.type).toBe('playback')
    expect(started).toEqual([{ length: 1 }])
    expect(fetchFile).toHaveBeenCalledWith(CORRECT_SOUND)
    expect(fetchFile).toHaveBeenCalledWith(WRONG_SOUND)

    playCorrectSound()
    playCorrectSound()
    await vi.waitFor(() => expect(started).toHaveLength(3))
    expect(started.slice(1)).toEqual([
      { length: 1000, decoded: true },
      { length: 1000, decoded: true },
    ])
    expect(fetchFile).toHaveBeenCalledTimes(2)
  })
})
