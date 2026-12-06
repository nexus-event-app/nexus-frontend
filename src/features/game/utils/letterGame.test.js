import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ALL_LEVEL_IDS, PUBLISHED_THEME_IDS, THEME_CATALOG, firstOpenLevel, questionsFor } from '../data/levels'
import {
  KEYBOARD_LETTERS,
  GAME_TIME,
  LETTER_TIME,
  RETRY_TIME,
  boardKeys,
  currentIndex,
  formatPlayTime,
  gameReducer,
  isCorrect,
  neededToPass,
  normalizeAnswer,
  openIndexes,
  playOrder,
  startGame,
  revealSteps,
  summarize,
  timeLeft,
} from './letterGame'

const questions = questionsFor('es', 'basics')
const letterOf = (game) => questions[currentIndex(game)].letter

describe('La C de commit', () => {
  it('solo publica temas que existen en el catálogo y siempre el general', () => {
    expect(PUBLISHED_THEME_IDS).toContain('general')
    for (const id of PUBLISHED_THEME_IDS) expect(THEME_CATALOG.map((theme) => theme.id)).toContain(id)
  })

  it('acepta la respuesta sin importar mayúsculas, tildes ni espacios', () => {
    const question = { answers: ['contrasena', 'pullrequest'] }
    expect(normalizeAnswer('  Contraseña ')).toBe('contrasena')
    expect(isCorrect(question, 'CONTRASEÑA')).toBe(true)
    expect(isCorrect(question, 'Pull Request')).toBe(true)
    expect(isCorrect(question, 'clave')).toBe(false)
  })

  it('pide el 90 % de aciertos para pasar de nivel', () => {
    expect(neededToPass(27)).toBe(25)
  })

  it('cada letra del teclado tiene su pregunta, y la Ñ solo en castellano', () => {
    for (const lang of ['es', 'ca', 'en']) {
      const expected = KEYBOARD_LETTERS.filter((letter) => lang === 'es' || letter !== 'Ñ').sort()
      for (const level of ALL_LEVEL_IDS) {
        const letters = questionsFor(lang, level).map((question) => question.letter)
        expect([...letters].sort()).toEqual(expected)
      }
    }
  })

  it('ningún juego repite respuesta entre sus niveles', () => {
    for (const lang of ['es', 'ca', 'en']) {
      for (const theme of THEME_CATALOG) {
        const answers = theme.levels.flatMap((level) =>
          questionsFor(lang, level).flatMap((question) => question.answers),
        )
        const repeated = answers.filter((answer, index) => answers.indexOf(answer) !== index)
        expect(repeated, `${lang} ${theme.id}`).toEqual([])
      }
    }
  })

  it('las temáticas especializadas no repiten respuestas entre ellas', () => {
    const specialized = THEME_CATALOG.filter((theme) => theme.id !== 'general')
    for (const lang of ['es', 'ca', 'en']) {
      const owners = new Map()
      for (const theme of specialized) {
        for (const level of theme.levels) {
          for (const answer of questionsFor(lang, level).flatMap((question) => question.answers)) {
            const owner = owners.get(answer)
            expect(owner === undefined || owner === theme.id, `${lang} ${answer}: ${owner} y ${theme.id}`).toBe(true)
            owners.set(answer, theme.id)
          }
        }
      }
    }
  })

  it('cada respuesta empieza por su letra o la lleva dentro, como dice la pista', () => {
    for (const lang of ['es', 'ca', 'en']) {
      for (const level of ALL_LEVEL_IDS) {
        for (const question of questionsFor(lang, level)) {
          const letter = question.letter === 'Ñ' ? 'ñ' : question.letter.toLowerCase()
          const word = question.letter === 'Ñ' ? question.solution.toLowerCase() : question.answers[0]
          const fits = question.hint === 'starts' ? word.startsWith(letter) : word.includes(letter)
          expect(fits, `${lang} ${level} ${question.letter}: ${word}`).toBe(true)
        }
      }
    }
  })

  it('cada pregunta tiene su audio grabado', () => {
    for (const lang of ['es', 'ca', 'en']) {
      for (const level of ALL_LEVEL_IDS) {
        for (const question of questionsFor(lang, level)) {
          expect(existsSync(`public${question.audio}`), question.audio).toBe(true)
        }
      }
    }
  })

  it('el nivel fácil va de la A a la Z y el difícil sigue el teclado', () => {
    expect(
      playOrder(questions, 'alphabet')
        .map((index) => questions[index].letter)
        .join(''),
    ).toBe('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ')
    expect(
      playOrder(questions, 'keyboard')
        .map((index) => questions[index].letter)
        .join(''),
    ).toBe('QWERTYUIOPASDFGHJKLÑZXCVBNM')
  })

  it('responder y «Siguiente» pasan a la letra siguiente', () => {
    let game = startGame(questions, 'alphabet')
    game = gameReducer(game, { type: 'answer', text: ' API ' })
    expect(game.entries[0]).toMatchObject({ status: 'answered', answer: 'API' })
    expect(letterOf(game)).toBe('B')
    game = gameReducer(game, { type: 'answer', text: '   ' })
    expect(letterOf(game)).toBe('B')
    game = gameReducer(game, { type: 'skip' })
    expect(game.entries[1].status).toBe('skipped')
    expect(letterOf(game)).toBe('C')
  })

  it('al llegar a la Z deja elegir qué letra en blanco intentar, con el tiempo que le quedaba', () => {
    let game = startGame(questions, 'alphabet')
    game = gameReducer(game, { type: 'tick', elapsed: 2000 })
    game = gameReducer(game, { type: 'skip' })
    game = gameReducer(game, { type: 'skip' })
    while (letterOf(game) !== 'Z') game = gameReducer(game, { type: 'answer', text: 'algo' })
    game = gameReducer(game, { type: 'answer', text: 'algo' })
    expect(game).toMatchObject({ finished: false, choosing: true })
    expect(openIndexes(game)).toEqual([0, 1])
    expect(gameReducer(game, { type: 'skip' })).toBe(game)

    game = gameReducer(game, { type: 'pick', index: 1 })
    expect(game.choosing).toBe(false)
    expect(letterOf(game)).toBe('B')
    game = gameReducer(game, { type: 'answer', text: 'bug' })
    expect(game.choosing).toBe(true)

    game = gameReducer(game, { type: 'pick', index: 0 })
    expect(game.entries[0].remaining).toBe(GAME_TIME - 2000)
    game = gameReducer(game, { type: 'tick', elapsed: LETTER_TIME })
    expect(game.finished).toBe(false)
  })

  it('si se acaba el tiempo de una letra, al final se puede intentar otra vez con 8 segundos', () => {
    let game = startGame(questions, 'keyboard')
    expect(letterOf(game)).toBe('Q')
    game = gameReducer(game, { type: 'tick', elapsed: LETTER_TIME })
    expect(letterOf(game)).toBe('W')
    while (!game.choosing) game = gameReducer(game, { type: 'answer', text: 'algo' })
    const q = questions.findIndex((question) => question.letter === 'Q')
    expect(openIndexes(game)).toEqual([q])
    expect(game.entries[q].remaining).toBe(GAME_TIME - LETTER_TIME)

    game = gameReducer(game, { type: 'pick', index: q })
    game = gameReducer(game, { type: 'tick', elapsed: GAME_TIME - LETTER_TIME })
    expect(game.finished).toBe(true)
    expect(game.entries[q]).toMatchObject({ status: 'skipped', remaining: 0 })
  })

  it('una letra que se deja casi sin tiempo también tiene al menos 8 segundos al final', () => {
    let game = startGame(questions, 'alphabet')
    game = gameReducer(game, { type: 'tick', elapsed: LETTER_TIME - 1000 })
    game = gameReducer(game, { type: 'skip' })
    game = gameReducer(game, { type: 'skip' })
    while (!game.choosing) game = gameReducer(game, { type: 'answer', text: 'algo' })
    expect(game.entries[0].remaining).toBe(RETRY_TIME)
  })

  it('la última letra sin contestar de la primera ronda tiene hasta los 5 minutos y no corta la partida', () => {
    let game = startGame(questions, 'alphabet')
    game = gameReducer(game, { type: 'tick', elapsed: 4000 })
    while (letterOf(game) !== 'Z') game = gameReducer(game, { type: 'answer', text: 'algo' })
    const z = currentIndex(game)
    expect(game.entries[z].remaining).toBe(GAME_TIME - 4000)

    game = gameReducer(game, { type: 'tick', elapsed: LETTER_TIME })
    expect(game.finished).toBe(false)
    expect(letterOf(game)).toBe('Z')
    game = gameReducer(game, { type: 'tick', elapsed: GAME_TIME - 4000 - LETTER_TIME })
    expect(game.finished).toBe(true)
    expect(game.played).toBe(GAME_TIME)
  })

  it('si en la segunda ronda se agota una letra y queda otra, esa tiene hasta los 5 minutos', () => {
    let game = startGame(questions, 'alphabet')
    game = gameReducer(game, { type: 'skip' })
    game = gameReducer(game, { type: 'skip' })
    while (!game.choosing) game = gameReducer(game, { type: 'answer', text: 'algo' })
    expect(game.entries[0].remaining).toBe(LETTER_TIME)
    expect(game.entries[1].remaining).toBe(LETTER_TIME)

    game = gameReducer(game, { type: 'pick', index: 0 })
    game = gameReducer(game, { type: 'tick', elapsed: LETTER_TIME })
    expect(game).toMatchObject({ finished: false, choosing: true })
    expect(game.entries[1].remaining).toBe(GAME_TIME - LETTER_TIME)
  })

  it('a los 5 minutos la partida termina aunque a la letra le quedaran segundos', () => {
    let game = startGame(questions, 'alphabet')
    game = gameReducer(game, { type: 'skip' })
    game = { ...game, played: GAME_TIME - 2000 }
    game = gameReducer(game, { type: 'tick', elapsed: 1000 })
    expect(game).toMatchObject({ finished: false, played: GAME_TIME - 1000 })
    game = gameReducer(game, { type: 'tick', elapsed: 5000 })
    expect(game).toMatchObject({ finished: true, played: GAME_TIME })
  })

  it('con una sola letra pendiente se puede terminar la partida cuando se quiera', () => {
    let game = startGame(questions, 'keyboard')
    while (currentIndex(game) !== game.order.at(-1)) game = gameReducer(game, { type: 'answer', text: 'algo' })
    game = gameReducer(game, { type: 'tick', elapsed: 30_000 })
    expect(game.finished).toBe(false)
    game = gameReducer(game, { type: 'finish' })
    expect(game.finished).toBe(true)
  })

  it('al responder la última letra con tiempo extra la partida termina', () => {
    let game = startGame(questions, 'alphabet')
    while (letterOf(game) !== 'Z') game = gameReducer(game, { type: 'answer', text: 'algo' })
    game = gameReducer(game, { type: 'tick', elapsed: 60_000 })
    game = gameReducer(game, { type: 'answer', text: 'zip' })
    expect(game.finished).toBe(true)
  })

  it('cuenta aciertos, fallos y letras en blanco', () => {
    let game = startGame(questions, 'alphabet')
    game = gameReducer(game, { type: 'answer', text: 'api' })
    game = gameReducer(game, { type: 'answer', text: 'error' })
    game = gameReducer(game, { type: 'finish' })
    expect(game.finished).toBe(true)
    expect(summarize(questions, game.entries)).toEqual({ correct: 1, wrong: 1, blank: 25 })
  })
  it('al destapar junta todas las teclas en blanco en un paso y luego va una a una por las respondidas', () => {
    let game = startGame(questions, 'keyboard')
    game = gameReducer(game, { type: 'answer', text: 'algo' })
    game = gameReducer(game, { type: 'skip' })
    game = gameReducer(game, { type: 'answer', text: 'algo' })
    game = gameReducer(game, { type: 'finish' })
    const [blanks, ...answered] = revealSteps(questions, game.entries, game.order)
    expect(blanks).toHaveLength(25)
    expect(answered).toEqual([[game.order[0]], [game.order[2]]])
    expect(
      revealSteps(
        questions,
        game.entries.map(() => ({ status: 'answered', answer: 'x' })),
        game.order,
      ),
    ).toHaveLength(27)
  })

  it('cuenta el tiempo jugado y el que queda en toda la partida', () => {
    let game = startGame(questions, 'alphabet')
    expect(timeLeft(game)).toBe(27 * LETTER_TIME)
    game = gameReducer(game, { type: 'tick', elapsed: 2500 })
    game = gameReducer(game, { type: 'answer', text: 'api' })
    game = gameReducer(game, { type: 'tick', elapsed: LETTER_TIME + 3000 })
    expect(game.played).toBe(2500 + LETTER_TIME)
    expect(timeLeft(game)).toBe(25 * LETTER_TIME)
  })

  it('enseña el tiempo como un cronómetro digital', () => {
    expect(formatPlayTime(0)).toBe('00:00.0')
    expect(formatPlayTime(222_450)).toBe('03:42.4')
  })

  it('propone el primer nivel sin superar y ninguno cuando están todos superados', () => {
    expect(firstOpenLevel([])).toBe('basics')
    expect(firstOpenLevel(['basics'])).toBe('junior')
    expect(firstOpenLevel(['basics', 'junior', 'pro'])).toBeUndefined()
    expect(firstOpenLevel(['basics'], 'cyber')).toBe('cyber-basics')
    expect(firstOpenLevel(['cyber-basics'], 'cyber')).toBe('cyber-junior')
    expect(firstOpenLevel(['cyber-basics', 'cyber-junior'], 'cyber')).toBe('cyber-pro')
  })

  describe('estado de cada tecla del teclado', () => {
    const base = {
      questions: questions.slice(0, 3),
      entries: [
        { status: 'answered', answer: 'api', remaining: 0 },
        { status: 'skipped', answer: '', remaining: 4000 },
        { status: 'answered', answer: 'mal', remaining: 0 },
      ],
      playing: true,
      finished: false,
      choosing: false,
      revealed: new Set(),
      revealDone: false,
      landed: {},
      flying: false,
      flipped: null,
    }

    it('durante la partida esconde la respuesta hasta que la ficha aterriza en su tecla', () => {
      const [first, second] = boardKeys({ ...base, landed: { 0: 1, 1: 2 } })
      expect(first).toMatchObject({ look: 'answered', state: 'answered', answer: 'api', landing: false })
      expect(second).toMatchObject({ look: 'blank', state: 'blank', landing: true })
      expect(boardKeys(base)[0]).toMatchObject({ look: 'empty', state: 'answered', answer: '' })
    })

    it('en la segunda ronda deja elegir solo las teclas abiertas y voltea la elegida', () => {
      const keys = boardKeys({ ...base, choosing: true, flipped: questions[1].letter })
      expect(keys.map((key) => key.pickable)).toEqual([false, true, false])
      expect(keys[1].flipped).toBe(true)
    })

    it('al destapar muestra el resultado y deja revisar las que no se acertaron', () => {
      const keys = boardKeys({ ...base, finished: true, revealed: new Set([0, 1, 2]), revealDone: true })
      expect(keys.map((key) => key.look)).toEqual(['correct', 'blank', 'wrong'])
      expect(keys.map((key) => key.reviewable)).toEqual([false, true, true])
    })
  })
})
