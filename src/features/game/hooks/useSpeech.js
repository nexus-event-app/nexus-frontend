import { useCallback, useEffect, useState } from 'react'

const VOICE_LANGUAGES = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB' }
const NATURAL_HINTS = ['natural', 'neural', 'online', 'premium', 'enhanced', 'mejorada', 'siri', 'google']

function synthesis() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
}

function voiceScore(voice, locale) {
  const name = voice.name.toLowerCase()
  const voiceLang = voice.lang.toLowerCase().replace('_', '-')
  const target = locale.toLowerCase()
  let score = 0
  if (voiceLang === target) score += 40
  else if (voiceLang.startsWith(target.slice(0, 2))) score += 20
  else return -1
  NATURAL_HINTS.forEach((hint, index) => {
    if (name.includes(hint)) score += 30 - index
  })
  if (!voice.localService) score += 5
  return score
}

export function pickVoice(voices, lang) {
  const locale = VOICE_LANGUAGES[lang] ?? VOICE_LANGUAGES.es
  let best = null
  let bestScore = -1
  for (const voice of voices) {
    const score = voiceScore(voice, locale)
    if (score > bestScore) {
      best = voice
      bestScore = score
    }
  }
  return best
}

export function useSpeech(lang) {
  const [speaking, setSpeaking] = useState(false)
  const [voices, setVoices] = useState(() => synthesis()?.getVoices() ?? [])
  const supported = Boolean(synthesis())

  useEffect(() => {
    const engine = synthesis()
    if (!engine) return undefined
    const update = () => setVoices(engine.getVoices())
    engine.addEventListener?.('voiceschanged', update)
    return () => engine.removeEventListener?.('voiceschanged', update)
  }, [])

  const stop = useCallback(() => {
    synthesis()?.cancel()
    setSpeaking(false)
  }, [])

  const speak = useCallback(
    (text) => {
      const engine = synthesis()
      if (!engine || !text) return
      engine.cancel()
      const utterance = new window.SpeechSynthesisUtterance(text)
      const voice = pickVoice(voices, lang)
      utterance.lang = voice?.lang ?? VOICE_LANGUAGES[lang] ?? VOICE_LANGUAGES.es
      if (voice) utterance.voice = voice
      utterance.rate = 1
      utterance.pitch = 1
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      setSpeaking(true)
      engine.speak(utterance)
    },
    [lang, voices],
  )

  useEffect(() => stop, [stop])

  return { supported, speaking, speak, stop }
}
