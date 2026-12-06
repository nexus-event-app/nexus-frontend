import MiniKeyboard from '@/features/game/components/MiniKeyboard'
import { THEMES } from '@/features/game/data/levels'
import { THEME_LOOKS } from '@/features/game/data/themeLooks'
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
const LEVEL_NAMES = ['basics', 'junior', 'pro']

function themePath(themeId) {
  return themeId === THEMES[0].id ? paths.game : `${paths.game}?tema=${themeId}`
}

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

      <article
        aria-labelledby="home-game-name"
        className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl border border-brand-700 bg-gradient-to-br from-brand-700 via-brand-900 to-[#0b0a24] p-5 text-white shadow-[0_1.5rem_3rem_-1.25rem_rgba(30,27,75,0.75)] sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full bg-amber-400/25 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl"
        />
        <header className="grid gap-2">
          <h3 id="home-game-name" className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t('game.title')}
          </h3>
          <p className="max-w-xl text-lg leading-relaxed text-brand-100">{t('game.teaser.text')}</p>
        </header>
        <MiniKeyboard className="hidden justify-self-center sm:grid lg:col-start-2 lg:row-span-2 lg:row-start-1" />
        <nav aria-labelledby="home-game-themes" className="grid gap-3">
          <h4 id="home-game-themes" className="text-xs font-bold uppercase tracking-[0.16em] text-brand-200">
            {t('game.themes.label')}
          </h4>
          <ul className="grid gap-3 sm:grid-cols-2">
            {THEMES.map((theme) => {
              const look = THEME_LOOKS[theme.id]
              return (
                <li key={theme.id}>
                  <Link
                    to={themePath(theme.id)}
                    className="group flex h-full min-h-[4.5rem] items-center gap-4 rounded-2xl border-2 border-white/15 bg-white/10 p-4 transition-all hover:-translate-y-0.5 hover:border-amber-400 hover:bg-white/15 hover:shadow-[0_0_1.5rem_-0.25rem_rgba(251,191,36,0.55)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70"
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white shadow-lg ${look.tile}`}
                    >
                      <Icon name={look.icon} className="h-6 w-6" />
                    </span>
                    <span className="grid gap-0.5">
                      <span className="text-lg font-bold">{t(`game.themes.${theme.id}`)}</span>
                      <span className="text-sm text-brand-100">{t(`home.game.examples.${theme.levels[0]}`)}</span>
                    </span>
                    <Icon
                      name="play"
                      aria-hidden="true"
                      className="pointer-events-none ml-auto h-5 w-5 shrink-0 text-amber-300 transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <footer className="flex flex-wrap items-center justify-between gap-5 lg:col-span-2">
          <section
            aria-labelledby="home-game-levels"
            className="flex basis-full flex-wrap items-center gap-x-3 gap-y-2"
          >
            <h4 id="home-game-levels" className="text-sm font-bold text-brand-100">
              {t('home.game.levelsLabel')}
            </h4>
            <ol className="flex flex-wrap items-center gap-2">
              {LEVEL_NAMES.map((id, index) => (
                <li
                  key={id}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 text-sm font-bold ring-1 ring-white/20"
                >
                  <span
                    aria-hidden="true"
                    className="grid h-6 w-6 place-items-center rounded-full bg-amber-400 text-xs text-brand-950"
                  >
                    {index + 1}
                  </span>
                  {t(`game.levelNames.${id}`)}
                </li>
              ))}
            </ol>
          </section>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-brand-100">
            {FEATURES.map((feature) => (
              <li key={feature.key} className="inline-flex items-center gap-2">
                <Icon name={feature.icon} className="h-4 w-4 text-amber-300" />
                {t(`home.game.features.${feature.key}`)}
              </li>
            ))}
          </ul>
          <Link
            to={paths.game}
            className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 text-lg font-bold text-brand-950 shadow-[0_0.3rem_0_#b45309] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60 active:translate-y-[0.3rem] active:shadow-none sm:w-fit"
          >
            <Icon name="play" className="h-5 w-5" />
            {t('home.game.cta')}
          </Link>
        </footer>
      </article>
    </section>
  )
}
