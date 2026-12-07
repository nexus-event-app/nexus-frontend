import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import Icon from '@/shared/components/Icon'
import { countEvent } from '@/shared/analytics/pageViews'
import { GAME_SLUG } from '@/shared/config/gameName'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { THEMES, badgeTier, firstOpenLevel, levelsOf, questionLanguage, questionsFor } from '../data/levels'
import { useGameProgress } from '../hooks/useGameProgress'
import { useRulesRead } from '../hooks/useRulesRead'
import { useSpeech } from '../hooks/useSpeech'
import { gameService } from '../services/gameService'
import {
  COUNTDOWN_FROM,
  COUNTDOWN_STEP,
  HOURGLASS_SECONDS,
  MODES,
  SECONDS_PER_LETTER,
  answersToGrade,
  boardKeys,
  currentIndex,
  gameReducer,
  neededToPass,
  openIndexes,
  revealSteps,
  startGame,
  summarize,
  timeLeft,
  verdictsFrom,
} from '../utils/letterGame'
import { prefersReducedMotion, scrollIntoViewGently } from '../utils/motion'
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
import Countdown from './Countdown'
import FlyingAnswer from './FlyingAnswer'
import GameResult from './GameResult'
import GameRules from './GameRules'
import GameSetup from './GameSetup'
import Hourglass from './Hourglass'
import Keyboard3D from './Keyboard3D'
import LevelBanner from './LevelBanner'
import LevelPath from './LevelPath'
import GradingStatus from './GradingStatus'
import QuestionCard from './QuestionCard'

const TICK = 100
const REVEAL_STEP = 420
const LAST_MINUTE = 60_000
const CELEBRATE_DELAY = 1200
const WAITING_GRADE = { status: 'waiting', result: null }

function spokenQuestion(hint, question) {
  return `${hint}. ${question.text}`
}

export default function LetterGame({ initialTheme }) {
  const { t, lang } = useI18n()
  const { passed, markPassed } = useGameProgress()
  const { rulesRead, markRulesRead } = useRulesRead()
  const speech = useSpeech(lang)
  const { speak, stop } = speech
  const startTheme = THEMES.find((theme) => theme.id === initialTheme) ?? THEMES[0]
  const [themeId, setThemeId] = useState(startTheme.id)
  const [levelId, setLevelId] = useState(() => firstOpenLevel(passed, startTheme.id) ?? startTheme.levels.at(-1))
  const [mode, setMode] = useState(MODES[0])
  const [voice, setVoice] = useState(false)
  const [sounds, setSounds] = useState(true)
  const [rulesOpen, setRulesOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [landed, setLanded] = useState({})
  const [flight, setFlight] = useState(null)
  const [revealed, setRevealed] = useState(0)
  const [celebrating, setCelebrating] = useState(false)
  const [reviewing, setReviewing] = useState(null)
  const [flipped, setFlipped] = useState(null)
  const [reducedMotion] = useState(prefersReducedMotion)
  const [grading, setGrading] = useState(WAITING_GRADE)
  const questions = useMemo(() => questionsFor(lang, levelId), [lang, levelId])
  const [game, dispatch] = useReducer(gameReducer, undefined, () => startGame([], MODES[0]))
  const boardRef = useRef(null)
  const cardRef = useRef(null)
  const lastCardRect = useRef(null)
  const keyElements = useRef(new Map())
  const shownRef = useRef(null)
  const countedRef = useRef(false)
  const rulesHeadingRef = useRef(null)
  const showRulesButtonRef = useRef(null)

  const showRules = !rulesRead || rulesOpen
  const finished = playing && game.finished
  const index = currentIndex(game)
  const counting = playing && !finished && countdown !== null
  const choosing = playing && !finished && game.choosing
  const question = playing && !finished && !counting && !game.choosing ? questions[index] : null
  const hint = question ? t(`game.hint.${question.hint}`, { letter: question.letter }) : ''
  const result = finished && grading.status === 'done' ? grading.result : null
  const graded = result !== null
  const verdicts = useMemo(() => verdictsFrom(questions, result?.letters), [questions, result])
  const solutions = useMemo(
    () => new Map((result?.letters ?? []).map((item) => [item.letter, item.solution])),
    [result],
  )
  const totals = summarize(verdicts)
  const needed = neededToPass(questions.length)
  const levels = levelsOf(themeId)
  const nextLevel = levels[levels.indexOf(levelId) + 1]
  const steps = useMemo(() => (graded ? revealSteps(verdicts, game.order) : []), [graded, verdicts, game.order])
  const revealCount = reducedMotion ? steps.length : revealed
  const revealDone = graded && revealCount >= steps.length
  const passedLevel = revealDone && result.passed

  const land = useCallback((position) => setLanded((current) => ({ ...current, [position]: Date.now() })), [])

  const finishFlight = useCallback(
    (position) => {
      land(position)
      setFlight(null)
    },
    [land],
  )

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
    const sent = game.entries[previous]
    if (sounds) {
      if (sent.status === 'answered') playAnswerSound()
      else if (sent.remaining === 0) playTimeoutSound()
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
    setFlight((current) => {
      if (current) land(current.index)
      return { index: previous, text: sent.status === 'answered' ? sent.answer : '', from, to, turn: game.turn }
    })
  }, [game, playing, questions, land, sounds])

  useLayoutEffect(() => {
    if (cardRef.current) lastCardRect.current = cardRef.current.getBoundingClientRect()
  })

  useEffect(() => {
    if (question && voice) speak({ src: question.audio, text: spokenQuestion(hint, question) })
  }, [game.turn, question, hint, voice, speak])

  useEffect(() => {
    if (!choosing) return
    const [first] = openIndexes(game)
    keyElements.current.get(questions[first]?.letter)?.querySelector('button')?.focus({ preventScroll: true })
  }, [choosing, game, questions])

  useEffect(() => {
    if (finished) stop()
  }, [finished, stop])

  useEffect(() => {
    if (!finished || grading.status !== 'waiting') return undefined
    let current = true
    gameService
      .grade(levelId, questionLanguage(lang), answersToGrade(questions, game.entries))
      .then((response) => current && setGrading({ status: 'done', result: response }))
      .catch(() => current && setGrading({ status: 'error', result: null }))
    return () => {
      current = false
    }
  }, [finished, grading.status, levelId, lang, questions, game.entries])

  useEffect(() => {
    if (!graded || reducedMotion) return undefined
    const timer = setInterval(() => {
      setRevealed((count) => {
        if (count + 1 >= steps.length) clearInterval(timer)
        return Math.min(steps.length, count + 1)
      })
    }, REVEAL_STEP)
    return () => clearInterval(timer)
  }, [graded, steps.length, reducedMotion])

  useEffect(() => {
    if (!graded || !sounds || reducedMotion || revealed === 0) return
    const [position, ...others] = steps[revealed - 1] ?? []
    if (position === undefined || others.length > 0) return
    if (verdicts[position] === 'correct') playCorrectSound()
    if (verdicts[position] === 'wrong') playWrongSound()
  }, [graded, sounds, reducedMotion, revealed, steps, verdicts])

  useEffect(() => {
    if (!revealDone || countedRef.current) return
    countedRef.current = true
    if (passedLevel) markPassed(levelId)
    countEvent(`${GAME_SLUG.es}-${passedLevel ? 'supera' : 'no-supera'}-${levelId}-${mode}`)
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

  const wakeSounds = () => {
    if (sounds) unlockSounds()
  }

  const scrollToBoard = () => requestAnimationFrame(() => scrollIntoViewGently(boardRef.current))

  const start = (nextLevelId = levelId) => {
    countedRef.current = false
    shownRef.current = null
    countEvent(`${GAME_SLUG.es}-empieza-${nextLevelId}-${mode}`)
    speech.unlock()
    wakeSounds()
    setLevelId(nextLevelId)
    setLanded({})
    setFlight(null)
    setRevealed(0)
    setReviewing(null)
    setFlipped(null)
    setCountdown(COUNTDOWN_FROM)
    setCelebrating(false)
    setGrading(WAITING_GRADE)
    dispatch({ type: 'start', questions: questionsFor(lang, nextLevelId), mode })
    setPlaying(true)
    scrollToBoard()
  }

  const pickKey = (letter) => {
    wakeSounds()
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
    scrollToBoard()
  }

  const chooseTheme = (nextThemeId) => {
    setThemeId(nextThemeId)
    setLevelId(firstOpenLevel(passed, nextThemeId) ?? levelsOf(nextThemeId).at(-1))
  }

  const readRules = () => {
    markRulesRead()
    setRulesOpen(false)
    requestAnimationFrame(() => showRulesButtonRef.current?.focus())
  }

  const openRules = () => {
    setRulesOpen(true)
    requestAnimationFrame(() => rulesHeadingRef.current?.focus())
  }

  const keys = boardKeys({
    questions,
    entries: game.entries,
    verdicts,
    playing,
    finished,
    choosing,
    revealed: new Set(steps.slice(0, revealCount).flat()),
    revealDone,
    landed,
    flying: flight !== null,
    flipped,
  })
  const reviewLetters = keys.filter((item) => item.reviewable).map((item) => item.letter)
  const reviewIndex = questions.findIndex((item) => item.letter === reviewing)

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
        {t('game.board', { level: t(`game.levels.${levelId}`) })}
      </h2>

      {!playing && (
        <>
          {showRules && (
            <GameRules
              onRead={readRules}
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
          <GameSetup
            themes={THEMES.map((theme) => theme.id)}
            theme={themeId}
            onThemeChange={chooseTheme}
            mode={mode}
            onModeChange={setMode}
            voice={voice}
            onVoiceChange={setVoice}
            voiceSupported={speech.supported}
            sounds={sounds}
            onSoundsChange={setSounds}
            rulesHidden={!showRules}
            onShowRules={openRules}
            showRulesButtonRef={showRulesButtonRef}
            onStart={() => start()}
            className={cx(!showRules && 'max-w-xl justify-self-center')}
          />
          <LevelPath
            levels={levels}
            current={levelId}
            passed={passed}
            onSelect={setLevelId}
            className="col-span-full w-full"
          />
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
            onAnswer={(text) => {
              wakeSounds()
              dispatch({ type: 'answer', text })
            }}
            onSkip={() => {
              wakeSounds()
              dispatch({ type: 'skip' })
            }}
          />
          <Hourglass
            remaining={game.entries[index].remaining}
            lastMinute={timeLeft(game) <= LAST_MINUTE}
            running={!speech.speaking}
          />
        </article>
      )}

      {finished && (
        <article aria-live="polite" className="grid w-full max-w-2xl justify-items-center gap-4 text-center">
          {finished && !graded && (
            <GradingStatus failed={grading.status === 'error'} onRetry={() => setGrading(WAITING_GRADE)} />
          )}
          {revealDone && (
            <GameResult
              passed={passedLevel}
              needed={needed}
              nextLevel={nextLevel}
              totals={totals}
              total={questions.length}
              played={game.played}
              earnedBadge={passedLevel ? badgeTier(levelId) : null}
              review={{
                question: questions[reviewIndex] && {
                  ...questions[reviewIndex],
                  solution: solutions.get(questions[reviewIndex].letter),
                },
                entry: game.entries[reviewIndex],
                letters: reviewLetters,
                onSelect: setReviewing,
                onClose: () => setReviewing(null),
              }}
              onBack={backToSetup}
              onRetry={() => start(levelId)}
              onPlayNext={() => start(nextLevel)}
            />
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

      {flight && <FlyingAnswer flight={flight} onLanded={finishFlight} />}
    </section>
  )
}
