import { describe, expect, it } from 'vitest'
import { keyLabelScale, keyLabelSize } from './keyLabel'

describe('keyLabelScale', () => {
  it('las respuestas cortas se ven grandes y con el mismo tamaño máximo', () => {
    expect(keyLabelScale('qa')).toBe(keyLabelScale('api'))
    expect(keyLabelScale('qa')).toBeGreaterThan(keyLabelScale('terminal'))
  })

  it('cuanto más larga es la palabra, más pequeña la letra, para que quepa en una línea', () => {
    expect(keyLabelScale('javascript')).toBeLessThan(keyLabelScale('docker'))
    expect(keyLabelScale('wordpress')).toBeLessThan(keyLabelScale('kanban'))
    expect(keyLabelScale('javascript')).toBeGreaterThanOrEqual(0.12)
  })

  it('las palabras muy largas se parten en dos líneas en vez de quedarse diminutas', () => {
    expect(keyLabelScale('vulnerabilidad')).toBeGreaterThan(0.12)
  })

  it('las respuestas de varias palabras se reparten en líneas sin salirse de la tecla', () => {
    const scale = keyLabelScale('fuerza bruta')
    expect(scale).toBeGreaterThan(keyLabelScale('fuerzabruta'))
    expect(scale * 1.1 * 2).toBeLessThanOrEqual(0.8)
  })

  it('una respuesta vacía no rompe el cálculo', () => {
    expect(keyLabelScale('  ')).toBeGreaterThan(0)
  })
})

describe('keyLabelSize', () => {
  it('da el tamaño en proporción a la tecla y nunca por debajo de lo legible', () => {
    expect(keyLabelSize('qa')).toBe('max(0.5rem, calc(var(--key) * 0.220))')
  })
})

describe('keyLabelScale con medida real', () => {
  it('usa la anchura que mide el navegador cuando la tiene', () => {
    const wide = (text) => text.length * 0.7
    const narrow = (text) => text.length * 0.4
    expect(keyLabelScale('terminal', wide)).toBeLessThan(keyLabelScale('terminal', narrow))
  })
})
