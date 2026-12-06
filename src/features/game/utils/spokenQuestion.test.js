import { describe, expect, it } from 'vitest'
import { spokenQuestion } from './spokenQuestion'

describe('spokenQuestion', () => {
  it('nombra la Y y la W en castellano para que la voz no las lea como «i» o como otra palabra', () => {
    expect(spokenQuestion('es', { letter: 'Y', hint: 'contains', text: 'Formato de configuración.' })).toBe(
      'Lleva la i griega. Formato de configuración.',
    )
    expect(spokenQuestion('es', { letter: 'W', hint: 'starts', text: 'Servidor web.' })).toBe(
      'Con la uve doble. Servidor web.',
    )
  })

  it('deja el resto de letras e idiomas como están y lee los huecos como una pausa', () => {
    expect(spokenQuestion('es', { letter: 'A', hint: 'starts', text: 'El ____ de datos.' })).toBe(
      'Con la A. El … de datos.',
    )
    expect(spokenQuestion('en', { letter: 'Y', hint: 'starts', text: 'Config format.' })).toBe('With Y. Config format.')
  })
})
