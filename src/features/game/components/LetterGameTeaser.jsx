import ButtonLink from '@/shared/components/ButtonLink'
import Eyebrow from '@/shared/components/Eyebrow'
import Icon from '@/shared/components/Icon'
import { paths } from '@/shared/config/paths'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import MiniKeyboard from './MiniKeyboard'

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
      <article className="grid gap-6 rounded-3xl border border-slate-200 bg-surface p-6 shadow-card sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <MiniKeyboard className="justify-self-center lg:justify-self-start" />
        <ButtonLink to={paths.game} size="lg" className="justify-self-start shadow-pop">
          <Icon name="play" className="h-5 w-5" />
          {t('game.teaser.cta')}
          <Icon name="arrow-right" className="h-4 w-4" />
        </ButtonLink>
      </article>
    </section>
  )
}
