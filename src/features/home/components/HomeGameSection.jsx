import MiniKeyboard from '@/features/game/components/MiniKeyboard'
import { THEMES } from '@/features/game/data/levels'
import { THEME_LOOKS } from '@/features/game/data/themeLooks'
import Eyebrow from '@/shared/components/Eyebrow'
import Icon from '@/shared/components/Icon'
import { paths } from '@/shared/config/paths'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'

const FEATURES = [
  { key: 'letters', icon: 'sparkles' },
  { key: 'voice', icon: 'speaker' },
  { key: 'free', icon: 'heart' },
]
const LEVEL_STEPS = [
  { id: 'basics', icon: 'flag', tile: 'bg-white/15 text-white ring-1 ring-inset ring-white/30' },
  {
    id: 'junior',
    icon: 'star',
    tile: 'bg-gradient-to-br from-slate-50 via-slate-300 to-slate-500 text-slate-800 shadow-[0_0.2rem_0_#64748b]',
  },
  {
    id: 'pro',
    icon: 'rocket',
    tile: 'bg-gradient-to-br from-amber-100 via-amber-300 to-amber-600 text-amber-950 shadow-[0_0.2rem_0_#b45309]',
  },
]

function themePath(themeId) {
  return themeId === THEMES[0].id ? paths.game : `${paths.game}?tema=${themeId}`
}

export default function HomeGameSection() {
  const { t } = useI18n()

  return (
    <section aria-labelledby="home-game" className="page-container py-12 sm:py-16">
      <header className="mb-8 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <hgroup>
          <Eyebrow>{t('home.game.eyebrow')}</Eyebrow>
          <h2 id="home-game" className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t('home.game.title')}
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-muted">{t('home.game.description')}</p>
        </hgroup>
        <MiniKeyboard className="hidden justify-self-center sm:grid" />
      </header>

      <article
        aria-labelledby="home-game-name"
        className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl border border-brand-700 bg-gradient-to-br from-brand-700 via-brand-900 to-[#0b0a24] p-5 text-white shadow-[0_1.5rem_3rem_-1.25rem_rgba(30,27,75,0.75)] sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10"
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
          <section aria-labelledby="home-game-levels" className="grid basis-full gap-4">
            <h4 id="home-game-levels" className="text-xs font-bold uppercase tracking-[0.16em] text-brand-200">
              {t('home.game.levelsLabel')}
            </h4>
            <ol className="grid max-w-xl grid-cols-3 gap-2">
              {LEVEL_STEPS.map((step, index) => (
                <li
                  key={step.id}
                  className="relative grid justify-items-center gap-1.5 text-center after:absolute after:left-[calc(50%+2rem)] after:top-6 after:h-0.5 after:w-[calc(100%-3.5rem)] after:rounded-full after:bg-white/25 last:after:hidden"
                >
                  <span
                    aria-hidden="true"
                    className={`relative grid h-12 w-12 place-items-center rounded-full ${step.tile}`}
                  >
                    <Icon name={step.icon} className="h-6 w-6" />
                    <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-amber-400 text-[0.7rem] font-bold text-brand-950 ring-2 ring-brand-900">
                      {index + 1}
                    </span>
                  </span>
                  <strong className="text-sm font-bold">{t(`game.levelNames.${step.id}`)}</strong>
                  <span className="text-xs leading-tight text-brand-100">{t(`home.game.levelHints.${step.id}`)}</span>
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
