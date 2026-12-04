import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import ChatMessage from './ChatMessage'

const MESSAGE = {
  kind: 'COMMENT',
  id: 9,
  discussionId: 21,
  discussionSlug: 'hola-soy-noa',
  title: null,
  content: 'PokeAPI no pide clave.',
  category: 'AYUDA_TECNICA',
  authorId: 8,
  authorName: 'Sam',
  likesCount: 2,
  likedByCurrentUser: false,
  held: false,
  replyTo: { kind: 'DISCUSSION', id: 21, authorName: 'Noa', authorDeleted: false, excerpt: '¿Qué API usáis?' },
  createdAt: '2026-12-04T10:15:00',
}

function renderMessage(props) {
  const handlers = { onLike: vi.fn(), onReply: vi.fn(), onDelete: vi.fn() }
  renderWithProviders(<ChatMessage message={MESSAGE} {...handlers} {...props} />)
  return handlers
}

describe('ChatMessage', () => {
  it('cita el mensaje al que responde y enlaza a la conversación completa', () => {
    renderMessage()
    const article = screen.getByRole('article')
    expect(article).toHaveAttribute('id', 'mensaje-respuesta-9')
    expect(article).toHaveTextContent('En respuesta a Noa:')
    expect(article).toHaveTextContent('¿Qué API usáis?')
    expect(screen.getByRole('link', { name: /ver la conversación/ })).toHaveAttribute(
      'href',
      '/foro/21-hola-soy-noa#comentario-9',
    )
  })

  it('responder y dar me gusta avisan con el mensaje', async () => {
    const { onLike, onReply } = renderMessage()
    await userEvent.click(screen.getByRole('button', { name: 'Responder a Sam' }))
    expect(onReply).toHaveBeenCalledWith(MESSAGE)
    await userEvent.click(screen.getByRole('button', { name: /Me gusta este mensaje/ }))
    expect(onLike).toHaveBeenCalledWith(MESSAGE)
  })

  it('solo quien puede gestionarlo ve el botón de borrar', async () => {
    renderMessage()
    expect(screen.queryByRole('button', { name: /Borrar/ })).not.toBeInTheDocument()
  })

  it('con permiso se puede borrar', async () => {
    const { onDelete } = renderMessage({ canDelete: true })
    await userEvent.click(screen.getByRole('button', { name: 'Borrar mensaje de Sam' }))
    expect(onDelete).toHaveBeenCalledWith(MESSAGE)
  })

  it('un mensaje retenido no tiene acciones y avisa a su autora', () => {
    renderMessage({ message: { ...MESSAGE, held: true } })
    expect(screen.getByText('Pendiente de revisión')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Responder/ })).not.toBeInTheDocument()
  })

  it('los proyectos muestran sus enlaces de demo y código', () => {
    renderMessage({
      message: {
        ...MESSAGE,
        replyTo: null,
        demoUrl: 'https://recetas.example.com',
        repoUrl: 'https://github.com/ejemplo/recetas',
      },
    })
    expect(screen.getByRole('link', { name: /Demo/i })).toHaveAttribute('href', 'https://recetas.example.com')
    expect(screen.getByRole('link', { name: /Código/i })).toHaveAttribute('href', 'https://github.com/ejemplo/recetas')
  })
})
