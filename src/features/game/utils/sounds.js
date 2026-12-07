export const CORRECT_SOUND = '/audio/c-de-commit/efectos/acierto.mp3'
export const WRONG_SOUND = '/audio/c-de-commit/efectos/fallo.mp3'

const FILE_VOLUME = 0.7

let context = null
const decodedFiles = new Map()

function audioContext() {
  const AudioContextClass = typeof window === 'undefined' ? null : (window.AudioContext ?? window.webkitAudioContext)
  if (!AudioContextClass) return null
  context ??= new AudioContextClass()
  return context
}

function decodeFile(audio, src) {
  if (!decodedFiles.has(src)) {
    const decoding = fetch(src)
      .then((response) => response.arrayBuffer())
      .then((data) => audio.decodeAudioData(data))
      .catch(() => {
        decodedFiles.delete(src)
        return null
      })
    decodedFiles.set(src, decoding)
  }
  return decodedFiles.get(src)
}

function withAudio(compose) {
  try {
    const audio = audioContext()
    if (!audio) return
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    compose(audio, audio.currentTime)
  } catch {}
}

function playFile(src) {
  withAudio((audio) => {
    decodeFile(audio, src).then((buffer) => {
      if (!buffer) return
      try {
        const source = audio.createBufferSource()
        source.buffer = buffer
        const volume = audio.createGain()
        volume.gain.value = FILE_VOLUME
        source.connect(volume).connect(audio.destination)
        source.start(audio.currentTime)
      } catch {}
    })
  })
}

export function unlockSounds() {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) navigator.audioSession.type = 'playback'
  } catch {}
  withAudio((audio, now) => {
    const silence = audio.createBufferSource()
    silence.buffer = audio.createBuffer(1, 1, audio.sampleRate)
    silence.connect(audio.destination)
    silence.start(now)
    decodeFile(audio, CORRECT_SOUND)
    decodeFile(audio, WRONG_SOUND)
  })
}

export function playCorrectSound() {
  playFile(CORRECT_SOUND)
}

export function playWrongSound() {
  playFile(WRONG_SOUND)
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

function deflate(audio, { start, from, to, duration, wobbleRate, wobbleDepth, attack }) {
  const oscillator = audio.createOscillator()
  const wobble = audio.createOscillator()
  const depth = audio.createGain()
  const volume = audio.createGain()
  oscillator.frequency.setValueAtTime(from, start)
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration)
  wobble.frequency.value = wobbleRate
  depth.gain.value = wobbleDepth
  wobble.connect(depth).connect(oscillator.frequency)
  volume.gain.setValueAtTime(0.0001, start)
  volume.gain.exponentialRampToValueAtTime(0.08, start + attack)
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start(start)
  wobble.start(start)
  oscillator.stop(start + duration + 0.02)
  wobble.stop(start + duration + 0.02)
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
    deflate(audio, { start: now, from: 620, to: 140, duration: 0.45, wobbleRate: 18, wobbleDepth: 25, attack: 0.02 })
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
    deflate(audio, {
      start: now + 0.66,
      from: 520,
      to: 110,
      duration: 1.4,
      wobbleRate: 10,
      wobbleDepth: 18,
      attack: 0.05,
    })
  })
}
