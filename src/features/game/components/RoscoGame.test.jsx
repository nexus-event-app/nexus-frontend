import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import RoscoGame from './RoscoGame'

describe('RoscoGame', () => {
  beforeEach(() => window.localStorage.clear())

  it('empieza en el nivel 1 con los niveles siguientes bloqueados', () => {
    renderWithProviders(<RoscoGame />)
    expect(screen.getByRole('button', { name: 'Nivel 1 · Primeros pasos' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Nivel 2 · Junior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Nivel 3 · Pro' })).toBeDisabled()
    expect(screen.getByText('Acierta 25 de 27 para desbloquear el siguiente nivel.')).toBeInTheDocument()
  })

  it('marca en verde el acierto, en rojo el fallo y deja pendiente la letra que pasas', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    await user.click(screen.getByRole('button', { name: 'Empezar el rosco' }))

    expect(screen.getByText('Empieza por A')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    const letters = screen.getByRole('list', { name: 'Letras del rosco' })
    expect(within(letters).getByText('A: acertada')).toBeInTheDocument()

    await user.type(await screen.findByLabelText('Tu respuesta para la letra B'), 'error{Enter}')
    expect(within(letters).getByText('B: fallada')).toBeInTheDocument()

    await screen.findByLabelText('Tu respuesta para la letra C')
    await user.click(screen.getByRole('button', { name: 'Pasar' }))
    expect(await screen.findByText('Empieza por D')).toBeInTheDocument()
    expect(within(letters).getByText('C: pendiente')).toBeInTheDocument()
    expect(screen.getByText('1 aciertos')).toBeInTheDocument()
    expect(screen.getByText('1 fallos')).toBeInTheDocument()
  })

  it('con el nivel 1 superado desbloquea el nivel 2', () => {
    window.localStorage.setItem('primercommit.rosco', JSON.stringify(['basics']))
    renderWithProviders(<RoscoGame />)
    expect(screen.getByRole('button', { name: 'Nivel 2 · Junior' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Nivel 3 · Pro' })).toBeDisabled()
  })
})
