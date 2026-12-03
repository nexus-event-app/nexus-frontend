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
