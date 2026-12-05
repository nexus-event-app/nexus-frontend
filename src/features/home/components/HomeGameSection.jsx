import { LEVEL_IDS } from '@/features/game/data/levels'
import MiniKeyboard from '@/features/game/components/MiniKeyboard'
import Eyebrow from '@/shared/components/Eyebrow'
import Icon from '@/shared/components/Icon'
import Illustration from '@/shared/components/Illustration'
import { illustrations } from '@/shared/config/illustrations'
import { paths } from '@/shared/config/paths'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'

const FEATURES = [
  { key: 'letters', icon: 'sparkles' },
  { key: 'voice', icon: 'speaker' },
  { key: 'free', icon: 'heart' },
]

export default function HomeGameSection() {
  const { t } = useI18n()

  return (
    <section aria-labelledby="home-game" className="page-container py-12 sm:py-16">
      <header className="mb-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem] xl:items-end">
        <hgroup>
          <Eyebrow>{t('home.game.eyebrow')}</Eyebrow>
          <h2 id="home-game" className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t('home.game.title')}
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-muted">{t('home.game.description')}</p>
        </hgroup>
        <Illustration {...illustrations.letterGame} className="-mb-6 hidden xl:block" />
      </header>

      <article className="grid items-center gap-6 rounded-3xl border border-slate-200 bg-surface p-5 shadow-card sm:gap-8 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <MiniKeyboard className="justify-self-center" />
        <section aria-labelledby="home-game-game" className="grid gap-4 sm:gap-5">
          <h3 id="home-game-game" className="sr-only text-xl font-bold text-ink sm:not-sr-only">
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
                <p className="mt-1 hidden text-sm text-ink-muted sm:block">{t(`home.game.examples.${id}`)}</p>
              </li>
            ))}
          </ol>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink-soft">
            {FEATURES.map((feature) => (
              <li key={feature.key} className="inline-flex items-center gap-2">
                <Icon name={feature.icon} className="h-4 w-4 text-accent" />
                {t(`home.game.features.${feature.key}`)}
              </li>
            ))}
          </ul>
          <Link
            to={paths.game}
            className="inline-flex min-h-[3rem] w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 text-lg font-bold text-white shadow-[0_4px_0_#2e1a8a] transition-transform hover:-translate-y-0.5 sm:w-fit"
          >
            <Icon name="play" className="h-5 w-5" />
            {t('home.game.cta')}
          </Link>
        </section>
      </article>
    </section>
  )
}
