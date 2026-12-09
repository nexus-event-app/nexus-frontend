import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GAME_SLUG } from '@/shared/config/gameName'
import { renderWithProviders } from '@/test/render'
import { countEvent } from '@/shared/analytics/pageViews'
import { questionsFor } from '../data/levels'
import { gameService } from '../services/gameService'
import { COUNTDOWN_FROM, COUNTDOWN_STEP, neededToPass } from '../utils/letterGame'
import {
  playAnswerSound,
  playCorrectSound,
  playCountdownSound,
  playLevelFailedSound,
  playLevelPassedSound,
  playSkipSound,
  playTimeoutSound,
  playWrongSound,
  unlockSounds,
} from '../utils/sounds'
import LetterGame from './LetterGame'

vi.mock('@/shared/analytics/pageViews', () => ({ countEvent: vi.fn() }))
vi.mock('../utils/sounds', () => ({
  playCorrectSound: vi.fn(),
  playAnswerSound: vi.fn(),
  playCountdownSound: vi.fn(),
  playLevelFailedSound: vi.fn(),
  playLevelPassedSound: vi.fn(),
  playSkipSound: vi.fn(),
  playTimeoutSound: vi.fn(),
  playWrongSound: vi.fn(),
  unlockSounds: vi.fn(),
}))

const SOLUTIONS = { A: 'API', B: 'bug', C: 'CSS' }

function gradeLikeServer(levelId, language, answers) {
  const letters = questionsFor(language, levelId).map(({ letter }) => {
    const solution = SOLUTIONS[letter] ?? 'algo'
    const answer = answers[letter]
    const verdict = !answer ? 'blank' : answer.toLowerCase() === solution.toLowerCase() ? 'correct' : 'wrong'
    return verdict === 'correct' ? { letter, verdict } : { letter, verdict, solution }
  })
  const correct = letters.filter((item) => item.verdict === 'correct').length
  const needed = neededToPass(letters.length)
  return Promise.resolve({
    correct,
    total: letters.length,
    needed,
    passed: correct >= needed,
    achievementSaved: false,
    letters,
  })
}

const keyboard = () => screen.getByRole('figure', { name: 'Teclado de respuestas' })

const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

async function waitCountdown(steps = COUNTDOWN_FROM + 1) {
  for (let step = 0; step < steps; step++) {
    await act(() => vi.advanceTimersByTimeAsync(COUNTDOWN_STEP))
  }
}

async function startPlaying(user) {
  await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
  await waitCountdown()
}

function reduceMotion() {
  const original = window.matchMedia
  window.matchMedia = (query) => ({ ...original(query), matches: query.includes('reduce') })
  return () => {
    window.matchMedia = original
  }
}

describe('LetterGame', () => {
  let restoreMotion

  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
    restoreMotion = reduceMotion()
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.spyOn(gameService, 'grade').mockImplementation(gradeLikeServer)
  })

  afterEach(() => {
    restoreMotion()
    vi.useRealTimers()
  })

  it('explica las normas antes de empezar y enseña los niveles y solo pide el modo, la voz y los sonidos', () => {
    renderWithProviders(<LetterGame />)
    expect(screen.getByRole('heading', { name: 'Normas del juego' })).toBeInTheDocument()
    expect(screen.queryByText(/Juegas el Nivel/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Compartir/ })).not.toBeInTheDocument()
    expect(screen.getByText(/11 segundos por letra/)).toBeInTheDocument()
    expect(screen.getByText('Acierta 25 de 27 para pasar al Nivel 2 · Junior.')).toBeInTheDocument()
    const legend = screen.getByRole('list', { name: 'Qué significa cada tecla' })
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Acierto', 'Error', 'Sin contestar'])
    expect(screen.getByRole('form', { name: 'Prepara tu partida' })).toBeInTheDocument()
    const levels = within(screen.getByRole('list', { name: 'Niveles del juego' })).getAllByRole('listitem')
    expect(within(levels[0]).getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(levels[0]).toHaveTextContent('Juegas aquí')
    expect(levels[2]).toHaveTextContent('Bloqueado')
    expect(screen.getByRole('radio', { name: 'De la A a la Z' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Teclado' })).not.toBeChecked()
    expect(within(keyboard()).getByText('A: sin responder')).toBeInTheDocument()
  })

  it('deja elegir la temática y cada una tiene sus niveles y sus preguntas', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    const themes = screen.getByRole('group', { name: 'Elige tu temática' })
    expect(
      within(themes)
        .getAllByRole('radio')
        .map((radio) => radio.labels[0].textContent),
    ).toEqual(['General', 'Ciberseguridad', 'Frontend', 'Backend', 'IA', 'Datos'])
    expect(within(screen.getByRole('list', { name: 'Niveles del juego' })).getAllByRole('listitem')).toHaveLength(3)

    await user.click(within(themes).getByRole('radio', { name: 'Ciberseguridad' }))
    const levels = within(screen.getByRole('list', { name: 'Niveles del juego' })).getAllByRole('listitem')
    expect(levels).toHaveLength(3)
    expect(levels[0]).toHaveTextContent('Nivel 1 · Primeros pasos')
    expect(levels[1]).toHaveTextContent('Nivel 2 · Junior')
    expect(levels[2]).toHaveTextContent('Bloqueado')
    expect(screen.getByText('Acierta 25 de 27 para pasar al Nivel 2 · Junior.')).toBeInTheDocument()

    await startPlaying(user)
    expect(screen.getByRole('heading', { name: /detecta y elimina el software malicioso/ })).toBeInTheDocument()
    expect(countEvent).toHaveBeenCalledWith(`${GAME_SLUG.es}-empieza-cyber-basics-alphabet`)
  })

  it('empieza con la temática que llega en el enlace si está publicada', () => {
    setup()
    const { unmount } = renderWithProviders(<LetterGame initialTheme="cyber" />)
    expect(screen.getByRole('radio', { name: 'Ciberseguridad' })).toBeChecked()
    expect(screen.getByText('Acierta 25 de 27 para pasar al Nivel 2 · Junior.')).toBeInTheDocument()
    unmount()

    renderWithProviders(<LetterGame initialTheme="inventada" />)
    expect(screen.getByRole('radio', { name: 'General' })).toBeChecked()
  })

  it('en fácil va de la A a la Z y cada respuesta o «Siguiente» cae en su tecla', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    await startPlaying(user)

    expect(screen.getByText('Con la A')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    expect(within(keyboard()).getByText('A: respondida')).toBeInTheDocument()
    expect(within(keyboard()).getByText('api')).toBeInTheDocument()

    expect(screen.getByLabelText('Tu respuesta para la letra B')).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(within(keyboard()).getByText('B: en blanco')).toBeInTheDocument()
    expect(screen.getByText('Con la C')).toBeInTheDocument()
    expect(countEvent).toHaveBeenCalledWith(`${GAME_SLUG.es}-empieza-basics-alphabet`)
  })

  it('en difícil sigue el orden del teclado', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    await user.click(screen.getByRole('radio', { name: 'Teclado' }))
    await startPlaying(user)
    expect(screen.getByText('Con la Q')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(screen.getByText('Con la W')).toBeInTheDocument()
  })

  it('pasa sola a la siguiente letra cuando se acaban sus 11 segundos', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    await startPlaying(user)
    await act(() => vi.advanceTimersByTimeAsync(10_000))
    expect(screen.getByText('Con la A')).toBeInTheDocument()
    await act(() => vi.advanceTimersByTimeAsync(1_500))
    expect(screen.getByText('Con la B')).toBeInTheDocument()
    expect(within(keyboard()).getByText('A: en blanco')).toBeInTheDocument()
  })

  it('al terminar destapa el teclado y enseña la pregunta y la respuesta de las teclas falladas o en blanco', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    await startPlaying(user)
    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    await user.type(screen.getByLabelText('Tu respuesta para la letra B'), 'error{Enter}')
    await user.click(screen.getByRole('button', { name: 'Terminar la partida' }))

    expect(await screen.findByRole('heading', { name: '¡Casi lo tienes!' })).toBeInTheDocument()
    expect(gameService.grade).toHaveBeenCalledWith('basics', 'es', { A: 'api', B: 'error' })
    expect(screen.getByText('1 acierto')).toBeInTheDocument()
    expect(screen.getByText('1 fallo')).toBeInTheDocument()
    expect(screen.getByText('25 en blanco')).toBeInTheDocument()
    expect(playLevelFailedSound).not.toHaveBeenCalled()
    await act(() => vi.advanceTimersByTimeAsync(0))
    expect(within(keyboard()).getByText('¡Vuelve a intentarlo!')).toBeInTheDocument()
    expect(playLevelFailedSound).toHaveBeenCalledTimes(1)
    expect(playLevelPassedSound).not.toHaveBeenCalled()
    const stopwatch = screen.getByRole('figure', { name: 'Tu tiempo' })
    expect(
      stopwatch.compareDocumentPosition(screen.getByText('1 acierto')) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      screen.getByText('1 acierto').compareDocumentPosition(keyboard()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(within(stopwatch).getByText(/^\d{2}:\d{2}\.\d$/)).toBeInTheDocument()
    expect(within(keyboard()).getByText('A: acertada')).toBeInTheDocument()
    expect(within(keyboard()).queryByRole('button', { name: /A: acertada/ })).not.toBeInTheDocument()

    await user.click(within(keyboard()).getByRole('button', { name: /B: fallada/ }))
    const review = screen.getByRole('complementary', { name: 'Ver la pregunta de la B' })
    expect(within(review).getByText('error')).toBeInTheDocument()
    expect(within(review).getByText('bug')).toBeInTheDocument()

    await user.click(within(review).getByRole('button', { name: 'C' }))
    const next = screen.getByRole('complementary', { name: 'Ver la pregunta de la C' })
    expect(within(next).getByText('La dejaste en blanco.')).toBeInTheDocument()
    expect(within(next).getByText('CSS')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Atrás' }))
    expect(screen.getByRole('form', { name: 'Prepara tu partida' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '¡Casi lo tienes!' })).not.toBeInTheDocument()
  })

  it('al pasar la última letra las teclas en blanco parpadean: un toque las gira y otro abre su pregunta', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    await startPlaying(user)
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    for (const letter of 'CDEFGHIJKLMNÑOPQRSTUVWXYZ') {
      await user.type(screen.getByLabelText(`Tu respuesta para la letra ${letter}`), 'algo{Enter}')
    }

    expect(screen.queryByLabelText(/Tu respuesta/)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
    const flipA = within(keyboard()).getByRole('button', { name: 'A: en blanco. Dar la vuelta' })
    expect(flipA).toHaveFocus()
    expect(within(keyboard()).getByRole('button', { name: 'B: en blanco. Dar la vuelta' })).toBeInTheDocument()

    await user.click(within(keyboard()).getByRole('button', { name: 'B: en blanco. Dar la vuelta' }))
    expect(screen.queryByText('Con la B')).not.toBeInTheDocument()
    await user.click(within(keyboard()).getByRole('button', { name: 'B: en blanco. Responder la B' }))
    expect(screen.getByText('Con la B')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Tu respuesta para la letra B'), 'bug{Enter}')
    expect(within(keyboard()).queryByRole('button', { name: /^B:/ })).not.toBeInTheDocument()
    expect(within(keyboard()).getByRole('button', { name: 'A: en blanco. Dar la vuelta' })).toBeInTheDocument()
  })

  it('al terminar destapa a la vez las teclas en blanco y luego, una a una, las respondidas con su sonido', async () => {
    restoreMotion()
    restoreMotion = () => {}
    const user = setup()
    renderWithProviders(<LetterGame />)
    await startPlaying(user)
    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    await user.type(screen.getByLabelText('Tu respuesta para la letra B'), 'error{Enter}')
    await user.click(screen.getByRole('button', { name: 'Terminar la partida' }))

    await act(() => vi.advanceTimersByTimeAsync(450))
    expect(within(keyboard()).getByText('C: en blanco')).toBeInTheDocument()
    expect(within(keyboard()).getByText('Z: en blanco')).toBeInTheDocument()
    expect(within(keyboard()).queryByText('A: acertada')).not.toBeInTheDocument()
    expect(playCorrectSound).not.toHaveBeenCalled()

    await act(() => vi.advanceTimersByTimeAsync(420))
    expect(within(keyboard()).getByText('A: acertada')).toBeInTheDocument()
    expect(within(keyboard()).queryByText('B: fallada')).not.toBeInTheDocument()
    expect(playCorrectSound).toHaveBeenCalledTimes(1)
    expect(playWrongSound).not.toHaveBeenCalled()

    await act(() => vi.advanceTimersByTimeAsync(420))
    expect(within(keyboard()).getByText(/B: fallada/)).toBeInTheDocument()
    expect(playWrongSound).toHaveBeenCalledTimes(1)
    expect(within(keyboard()).queryByText('¡Vuelve a intentarlo!')).not.toBeInTheDocument()
    expect(playLevelFailedSound).not.toHaveBeenCalled()

    await act(() => vi.advanceTimersByTimeAsync(1_200))
    expect(within(keyboard()).getByText('¡Vuelve a intentarlo!')).toBeInTheDocument()
    expect(playLevelFailedSound).toHaveBeenCalledTimes(1)
  })

  it('suena al enviar cada respuesta al teclado, y sin sonidos no suena nada', async () => {
    const user = setup()
    const { unmount } = renderWithProviders(<LetterGame />)
    expect(screen.getByRole('switch', { name: 'Sonidos' })).toBeChecked()
    await startPlaying(user)
    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(playAnswerSound).toHaveBeenCalledTimes(1)
    expect(playSkipSound).toHaveBeenCalledTimes(1)
    expect(unlockSounds).toHaveBeenCalledTimes(3)
    unmount()

    vi.clearAllMocks()
    restoreMotion()
    restoreMotion = () => {}
    const quiet = setup()
    renderWithProviders(<LetterGame />)
    await quiet.click(screen.getByRole('switch', { name: 'Sonidos' }))
    await startPlaying(quiet)
    await quiet.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    await quiet.type(screen.getByLabelText('Tu respuesta para la letra B'), 'error{Enter}')
    await quiet.click(screen.getByRole('button', { name: 'Terminar la partida' }))
    await act(() => vi.advanceTimersByTimeAsync(2_000))
    expect(within(keyboard()).getByText(/B: fallada/)).toBeInTheDocument()
    expect(playAnswerSound).not.toHaveBeenCalled()
    expect(playSkipSound).not.toHaveBeenCalled()
    expect(playCorrectSound).not.toHaveBeenCalled()
    expect(playWrongSound).not.toHaveBeenCalled()
    expect(playLevelFailedSound).not.toHaveBeenCalled()
    expect(unlockSounds).not.toHaveBeenCalled()
  })

  it('antes de la primera pregunta cuenta 3, 2, 1 con su sonido y el tiempo no corre', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    await user.click(screen.getByRole('button', { name: 'Empezar a jugar' }))
    const timer = screen.getByRole('timer')
    expect(timer).toHaveTextContent('3')
    expect(screen.queryByText('Con la A')).not.toBeInTheDocument()
    await waitCountdown(1)
    expect(timer).toHaveTextContent('2')
    await waitCountdown(2)
    expect(timer).toHaveTextContent('¡Ya!')
    expect(playCountdownSound.mock.calls.map(([step]) => step)).toEqual([3, 2, 1, 0])
    await waitCountdown(1)
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Tu respuesta para la letra A')).toHaveFocus()
    await act(() => vi.advanceTimersByTimeAsync(10_000))
    expect(screen.getByText('Con la A')).toBeInTheDocument()
  })

  it('suena distinto cuando se acaba el tiempo de una letra', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />)
    await startPlaying(user)
    await act(() => vi.advanceTimersByTimeAsync(11_500))
    expect(screen.getByText('Con la B')).toBeInTheDocument()
    expect(playTimeoutSound).toHaveBeenCalledTimes(1)
    expect(playSkipSound).not.toHaveBeenCalled()
  })

  it('con «Leído» las normas desaparecen, no vuelven a salir y se pueden abrir desde la partida', async () => {
    const user = setup()
    const { unmount } = renderWithProviders(<LetterGame />)
    await user.click(screen.getByRole('button', { name: 'Leído' }))
    expect(screen.queryByRole('heading', { name: 'Normas del juego' })).not.toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'Prepara tu partida' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Ver normas' })).toHaveFocus())
    unmount()

    renderWithProviders(<LetterGame />)
    expect(screen.queryByRole('heading', { name: 'Normas del juego' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ver normas' }))
    expect(screen.getByRole('heading', { name: 'Normas del juego' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ver normas' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Leído' }))
    expect(screen.queryByRole('heading', { name: 'Normas del juego' })).not.toBeInTheDocument()
  })

  it('al superar un nivel ofrece el siguiente y deja volver a jugar los superados', async () => {
    window.localStorage.setItem('primercommit.c-de-commit', JSON.stringify(['basics']))
    renderWithProviders(<LetterGame />)
    const levels = within(screen.getByRole('list', { name: 'Niveles del juego' })).getAllByRole('listitem')
    expect(levels[0]).toHaveTextContent('Superado')
    expect(within(levels[1]).getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(within(levels[2]).queryByRole('button')).not.toBeInTheDocument()

    await userEvent
      .setup({ advanceTimers: vi.advanceTimersByTime })
      .click(within(levels[0]).getByRole('button', { name: /Nivel 1 · Primeros pasos/ }))
    expect(within(levels[0]).getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(levels[0]).toHaveTextContent('Superado')
  })

  it('mientras el servidor corrige lo avisa y, si falla, deja volver a intentarlo sin perder la partida', async () => {
    let failGrading
    gameService.grade.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          failGrading = () => reject(new Error('sin conexión'))
        }),
    )
    const user = setup()
    renderWithProviders(<LetterGame />)
    await startPlaying(user)
    await user.type(screen.getByLabelText('Tu respuesta para la letra A'), 'api{Enter}')
    await user.click(screen.getByRole('button', { name: 'Terminar la partida' }))

    expect(screen.getByRole('status')).toHaveTextContent('Corrigiendo tus respuestas…')
    await act(async () => failGrading())
    expect(await screen.findByRole('alert')).toHaveTextContent('No hemos podido corregir la partida')
    expect(screen.queryByRole('heading', { name: '¡Casi lo tienes!' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Corregir otra vez' }))
    expect(await screen.findByRole('heading', { name: '¡Casi lo tienes!' })).toBeInTheDocument()
    expect(gameService.grade).toHaveBeenCalledTimes(2)
    expect(gameService.grade).toHaveBeenLastCalledWith('basics', 'es', { A: 'api' })
    expect(screen.getByText('1 acierto')).toBeInTheDocument()
  })

  async function passJunior(auth) {
    window.localStorage.setItem('primercommit.c-de-commit', JSON.stringify(['basics']))
    const user = setup()
    renderWithProviders(<LetterGame />, { auth })
    await startPlaying(user)
    for (const question of questionsFor('es', 'junior')) {
      await user.type(
        screen.getByLabelText(`Tu respuesta para la letra ${question.letter}`),
        `${SOLUTIONS[question.letter] ?? 'algo'}{Enter}`,
      )
    }
    expect(await screen.findByRole('heading', { name: '¡Nivel superado!' })).toBeInTheDocument()
  }

  it('al superar el Junior sin sesión invita a entrar para guardar la insignia de plata', async () => {
    await passJunior()
    expect(screen.getByText(/Has ganado la insignia de plata\. Inicia sesión/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toBeInTheDocument()
  })

  it('al superar el Junior con sesión dice que la insignia ya está en el perfil', async () => {
    await passJunior({ user: { id: 7, name: 'Ada Lovelace' } })
    expect(screen.getByText('Has ganado la insignia de plata y ya está guardada en tu perfil.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver mi perfil' })).toHaveAttribute('href', '/perfil/7-ada-lovelace')
  })

  it('el nivel de primeros pasos no da insignia', async () => {
    const user = setup()
    renderWithProviders(<LetterGame />, { auth: { user: { id: 7, name: 'Ada' } } })
    await startPlaying(user)
    for (const question of questionsFor('es', 'basics')) {
      await user.type(
        screen.getByLabelText(`Tu respuesta para la letra ${question.letter}`),
        `${SOLUTIONS[question.letter] ?? 'algo'}{Enter}`,
      )
    }
    expect(await screen.findByRole('heading', { name: '¡Nivel superado!' })).toBeInTheDocument()
    expect(screen.queryByText(/insignia/)).not.toBeInTheDocument()
  })
})
