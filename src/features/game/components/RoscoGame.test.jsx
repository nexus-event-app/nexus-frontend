import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { playCorrectSound, playWrongSound } from '../utils/sounds'
import { countEvent } from '@/shared/analytics/pageViews'
import RoscoGame from './RoscoGame'

vi.mock('../utils/sounds', () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }))
vi.mock('@/shared/analytics/pageViews', () => ({ countEvent: vi.fn() }))

describe('RoscoGame', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
  })

  it('empieza en el nivel 1 con los niveles siguientes bloqueados', () => {
    renderWithProviders(<RoscoGame />)
    expect(screen.getByRole('button', { name: /Nivel 1 · Primeros pasos/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Nivel 2 · Junior/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Nivel 3 · Pro/ })).toBeDisabled()
    expect(screen.getByText('Acierta 25 de 27 para desbloquear el siguiente nivel.')).toBeInTheDocument()
  })

  it('marca en verde el acierto, en rojo el fallo y deja pendiente la letra que pasas', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))

    expect(screen.getByText('Con la A')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    const letters = screen.getByRole('list', { name: 'Letras de la C' })
    expect(within(letters).getByText('A: acertada')).toBeInTheDocument()

    await user.type(await screen.findByLabelText('Tu respuesta para la letra B'), 'error{Enter}')
    expect(within(letters).getByText('B: fallada')).toBeInTheDocument()

    await screen.findByLabelText('Tu respuesta para la letra C')
    await user.click(screen.getByRole('button', { name: 'Saltar' }))
    expect(await screen.findByText('Con la D')).toBeInTheDocument()
    expect(within(letters).getByText('C: pendiente')).toBeInTheDocument()
    expect(screen.getByText('1 acierto')).toBeInTheDocument()
    expect(screen.getByText('1 fallo')).toBeInTheDocument()
  })

  it('«Terminar la partida» enseña el resultado y deja ver las respuestas sin contestar', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    await user.click(screen.getByRole('button', { name: /Terminar la partida/ }))
    expect(screen.getByText('¡Casi lo tienes!')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ver la respuesta de la letra A' }))
    expect(screen.getByText('Respuesta correcta:')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cambiar de nivel' }))
    expect(screen.getByRole('heading', { name: 'Prepara tu partida' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('suena al acertar y al fallar, y se puede silenciar', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    expect(screen.getByRole('switch', { name: 'Sonidos de acierto y fallo' })).toHaveAttribute('aria-checked', 'true')
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    await user.type(screen.getByRole('textbox'), 'api{Enter}')
    expect(playCorrectSound).toHaveBeenCalledTimes(1)
    expect(screen.getByText('¡Correcto!')).toBeInTheDocument()
    await user.type(await screen.findByLabelText('Tu respuesta para la letra B'), 'nada{Enter}')
    expect(playWrongSound).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /Terminar la partida/ }))
    await user.click(screen.getByRole('button', { name: 'Cambiar de nivel' }))
    await user.click(screen.getByRole('switch', { name: 'Sonidos de acierto y fallo' }))
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    await user.type(screen.getByRole('textbox'), 'api{Enter}')
    expect(playCorrectSound).toHaveBeenCalledTimes(1)
  })

  it('cuenta de forma anónima las partidas empezadas', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    expect(countEvent).toHaveBeenCalledWith('rosco-empieza-basics')
  })

  it('deja elegir el rosco de ciberseguridad y enseña las insignias', async () => {
    window.localStorage.setItem('primercommit.rosco', JSON.stringify(['basics']))
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    expect(screen.getByRole('heading', { name: 'Tus insignias' })).toBeInTheDocument()
    expect(screen.getByText('1 de 6 conseguidas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Ciberseguridad/ }))
    expect(screen.queryByRole('group', { name: 'Elige el nivel' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    expect(
      screen.getByText('Programa que detecta y elimina el software malicioso de tu ordenador.'),
    ).toBeInTheDocument()
    expect(countEvent).toHaveBeenCalledWith('rosco-empieza-cyber')
  })

  it('deja jugar el rosco de frontend', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    await user.click(screen.getByRole('button', { name: /Frontend/ }))
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    expect(
      screen.getByText(
        'Que una web la pueda usar todo el mundo, también con lector de pantalla o solo con el teclado.',
      ),
    ).toBeInTheDocument()
    expect(countEvent).toHaveBeenCalledWith('rosco-empieza-frontend')
  })

  it('deja jugar el rosco de backend', async () => {
    const user = userEvent.setup()
    renderWithProviders(<RoscoGame />)
    await user.click(screen.getByRole('button', { name: /Backend/ }))
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    expect(
      screen.getByText(/^Siglas del conjunto de reglas que permite que dos programas se comuniquen/),
    ).toBeInTheDocument()
    expect(countEvent).toHaveBeenCalledWith('rosco-empieza-backend')
  })

  it('con el nivel 1 superado desbloquea el nivel 2', () => {
    window.localStorage.setItem('primercommit.rosco', JSON.stringify(['basics']))
    renderWithProviders(<RoscoGame />)
    expect(screen.getByRole('button', { name: /Nivel 2 · Junior/ })).toBeEnabled()
    expect(screen.getByRole('button', { name: /Nivel 3 · Pro/ })).toBeDisabled()
  })
})

describe('RoscoGame al terminar', () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(() => vi.useRealTimers())

  it('deja tocar las letras falladas para ver la respuesta correcta', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWithProviders(<RoscoGame />)
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    for (let index = 0; index < 27; index++) {
      await user.type(screen.getByRole('textbox'), index === 1 ? 'bug{Enter}' : 'nada{Enter}')
      await act(() => vi.advanceTimersByTimeAsync(500))
    }
    expect(screen.getByText('¡Casi lo tienes!')).toBeInTheDocument()
    expect(screen.getByText('1 acierto')).toBeInTheDocument()
    expect(screen.getByText('26 fallos')).toBeInTheDocument()
    expect(screen.getByRole('complementary')).toHaveTextContent(
      '¿Quieres saber las respuestas?Pulsa en la C una letra naranja (fallada) o blanca (sin contestar) y abajo verás la respuesta correcta.',
    )
    await user.click(screen.getByRole('button', { name: 'Ver la respuesta de la letra Ñ' }))
    expect(screen.getByText('Clave secreta que protege una cuenta.')).toBeInTheDocument()
    expect(screen.getByText('contraseña')).toBeInTheDocument()
  })
})
