import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { forumService } from '@/features/forum/services/forumService'
import { renderWithProviders } from '@/test/render'
import ForumSection from './ForumSection'

vi.mock('@/features/forum/services/forumService', () => ({
  forumService: { latest: vi.fn(), activity: vi.fn() },
}))

const message = (id, content, category = 'PRESENTACIONES') => ({
  kind: 'DISCUSSION',
  id,
  discussionId: id,
  discussionSlug: `mensaje-${id}`,
  title: null,
  content,
  category,
  authorId: id,
  authorName: `Persona ${id}`,
  likesCount: 0,
  replyTo: null,
  createdAt: '2026-12-04T10:00:00',
})

describe('ForumSection', () => {
  afterEach(() => vi.clearAllMocks())

  it('enseña los temas y los últimos mensajes de cualquier tema, con un acceso para escribir', async () => {
    forumService.activity.mockResolvedValue({})
    forumService.latest.mockResolvedValue([message(1, 'Hola, soy nueva'), message(2, 'Mi web', 'PROYECTOS')])
    renderWithProviders(<ForumSection />)

    const channels = screen.getByRole('navigation', { name: 'Temas del foro' })
    expect(within(channels).getByRole('link', { name: /^Presentaciones/ })).toHaveAttribute('href', '/foro')
    expect(within(channels).getByRole('link', { name: /^Proyectos/ })).toHaveAttribute(
      'href',
      '/foro?categoria=proyectos',
    )
    const latest = screen.getByRole('region', { name: 'Últimos mensajes del foro' })
    expect(await within(latest).findByText('Hola, soy nueva')).toBeInTheDocument()
    expect(within(latest).getByText('Mi web')).toBeInTheDocument()
    expect(forumService.latest).toHaveBeenCalledWith(4, expect.anything())
    expect(within(latest).getByRole('link', { name: 'Escribir en el foro' })).toHaveAttribute('href', '/foro')
  })

  it('sin mensajes invita a escribir el primero', async () => {
    forumService.activity.mockResolvedValue({})
    forumService.latest.mockResolvedValue([])
    renderWithProviders(<ForumSection />)
    expect(await screen.findByText('El foro está esperando su primer mensaje')).toBeInTheDocument()
  })
})
