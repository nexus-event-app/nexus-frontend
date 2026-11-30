import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { guidesService } from '@/features/guides/services/guidesService'
import { renderWithProviders } from '@/test/render'
import HomeGuidesSection from './HomeGuidesSection'

vi.mock('@/features/guides/services/guidesService', () => ({
  guidesService: { list: vi.fn(), get: vi.fn() },
}))

const GUIDES = [
  {
    id: 1,
    slug: 'programar-con-ia',
    title: 'Programar con IA siendo principiante',
    description: 'Cómo programar con IA sin dejar de aprender.',
    category: 'HERRAMIENTAS',
    publishedAt: '2026-11-30T10:00:00Z',
  },
  { id: 2, slug: 'docker-para-principiantes', title: 'Docker para principiantes', category: 'HERRAMIENTAS' },
  {
    id: 3,
    slug: 'sindrome-del-impostor',
    title: 'El síndrome del impostor/a: por qué pasa',
    category: 'PRIMEROS_PASOS',
  },
  { id: 4, slug: 'git-y-github', title: 'Git y GitHub para principiantes', category: 'HERRAMIENTAS' },
  { id: 5, slug: 'tu-primer-meetup-tech', title: 'Tu primer meetup tech', category: 'COMUNIDAD' },
]

describe('HomeGuidesSection', () => {
  it('destaca la última píldora con sus palabras clave y enlaza las demás, los temas y el listado', async () => {
    guidesService.list.mockResolvedValue(GUIDES)
    guidesService.get.mockResolvedValue({ ...GUIDES[0], keywords: ['Vibe coding', 'Cursor'] })
    renderWithProviders(<HomeGuidesSection />)

    const section = await screen.findByRole('region', { name: 'Píldoras para tu día a día' })
    expect(within(section).getByRole('heading', { level: 3, name: GUIDES[0].title })).toBeInTheDocument()
    expect(within(section).getByRole('link', { name: GUIDES[0].title })).toHaveAttribute(
      'href',
      '/guias/programar-con-ia',
    )
    expect(await within(section).findByText('Vibe coding')).toBeInTheDocument()

    const more = within(section).getByRole('list', { name: 'Más píldoras' })
    expect(
      within(more)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['El síndrome del impostor/a', 'Docker para principiantes', 'Tu primer meetup tech'])
    expect(within(more).getByRole('link', { name: 'El síndrome del impostor/a' })).toHaveAttribute(
      'href',
      '/guias/sindrome-del-impostor',
    )

    const topics = within(section).getByRole('navigation', { name: 'Explora las píldoras por tema' })
    expect(within(topics).getByRole('link', { name: 'Empleo' })).toHaveAttribute('href', '/guias?categoria=empleo')
    expect(within(section).getByRole('link', { name: 'Ver todas las píldoras' })).toHaveAttribute('href', '/guias')
  })

  it('no se muestra si todavía no hay píldoras', async () => {
    guidesService.list.mockResolvedValue([])
    renderWithProviders(<HomeGuidesSection />)
    await Promise.resolve()
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })
})
