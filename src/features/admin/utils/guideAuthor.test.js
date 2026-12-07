import { describe, expect, it } from 'vitest'
import { authorIdFrom } from './guideAuthor'

describe('authorIdFrom', () => {
  it('saca el número de la persona del enlace de su perfil, en cualquier idioma', () => {
    expect(authorIdFrom('https://primercommit.es/perfil/12-marta-ruiz')).toBe(12)
    expect(authorIdFrom('https://primercommit.es/ca/perfil/12-marta-ruiz')).toBe(12)
    expect(authorIdFrom('https://primercommit.es/en/profile/12-marta-ruiz?ref=foro')).toBe(12)
    expect(authorIdFrom('/perfil/12')).toBe(12)
    expect(authorIdFrom(' 12 ')).toBe(12)
  })

  it('sin nada no hay autoría y con un enlace que no es de un perfil no vale', () => {
    expect(authorIdFrom('   ')).toBeNull()
    expect(authorIdFrom('https://primercommit.es/guias/12-algo')).toBeUndefined()
    expect(authorIdFrom('Marta Ruiz')).toBeUndefined()
  })
})
