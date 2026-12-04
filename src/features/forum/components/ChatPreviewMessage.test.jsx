import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import ChatPreviewMessage from './ChatPreviewMessage'

const MESSAGE = {
  kind: 'COMMENT',
  id: 9,
  discussionId: 21,
  discussionSlug: 'que-api-usais',
  title: null,
  content: 'Es el StrictMode de React: en producción solo se ejecuta una vez.',
  category: 'AYUDA_TECNICA',
  authorId: 8,
  authorName: 'Alex',
  likesCount: 3,
  replyTo: { kind: 'COMMENT', id: 4, authorName: 'Sam', authorDeleted: false, excerpt: '¿Por qué mi useEffect…' },
  createdAt: '2026-12-04T10:20:00',
}

describe('ChatPreviewMessage', () => {
  it('enseña autor, tema, cita y me gusta, y lleva al mensaje dentro del foro', () => {
    renderWithProviders(<ChatPreviewMessage message={MESSAGE} />)
    const article = screen.getByRole('article')
    expect(article).toHaveTextContent('Alex')
    expect(article).toHaveTextContent('Ayuda técnica')
    expect(article).toHaveTextContent('En respuesta a Sam:')
    expect(article).toHaveTextContent('3me gusta')
    expect(screen.getByRole('link', { name: 'Responder a Alex en el foro' })).toHaveAttribute(
      'href',
      '/foro/21-que-api-usais#comentario-9',
    )
  })

  it('un mensaje antiguo con título enseña su título', () => {
    renderWithProviders(
      <ChatPreviewMessage message={{ ...MESSAGE, kind: 'DISCUSSION', replyTo: null, title: '¿Por dónde empiezo?' }} />,
    )
    expect(screen.getByRole('article')).toHaveTextContent('¿Por dónde empiezo?')
    expect(screen.getByRole('article')).not.toHaveTextContent('StrictMode')
  })
})
