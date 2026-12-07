import { useEffect, useRef, useState } from 'react'
import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './buttons'

export default function QuestionCard({ question, hint, speech, onAnswer, onSkip }) {
  const { t } = useI18n()
  const [answer, setAnswer] = useState('')
  const inputRef = useRef(null)
  const { speak, stop } = speech

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!answer.trim()) return
    stop()
    onAnswer(answer)
  }

  const skip = () => {
    stop()
    onSkip()
  }

  return (
    <form
      onSubmit={handleSubmit}
      autoComplete="off"
      className="grid animate-card-in gap-4 rounded-3xl border border-slate-200 bg-surface p-4 shadow-pop sm:p-6"
    >
      <header className="flex items-start justify-between gap-3">
        <hgroup className="grid gap-3">
          <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-accent">
            <span
              aria-hidden="true"
              className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-2xl tracking-normal text-white shadow-[0_4px_0_#2e1a8a]"
            >
              {question.letter}
            </span>
            {hint}
          </p>
          <h3 className="text-base font-medium leading-snug text-ink sm:text-xl">{question.text}</h3>
        </hgroup>
        {speech.supported && (
          <button
            type="button"
            onClick={() =>
              speech.speaking ? stop() : speak({ src: question.audio, text: `${hint}. ${question.text}` })
            }
            className="inline-flex min-h-[2.75rem] shrink-0 items-center gap-2 rounded-full bg-accent-soft px-3 text-sm font-bold text-accent-strong transition-colors hover:bg-accent-tint"
          >
            <Icon name={speech.speaking ? 'pause' : 'speaker'} className="h-5 w-5" />
            <span className="sr-only sm:not-sr-only">
              {speech.speaking ? t('game.stopListening') : t('game.listen')}
            </span>
          </button>
        )}
      </header>
      <p className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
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
          className="col-span-2 min-h-[2.75rem] w-full rounded-xl border-2 border-accent-line bg-surface px-4 text-base font-medium text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-brand-600 focus-visible:ring-4 focus-visible:ring-brand-600/25 sm:col-span-1"
        />
        <button type="submit" className={cx(PRIMARY_BUTTON, 'order-last sm:order-none')}>
          {t('game.answer')}
        </button>
        <button type="button" onClick={skip} className={SECONDARY_BUTTON}>
          {t('game.next')}
          <Icon name="arrow-right" className="h-4 w-4" />
        </button>
      </p>
    </form>
  )
}
