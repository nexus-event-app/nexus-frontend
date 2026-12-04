import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import ChatComposer from './ChatComposer'

function renderComposer(props) {
  const onSend = vi.fn().mockResolvedValue()
  const onCancelReply = vi.fn()
  renderWithProviders(
    <ChatComposer
      category="GENERAL"
      channelName="General"
      replyTo={null}
      onSend={onSend}
      onCancelReply={onCancelReply}
      {...props}
    />,
  )
  return { onSend, onCancelReply }
}

describe('ChatComposer', () => {
  it('Intro envía el mensaje sin título y vacía la caja', async () => {
    const { onSend } = renderComposer()
    const box = screen.getByRole('textbox', { name: 'Escribe un mensaje en General' })
    await userEvent.type(box, 'Hola, soy nueva por aquí{Enter}')
    expect(onSend).toHaveBeenCalledWith({
      category: 'GENERAL',
      content: 'Hola, soy nueva por aquí',
      demoUrl: '',
      repoUrl: '',
      replyToKind: null,
      replyToId: null,
    })
    expect(box).toHaveValue('')
  })

  it('Mayúsculas + Intro salta de línea y no envía', async () => {
    const { onSend } = renderComposer()
    const box = screen.getByRole('textbox', { name: 'Escribe un mensaje en General' })
    await userEvent.type(box, 'Línea uno{Shift>}{Enter}{/Shift}Línea dos')
    expect(box).toHaveValue('Línea uno\nLínea dos')
    expect(onSend).not.toHaveBeenCalled()
  })

  it('un mensaje vacío no se envía y dice por qué', async () => {
    const { onSend } = renderComposer()
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
    expect(onSend).not.toHaveBeenCalled()
    expect(screen.getByText('Escribe algo antes de enviar.')).toBeInTheDocument()
  })

  it('al responder indica a quién y se puede cancelar', async () => {
    const replyTo = { kind: 'COMMENT', id: 4, authorId: 2, authorName: 'Sam' }
    const { onSend, onCancelReply } = renderComposer({ replyTo })
    expect(screen.getByText(/Respondiendo a/)).toHaveTextContent('Respondiendo a Sam')
    await userEvent.type(screen.getByRole('textbox'), '¡Gracias!{Enter}')
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ replyToKind: 'COMMENT', replyToId: 4 }))
    await userEvent.click(screen.getByRole('button', { name: 'Dejar de responder' }))
    expect(onCancelReply).toHaveBeenCalled()
  })

  it('solo los temas de proyectos permiten añadir enlaces', async () => {
    renderComposer()
    expect(screen.queryByRole('button', { name: /Añadir enlaces/ })).not.toBeInTheDocument()
  })

  it('en Proyectos se pueden enviar la demo y el código', async () => {
    const { onSend } = renderComposer({ category: 'PROYECTOS', channelName: 'Proyectos' })
    await userEvent.click(screen.getByRole('button', { name: /Añadir enlaces/ }))
    await userEvent.type(screen.getByRole('textbox', { name: /demo/i }), 'https://recetas.example.com')
    await userEvent.type(screen.getByRole('textbox', { name: /Escribe un mensaje/ }), 'Mi app de recetas{Enter}')
    expect(onSend).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'PROYECTOS', demoUrl: 'https://recetas.example.com', repoUrl: '' }),
    )
  })
})
