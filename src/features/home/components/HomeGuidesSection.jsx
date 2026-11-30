import GuideKeywordBoard from '@/features/guides/components/GuideKeywordBoard'
import { GUIDE_CATEGORIES, categoryOf } from '@/features/guides/config/categories'
import { guidesService } from '@/features/guides/services/guidesService'
import ErrorState from '@/shared/components/ErrorState'
import Eyebrow from '@/shared/components/Eyebrow'
import Icon from '@/shared/components/Icon'
import Time from '@/shared/components/Time'
import { paths } from '@/shared/config/paths'
import { useRequest } from '@/shared/hooks/useRequest'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

function onePerCategory(guides) {
  return GUIDE_CATEGORIES.map((category) => guides.find((guide) => guide.category === category.value)).filter(Boolean)
}

function Capsule({ className }) {
  return (
    <span aria-hidden="true" className={cx('pointer-events-none absolute -z-10 block', className)}>
      <span className="flex h-full w-full overflow-hidden rounded-full shadow-[0_40px_60px_-20px_rgba(0,0,0,0.6)]">
        <span className="relative w-1/2 bg-gradient-to-b from-white to-[#d9d3fb]">
          <span className="absolute inset-x-[18%] top-[14%] h-[18%] rounded-full bg-white/90 blur-[2px]" />
        </span>
        <span className="relative w-1/2 bg-[radial-gradient(circle_at_30%_25%,#c4b5fd_0%,#7c5cf6_40%,#4c1dd6_80%,#2e1a8a_100%)]">
          <span className="absolute inset-x-[18%] top-[14%] h-[18%] rounded-full bg-white/40 blur-[2px]" />
        </span>
      </span>
    </span>
  )
}

function FeaturedGuide({ guide }) {
  const { t, lang } = useI18n()
  const detail = useRequest(`guides:${guide.slug}:${lang}`, ({ signal }) => guidesService.get(guide.slug, { signal }))
  const keywords = detail.data?.keywords ?? []
  const category = categoryOf(guide.category)

  return (
    <article className="group relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] bg-surface shadow-[0_2px_0_rgba(255,255,255,0.15),0_30px_60px_-24px_rgba(0,0,0,0.7)] ring-1 ring-white/10 transition-transform duration-300 hover:-translate-y-1">
      <header className="flex items-center gap-3 bg-gradient-to-r from-brand-600 via-brand-700 to-violet-700 px-6 py-3.5 text-white">
        <span aria-hidden="true" className="hidden gap-1.5 sm:flex">
          <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/90" />
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wide">
          <Icon name={category.icon} className="h-4 w-4" />
          {t(`guides.categories.${category.value}`)}
        </span>
        <span className="ml-auto whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
          {t('home.guides.featured')}
        </span>
      </header>
      <section className="grid flex-1 gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_16rem] md:items-center">
        <hgroup className="flex h-full flex-col">
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gradient-to-br from-brand-500 to-violet-500" />
            <Time value={guide.publishedAt} />
          </p>
          <h3 lang={guide.language} className="mt-3 text-2xl font-bold leading-tight text-ink sm:text-3xl">
            <Link
              to={paths.guideDetail(guide)}
              className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent"
            >
              {guide.title}
            </Link>
          </h3>
          <p lang={guide.language} className="mt-4 text-lg leading-relaxed text-ink-muted">
            {guide.description}
          </p>
          <span
            aria-hidden="true"
            className="pointer-events-none mt-auto inline-flex w-fit items-center gap-3 rounded-full bg-brand-600 py-1.5 pl-5 pr-1.5 font-semibold text-white shadow-[0_4px_0_#312e81] transition-transform group-hover:-translate-y-0.5"
          >
            {t('home.guides.read')}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition-transform group-hover:translate-x-1">
              <Icon name="arrow-right" className="h-4 w-4" />
            </span>
          </span>
        </hgroup>
        {keywords.length > 0 && <GuideKeywordBoard keywords={keywords} className="hidden md:block" />}
      </section>
    </article>
  )
}

function GuideCapsule({ guide, delay }) {
  const { t } = useI18n()
  const category = categoryOf(guide.category)
  return (
    <article
      style={{ animationDelay: `${delay}ms` }}
      className="group relative flex animate-rise-in items-center gap-4 rounded-full bg-white/[0.07] py-2 pl-2 pr-5 ring-1 ring-white/15 transition-all duration-300 hover:translate-x-1 hover:bg-white/[0.12] hover:ring-brand-300/60"
    >
      <span
        aria-hidden="true"
        className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#c4b5fd_0%,#7c5cf6_38%,#4c1dd6_78%,#2e1a8a_100%)] text-white shadow-[0_10px_18px_-6px_rgba(124,92,246,0.8),inset_0_-3px_6px_rgba(0,0,0,0.25)]"
      >
        <span className="absolute left-2.5 top-2 h-3 w-4 rounded-full bg-white/50 blur-[2px]" />
        <Icon name={category.icon} className="relative h-6 w-6" />
      </span>
      <hgroup className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">
          {t(`guides.categories.${category.value}`)}
        </p>
        <h3 lang={guide.language} className="mt-0.5 font-bold leading-snug text-white">
          <Link
            to={paths.guideDetail(guide)}
            className="after:absolute after:inset-0 after:rounded-full after:content-[''] group-hover:text-brand-100"
          >
            {guide.title.split(':')[0]}
          </Link>
        </h3>
      </hgroup>
      <Icon
        name="arrow-right"
        className="pointer-events-none h-5 w-5 shrink-0 text-brand-200 transition-transform group-hover:translate-x-1"
      />
    </article>
  )
}

export default function HomeGuidesSection() {
  const { t, lang } = useI18n()
  const request = useRequest(`guides:list:${lang}`, ({ signal }) => guidesService.list({ signal }))
  const [featured, ...others] = request.data ?? []

  if (!request.error && !featured) return null

  return (
    <section
      aria-labelledby="home-guides"
      className="page-gutter page-section relative isolate overflow-hidden bg-[#1b1446] text-white dark:bg-[#130e35]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(60rem_30rem_at_85%_0%,rgba(124,92,246,0.45),transparent_70%),radial-gradient(40rem_24rem_at_0%_100%,rgba(76,29,214,0.5),transparent_70%)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <Capsule className="-right-10 top-16 hidden h-28 w-64 rotate-[-28deg] animate-drift lg:block xl:right-[4%]" />

      <header className="mb-10 lg:pr-72 xl:pr-80">
        <hgroup>
          <Eyebrow tone="dark">{t('home.guides.eyebrow')}</Eyebrow>
          <h2 id="home-guides" className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {t('home.guides.title')}
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-brand-100">{t('home.guides.description')}</p>
        </hgroup>
      </header>

      {request.error ? (
        <ErrorState error={request.error} title={t('home.guides.error')} onRetry={request.reload} />
      ) : (
        <>
          <ul className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <li>
              <FeaturedGuide guide={featured} />
            </li>
            {others.length > 0 && (
              <li>
                <ul aria-label={t('home.guides.more')} className="grid h-full content-center gap-4">
                  {onePerCategory(others).map((guide, index) => (
                    <li key={guide.id}>
                      <GuideCapsule guide={guide} delay={index * 120} />
                    </li>
                  ))}
                </ul>
              </li>
            )}
          </ul>

          <footer className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label={t('home.guides.topics')}>
              <ul className="flex flex-wrap gap-2.5">
                {GUIDE_CATEGORIES.map((category) => (
                  <li key={category.value}>
                    <Link
                      to={`${paths.guides}?categoria=${category.slug}`}
                      className="inline-flex min-h-[2.75rem] items-center gap-2 rounded-full bg-white/[0.07] px-4 text-sm font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15"
                    >
                      <Icon name={category.icon} className="h-4 w-4 text-brand-200" />
                      {t(`guides.categories.${category.value}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link
              to={paths.guides}
              className="group inline-flex min-h-[3rem] w-fit items-center gap-3 rounded-full bg-white py-1.5 pl-6 pr-1.5 font-semibold text-[#2e2477] shadow-[0_4px_0_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5"
            >
              {t('home.guides.link')}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white transition-transform group-hover:translate-x-0.5">
                <Icon name="arrow-right" className="h-5 w-5" />
              </span>
            </Link>
          </footer>
        </>
      )}
    </section>
  )
}
