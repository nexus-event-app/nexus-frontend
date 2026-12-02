import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { LEVEL_IDS, questionsFor } from '../data/levels'
import { useRoscoProgress } from '../hooks/useRoscoProgress'
import { useSpeech } from '../hooks/useSpeech'
import { TIME_LIMIT_SECONDS, countOf, isCorrect, letterPosition, neededToPass, nextPending } from '../utils/rosco'

const LETTER_TONES = {
  pending: 'border-accent-line bg-accent-soft text-accent',
  correct: 'border-emerald-600 bg-emerald-600 text-white',
  wrong: 'border-red-600 bg-red-600 text-white',
}

function ChoiceGroup({ legend, options, value, onChange }) {
  return (
    <fieldset className="grid justify-items-center gap-3">
      <legend className="mb-3 text-center font-semibold text-ink">{legend}</legend>
      <ul className="flex flex-wrap justify-center gap-1 rounded-full bg-accent-soft p-1">
        {options.map((option) => (
          <li key={String(option.value)}>
            <button
              type="button"
              aria-pressed={value === option.value}
              disabled={option.disabled}
              onClick={() => onChange(option.value)}
              className={cx(
                'inline-flex min-h-[2.75rem] items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                value === option.value
                  ? 'bg-brand-600 text-white shadow-[0_3px_0_#2e1a8a]'
                  : 'text-accent-strong hover:bg-white/60',
              )}
            >
              {option.disabled && <Icon name="lock" className="h-4 w-4" />}
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function RoscoGame() {
  const { t, lang } = useI18n()
  const { passed, markPassed, isUnlocked } = useRoscoProgress()
  const speech = useSpeech(lang)
  const { speak, stop } = speech
  const [levelId, setLevelId] = useState(LEVEL_IDS[0])
  const [timed, setTimed] = useState(false)
  const [voice, setVoice] = useState(false)
  const [phase, setPhase] = useState('setup')
  const [statuses, setStatuses] = useState([])
  const [current, setCurrent] = useState(0)
  const [remaining, setRemaining] = useState(TIME_LIMIT_SECONDS)
  const [answer, setAnswer] = useState('')
  const [locked, setLocked] = useState(false)
  const [revealed, setRevealed] = useState(null)
  const inputRef = useRef(null)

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
    if (correct >= needed) markPassed(levelId)
  }, [view, correct, needed, levelId, markPassed, stop])

  useEffect(() => {
    if (view !== 'playing' || !timed) return undefined
    const timer = setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000)
    return () => clearInterval(timer)
  }, [view, timed])

  useEffect(() => {
    if (view !== 'playing' || !question) return
    inputRef.current?.focus({ preventScroll: true })
    if (voice) speak({ src: question.audio, text: `${hint}. ${question.text}` })
  }, [view, current, question, hint, voice, speak])

  const start = (nextLevel = levelId) => {
    setLevelId(nextLevel)
    setStatuses(questionsFor(lang, nextLevel).map(() => 'pending'))
    setCurrent(0)
    setRemaining(TIME_LIMIT_SECONDS)
    setAnswer('')
    setLocked(false)
    setRevealed(null)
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
    const nextStatuses = statuses.map((status, index) =>
      index === current ? (isCorrect(question, answer) ? 'correct' : 'wrong') : status,
    )
    setStatuses(nextStatuses)
    setLocked(true)
    setTimeout(() => advance(nextStatuses), 450)
  }

  const endGame = () => {
    stop()
    setAnswer('')
    setLocked(false)
    setRevealed(null)
    setPhase('setup')
  }

  const handlePass = () => {
    if (!locked) advance(statuses)
  }

  const levelIndex = LEVEL_IDS.indexOf(levelId)
  const nextLevel = LEVEL_IDS[levelIndex + 1]
  const passedLevel = view === 'finished' && correct >= needed

  if (view === 'setup') {
    return (
      <section
        aria-labelledby="rosco-setup"
        className="mx-auto mt-10 grid max-w-2xl justify-items-center gap-8 rounded-3xl border border-slate-200 bg-surface p-6 text-center shadow-card sm:p-10"
      >
        <h2 id="rosco-setup" className="text-2xl font-bold text-ink">
          {t('game.setup.title')}
        </h2>
        <ChoiceGroup
          legend={t('game.setup.level')}
          value={levelId}
          onChange={setLevelId}
          options={LEVEL_IDS.map((id) => ({
            value: id,
            label: t(`game.levels.${id}`),
            disabled: !isUnlocked(id),
          }))}
        />
        <ChoiceGroup
          legend={t('game.setup.timed')}
          value={timed}
          onChange={setTimed}
          options={[
            { value: true, label: t('game.setup.timedYes', { minutes: TIME_LIMIT_SECONDS / 60 }) },
            { value: false, label: t('game.setup.timedNo') },
          ]}
        />
        {speech.supported && (
          <ChoiceGroup
            legend={t('game.setup.voice')}
            value={voice}
            onChange={setVoice}
            options={[
              { value: true, label: t('game.setup.voiceYes') },
              { value: false, label: t('game.setup.voiceNo') },
            ]}
          />
        )}
        <button
          type="button"
          onClick={() => start()}
          className="inline-flex min-h-[3rem] items-center gap-2 rounded-full bg-brand-600 px-8 text-lg font-bold text-white shadow-[0_4px_0_#2e1a8a] transition-transform hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-none"
        >
          <Icon name="play" className="h-5 w-5" />
          {t('game.setup.start')}
        </button>
        <p className="text-sm text-ink-muted">
          {t('game.setup.rule', { needed, total: questions.length })}
          {passed.length > 0 && ` ${t('game.setup.passed', { count: passed.length })}`}
        </p>
      </section>
    )
  }

  return (
    <section aria-labelledby="rosco-board" className="mt-8 grid justify-items-center gap-6">
      <h2 id="rosco-board" className="sr-only">
        {t('game.board', { level: t(`game.levels.${levelId}`) })}
      </h2>

      {view === 'playing' ? (
        <article
          aria-live="polite"
          className="grid w-full max-w-2xl gap-3 rounded-3xl border border-slate-200 bg-surface px-6 py-5 text-center shadow-card"
        >
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-accent">{hint}</p>
          <p className="text-lg leading-relaxed text-ink sm:text-xl">{question.text}</p>
          {speech.supported && (
            <button
              type="button"
              onClick={() =>
                speech.speaking
                  ? speech.stop()
                  : speech.speak({ src: question.audio, text: `${hint}. ${question.text}` })
              }
              className="inline-flex min-h-[2.75rem] items-center gap-2 justify-self-center rounded-full bg-accent-soft px-4 text-sm font-bold text-accent-strong transition-colors hover:bg-accent-tint"
            >
              <Icon name={speech.speaking ? 'pause' : 'speaker'} className="h-4 w-4" />
              {speech.speaking ? t('game.stopListening') : t('game.listen')}
            </button>
          )}
        </article>
      ) : (
        <article
          aria-live="polite"
          className="grid w-full max-w-md justify-items-center gap-3 rounded-3xl border border-slate-200 bg-surface px-6 py-6 text-center shadow-card"
        >
          <h3 className="text-2xl font-bold text-ink">
            {passedLevel ? t('game.result.passed') : t('game.result.almost')}
          </h3>
          <p className="text-4xl font-bold tabular-nums text-accent">
            {t('game.result.score', { correct, total: questions.length })}
          </p>
          <p className="text-ink-muted">
            {passedLevel
              ? nextLevel
                ? t('game.result.unlocked', { level: t(`game.levels.${nextLevel}`) })
                : t('game.result.allDone')
              : t('game.result.needed', { needed })}
          </p>
          <menu className="mt-2 flex flex-wrap justify-center gap-3">
            {passedLevel && nextLevel && (
              <li>
                <button
                  type="button"
                  onClick={() => start(nextLevel)}
                  className="inline-flex min-h-[2.75rem] items-center rounded-full bg-brand-600 px-6 font-bold text-white shadow-[0_4px_0_#2e1a8a]"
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
                  'inline-flex min-h-[2.75rem] items-center rounded-full px-6 font-bold',
                  passedLevel && nextLevel
                    ? 'bg-accent-soft text-accent-strong'
                    : 'bg-brand-600 text-white shadow-[0_4px_0_#2e1a8a]',
                )}
              >
                {t('game.result.retry')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex min-h-[2.75rem] items-center rounded-full bg-accent-soft px-6 font-bold text-accent-strong"
              >
                {t('game.result.changeLevel')}
              </button>
            </li>
          </menu>
        </article>
      )}

      <figure className="relative m-0 aspect-square w-full max-w-[32.5rem]">
        <ol aria-label={t('game.wheelLabel')} className="absolute inset-0">
          {questions.map((item, index) => {
            const status = statuses[index] ?? 'pending'
            const active = view === 'playing' && index === current
            const reviewable = view === 'finished' && status !== 'correct'
            return (
              <li
                key={item.letter}
                style={letterPosition(index, questions.length, 44)}
                className={cx(
                  'absolute grid aspect-square w-[9.6%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-sm font-bold transition-all duration-300 sm:text-lg',
                  LETTER_TONES[status],
                  active &&
                    'z-10 scale-[1.22] border-brand-600 bg-brand-600 text-white shadow-[0_0_0_6px_rgba(76,29,214,0.18)]',
                )}
              >
                {reviewable ? (
                  <button
                    type="button"
                    aria-pressed={revealed === index}
                    aria-label={t('game.review.letter', { letter: item.letter })}
                    onClick={() => setRevealed(index)}
                    className={cx(
                      'grid h-full w-full place-items-center rounded-full ring-offset-2 transition-transform hover:scale-110',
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
              </li>
            )
          })}
        </ol>

        {view === 'playing' ? (
          <>
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              style={letterPosition(current, questions.length, 28)}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-600 bg-surface px-4 py-2 shadow-pop transition-all duration-300"
            >
              <label htmlFor="rosco-answer" className="sr-only">
                {t('game.answerLabel', { letter: question.letter })}
              </label>
              <input
                ref={inputRef}
                id="rosco-answer"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder={t('game.answerPlaceholder')}
                spellCheck={false}
                autoCapitalize="off"
                className="w-28 bg-transparent text-base font-medium text-ink outline-none placeholder:text-ink-muted sm:w-32"
              />
            </form>
            <p className="absolute inset-x-[22%] top-[30%] grid justify-items-center text-center">
              <span aria-hidden="true" className="text-5xl font-bold leading-none text-accent sm:text-7xl">
                {question.letter}
              </span>
              <span className="mt-1 text-xs text-ink-muted sm:text-sm">
                {t('game.progress', { done: correct + wrong, total: questions.length })}
              </span>
            </p>
            <menu className="absolute inset-x-0 top-[62%] flex justify-center gap-2">
              <li>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex min-h-[2.75rem] items-center rounded-full bg-brand-600 px-4 text-sm font-bold text-white shadow-[0_3px_0_#2e1a8a]"
                >
                  {t('game.answer')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handlePass}
                  className="inline-flex min-h-[2.75rem] items-center rounded-full bg-accent-soft px-4 text-sm font-bold text-accent-strong"
                >
                  {t('game.pass')}
                </button>
              </li>
            </menu>
          </>
        ) : (
          <p className="absolute inset-[30%] grid place-items-center text-center">
            <span>
              <span className="block text-4xl font-bold tabular-nums text-accent sm:text-5xl">
                {correct}/{questions.length}
              </span>
              <span className="text-sm text-ink-muted">{t('game.correctLabel')}</span>
            </span>
          </p>
        )}
      </figure>

      {view === 'finished' && countOf(statuses, 'correct') < questions.length && (
        <section
          aria-live="polite"
          aria-label={t('game.review.title')}
          className="grid w-full max-w-xl gap-2 rounded-3xl border border-slate-200 bg-surface px-6 py-5 text-center shadow-card"
        >
          {revealed === null ? (
            <p className="text-ink-muted">{t('game.review.hint')}</p>
          ) : (
            <>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-accent">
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

      <p className="flex flex-wrap justify-center gap-3 text-sm font-bold text-ink">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-surface px-4 py-2">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-emerald-600" />
          {t('game.correctCount', { count: correct })}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-surface px-4 py-2">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-red-600" />
          {t('game.wrongCount', { count: wrong })}
        </span>
        {timed && (
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-surface px-4 py-2 tabular-nums">
            <Icon name="clock" className="h-4 w-4 text-accent" />
            {t('game.timeLeft', { time: formatTime(remaining) })}
          </span>
        )}
        {view === 'playing' && (
          <button
            type="button"
            onClick={endGame}
            className="inline-flex min-h-[2.75rem] items-center gap-2 rounded-full border border-slate-200 bg-surface px-4 text-ink-soft transition-colors hover:border-accent-line hover:text-accent"
          >
            <Icon name="close" className="h-4 w-4" />
            {t('game.endGame')}
          </button>
        )}
      </p>
    </section>
  )
}
