import { useCallback, useEffect, useState } from 'react'

const VOICE_LANGUAGES = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB' }

function synthesis() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
}

export function useSpeech(lang) {
  const [speaking, setSpeaking] = useState(false)
  const supported = Boolean(synthesis())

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
      utterance.lang = VOICE_LANGUAGES[lang] ?? VOICE_LANGUAGES.es
      utterance.rate = 0.95
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      setSpeaking(true)
      engine.speak(utterance)
    },
    [lang],
  )

  useEffect(() => stop, [stop])

  return { supported, speaking, speak, stop }
}
