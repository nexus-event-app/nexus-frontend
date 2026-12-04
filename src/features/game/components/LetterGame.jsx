import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@/shared/components/Icon'
import ShareButton from '@/shared/components/ShareButton'
import { countEvent } from '@/shared/analytics/pageViews'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { LEVEL_IDS, PLAYABLE_LEVEL_IDS, THEMES, questionsFor, themeOf } from '../data/levels'
import { useGameProgress } from '../hooks/useGameProgress'
import { useSpeech } from '../hooks/useSpeech'
import { TIME_LIMIT_SECONDS, countOf, isCorrect, letterPosition, neededToPass, nextPending } from '../utils/letterGame'
import { playCorrectSound, playWrongSound } from '../utils/sounds'

const LETTER_TONES = {
  pending: 'border-accent-line bg-surface text-accent',
  correct: 'border-emerald-700 bg-emerald-700 text-white',
  wrong: 'border-orange-700 bg-orange-700 text-white',
}

const WHEEL_SIZE = { '--wheel': 'min(100%, 26rem, calc(100svh - 21.5rem))' }

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

function Switch({ id, label, help, checked, onChange }) {
  return (
    <li className="flex items-center justify-between gap-4 px-4 py-3">
      <span>
        <span id={`${id}-label`} className="block font-semibold text-ink">
          {label}
        </span>
        <span id={`${id}-help`} className="block text-sm text-ink-muted">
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
        className="group relative inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-full"
      >
        <span
          aria-hidden="true"
          className={cx(
            'h-7 w-12 rounded-full transition-colors',
            checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-600',
          )}
        />
        <span
          aria-hidden="true"
          className={cx(
            'absolute left-2 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </button>
    </li>
  )
}

function Achievements({ passed }) {
  const { t } = useI18n()
  const done = PLAYABLE_LEVEL_IDS.filter((id) => passed.includes(id)).length
  return (
    <section aria-labelledby="game-achievements" className="mx-auto mt-8 grid max-w-xl gap-4">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="game-achievements" className="text-xl font-bold text-ink">
          {t('game.achievements.title')}
        </h2>
        <p className="text-sm font-semibold text-ink-muted">
          {t('game.achievements.count', { done, total: PLAYABLE_LEVEL_IDS.length })}
        </p>
      </header>
      <ul
        className={cx('grid grid-cols-2 gap-3', PLAYABLE_LEVEL_IDS.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4')}
      >
        {PLAYABLE_LEVEL_IDS.map((id) => {
          const achieved = passed.includes(id)
          const theme = themeOf(id)
          return (
            <li
              key={id}
              className={cx(
                'grid justify-items-center gap-2 rounded-2xl border-2 p-3 text-center',
                achieved
                  ? 'border-amber-300 bg-amber-50 dark:border-amber-500/50 dark:bg-amber-950/40'
                  : 'border-dashed border-slate-300 dark:border-slate-600',
              )}
            >
              <span
                aria-hidden="true"
                className={cx(
                  'grid h-12 w-12 place-items-center rounded-full',
                  achieved
                    ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-white shadow-[0_3px_0_#b45309]'
                    : 'bg-canvas text-ink-muted',
                )}
              >
                <Icon name={achieved ? 'star' : 'lock'} className="h-6 w-6" filled={achieved} />
              </span>
              <span className="text-sm font-bold leading-snug text-ink">
                {theme.levels.length > 1
                  ? `${t(`game.themes.${theme.id}.name`)} · ${t(`game.levelNames.${id}`)}`
                  : t(`game.themes.${theme.id}.name`)}
              </span>
              <span
                className={cx(
                  'text-xs font-semibold',
                  achieved ? 'text-amber-800 dark:text-amber-200' : 'text-ink-muted',
                )}
              >
                {achieved ? t('game.achievements.done') : t('game.achievements.pending')}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-ink-muted">{t('game.achievements.hint')}</p>
    </section>
  )
}

function Counter({ tone, children }) {
  return (
    <span className="inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full bg-canvas px-2.5 tabular-nums">
      <span aria-hidden="true" className={cx('h-2.5 w-2.5 rounded-full', tone)} />
      {children}
    </span>
  )
}

export default function LetterGame() {
  const { t, lang } = useI18n()
  const { passed, markPassed, isUnlocked } = useGameProgress()
  const speech = useSpeech(lang)
  const { speak, stop } = speech
  const [levelId, setLevelId] = useState(LEVEL_IDS[0])
  const [timed, setTimed] = useState(false)
  const [voice, setVoice] = useState(false)
  const [sounds, setSounds] = useState(true)
  const [phase, setPhase] = useState('setup')
  const [statuses, setStatuses] = useState([])
  const [current, setCurrent] = useState(0)
  const [remaining, setRemaining] = useState(TIME_LIMIT_SECONDS)
  const [answer, setAnswer] = useState('')
  const [locked, setLocked] = useState(false)
  const [revealed, setRevealed] = useState(null)
  const [feedback, setFeedback] = useState('')
  const inputRef = useRef(null)
  const boardRef = useRef(null)
  const countedRef = useRef(false)
  const reviewRef = useRef(null)
  const reviewShownRef = useRef(false)

  const questions = useMemo(() => questionsFor(lang, levelId), [lang, levelId])
  const question = questions[current]
  const needed = neededToPass(questions.length)
  const correct = countOf(statuses, 'correct')
  const wrong = countOf(statuses, 'wrong')
  const hint = question ? t(`game.hint.${question.hint}`, { letter: question.letter }) : ''

  const timeUp = phase === 'playing' && timed && remaining === 0
  const view = timeUp ? 'finished' : phase

  useEffect(() => {
    if (view !== 'finished') return
    stop()
    const passedLevel = correct >= needed
    if (passedLevel) markPassed(levelId)
    if (!countedRef.current) {
      countedRef.current = true
      countEvent(`c-de-commit-${passedLevel ? 'supera' : 'no-supera'}-${levelId}`)
    }
  }, [view, correct, needed, levelId, markPassed, stop])

  useEffect(() => {
    if (view !== 'playing' || !timed) return undefined
    const timer = setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000)
    return () => clearInterval(timer)
  }, [view, timed])

  useEffect(() => {
    if (view === 'setup') return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    boardRef.current?.scrollIntoView?.({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }, [view, levelId])

  useEffect(() => {
    if (view !== 'playing' || !question) return
    inputRef.current?.focus({ preventScroll: true })
    if (voice) speak({ src: question.audio, text: `${hint}. ${question.text}` })
  }, [view, current, question, hint, voice, speak])

  useEffect(() => {
    if (revealed === null || reviewShownRef.current) return
    reviewShownRef.current = true
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    reviewRef.current?.scrollIntoView?.({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
  }, [revealed])

  const start = (nextLevel = levelId) => {
    countedRef.current = false
    reviewShownRef.current = false
    countEvent(`c-de-commit-empieza-${nextLevel}`)
    speech.unlock()
    setLevelId(nextLevel)
    setStatuses(questionsFor(lang, nextLevel).map(() => 'pending'))
    setCurrent(0)
    setRemaining(TIME_LIMIT_SECONDS)
    setAnswer('')
    setLocked(false)
    setRevealed(null)
    setFeedback('')
    setPhase('playing')
  }

  const advance = (nextStatuses) => {
    const next = nextPending(nextStatuses, current)
    setAnswer('')
    setLocked(false)
    if (next === -1) setPhase('finished')
    else setCurrent(next)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (locked || !answer.trim()) return
    const right = isCorrect(question, answer)
    if (sounds) {
      if (right) playCorrectSound()
      else playWrongSound()
    }
    setFeedback(right ? t('game.feedback.correct') : t('game.feedback.wrong'))
    const nextStatuses = statuses.map((status, index) => (index === current ? (right ? 'correct' : 'wrong') : status))
    setStatuses(nextStatuses)
    setLocked(true)
    setTimeout(() => advance(nextStatuses), 450)
  }

  const handlePass = () => {
    if (locked) return
    setFeedback(t('game.feedback.passed'))
    advance(statuses)
  }

  const finishGame = () => {
    stop()
    setAnswer('')
    setLocked(false)
    setRevealed(null)
    setPhase('finished')
  }

  const endGame = () => {
    stop()
    setAnswer('')
    setLocked(false)
    setRevealed(null)
    setPhase('setup')
  }

  const theme = themeOf(levelId)
  const levelIndex = LEVEL_IDS.indexOf(levelId)
  const nextLevel = levelIndex === -1 ? undefined : LEVEL_IDS[levelIndex + 1]
  const passedLevel = view === 'finished' && correct >= needed

  if (view === 'setup') {
    return (
      <>
        <menu className="mx-auto mt-6 flex max-w-xl justify-end">
          <li>
            <ShareButton title={t('game.title')} text={t('game.share.invite')} />
          </li>
        </menu>
        <section
          aria-labelledby="game-setup"
          className="mx-auto mt-3 grid max-w-xl gap-6 rounded-3xl border border-slate-200 bg-surface p-5 shadow-card sm:p-8"
        >
          <h2 id="game-setup" className="text-center text-2xl font-bold text-ink">
            {t('game.setup.title')}
          </h2>

          {THEMES.length > 1 && (
            <fieldset>
              <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
                {t('game.setup.theme')}
              </legend>
              <ul className="grid gap-2 sm:grid-cols-2">
                {THEMES.map((item) => {
                  const selected = theme.id === item.id
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setLevelId(item.levels[0])}
                        className={cx(
                          'flex h-full w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors',
                          selected ? 'border-brand-600 bg-accent-soft' : 'border-slate-200 hover:border-accent-line',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cx(
                            'grid h-10 w-10 shrink-0 place-items-center rounded-full',
                            selected ? 'bg-brand-600 text-white' : 'bg-canvas text-accent',
                          )}
                        >
                          <Icon name={item.icon} className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block font-bold text-ink">{t(`game.themes.${item.id}.name`)}</span>
                          <span className="block text-xs text-ink-muted">{t(`game.themes.${item.id}.text`)}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </fieldset>
          )}

          {theme.levels.length > 1 && (
            <fieldset>
              <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
                {t('game.setup.level')}
              </legend>
              <ul className="grid gap-2 sm:grid-cols-3">
                {theme.levels.map((id, index) => {
                  const unlocked = isUnlocked(id)
                  const selected = levelId === id
                  const status = passed.includes(id) ? 'done' : unlocked ? 'available' : 'locked'
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        disabled={!unlocked}
                        onClick={() => setLevelId(id)}
                        className={cx(
                          'grid h-full w-full gap-1 rounded-2xl border-2 p-3 text-left transition-colors disabled:cursor-not-allowed',
                          selected
                            ? 'border-brand-600 bg-accent-soft'
                            : 'border-slate-200 hover:border-accent-line disabled:hover:border-slate-200',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cx(
                            'grid h-8 w-8 place-items-center rounded-full text-sm font-bold',
                            selected ? 'bg-brand-600 text-white' : 'bg-canvas text-ink-soft',
                          )}
                        >
                          {status === 'locked' ? <Icon name="lock" className="h-4 w-4" /> : index + 1}
                        </span>
                        <span className="font-bold text-ink">
                          <span className="sr-only">{t('game.levelNumber', { number: index + 1 })} · </span>
                          {t(`game.levelNames.${id}`)}
                        </span>
                        <span
                          className={cx(
                            'inline-flex items-center gap-1 text-xs font-semibold',
                            status === 'done' ? 'text-emerald-700 dark:text-emerald-300' : 'text-ink-muted',
                          )}
                        >
                          {status === 'done' && <Icon name="check" className="h-3.5 w-3.5" />}
                          {status === 'locked' ? t(`game.levelLock.${id}`) : t(`game.levelStatus.${status}`)}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </fieldset>
          )}

          <fieldset>
            <legend className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
              {t('game.setup.options')}
            </legend>
            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
              <Switch
                id="game-timed"
                label={t('game.setup.timedLabel')}
                help={t('game.setup.timedHelp', { minutes: TIME_LIMIT_SECONDS / 60 })}
                checked={timed}
                onChange={setTimed}
              />
              {speech.supported && (
                <Switch
                  id="game-voice"
                  label={t('game.setup.voiceLabel')}
                  help={t('game.setup.voiceHelp')}
                  checked={voice}
                  onChange={setVoice}
                />
              )}
              <Switch
                id="game-sounds"
                label={t('game.setup.soundsLabel')}
                help={t('game.setup.soundsHelp')}
                checked={sounds}
                onChange={setSounds}
              />
            </ul>
          </fieldset>

          <button
            type="button"
            onClick={() => start()}
            className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-8 text-lg font-bold text-white shadow-[0_4px_0_#2e1a8a] transition-transform hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-none"
          >
            <Icon name="play" className="h-5 w-5" />
            {t('game.setup.start')}
          </button>
          <p className="-mt-2 text-center text-sm text-ink-muted">
            {t(theme.levels.length > 1 ? 'game.setup.rule' : 'game.setup.ruleBadge', {
              needed,
              total: questions.length,
            })}
          </p>
        </section>
        <Achievements passed={passed} />
      </>
    )
  }

  return (
    <section
      ref={boardRef}
      aria-labelledby="game-board"
      className="mx-auto mt-6 grid w-full max-w-2xl scroll-mt-24 grid-cols-[minmax(0,1fr)] justify-items-center gap-4"
    >
      {view === 'finished' && (
        <menu className="flex w-full justify-end">
          <li>
            <ShareButton title={t('game.title')} text={t('game.share.score', { correct, total: questions.length })} />
          </li>
        </menu>
      )}

      <h2 id="game-board" className="sr-only">
        {t('game.board', { level: t(`game.levels.${levelId}`) })}
      </h2>

      <header className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-2xl border border-slate-200 bg-surface p-2 shadow-card">
        <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-ink">
          <span className="hidden min-h-[2.25rem] items-center rounded-full bg-accent-soft px-3 text-accent-strong sm:inline-flex">
            <span className="sr-only">{t(`game.levels.${levelId}`)}</span>
            <span aria-hidden="true">{t(`game.levelNames.${levelId}`)}</span>
          </span>
          <Counter tone="bg-emerald-700">{t('game.correctCount', { count: correct })}</Counter>
          <Counter tone="bg-orange-700">{t('game.wrongCount', { count: wrong })}</Counter>
          {timed && (
            <span className="inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full bg-canvas px-2.5 tabular-nums">
              <Icon name="clock" className="h-4 w-4 text-accent" />
              <span className="sr-only sm:not-sr-only">{t('game.timeLeft', { time: formatTime(remaining) })}</span>
              <span aria-hidden="true" className="sm:hidden">
                {formatTime(remaining)}
              </span>
            </span>
          )}
        </p>
        {view === 'playing' && (
          <button
            type="button"
            onClick={finishGame}
            className="inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 rounded-full border-2 border-slate-200 bg-surface px-3 text-sm font-bold text-ink transition-colors hover:border-red-300 hover:text-red-700 dark:border-slate-600 dark:hover:border-red-400 dark:hover:text-red-300"
          >
            <Icon name="close" className="h-4 w-4" />
            <span className="sm:hidden">{t('game.endGameShort')}</span>
            <span className="hidden sm:inline">{t('game.endGame')}</span>
          </button>
        )}
      </header>

      {view === 'playing' ? (
        <article className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-slate-200 bg-surface px-5 py-3 shadow-card">
          <hgroup>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">{hint}</p>
            <h3 className="mt-1 text-lg font-medium leading-snug text-ink sm:text-xl">{question.text}</h3>
          </hgroup>
          {speech.supported && (
            <button
              type="button"
              aria-label={speech.speaking ? t('game.stopListening') : t('game.listen')}
              title={speech.speaking ? t('game.stopListening') : t('game.listen')}
              onClick={() =>
                speech.speaking
                  ? speech.stop()
                  : speech.speak({ src: question.audio, text: `${hint}. ${question.text}` })
              }
              className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent-strong transition-colors hover:bg-accent-tint"
            >
              <Icon name={speech.speaking ? 'pause' : 'speaker'} className="h-5 w-5" />
            </button>
          )}
        </article>
      ) : (
        <article className="grid w-full justify-items-center gap-2 rounded-2xl border border-slate-200 bg-surface px-5 py-5 text-center shadow-card">
          <h3 className="text-2xl font-bold text-ink">
            {passedLevel ? t('game.result.passed') : t('game.result.almost')}
          </h3>
          <p className="text-ink-muted">
            {passedLevel
              ? nextLevel
                ? t('game.result.unlocked', { level: t(`game.levels.${nextLevel}`) })
                : theme.levels.length > 1
                  ? t('game.result.allDone')
                  : t('game.result.badge', { name: t(`game.themes.${theme.id}.name`) })
              : t('game.result.needed', { needed })}
          </p>
          <menu className="mt-2 flex flex-wrap justify-center gap-2">
            {passedLevel && nextLevel && (
              <li>
                <button
                  type="button"
                  onClick={() => start(nextLevel)}
                  className="inline-flex min-h-[2.75rem] items-center rounded-full bg-brand-600 px-5 font-bold text-white shadow-[0_3px_0_#2e1a8a]"
                >
                  {t('game.result.playNext', { level: t(`game.levels.${nextLevel}`) })}
                </button>
              </li>
            )}
            <li>
              <button
                type="button"
                onClick={() => start(levelId)}
                className={cx(
                  'inline-flex min-h-[2.75rem] items-center rounded-full px-5 font-bold',
                  passedLevel && nextLevel
                    ? 'bg-accent-soft text-accent-strong'
                    : 'bg-brand-600 text-white shadow-[0_3px_0_#2e1a8a]',
                )}
              >
                {t('game.result.retry')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={endGame}
                className="inline-flex min-h-[2.75rem] items-center rounded-full bg-accent-soft px-5 font-bold text-accent-strong"
              >
                {t('game.result.changeLevel')}
              </button>
            </li>
          </menu>
        </article>
      )}

      {view === 'finished' && correct < questions.length && (
        <aside className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-2xl border-2 border-red-300 bg-red-50 px-5 py-4 text-red-900 dark:border-red-700 dark:bg-red-950 dark:text-red-100">
          <Icon name="eye" className="mt-0.5 h-6 w-6 text-red-700 dark:text-red-300" />
          <p className="leading-relaxed">
            <strong className="block font-bold">{t('game.review.noticeTitle')}</strong>
            {t('game.review.notice')}
          </p>
        </aside>
      )}

      <figure
        className="m-0 grid w-full grid-cols-[minmax(0,1fr)] gap-4 sm:relative sm:block sm:aspect-square sm:w-[var(--wheel)] sm:min-w-[17.5rem]"
        style={WHEEL_SIZE}
      >
        <ol
          aria-label={t('game.wheelLabel')}
          className="relative col-start-1 row-start-2 mx-auto aspect-square w-[min(100%,18rem)] sm:absolute sm:inset-0 sm:w-auto"
        >
          {questions.map((item, index) => {
            const status = statuses[index] ?? 'pending'
            const active = view === 'playing' && index === current
            const reviewable = view === 'finished' && status !== 'correct'
            return (
              <li
                key={item.letter}
                style={letterPosition(index, questions.length)}
                className={cx(
                  'absolute grid aspect-square w-[8%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 text-xs font-bold shadow-[0_2px_0_rgba(15,23,42,0.18)] transition-all duration-300 sm:rounded-xl sm:text-base',
                  active
                    ? 'z-10 mt-[3px] border-brand-800 bg-brand-600 text-white !shadow-none ring-4 ring-brand-600/25'
                    : LETTER_TONES[status],
                )}
              >
                {reviewable ? (
                  <button
                    type="button"
                    aria-pressed={revealed === index}
                    aria-label={t('game.review.letter', { letter: item.letter })}
                    onClick={() => setRevealed(index)}
                    className={cx(
                      'grid h-full w-full place-items-center rounded-[inherit] ring-offset-2 transition-transform hover:scale-110',
                      revealed === index && 'ring-4 ring-brand-600',
                    )}
                  >
                    {item.letter}
                  </button>
                ) : (
                  <>
                    <span aria-hidden="true">{item.letter}</span>
                    <span className="sr-only">
                      {item.letter}: {t(`game.status.${status}`)}
                    </span>
                  </>
                )}
                {(status === 'correct' || status === 'wrong') && !active && (
                  <span
                    aria-hidden="true"
                    className={cx(
                      'pointer-events-none absolute -right-2 -top-2 grid h-[60%] w-[60%] place-items-center rounded-full bg-white shadow-sm ring-1 ring-slate-300',
                      status === 'correct' ? 'text-emerald-700' : 'text-orange-700',
                    )}
                  >
                    <Icon name={status === 'correct' ? 'check' : 'close'} className="h-[70%] w-[70%] stroke-[3]" />
                  </span>
                )}
              </li>
            )
          })}
        </ol>

        {view === 'playing' ? (
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="contents sm:absolute sm:inset-[18%] sm:grid sm:gap-2 sm:content-center sm:justify-items-center sm:text-center"
          >
            <span aria-hidden="true" className="hidden text-6xl font-bold leading-none text-accent sm:block">
              {question.letter}
            </span>
            <span className="hidden text-xs text-ink-muted sm:block">
              {t('game.progress', { done: correct + wrong, total: questions.length })}
            </span>
            <label htmlFor="game-answer" className="sr-only">
              {t('game.answerLabel', { letter: question.letter })}
            </label>
            <input
              ref={inputRef}
              id="game-answer"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder={t('game.answerPlaceholder')}
              spellCheck={false}
              autoCapitalize="off"
              className="col-start-1 row-start-1 w-full rounded-full border-2 sm:col-start-auto sm:row-start-auto sm:mt-1 sm:w-full sm:max-w-[13rem] sm:self-auto sm:justify-self-auto border-accent-line bg-surface px-4 py-2 text-center text-base font-medium text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-brand-600 focus-visible:ring-4 focus-visible:ring-brand-600/25"
            />
            <menu className="z-10 col-start-1 row-start-2 flex flex-col items-center justify-center gap-2 self-center justify-self-center sm:mt-1 sm:flex-row sm:col-start-auto sm:row-start-auto sm:self-auto sm:justify-self-auto">
              <li>
                <button
                  type="submit"
                  className="inline-flex min-h-[2.75rem] min-w-[7.5rem] items-center justify-center rounded-full bg-brand-600 px-4 text-sm font-bold text-white shadow-[0_2px_0_#2e1a8a] sm:min-w-0 sm:shadow-[0_3px_0_#2e1a8a]"
                >
                  {t('game.answer')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handlePass}
                  className="inline-flex min-h-[2.75rem] min-w-[7.5rem] items-center justify-center rounded-full bg-accent-soft px-4 text-sm font-bold text-accent-strong sm:min-w-0"
                >
                  {t('game.pass')}
                </button>
              </li>
            </menu>
          </form>
        ) : (
          <p className="absolute inset-[30%] hidden place-items-center text-center sm:grid">
            <span>
              <span className="block text-4xl font-bold tabular-nums text-accent sm:text-5xl">
                {correct}/{questions.length}
              </span>
              <span className="text-sm text-ink-muted">{t('game.correctLabel')}</span>
            </span>
          </p>
        )}
      </figure>

      {view === 'finished' && correct < questions.length && (
        <section
          ref={reviewRef}
          aria-live="polite"
          aria-label={t('game.review.title')}
          className={cx(
            'grid w-full gap-2 text-center',
            revealed !== null && 'rounded-2xl border border-slate-200 bg-surface px-5 py-4 shadow-card',
          )}
        >
          {revealed !== null && (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
                {t(`game.hint.${questions[revealed].hint}`, { letter: questions[revealed].letter })}
              </p>
              <p className="leading-relaxed text-ink">{questions[revealed].text}</p>
              <p className="text-lg text-ink">
                {t('game.review.answer')}{' '}
                <strong className="rounded-lg bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                  {questions[revealed].solution}
                </strong>
              </p>
            </>
          )}
        </section>
      )}

      <p aria-live="assertive" className="sr-only">
        {feedback}
      </p>
    </section>
  )
}
