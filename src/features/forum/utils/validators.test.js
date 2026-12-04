import { describe, expect, it } from 'vitest'
import { validateChatMessage, validateComment, validateDiscussion } from './validators'

describe('validateDiscussion', () => {
  it('acepta una discusión completa', () => {
    expect(
      validateDiscussion({ title: '¿Por dónde empiezo?', content: 'Quiero aprender React.', category: 'HELP' }),
    ).toEqual({})
  })

  it('exige título, contenido y categoría con la longitud adecuada', () => {
    const errors = validateDiscussion({ title: 'Hola', content: 'corto', category: '' })
    expect(Object.keys(errors).sort()).toEqual(['category', 'content', 'title'])
  })

  it('no cuenta los espacios de los extremos', () => {
    expect(validateDiscussion({ title: '   abcd   ', content: 'x'.repeat(10), category: 'HELP' })).toHaveProperty(
      'title',
    )
  })
})

describe('validateDiscussion con enlaces de proyecto', () => {
  const base = { title: 'Mi primer proyecto', content: 'Lo terminé tras el bootcamp.' }

  it('en Proyectos y Portfolio los enlaces deben empezar por https://', () => {
    const errors = validateDiscussion({
      ...base,
      category: 'PROYECTOS',
      demoUrl: 'javascript:alert(1)',
      repoUrl: 'github.com/yo',
    })
    expect(Object.keys(errors).sort()).toEqual(['demoUrl', 'repoUrl'])
    expect(validateDiscussion({ ...base, category: 'PORTFOLIO', demoUrl: 'https://mi-web.dev', repoUrl: '' })).toEqual(
      {},
    )
  })

  it('en los demás temas no se miran los enlaces', () => {
    expect(validateDiscussion({ ...base, category: 'GENERAL', demoUrl: 'mal' })).toEqual({})
  })
})

describe('validateComment', () => {
  it('pide entre 3 y 5000 caracteres', () => {
    expect(validateComment({ content: 'ok' })).toHaveProperty('content')
    expect(validateComment({ content: 'Gracias' })).toEqual({})
    expect(validateComment({ content: 'x'.repeat(5001) })).toHaveProperty('content')
  })

  it('un mensaje del chat no puede ir vacío ni pasar de 5.000 caracteres', () => {
    expect(validateChatMessage({ content: '   ' }).content).toBe('Escribe algo antes de enviar.')
    expect(validateChatMessage({ content: 'a'.repeat(5001) }).content).toMatch(/5\.000/)
    expect(validateChatMessage({ content: 'Hola' })).toEqual({})
  })

  it('los enlaces del chat deben ser direcciones https', () => {
    expect(validateChatMessage({ content: 'Mi web', demoUrl: 'javascript:alert(1)' }).demoUrl).toBeDefined()
    expect(validateChatMessage({ content: 'Mi web', repoUrl: 'https://github.com/ana/web' })).toEqual({})
  })
})
