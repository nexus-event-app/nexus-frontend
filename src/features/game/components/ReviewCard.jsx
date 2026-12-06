import { useEffect, useRef } from 'react'
import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { scrollIntoViewGently } from '../utils/motion'
import { SECONDARY_BUTTON } from './buttons'

function neighbour(letters, letter, step) {
  return letters[(letters.indexOf(letter) + step + letters.length) % letters.length]
}

export default function ReviewCard({ question, entry, letters, onSelect, onClose }) {
  const { t } = useI18n()
  const cardRef = useRef(null)
  const previous = neighbour(letters, question.letter, -1)
  const next = neighbour(letters, question.letter, 1)

  useEffect(() => {
    scrollIntoViewGently(cardRef.current)
  }, [question.letter])

  return (
    <aside
      ref={cardRef}
      aria-label={t('game.review.letter', { letter: question.letter })}
      className="grid w-full scroll-mt-40 animate-card-in gap-3 rounded-3xl border border-slate-200 bg-surface p-5 text-left shadow-pop"
    >
      <header className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.16em] text-accent">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-xl tracking-normal text-white"
          >
            {question.letter}
          </span>
          {t(`game.hint.${question.hint}`, { letter: question.letter })}
        </p>
        <button
          type="button"
          aria-label={t('game.review.close')}
          onClick={onClose}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>
      </header>
      <p className="text-lg leading-snug text-ink">{question.text}</p>
      <p className="text-ink-muted">
        {entry?.status === 'answered' ? (
          <>
            {t('game.review.yours')} <s>{entry.answer}</s>
          </>
        ) : (
          t('game.review.blank')
        )}
      </p>
      <p className="text-lg text-ink">
        {t('game.review.answer')}{' '}
        <strong className="rounded-lg bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          {question.solution}
        </strong>
      </p>
      {letters.length > 1 && (
        <menu className="flex justify-between gap-2">
          <li>
            <button type="button" onClick={() => onSelect(previous)} className={SECONDARY_BUTTON}>
              <Icon name="arrow-left" className="h-4 w-4" />
              {previous}
            </button>
          </li>
          <li>
            <button type="button" onClick={() => onSelect(next)} className={SECONDARY_BUTTON}>
              {next}
              <Icon name="arrow-right" className="h-4 w-4" />
            </button>
          </li>
        </menu>
      )}
    </aside>
  )
}
