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

function onePerCategory(guides) {
  return GUIDE_CATEGORIES.map((category) => guides.find((guide) => guide.category === category.value)).filter(Boolean)
}

function AllGuidesCapsule() {
  const { t } = useI18n()
  return (
    <Link to={paths.guides} className="group block w-fit justify-self-start [perspective:800px] lg:justify-self-end">
      <span className="block animate-float">
        <span className="flex h-14 overflow-hidden rounded-full text-sm font-bold shadow-[0_18px_30px_-12px_rgba(46,36,119,0.55),0_4px_0_rgba(46,36,119,0.18)] ring-1 ring-[#e3defc] transition-transform duration-500 [transform:rotate(-6deg)_rotateY(14deg)] group-hover:[transform:rotate(0deg)_translateY(-3px)] dark:ring-white/10">
          <span className="relative flex items-center bg-gradient-to-b from-white to-[#e4dffd] pl-6 pr-3 text-[#2e2477]">
            <span className="absolute inset-x-5 top-1.5 h-2.5 rounded-full bg-white blur-[2px]" />
            <span className="relative">{t('home.guides.capsuleStart')}</span>
          </span>{' '}
          <span className="relative flex items-center gap-2 bg-gradient-to-b from-[#6d4ef0] to-[#4c1dd6] pl-3 pr-4 text-white">
            <span className="absolute inset-x-4 top-1.5 h-2.5 rounded-full bg-white/30 blur-[2px]" />
            <span className="relative">{t('home.guides.capsuleEnd')}</span>
            <Icon name="arrow-right" className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
      </span>
    </Link>
  )
}

function FeaturedGuide({ guide }) {
  const { t, lang } = useI18n()
  const detail = useRequest(`guides:${guide.slug}:${lang}`, ({ signal }) => guidesService.get(guide.slug, { signal }))
  const keywords = detail.data?.keywords ?? []
  const category = categoryOf(guide.category)

  return (
    <article className="group relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-pop">
      <header className="flex items-center gap-2.5 bg-gradient-to-r from-brand-600 via-brand-700 to-violet-700 px-5 py-2.5 text-sm text-white">
        <span aria-hidden="true" className="hidden gap-1.5 sm:flex">
          <span className="h-2 w-2 rounded-full bg-white/40" />
          <span className="h-2 w-2 rounded-full bg-white/60" />
          <span className="h-2 w-2 rounded-full bg-white/90" />
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Icon name={category.icon} className="h-4 w-4" />
          {t(`guides.categories.${category.value}`)}
        </span>
        <span className="ml-auto whitespace-nowrap rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider">
          {t('home.guides.featured')}
        </span>
      </header>
      <section className="grid flex-1 gap-4 p-5 md:grid-cols-[minmax(0,1fr)_11rem] md:items-center">
        <hgroup className="flex h-full flex-col">
          <p className="flex items-center gap-2 text-xs text-ink-muted">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-brand-500 to-violet-500"
            />
            <Time value={guide.publishedAt} />
          </p>
          <h3 lang={guide.language} className="mt-2 text-lg font-bold leading-snug text-ink">
            <Link
              to={paths.guideDetail(guide)}
              className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent"
            >
              {guide.title}
            </Link>
          </h3>
          <p lang={guide.language} className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {guide.description}
          </p>
          <span
            aria-hidden="true"
            className="pointer-events-none mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-accent"
          >
            {t('home.guides.read')}
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft transition-all duration-300 group-hover:translate-x-1 group-hover:bg-brand-600 group-hover:text-white">
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </span>
          </span>
        </hgroup>
        {keywords.length > 0 && (
          <GuideKeywordBoard keywords={keywords.slice(0, 6)} className="hidden [zoom:0.62] md:block" />
        )}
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
      className="group relative flex animate-rise-in items-center gap-3 rounded-full border border-slate-200 bg-surface py-1.5 pl-1.5 pr-4 shadow-card transition-all duration-300 hover:translate-x-1 hover:border-accent-line hover:shadow-pop"
    >
      <span
        aria-hidden="true"
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#c4b5fd_0%,#7c5cf6_38%,#4c1dd6_78%,#2e1a8a_100%)] text-white shadow-[0_6px_12px_-4px_rgba(124,92,246,0.7),inset_0_-2px_4px_rgba(0,0,0,0.25)]"
      >
        <span className="absolute left-2 top-1.5 h-2 w-3 rounded-full bg-white/50 blur-[2px]" />
        <Icon name={category.icon} className="relative h-5 w-5" />
      </span>
      <hgroup className="min-w-0 flex-1">
        <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-accent">
          {t(`guides.categories.${category.value}`)}
        </p>
        <h3 lang={guide.language} className="line-clamp-2 text-sm font-bold leading-snug text-ink">
          <Link
            to={paths.guideDetail(guide)}
            className="after:absolute after:inset-0 after:rounded-full after:content-[''] group-hover:text-accent"
          >
            {guide.title.split(':')[0]}
          </Link>
        </h3>
      </hgroup>
      <Icon
        name="arrow-right"
        className="pointer-events-none h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-1"
      />
    </article>
  )
}

export default function HomeGuidesSection() {
  const { t, lang } = useI18n()
  const request = useRequest(`guides:list:${lang}`, ({ signal }) => guidesService.list({ signal }))
  const [featured, ...others] = request.data ?? []
  const byCategory = onePerCategory(others)

  if (!request.error && !featured) return null

  return (
    <section aria-labelledby="home-guides" className="page-container py-14 sm:py-16">
      <header className="mb-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <hgroup>
          <Eyebrow>{t('home.guides.eyebrow')}</Eyebrow>
          <h2 id="home-guides" className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t('home.guides.title')}
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-muted">{t('home.guides.description')}</p>
        </hgroup>
        <AllGuidesCapsule />
      </header>

      {request.error ? (
        <ErrorState error={request.error} title={t('home.guides.error')} onRetry={request.reload} />
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <li>
            <FeaturedGuide guide={featured} />
          </li>
          {byCategory.length > 0 && (
            <li>
              <ul
                aria-label={t('home.guides.more')}
                className="grid h-full grid-cols-[minmax(0,1fr)] content-center gap-2.5"
              >
                {byCategory.map((guide, index) => (
                  <li key={guide.id}>
                    <GuideCapsule guide={guide} delay={index * 100} />
                  </li>
                ))}
              </ul>
            </li>
          )}
        </ul>
      )}
    </section>
  )
}
