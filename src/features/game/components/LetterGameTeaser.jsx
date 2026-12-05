import ButtonLink from '@/shared/components/ButtonLink'
import Eyebrow from '@/shared/components/Eyebrow'
import Icon from '@/shared/components/Icon'
import { paths } from '@/shared/config/paths'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

const PREVIEW = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const PREVIEW_TONES = ['correct', 'correct', 'wrong', 'correct', 'current', 'pending', 'pending', 'pending']
const TONES = {
  correct: 'bg-emerald-600 text-white',
  wrong: 'bg-red-600 text-white',
  current: 'bg-brand-600 text-white scale-110',
  pending: 'bg-accent-soft text-accent',
}

export default function LetterGameTeaser({ className }) {
  const { t } = useI18n()
  return (
    <section aria-labelledby="game-teaser" className={cx('grid gap-6', className)}>
      <hgroup className="max-w-2xl">
        <Eyebrow>{t('game.teaser.eyebrow')}</Eyebrow>
        <h2 id="game-teaser" className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {t('game.teaser.title')}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('game.teaser.text')}</p>
      </hgroup>
      <p className="grid gap-6 rounded-3xl border border-slate-200 bg-surface p-6 shadow-card sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <span aria-hidden="true" className="flex flex-wrap gap-2">
          {PREVIEW.map((letter, index) => (
            <span
              key={letter}
              className={cx(
                'grid h-11 w-11 place-items-center rounded-full text-lg font-bold',
                TONES[PREVIEW_TONES[index]],
              )}
            >
              {letter}
            </span>
          ))}
        </span>
        <ButtonLink to={paths.game} size="lg" className="justify-self-start shadow-pop">
          <Icon name="play" className="h-5 w-5" />
          {t('game.teaser.cta')}
          <Icon name="arrow-right" className="h-4 w-4" />
        </ButtonLink>
      </p>
    </section>
  )
}
