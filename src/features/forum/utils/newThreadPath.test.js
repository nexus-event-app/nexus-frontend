import { describe, expect, it } from 'vitest'
import { newThreadPath } from './newThreadPath'

describe('newThreadPath', () => {
  it('abre el formulario con el tema elegido', () => {
    expect(newThreadPath('PROYECTOS')).toBe('/foro/nueva?categoria=proyectos')
    expect(newThreadPath('AYUDA_TECNICA')).toBe('/foro/nueva?categoria=ayuda-tecnica')
  })

  it('sin tema abre el formulario vacío', () => {
    expect(newThreadPath('')).toBe('/foro/nueva')
    expect(newThreadPath('INVENTADO')).toBe('/foro/nueva')
  })
})
