import GameWordmark from '@/features/game/components/GameWordmark'
import Icon from '@/shared/components/Icon'
import { paths } from '@/shared/config/paths'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'

const CARD =
  'group relative grid h-full grid-rows-[auto_1fr_auto] gap-4 overflow-hidden rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 focus-within:-translate-y-1 sm:p-8'

const HINT =
  'pointer-events-none inline-flex items-center gap-2 justify-self-start rounded-full px-5 py-2.5 text-sm font-bold transition-transform group-hover:translate-x-1'

export default function HomeHighlights() {
  const { t } = useI18n()

  return (
    <section aria-labelledby="home-highlights" className="page-gutter pb-14 sm:pb-16">
      <h2 id="home-highlights" className="sr-only">
        {t('home.highlights.title')}
      </h2>
      <ul className="grid gap-5 md:grid-cols-2 lg:gap-8">
        <li>
          <article
            className={`${CARD} bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#4c1d95] text-white shadow-[0_4px_0_#1e1b4b,0_24px_40px_-20px_rgba(49,46,129,0.7)] ring-1 ring-white/10`}
          >
            <hgroup className="grid justify-items-start gap-4">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
                <Icon name="sparkles" className="h-4 w-4" />
                {t('home.highlights.gameEyebrow')}
              </p>
              <h3>
                <Link
                  to={paths.game}
                  className="block rounded-xl py-1 after:absolute after:inset-0 after:content-[''] focus-visible:outline-white"
                >
                  <GameWordmark size="md" />
                </Link>
              </h3>
            </hgroup>
            <p className="max-w-md leading-relaxed text-indigo-100">{t('home.highlights.gameText')}</p>
            <span aria-hidden="true" className={`${HINT} bg-amber-300 text-[#1e1b4b]`}>
              {t('home.highlights.gameCta')}
              <Icon name="arrow-right" className="h-4 w-4" />
            </span>
          </article>
        </li>
        <li>
          <article
            className={`${CARD} bg-gradient-to-br from-orange-50 via-amber-50 to-white text-brand-ink shadow-[0_4px_0_#fdba74,0_24px_40px_-20px_rgba(194,65,12,0.45)] ring-1 ring-orange-200 dark:from-orange-500/15 dark:via-amber-500/10 dark:to-white/5 dark:text-white dark:shadow-[0_4px_0_rgba(0,0,0,0.35),0_24px_40px_-20px_rgba(0,0,0,0.8)] dark:ring-white/10`}
          >
            <hgroup className="grid justify-items-start gap-4">
              <p className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-orange-800 dark:bg-orange-500/20 dark:text-orange-200">
                <Icon name="academic" className="h-4 w-4" />
                {t('home.highlights.guidesTitle')}
              </p>
              <h3 className="text-2xl font-bold leading-tight sm:text-3xl">
                <Link
                  to={paths.guides}
                  className="inline-flex items-center gap-3 after:absolute after:inset-0 after:content-['']"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-4 w-8 shrink-0 -rotate-[35deg] overflow-hidden rounded-full shadow-[0_2px_0_rgba(0,0,0,0.2)] transition-transform duration-300 group-hover:-rotate-[10deg]"
                  >
                    <span className="flex-1 bg-orange-600" />
                    <span className="flex-1 rounded-r-full border-2 border-l-0 border-orange-600 bg-white" />
                  </span>
                  <span>
                    {t('home.highlights.guidesNameFirst')}{' '}
                    <span className="inline-block bg-[linear-gradient(transparent_55%,theme(colors.orange.300)_55%,theme(colors.orange.300)_90%,transparent_90%)] px-1 dark:bg-[linear-gradient(transparent_55%,theme(colors.orange.700)_55%,theme(colors.orange.700)_90%,transparent_90%)]">
                      {t('home.highlights.guidesNameSecond')}
                    </span>
                  </span>
                </Link>
              </h3>
            </hgroup>
            <p className="max-w-md leading-relaxed text-ink-soft">{t('home.highlights.guidesText')}</p>
            <span
              aria-hidden="true"
              className={`${HINT} bg-orange-700 text-white dark:bg-orange-400 dark:text-[#1e1b4b]`}
            >
              {t('home.highlights.guidesCta')}
              <Icon name="arrow-right" className="h-4 w-4" />
            </span>
          </article>
        </li>
      </ul>
    </section>
  )
}
