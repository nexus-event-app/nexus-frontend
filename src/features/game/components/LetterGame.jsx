import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import Icon from '@/shared/components/Icon'
import { LogoMark } from '@/shared/components/Logo'
import ShareButton from '@/shared/components/ShareButton'
import { countEvent } from '@/shared/analytics/pageViews'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { LEVEL_IDS, questionsFor } from '../data/levels'
import { useGameProgress } from '../hooks/useGameProgress'
import { useRulesRead } from '../hooks/useRulesRead'
import { useSpeech } from '../hooks/useSpeech'
import {
  COUNTDOWN_FROM,
  COUNTDOWN_STEP,
  HOURGLASS_SECONDS,
  MODES,
  SECONDS_PER_LETTER,
  currentIndex,
  formatPlayTime,
  gameReducer,
  isOpen,
  openIndexes,
  neededToPass,
  revealSteps,
  startGame,
  summarize,
  timeLeft,
  verdictOf,
} from '../utils/letterGame'
import {
  playAnswerSound,
  playCorrectSound,
  playCountdownSound,
  playLevelFailedSound,
  playLevelPassedSound,
  playSkipSound,
  playTimeoutSound,
  playWrongSound,
} from '../utils/sounds'
import Countdown from './Countdown'
import Hourglass from './Hourglass'
import GameRules from './GameRules'
import LevelBanner from './LevelBanner'
import LevelPath from './LevelPath'
import Stopwatch from './Stopwatch'
import Keyboard3D from './Keyboard3D'
import QuestionCard, { PRIMARY_BUTTON, SECONDARY_BUTTON } from './QuestionCard'

const TICK = 100
const FLIGHT_TIME = 700
const REVEAL_STEP = 420
const LAST_MINUTE = 60_000
const CELEBRATE_DELAY = 1200
function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

function firstOpenLevel(passed) {
  return LEVEL_IDS.find((id) => !passed.includes(id)) ?? LEVEL_IDS.at(-1)
}

function px(frame) {
  return Object.fromEntries(
    Object.entries(frame).map(([key, value]) => [
      key,
      typeof value === 'number' && key !== 'offset' ? `${value}px` : value,
    ]),
  )
}

function flightFrames(from, to) {
  const square = Math.min(from.height, 7.5 * 16)
  return [
    { left: from.left, top: from.top, width: from.width, height: from.height, transform: 'perspective(40rem)' },
    {
      offset: 0.3,
      left: from.left + from.width / 2 - square / 2,
      top: from.top + from.height / 2 - square / 2,
      width: square,
      height: square,
      transform: 'perspective(40rem) rotateX(-18deg) rotateY(24deg) translateZ(3rem)',
    },
    {
      left: to.left,
      top: to.top,
      width: to.width,
      height: to.height,
      transform: 'perspective(40rem) rotateX(36deg) rotateY(0) translateZ(0)',
    },
  ].map(px)
}

function Switch({ id, label, help, checked, onChange }) {
  return (
    <p className="flex items-center justify-between gap-4">
      <span>
        <span id={`${id}-label`} className="block font-semibold text-white">
          {label}
        </span>
        <span id={`${id}-help`} className="block text-sm text-brand-100">
          {help}
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-help`}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-full"
      >
        <span
          aria-hidden="true"
          className={cx('h-7 w-12 rounded-full transition-colors', checked ? 'bg-amber-400' : 'bg-white/30')}
        />
        <span
          aria-hidden="true"
          className={cx(
            'absolute left-2 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </button>
    </p>
  )
}

function Pill({ tone, children }) {
  return (
    <li className="inline-flex min-h-[2.5rem] items-center gap-2 rounded-full border border-slate-200 bg-surface px-4 font-bold text-ink shadow-card">
      {children}
      <span aria-hidden="true" className={cx('order-first grid h-6 w-6 place-items-center rounded-full', tone)} />
    </li>
  )
}

export default function LetterGame() {
  const { t, lang } = useI18n()
  const { passed, markPassed } = useGameProgress()
  const speech = useSpeech(lang)
  const { speak, stop } = speech
  const [levelId, setLevelId] = useState(() => firstOpenLevel(passed))
  const [mode, setMode] = useState(MODES[0])
  const [voice, setVoice] = useState(false)
  const [sounds, setSounds] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [celebrating, setCelebrating] = useState(false)
  const { rulesRead, markRulesRead } = useRulesRead()
  const [rulesOpen, setRulesOpen] = useState(false)
  const showRules = !rulesRead || rulesOpen
  const rulesHeadingRef = useRef(null)
  const showRulesButtonRef = useRef(null)
  const [landed, setLanded] = useState({})
  const [flight, setFlight] = useState(null)
  const [revealed, setRevealed] = useState(0)
  const [reviewing, setReviewing] = useState(null)
  const [flipped, setFlipped] = useState(null)
  const lastCardRect = useRef(null)
  const [reducedMotion] = useState(prefersReducedMotion)
  const questions = useMemo(() => questionsFor(lang, levelId), [lang, levelId])
  const [game, dispatch] = useReducer(gameReducer, undefined, () => startGame([], MODES[0]))
  const cardRef = useRef(null)
  const boardRef = useRef(null)
  const flightRef = useRef(null)
  const keyElements = useRef(new Map())
  const shownRef = useRef(null)
  const countedRef = useRef(false)
  const reviewRef = useRef(null)

  const finished = playing && game.finished
  const index = currentIndex(game)
  const counting = playing && !finished && countdown !== null
  const choosing = playing && !finished && game.choosing
  const question = playing && !finished && !counting && !game.choosing ? questions[index] : null
  const entry = question ? game.entries[index] : null
  const hint = question ? t(`game.hint.${question.hint}`, { letter: question.letter }) : ''
  const totals = summarize(questions, game.entries)
  const needed = neededToPass(questions.length)
  const steps = useMemo(
    () => (finished ? revealSteps(questions, game.entries, game.order) : []),
    [finished, questions, game.entries, game.order],
  )
  const revealCount = reducedMotion ? steps.length : revealed
  const revealDone = finished && revealCount >= steps.length
  const revealedKeys = new Set(steps.slice(0, revealCount).flat())
  const passedLevel = revealDone && totals.correct >= needed
  const nextLevel = LEVEL_IDS[LEVEL_IDS.indexOf(levelId) + 1]

  const land = useCallback((position) => setLanded((current) => ({ ...current, [position]: Date.now() })), [])

  const keyRef = useCallback((letter, element) => {
    if (element) keyElements.current.set(letter, element)
    else keyElements.current.delete(letter)
  }, [])

  useEffect(() => {
    if (!playing || finished || counting || choosing || speech.speaking) return undefined
    let last = Date.now()
    const timer = setInterval(() => {
      const now = Date.now()
      dispatch({ type: 'tick', elapsed: now - last })
      last = now
    }, TICK)
    return () => clearInterval(timer)
  }, [playing, finished, counting, choosing, speech.speaking])

  useEffect(() => {
    if (!counting) return undefined
    const timer = setTimeout(() => setCountdown((step) => (step > 0 ? step - 1 : null)), COUNTDOWN_STEP)
    return () => clearTimeout(timer)
  }, [counting, countdown])

  useEffect(() => {
    if (counting && sounds) playCountdownSound(countdown)
  }, [counting, countdown, sounds])

  useLayoutEffect(() => {
    if (!playing) return
    const { index: previous, turn } = shownRef.current ?? {}
    if (turn === game.turn) return
    shownRef.current = { index: game.finished || game.choosing ? null : currentIndex(game), turn: game.turn }
    if (previous === undefined || previous === null) return
    if (sounds) {
      const { status, remaining } = game.entries[previous]
      if (status === 'answered') playAnswerSound()
      else if (remaining === 0) playTimeoutSound()
      else playSkipSound()
    }
    const target = keyElements.current.get(questions[previous]?.letter)
    const from = cardRef.current?.getBoundingClientRect() ?? lastCardRect.current
    const to = target?.getBoundingClientRect()
    const canFly = from && to && typeof target.animate === 'function' && !prefersReducedMotion()
    if (!canFly) {
      land(previous)
      return
    }
    const sent = game.entries[previous]
    setFlight((current) => {
      if (current) land(current.index)
      return { index: previous, text: sent.status === 'answered' ? sent.answer : '', from, to, turn: game.turn }
    })
  }, [game, playing, questions, land, sounds])

  useLayoutEffect(() => {
    if (cardRef.current) lastCardRect.current = cardRef.current.getBoundingClientRect()
  })

  useLayoutEffect(() => {
    const element = flightRef.current
    if (!flight || !element) return undefined
    const animation = element.animate(flightFrames(flight.from, flight.to), {
      duration: FLIGHT_TIME,
      easing: 'cubic-bezier(0.55, 0, 0.25, 1)',
      fill: 'forwards',
    })
    animation.onfinish = () => {
      land(flight.index)
      setFlight(null)
    }
    return () => {
      animation.onfinish = null
      animation.cancel()
    }
  }, [flight, land])

  useEffect(() => {
    if (!question) return
    if (voice) speak({ src: question.audio, text: `${hint}. ${question.text}` })
  }, [game.turn, question, hint, voice, speak])

  useEffect(() => {
    if (!choosing) return
    const [first] = openIndexes(game)
    keyElements.current.get(questions[first]?.letter)?.querySelector('button')?.focus({ preventScroll: true })
  }, [choosing, game, questions])

  useEffect(() => {
    if (!finished) return undefined
    stop()
    if (reducedMotion) return undefined
    const timer = setInterval(() => {
      setRevealed((count) => {
        if (count + 1 >= steps.length) clearInterval(timer)
        return Math.min(steps.length, count + 1)
      })
    }, REVEAL_STEP)
    return () => clearInterval(timer)
  }, [finished, steps.length, stop, reducedMotion])

  useEffect(() => {
    if (!finished || !sounds || reducedMotion || revealed === 0) return
    const [position, ...others] = steps[revealed - 1] ?? []
    if (position === undefined || others.length > 0) return
    const verdict = verdictOf(questions[position], game.entries[position])
    if (verdict === 'correct') playCorrectSound()
    if (verdict === 'wrong') playWrongSound()
  }, [finished, sounds, reducedMotion, revealed, steps, questions, game.entries])

  useEffect(() => {
    if (!reviewing) return
    reviewRef.current?.scrollIntoView?.({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [reviewing])

  useEffect(() => {
    if (!revealDone || countedRef.current) return
    countedRef.current = true
    if (passedLevel) markPassed(levelId)
    countEvent(`c-de-commit-${passedLevel ? 'supera' : 'no-supera'}-${levelId}-${mode}`)
  }, [revealDone, passedLevel, levelId, mode, markPassed])

  useEffect(() => {
    if (!revealDone) return undefined
    const timer = setTimeout(() => setCelebrating(true), reducedMotion ? 0 : CELEBRATE_DELAY)
    return () => clearTimeout(timer)
  }, [revealDone, reducedMotion])

  useEffect(() => {
    if (!celebrating || !sounds) return
    if (passedLevel) playLevelPassedSound()
    else playLevelFailedSound()
  }, [celebrating, sounds, passedLevel])

  const start = (nextLevelId = levelId) => {
    const nextQuestions = questionsFor(lang, nextLevelId)
    countedRef.current = false
    shownRef.current = null
    countEvent(`c-de-commit-empieza-${nextLevelId}-${mode}`)
    speech.unlock()
    setLevelId(nextLevelId)
    setLanded({})
    setFlight(null)
    setRevealed(0)
    setReviewing(null)
    setFlipped(null)
    setCountdown(COUNTDOWN_FROM)
    setCelebrating(false)
    dispatch({ type: 'start', questions: nextQuestions, mode })
    setPlaying(true)
    const reduce = prefersReducedMotion()
    requestAnimationFrame(() =>
      boardRef.current?.scrollIntoView?.({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }),
    )
  }

  const pickKey = (letter) => {
    if (flipped !== letter) {
      setFlipped(letter)
      return
    }
    setFlipped(null)
    dispatch({ type: 'pick', index: questions.findIndex((item) => item.letter === letter) })
  }

  const finishGame = () => {
    stop()
    setCountdown(null)
    dispatch({ type: 'finish' })
  }

  const backToSetup = () => {
    stop()
    setReviewing(null)
    setFlight(null)
    setPlaying(false)
    setCelebrating(false)
    const reduce = prefersReducedMotion()
    requestAnimationFrame(() =>
      boardRef.current?.scrollIntoView?.({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }),
    )
  }

  const keys = questions.map((item, position) => {
    const itemEntry = game.entries[position]
    const verdict = verdictOf(item, itemEntry)
    const isRevealed = finished && revealedKeys.has(position)
    const hasLanded = Boolean(landed[position])
    let look = 'empty'
    let state = 'empty'
    if (isRevealed) {
      look = verdict
      state = verdict
    } else if (playing && itemEntry?.status === 'answered') {
      state = 'answered'
      if (hasLanded) look = 'answered'
    } else if (playing && itemEntry?.status === 'skipped' && hasLanded) {
      look = 'blank'
      state = 'blank'
    }
    return {
      letter: item.letter,
      look,
      state,
      answer: playing && itemEntry?.status === 'answered' && (hasLanded || isRevealed) ? itemEntry.answer : '',
      landing: hasLanded && flight === null && !finished && landed[position] === Math.max(...Object.values(landed)),
      revealing: isRevealed && !revealDone,
      reviewable: revealDone && verdict !== 'correct',
      pickable: choosing && isOpen(itemEntry),
      flipped: choosing && flipped === item.letter,
    }
  })

  const reviewLetters = keys.filter((item) => item.reviewable).map((item) => item.letter)
  const reviewIndex = questions.findIndex((item) => item.letter === reviewing)
  const reviewQuestion = reviewIndex === -1 ? null : questions[reviewIndex]
  const reviewEntry = reviewIndex === -1 ? null : game.entries[reviewIndex]
  const moveReview = (step) => {
    const position = reviewLetters.indexOf(reviewing)
    setReviewing(reviewLetters[(position + step + reviewLetters.length) % reviewLetters.length])
  }

  const levelLabel = t(`game.levels.${levelId}`)

  return (
    <section
      ref={boardRef}
      aria-labelledby="game-board"
      className={cx(
        'mx-auto mt-5 grid w-full max-w-6xl scroll-mt-24 grid-cols-[minmax(0,1fr)] justify-items-center gap-8',
        !playing && 'gap-4 lg:max-w-7xl lg:items-stretch',
        !playing && showRules && 'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]',
      )}
    >
      <h2 id="game-board" className="sr-only">
        {t('game.board', { level: levelLabel })}
      </h2>

      {!playing && (
        <>
          {showRules && (
            <GameRules
              onRead={() => {
                markRulesRead()
                setRulesOpen(false)
                requestAnimationFrame(() => showRulesButtonRef.current?.focus())
              }}
              headingRef={rulesHeadingRef}
              className="h-full w-full"
              rules={[
                t('game.rules.letters', { count: questions.length }),
                t('game.rules.answer'),
                t('game.rules.time', { seconds: SECONDS_PER_LETTER, warning: HOURGLASS_SECONDS }),
                t('game.rules.round'),
                t('game.rules.reveal'),
                t('game.rules.finish'),
                nextLevel
                  ? t('game.rules.pass', { needed, total: questions.length, level: t(`game.levels.${nextLevel}`) })
                  : t('game.rules.passLast', { needed, total: questions.length }),
              ]}
            />
          )}
          <form
            aria-labelledby="game-setup-title"
            onSubmit={(event) => {
              event.preventDefault()
              start()
            }}
            className={cx(
              'relative isolate flex w-full flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-brand-700 bg-gradient-to-b from-brand-900 to-[#0b0a24] pb-5 text-white shadow-[0_1rem_2.5rem_-1rem_rgba(30,27,75,0.7)] sm:pb-6 [&>*:not(header)]:mx-5 sm:[&>*:not(header)]:mx-6',
              !showRules && 'max-w-xl justify-self-center',
            )}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-44 w-44 rounded-full bg-brand-500/30 blur-3xl"
            />
            <header className="relative isolate flex flex-wrap items-center justify-between gap-3 overflow-hidden border-b border-white/10 bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-5 py-3.5 sm:px-6">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-12 -z-10 h-36 w-36 rounded-full bg-emerald-300/25 blur-2xl"
              />
              <h3 id="game-setup-title" className="text-xl font-bold tracking-tight">
                {t('game.rules.setup')}
              </h3>
              {!showRules && (
                <button
                  ref={showRulesButtonRef}
                  type="button"
                  onClick={() => {
                    setRulesOpen(true)
                    requestAnimationFrame(() => rulesHeadingRef.current?.focus())
                  }}
                  className="inline-flex min-h-[2.75rem] items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-bold text-white ring-1 ring-white/30 transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70"
                >
                  <Icon name="document" className="h-4 w-4" />
                  {t('game.rules.show')}
                </button>
              )}
            </header>
            <fieldset className="grid gap-3">
              <legend className="float-left mb-1 w-full text-xs font-bold uppercase tracking-[0.16em] text-brand-200">
                {t('game.rules.mode')}
              </legend>
              <ul className="grid grid-cols-2 gap-3">
                {MODES.map((item) => (
                  <li key={item}>
                    <label
                      className={cx(
                        'flex h-full cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border-2 p-3 transition-all sm:p-4 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-amber-300/60',
                        mode === item
                          ? 'border-amber-400 bg-white/10 shadow-[0_0_1.5rem_-0.25rem_rgba(251,191,36,0.55)]'
                          : 'border-white/15 hover:border-white/40',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="game-mode"
                          value={item}
                          checked={mode === item}
                          onChange={() => setMode(item)}
                          className="h-4 w-4 shrink-0 accent-amber-400"
                        />
                        <span className="font-bold">{t(`game.rules.modes.${item}`)}</span>
                      </span>
                      <span aria-hidden="true" className="flex gap-1 sm:gap-1.5">
                        {(item === 'keyboard' ? ['Q', 'W', 'E'] : ['A', 'B', 'C']).map((letter) => (
                          <span
                            key={letter}
                            className={cx(
                              'grid h-7 w-7 place-items-center rounded-lg font-mono text-sm font-bold min-[400px]:h-9 min-[400px]:w-9 min-[400px]:text-base',
                              mode === item
                                ? 'bg-amber-300 text-brand-950 shadow-[0_0.2rem_0_#b45309]'
                                : 'bg-white/90 text-brand-950 shadow-[0_0.2rem_0_#64748b]',
                            )}
                          >
                            {letter}
                          </span>
                        ))}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
            {speech.supported && (
              <Switch
                id="game-voice"
                label={t('game.rules.voiceLabel')}
                help={t('game.rules.voiceHelp')}
                checked={voice}
                onChange={setVoice}
              />
            )}
            <Switch
              id="game-sounds"
              label={t('game.rules.soundsLabel')}
              help={t('game.rules.soundsHelp')}
              checked={sounds}
              onChange={setSounds}
            />
            <menu className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <li>
                <ShareButton title={t('game.title')} text={t('game.share.invite')} />
              </li>
              <li className="max-sm:w-full">
                <button
                  type="submit"
                  className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 text-lg font-bold text-brand-950 shadow-[0_0.3rem_0_#b45309] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60 active:translate-y-[0.3rem] active:shadow-none"
                >
                  <Icon name="play" className="h-5 w-5" />
                  {t('game.rules.start')}
                </button>
              </li>
            </menu>
          </form>
          <LevelPath current={levelId} passed={passed} onSelect={setLevelId} className="col-span-full w-full" />
        </>
      )}

      {counting && <Countdown step={countdown} />}

      {question && (
        <article
          ref={cardRef}
          className="grid w-full max-w-2xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 sm:gap-x-6"
        >
          <QuestionCard
            key={game.turn}
            question={question}
            hint={hint}
            speech={speech}
            onAnswer={(text) => dispatch({ type: 'answer', text })}
            onSkip={() => dispatch({ type: 'skip' })}
          />
          <Hourglass
            remaining={entry.remaining}
            lastMinute={timeLeft(game) <= LAST_MINUTE}
            running={!speech.speaking}
          />
        </article>
      )}

      {finished && (
        <article aria-live="polite" className="grid w-full max-w-2xl justify-items-center gap-4 text-center">
          {revealDone && (
            <>
              <h3 className="sr-only">{passedLevel ? t('game.result.passed') : t('game.result.almost')}</h3>
              <menu className="flex flex-wrap justify-center gap-2">
                <li>
                  <button type="button" onClick={backToSetup} className={SECONDARY_BUTTON}>
                    <Icon name="arrow-left" className="h-4 w-4" />
                    {t('game.result.back')}
                  </button>
                </li>
                {passedLevel && nextLevel && (
                  <li>
                    <button type="button" onClick={() => start(nextLevel)} className={PRIMARY_BUTTON}>
                      {t('game.result.playNext', { level: t(`game.levels.${nextLevel}`) })}
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => start(levelId)}
                    className={passedLevel && nextLevel ? SECONDARY_BUTTON : PRIMARY_BUTTON}
                  >
                    {t('game.result.retry')}
                  </button>
                </li>
                <li>
                  <ShareButton
                    title={t('game.title')}
                    text={t('game.share.score', {
                      correct: totals.correct,
                      total: questions.length,
                      time: formatPlayTime(game.played),
                    })}
                  />
                </li>
              </menu>
              {reviewQuestion && (
                <aside
                  ref={reviewRef}
                  aria-label={t('game.review.letter', { letter: reviewQuestion.letter })}
                  className="grid w-full scroll-mt-40 animate-card-in gap-3 rounded-3xl border border-slate-200 bg-surface p-5 text-left shadow-pop"
                >
                  <header className="flex items-start justify-between gap-3">
                    <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-accent">
                      <span
                        aria-hidden="true"
                        className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-xl tracking-normal text-white"
                      >
                        {reviewQuestion.letter}
                      </span>
                      {t(`game.hint.${reviewQuestion.hint}`, { letter: reviewQuestion.letter })}
                    </p>
                    <button
                      type="button"
                      aria-label={t('game.review.close')}
                      onClick={() => setReviewing(null)}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
                    >
                      <Icon name="close" className="h-5 w-5" />
                    </button>
                  </header>
                  <p className="text-lg leading-snug text-ink">{reviewQuestion.text}</p>
                  <p className="text-ink-muted">
                    {reviewEntry?.status === 'answered' ? (
                      <>
                        {t('game.review.yours')} <s>{reviewEntry.answer}</s>
                      </>
                    ) : (
                      t('game.review.blank')
                    )}
                  </p>
                  <p className="text-lg text-ink">
                    {t('game.review.answer')}{' '}
                    <strong className="rounded-lg bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                      {reviewQuestion.solution}
                    </strong>
                  </p>
                  {reviewLetters.length > 1 && (
                    <menu className="flex justify-between gap-2">
                      <li>
                        <button type="button" onClick={() => moveReview(-1)} className={SECONDARY_BUTTON}>
                          <Icon name="arrow-left" className="h-4 w-4" />
                          {
                            reviewLetters[
                              (reviewLetters.indexOf(reviewing) - 1 + reviewLetters.length) % reviewLetters.length
                            ]
                          }
                        </button>
                      </li>
                      <li>
                        <button type="button" onClick={() => moveReview(1)} className={SECONDARY_BUTTON}>
                          {reviewLetters[(reviewLetters.indexOf(reviewing) + 1) % reviewLetters.length]}
                          <Icon name="arrow-right" className="h-4 w-4" />
                        </button>
                      </li>
                    </menu>
                  )}
                </aside>
              )}
              <Stopwatch played={game.played} />
              <ul className="flex flex-wrap justify-center gap-2">
                <Pill tone="bg-emerald-700">{t('game.correctCount', { count: totals.correct })}</Pill>
                <Pill tone="bg-orange-700">{t('game.wrongCount', { count: totals.wrong })}</Pill>
                <li className="inline-flex min-h-[2.5rem] items-center gap-2 rounded-full border border-slate-200 bg-surface pl-1.5 pr-4 font-bold text-ink shadow-card">
                  <LogoMark className="h-7 w-7" />
                  {t('game.blankCount', { count: totals.blank })}
                </li>
              </ul>
              <p className="text-ink-muted">
                {passedLevel
                  ? nextLevel
                    ? t('game.result.unlocked', { level: t(`game.levels.${nextLevel}`) })
                    : t('game.result.allDone')
                  : t('game.result.needed', { needed })}
              </p>
              {!reviewQuestion && reviewLetters.length > 0 && (
                <p className="flex items-center gap-2 rounded-xl border border-amber-400 bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-950 shadow-[0_0.2rem_0_#d97706] sm:whitespace-nowrap dark:border-amber-300 dark:bg-amber-300 dark:text-amber-950">
                  <Icon name="eye" className="h-5 w-5 shrink-0" />
                  {t('game.review.hint')}
                </p>
              )}
            </>
          )}
        </article>
      )}

      <Keyboard3D
        keys={keys}
        reviewing={reviewing}
        onReview={setReviewing}
        onPick={pickKey}
        keyRef={keyRef}
        overlay={
          revealDone &&
          celebrating && (
            <LevelBanner passed={passedLevel}>
              {t(passedLevel ? 'game.banner.passed' : 'game.banner.failed')}
            </LevelBanner>
          )
        }
        className="col-span-full w-full"
      />

      {playing && !finished && (
        <button
          type="button"
          onClick={finishGame}
          className="inline-flex min-h-[2.75rem] items-center gap-1.5 rounded-full border-2 border-slate-200 bg-surface px-4 text-sm font-bold text-ink transition-colors hover:border-red-300 hover:text-red-700 dark:border-slate-600 dark:hover:border-red-400 dark:hover:text-red-300"
        >
          <Icon name="close" className="h-4 w-4" />
          {t('game.endGame')}
        </button>
      )}

      {flight && (
        <span
          ref={flightRef}
          aria-hidden="true"
          className={cx(
            'pointer-events-none fixed left-0 top-0 z-50 grid place-items-center overflow-hidden rounded-2xl p-2 text-center font-bold shadow-pop',
            flight.text ? 'border-2 border-accent-line bg-surface text-ink' : 'bg-transparent',
          )}
        >
          {flight.text ? (
            <span className="line-clamp-2 break-all">{flight.text}</span>
          ) : (
            <LogoMark className="h-full w-full" />
          )}
        </span>
      )}
    </section>
  )
}
