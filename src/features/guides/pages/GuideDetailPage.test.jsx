import { screen, within } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { guidesService } from '../services/guidesService'
import GuideDetailPage from './GuideDetailPage'

vi.mock('../services/guidesService', () => ({
  guidesService: {
    get: vi.fn(() =>
      Promise.resolve({
        id: 1,
        slug: 'que-hacer-despues-de-un-bootcamp',
        title: 'Qué hacer después de un bootcamp',
        description: 'Pasos claros para seguir.',
        content:
          'Intro.\n\n## 1. Haz balance\n\nTexto con [eventos](/eventos).\n\n## 2. Programa\n\n- Uno\n\n## 3. Portfolio\n\nFin.',
        publishedAt: '2026-11-24T10:00:00',
        updatedAt: '2026-11-24T10:00:00',
      }),
    ),
  },
}))

const page = (
  <Routes>
    <Route path="/guias/:slug" element={<GuideDetailPage />} />
  </Routes>
)

describe('GuideDetailPage', () => {
  it('enseña la guía con su índice, enlaces a la web e invita a unirse a quien no tiene cuenta', async () => {
    renderWithProviders(page, { route: '/guias/que-hacer-despues-de-un-bootcamp' })
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Qué hacer después de un bootcamp' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: '1. Haz balance' })).toHaveAttribute('id', '1-haz-balance')
    const toc = screen.getByRole('navigation', { name: 'En esta píldora' })
    expect(toc.querySelector('a[href="#1-haz-balance"]')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'eventos' })).toHaveAttribute('href', '/eventos')
    expect(screen.getByRole('link', { name: /Únete a la comunidad/ })).toHaveAttribute('href', '/registro')
    expect(screen.getAllByRole('button', { name: 'Compartir' })).toHaveLength(2)
    expect(screen.queryByText('Creada por')).not.toBeInTheDocument()
  })

  it('debajo de una píldora de la comunidad dice quién la ha creado y lleva a su perfil', async () => {
    const guide = await guidesService.get()
    guidesService.get.mockResolvedValueOnce({ ...guide, author: { id: 12, name: 'Marta Ruiz' } })
    renderWithProviders(page, { route: '/guias/que-hacer-despues-de-un-bootcamp' })
    const article = await screen.findByRole('article', { name: 'Qué hacer después de un bootcamp' })
    const author = within(article).getByRole('link', { name: /Creada por\s*Marta Ruiz/ })
    expect(author).toHaveAttribute('href', '/perfil/12-marta-ruiz')
    expect(author).toHaveAttribute('rel', 'author')
    const data = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) =>
      JSON.parse(script.textContent),
    )
    expect(data.find((item) => item['@type'] === 'Article').author).toEqual({
      '@type': 'Person',
      name: 'Marta Ruiz',
      url: expect.stringMatching(/\/perfil\/12-marta-ruiz$/),
    })
  })

  it('con cuenta, invita a seguir en el foro', async () => {
    renderWithProviders(page, {
      route: '/guias/que-hacer-despues-de-un-bootcamp',
      auth: { user: { id: 7, name: 'Lucía' } },
    })
    expect(await screen.findByRole('link', { name: /Ir al foro/ })).toHaveAttribute('href', '/foro')
  })
})
