export const CORRECT_SOUND = '/audio/c-de-commit/efectos/acierto.mp3'
export const WRONG_SOUND = '/audio/c-de-commit/efectos/fallo.mp3'

const players = new Map()

function play(src) {
  if (typeof window === 'undefined' || typeof window.Audio !== 'function') return
  let audio = players.get(src)
  if (!audio) {
    audio = new window.Audio(src)
    audio.volume = 0.7
    players.set(src, audio)
  }
  audio.currentTime = 0
  audio.play()?.catch(() => {})
}

export function playCorrectSound() {
  play(CORRECT_SOUND)
}

export function playWrongSound() {
  play(WRONG_SOUND)
}

let context = null

function audioContext() {
  const AudioContextClass = typeof window === 'undefined' ? null : (window.AudioContext ?? window.webkitAudioContext)
  if (!AudioContextClass) return null
  context ??= new AudioContextClass()
  return context
}

function tone(audio, { from, to, start, duration, type, peak }) {
  const oscillator = audio.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(from, start)
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration)
  const volume = audio.createGain()
  volume.gain.setValueAtTime(0.0001, start)
  volume.gain.exponentialRampToValueAtTime(peak, start + 0.012)
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start(start)
  oscillator.stop(start + duration)
}

function whoosh(audio, { start, duration, from, to, peak }) {
  const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * duration), audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) {
    samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length)
  }
  const source = audio.createBufferSource()
  source.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.2
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + duration)
  const volume = audio.createGain()
  volume.gain.setValueAtTime(0.0001, start)
  volume.gain.exponentialRampToValueAtTime(peak, start + 0.03)
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  source.connect(filter).connect(volume).connect(audio.destination)
  source.start(start)
  source.stop(start + duration)
}

function withAudio(play) {
  try {
    const audio = audioContext()
    if (!audio) return
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    play(audio, audio.currentTime)
  } catch {}
}

export function playAnswerSound() {
  withAudio((audio, now) => {
    tone(audio, { from: 660, to: 990, start: now, duration: 0.08, type: 'sine', peak: 0.09 })
    whoosh(audio, { start: now + 0.05, duration: 0.16, from: 700, to: 2800, peak: 0.08 })
  })
}

export function playSkipSound() {
  withAudio((audio, now) => {
    tone(audio, { from: 440, to: 300, start: now, duration: 0.1, type: 'triangle', peak: 0.08 })
    whoosh(audio, { start: now + 0.06, duration: 0.16, from: 1800, to: 500, peak: 0.06 })
  })
}

export function playTimeoutSound() {
  playSkipSound()
}

export function playCountdownSound(step) {
  withAudio((audio, now) => {
    const go = step === 0
    tone(audio, {
      from: go ? 1320 : 660,
      to: go ? 1320 : 660,
      start: now,
      duration: go ? 0.35 : 0.12,
      type: 'square',
      peak: go ? 0.035 : 0.03,
    })
  })
}
