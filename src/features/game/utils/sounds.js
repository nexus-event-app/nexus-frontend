let context = null

function audioContext() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContextClass) return null
  context ??= new AudioContextClass()
  if (context.state === 'suspended') context.resume().catch(() => {})
  return context
}

function tone(ctx, { frequency, endFrequency = frequency, start, duration, type = 'sine', volume = 0.18 }) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + start)
  oscillator.frequency.linearRampToValueAtTime(endFrequency, ctx.currentTime + start + duration)
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start)
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(ctx.currentTime + start)
  oscillator.stop(ctx.currentTime + start + duration + 0.02)
}

export function playCorrectSound() {
  const ctx = audioContext()
  if (!ctx) return
  tone(ctx, { frequency: 784, start: 0, duration: 0.12 })
  tone(ctx, { frequency: 1175, start: 0.1, duration: 0.22 })
}

export function playWrongSound() {
  const ctx = audioContext()
  if (!ctx) return
  tone(ctx, { frequency: 330, endFrequency: 220, start: 0, duration: 0.18, type: 'triangle', volume: 0.2 })
  tone(ctx, { frequency: 220, endFrequency: 165, start: 0.16, duration: 0.24, type: 'triangle', volume: 0.2 })
}
