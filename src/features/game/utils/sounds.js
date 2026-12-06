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

function whoosh(audio, { start, duration, from, to = from, peak, type = 'bandpass', q = 1.2, attack = 0.03 }) {
  const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * duration), audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) {
    samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length)
  }
  const source = audio.createBufferSource()
  source.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = type
  filter.Q.value = q
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + duration)
  const volume = audio.createGain()
  volume.gain.setValueAtTime(0.0001, start)
  volume.gain.exponentialRampToValueAtTime(peak, start + attack)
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
    whoosh(audio, { start: now, duration: 0.04, from: 3500, peak: 0.12, type: 'highpass', q: 0.7, attack: 0.002 })
    tone(audio, { from: 180, to: 90, start: now, duration: 0.06, type: 'sine', peak: 0.1 })
  })
}

export function playSkipSound() {
  withAudio((audio, now) => {
    whoosh(audio, { start: now, duration: 0.22, from: 2500, to: 600, peak: 0.08, q: 0.8, attack: 0.02 })
  })
}

export function playTimeoutSound() {
  withAudio((audio, now) => {
    const oscillator = audio.createOscillator()
    const wobble = audio.createOscillator()
    const wobbleDepth = audio.createGain()
    const volume = audio.createGain()
    oscillator.frequency.setValueAtTime(620, now)
    oscillator.frequency.exponentialRampToValueAtTime(140, now + 0.45)
    wobble.frequency.value = 18
    wobbleDepth.gain.value = 25
    wobble.connect(wobbleDepth).connect(oscillator.frequency)
    volume.gain.setValueAtTime(0.0001, now)
    volume.gain.exponentialRampToValueAtTime(0.08, now + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)
    oscillator.connect(volume).connect(audio.destination)
    oscillator.start(now)
    wobble.start(now)
    oscillator.stop(now + 0.47)
    wobble.stop(now + 0.47)
  })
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

export function playLevelPassedSound() {
  withAudio((audio, now) => {
    ;[392, 523, 659, 784, 1047, 1319].forEach((note, step) =>
      tone(audio, { from: note, to: note, start: now + step * 0.11, duration: 0.2, type: 'square', peak: 0.035 }),
    )
    ;[1047, 1319, 1568].forEach((note) =>
      tone(audio, { from: note, to: note, start: now + 0.72, duration: 1.1, type: 'square', peak: 0.025 }),
    )
    tone(audio, { from: 2093, to: 2093, start: now + 0.72, duration: 1.1, type: 'triangle', peak: 0.03 })
  })
}

export function playLevelFailedSound() {
  withAudio((audio, now) => {
    tone(audio, { from: 440, to: 440, start: now, duration: 0.3, type: 'triangle', peak: 0.08 })
    tone(audio, { from: 392, to: 392, start: now + 0.32, duration: 0.3, type: 'triangle', peak: 0.08 })
    const start = now + 0.66
    const oscillator = audio.createOscillator()
    const wobble = audio.createOscillator()
    const wobbleDepth = audio.createGain()
    const volume = audio.createGain()
    oscillator.frequency.setValueAtTime(520, start)
    oscillator.frequency.exponentialRampToValueAtTime(110, start + 1.4)
    wobble.frequency.value = 10
    wobbleDepth.gain.value = 18
    wobble.connect(wobbleDepth).connect(oscillator.frequency)
    volume.gain.setValueAtTime(0.0001, start)
    volume.gain.exponentialRampToValueAtTime(0.08, start + 0.05)
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 1.4)
    oscillator.connect(volume).connect(audio.destination)
    oscillator.start(start)
    wobble.start(start)
    oscillator.stop(start + 1.42)
    wobble.stop(start + 1.42)
  })
}
