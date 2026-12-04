import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { forumService } from '../services/forumService'
import ChannelChat from './ChannelChat'

vi.mock('../services/forumService', () => ({
  forumService: { channelMessages: vi.fn(), activity: vi.fn(), post: vi.fn() },
}))

const USER = { id: 8, name: 'Sam', role: 'USER', emailVerified: true }

const QUESTION = {
  kind: 'DISCUSSION',
  id: 21,
  discussionId: 21,
  discussionSlug: 'que-api-usais',
  title: null,
  content: '¿Qué API pública usáis para practicar?',
  category: 'AYUDA_TECNICA',
  authorId: 3,
  authorName: 'Noa',
  likesCount: 0,
  likedByCurrentUser: false,
  held: false,
  replyTo: null,
  createdAt: '2026-12-01T10:00:00',
}

function renderChat(auth) {
  return renderWithProviders(<ChannelChat category="AYUDA_TECNICA" rulesId="normas" />, { auth })
}

describe('ChannelChat', () => {
  afterEach(() => vi.clearAllMocks())

  it('sin cuenta se lee el chat pero no aparece la caja de escribir', async () => {
    forumService.channelMessages.mockResolvedValue({ messages: [QUESTION], hasMore: false })
    renderChat()
    const list = await screen.findByRole('list', { name: 'Mensajes de Ayuda técnica' })
    expect(within(list).getByText('¿Qué API pública usáis para practicar?')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByText(/Para escribir y dar me gusta, entra con tu cuenta/)).toBeInTheDocument()
  })

  it('con cuenta se responde debajo y el mensaje aparece en el chat', async () => {
    forumService.channelMessages.mockResolvedValue({ messages: [QUESTION], hasMore: false })
    forumService.post.mockImplementation(async (payload) => ({
      ...QUESTION,
      kind: 'COMMENT',
      id: 30,
      content: payload.content,
      authorId: USER.id,
      authorName: USER.name,
      replyTo: { kind: 'DISCUSSION', id: 21, authorName: 'Noa', authorDeleted: false, excerpt: QUESTION.content },
      createdAt: '2026-12-04T09:00:00',
    }))
    renderChat({ user: USER })
    await userEvent.click(await screen.findByRole('button', { name: 'Responder a Noa' }))
    await userEvent.type(screen.getByRole('textbox'), 'PokeAPI no pide clave.{Enter}')

    expect(forumService.post).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'AYUDA_TECNICA', replyToKind: 'DISCUSSION', replyToId: 21 }),
    )
    const reply = await screen.findByText('PokeAPI no pide clave.')
    expect(reply.closest('article')).toHaveTextContent('En respuesta a Noa:')
    expect(screen.queryByText(/Respondiendo a/)).not.toBeInTheDocument()
  })

  it('un canal vacío invita a escribir el primer mensaje', async () => {
    forumService.channelMessages.mockResolvedValue({ messages: [], hasMore: false })
    renderChat({ user: USER })
    expect(await screen.findByText('Aún no hay mensajes en Ayuda técnica')).toBeInTheDocument()
  })

  it('carga los mensajes anteriores cuando hay más', async () => {
    const older = { ...QUESTION, id: 5, discussionId: 5, content: 'Mensaje antiguo', createdAt: '2026-11-20T10:00:00' }
    forumService.channelMessages
      .mockResolvedValueOnce({ messages: [QUESTION], hasMore: true })
      .mockResolvedValueOnce({ messages: [older], hasMore: false })
    renderChat()
    await userEvent.click(await screen.findByRole('button', { name: 'Ver mensajes anteriores' }))
    expect(await screen.findByText('Mensaje antiguo')).toBeInTheDocument()
    expect(forumService.channelMessages).toHaveBeenLastCalledWith('AYUDA_TECNICA', { before: QUESTION.createdAt })
    expect(screen.queryByRole('button', { name: 'Ver mensajes anteriores' })).not.toBeInTheDocument()
  })

  it('pide confirmar el email antes de escribir', async () => {
    forumService.channelMessages.mockResolvedValue({ messages: [], hasMore: false })
    renderChat({ user: { ...USER, emailVerified: false } })
    expect(await screen.findByText(/Confirma tu email para escribir en el foro/)).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})
