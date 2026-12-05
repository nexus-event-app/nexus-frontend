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

export function playMoveSound() {
  try {
    const audio = audioContext()
    if (!audio) return
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    const duration = 0.16
    const now = audio.currentTime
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
    filter.frequency.setValueAtTime(700, now)
    filter.frequency.exponentialRampToValueAtTime(2800, now + duration)
    const volume = audio.createGain()
    volume.gain.setValueAtTime(0.0001, now)
    volume.gain.exponentialRampToValueAtTime(0.12, now + 0.03)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    source.connect(filter).connect(volume).connect(audio.destination)
    source.start(now)
    source.stop(now + duration)
  } catch {}
}
