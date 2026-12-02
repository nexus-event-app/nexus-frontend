import { describe, expect, it } from 'vitest'
import { pickVoice } from './useSpeech'

const voice = (name, lang, localService = true) => ({ name, lang, localService })

describe('pickVoice', () => {
  it('elige la voz más natural del idioma de la página', () => {
    const voices = [
      voice('eSpeak Spanish', 'es'),
      voice('Google español', 'es-ES', false),
      voice('Microsoft Elvira Online (Natural) - Spanish (Spain)', 'es-ES', false),
      voice('Microsoft Libby Online (Natural) - English (United Kingdom)', 'en-GB', false),
    ]
    expect(pickVoice(voices, 'es').name).toContain('Elvira')
    expect(pickVoice(voices, 'en').name).toContain('Libby')
  })

  it('si no hay voz del idioma, no elige ninguna', () => {
    expect(pickVoice([voice('Samantha', 'en-US')], 'ca')).toBeNull()
  })
})
