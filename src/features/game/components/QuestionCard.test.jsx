import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import QuestionCard from './QuestionCard'

const QUESTION = { letter: 'A', hint: 'starts', text: 'Interfaz para que dos programas se comuniquen', audio: '/a.mp3' }

function renderCard() {
  const speech = { supported: true, speaking: true, speak: vi.fn(), stop: vi.fn() }
  const onAnswer = vi.fn()
  const onSkip = vi.fn()
  renderWithProviders(
    <QuestionCard question={QUESTION} hint="Con la A" speech={speech} onAnswer={onAnswer} onSkip={onSkip} />,
  )
  return { speech, onAnswer, onSkip }
}

describe('QuestionCard', () => {
  it('«Siguiente» calla la voz antes de pasar de letra', async () => {
    const user = userEvent.setup()
    const { speech, onSkip } = renderCard()
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(speech.stop).toHaveBeenCalledTimes(1)
    expect(onSkip).toHaveBeenCalledTimes(1)
  })

  it('«Responder» calla la voz y envía la respuesta, pero sin respuesta no hace nada', async () => {
    const user = userEvent.setup()
    const { speech, onAnswer } = renderCard()
    await user.click(screen.getByRole('button', { name: 'Responder' }))
    expect(speech.stop).not.toHaveBeenCalled()
    expect(onAnswer).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'API')
    await user.click(screen.getByRole('button', { name: 'Responder' }))
    expect(speech.stop).toHaveBeenCalledTimes(1)
    expect(onAnswer).toHaveBeenCalledWith('API')
  })
})
