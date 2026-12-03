import { LEVEL_IDS } from '@/features/game/data/levels'
import { letterPosition } from '@/features/game/utils/rosco'
import Eyebrow from '@/shared/components/Eyebrow'
import Icon from '@/shared/components/Icon'
import Illustration from '@/shared/components/Illustration'
import { illustrations } from '@/shared/config/illustrations'
import { paths } from '@/shared/config/paths'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

const PREVIEW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const PREVIEW_TONES = { 0: 'correct', 1: 'correct', 2: 'wrong', 3: 'correct', 4: 'correct', 5: 'current' }
const TONES = {
  correct: 'border-emerald-600 bg-emerald-600 text-white',
  wrong: 'border-red-600 bg-red-600 text-white',
  current: 'z-10 scale-125 border-brand-600 bg-brand-600 text-white shadow-[0_0_0_4px_rgba(76,29,214,0.2)]',
  pending: 'border-accent-line bg-surface text-accent',
}
const FEATURES = [
  { key: 'letters', icon: 'sparkles' },
  { key: 'voice', icon: 'speaker' },
  { key: 'free', icon: 'heart' },
]

function MiniWheel({ placeholder }) {
  return (
    <figure aria-hidden="true" className="relative m-0 aspect-square w-48 shrink-0 justify-self-center sm:w-64">
      {PREVIEW_LETTERS.map((letter, index) => (
        <span
          key={letter}
          style={letterPosition(index, PREVIEW_LETTERS.length)}
          className={cx(
            'absolute grid aspect-square w-[9%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md border-2 text-[0.6rem] font-bold sm:text-[0.7rem]',
            TONES[PREVIEW_TONES[index] ?? 'pending'],
          )}
        >
          {letter}
        </span>
      ))}
      <span className="absolute inset-[28%] grid place-content-center text-center">
        <span className="text-5xl font-bold leading-none text-accent">F</span>
        <span className="mt-2 rounded-full border-2 border-accent-line bg-surface px-3 py-1 text-xs text-ink-muted">
          {placeholder}
        </span>
      </span>
    </figure>
  )
}

export default function HomeRoscoSection() {
  const { t } = useI18n()

  return (
    <section aria-labelledby="home-rosco" className="page-container py-12 sm:py-16">
      <header className="mb-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem] xl:items-end">
        <hgroup>
          <Eyebrow>{t('home.rosco.eyebrow')}</Eyebrow>
          <h2 id="home-rosco" className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t('home.rosco.title')}
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-muted">{t('home.rosco.description')}</p>
        </hgroup>
        <Illustration {...illustrations.rosco} className="-mb-6 hidden xl:block" />
      </header>

      <article className="grid items-center gap-6 rounded-3xl border border-slate-200 bg-surface p-5 shadow-card sm:gap-8 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <MiniWheel placeholder={t('game.answerPlaceholder')} />
        <section aria-labelledby="home-rosco-game" className="grid gap-4 sm:gap-5">
          <h3 id="home-rosco-game" className="sr-only text-xl font-bold text-ink sm:not-sr-only">
            {t('game.title')}
          </h3>
          <ol className="flex flex-wrap gap-2 sm:grid sm:grid-cols-3">
            {LEVEL_IDS.map((id, index) => (
              <li key={id} className="rounded-full border border-slate-200 px-3 py-1.5 sm:rounded-2xl sm:p-3">
                <p className="flex items-center gap-2 whitespace-nowrap font-bold text-ink">
                  <span
                    aria-hidden="true"
                    className="grid h-6 w-6 place-items-center rounded-full bg-accent-soft text-xs text-accent-strong"
                  >
                    {index + 1}
                  </span>
                  {t(`game.levelNames.${id}`)}
                </p>
                <p className="mt-1 hidden text-sm text-ink-muted sm:block">{t(`home.rosco.examples.${id}`)}</p>
              </li>
            ))}
          </ol>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink-soft">
            {FEATURES.map((feature) => (
              <li key={feature.key} className="inline-flex items-center gap-2">
                <Icon name={feature.icon} className="h-4 w-4 text-accent" />
                {t(`home.rosco.features.${feature.key}`)}
              </li>
            ))}
          </ul>
          <Link
            to={paths.game}
            className="inline-flex min-h-[3rem] w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 text-lg font-bold text-white shadow-[0_4px_0_#2e1a8a] transition-transform hover:-translate-y-0.5 sm:w-fit"
          >
            <Icon name="play" className="h-5 w-5" />
            {t('home.rosco.cta')}
          </Link>
        </section>
      </article>
    </section>
  )
}
