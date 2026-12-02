import { useCallback, useEffect, useRef, useState } from 'react'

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
  const audioRef = useRef(null)
  const supported = typeof window !== 'undefined' && ('Audio' in window || Boolean(synthesis()))

  useEffect(() => {
    const engine = synthesis()
    if (!engine) return undefined
    const update = () => setVoices(engine.getVoices())
    engine.addEventListener?.('voiceschanged', update)
    return () => engine.removeEventListener?.('voiceschanged', update)
  }, [])

  const stop = useCallback(() => {
    audioRef.current?.pause()
    audioRef.current = null
    synthesis()?.cancel()
    setSpeaking(false)
  }, [])

  const speakWithBrowser = useCallback(
    (text) => {
      const engine = synthesis()
      if (!engine || !text) {
        setSpeaking(false)
        return
      }
      const utterance = new window.SpeechSynthesisUtterance(text)
      const voice = pickVoice(voices, lang)
      utterance.lang = voice?.lang ?? VOICE_LANGUAGES[lang] ?? VOICE_LANGUAGES.es
      if (voice) utterance.voice = voice
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      engine.speak(utterance)
    },
    [lang, voices],
  )

  const speak = useCallback(
    ({ src, text }) => {
      stop()
      setSpeaking(true)
      if (!src || typeof window.Audio !== 'function') {
        speakWithBrowser(text)
        return
      }
      const audio = new window.Audio(src)
      audioRef.current = audio
      audio.onended = () => setSpeaking(false)
      audio.onerror = () => speakWithBrowser(text)
      audio.play()?.catch(() => setSpeaking(false))
    },
    [stop, speakWithBrowser],
  )

  useEffect(() => stop, [stop])

  return { supported, speaking, speak, stop }
}
