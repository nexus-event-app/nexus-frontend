import { Link } from '@/shared/i18n/router'
import Breadcrumbs from '@/shared/components/Breadcrumbs'
import ButtonLink from '@/shared/components/ButtonLink'
import EmptyState from '@/shared/components/EmptyState'
import Icon from '@/shared/components/Icon'
import ListSkeleton from '@/shared/components/ListSkeleton'
import Illustration from '@/shared/components/Illustration'
import { illustrations } from '@/shared/config/illustrations'
import Eyebrow from '@/shared/components/Eyebrow'
import PageMain from '@/shared/components/PageMain'
import Pagination from '@/shared/components/Pagination'
import QueryBoundary from '@/shared/components/QueryBoundary'
import SearchBar from '@/shared/components/SearchBar'
import Seo from '@/shared/components/Seo'
import { discussionCategories } from '@/shared/config/catalogs'
import { paths } from '@/shared/config/paths'
import ChannelIcon from '../components/ChannelIcon'
import ForumChannels from '../components/ForumChannels'
import ForumRules from '../components/ForumRules'
import ThreadItem from '../components/ThreadItem'
import { useDiscussionsList } from '../hooks/useDiscussionsList'
import { newThreadPath } from '../utils/newThreadPath'
import { useI18n } from '@/shared/i18n/useI18n'

export default function ForumPage() {
  const { t } = useI18n()
  const list = useDiscussionsList()
  const { page, category, search, hasFilters, setFilters, buildHref } = list
  const channelName = category ? discussionCategories.labelOf(category) : t('forum.channels.all')

  const heading = category
    ? t('forum.list.categoryHeading', { category: channelName.toLowerCase() })
    : t('forum.list.heading')

  return (
    <PageMain className="page-container page-section relative isolate grid grid-cols-1 content-start gap-x-6 gap-y-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,26rem)_minmax(0,1fr)]">
      <Seo
        title={`${category ? heading : t('forum.list.seoTitle')}${page > 1 ? t('common.pageSuffix', { page }) : ''}`}
        description={t('forum.list.seoDescription')}
        path={page > 1 ? `${paths.forum}?page=${page}` : paths.forum}
        robots={hasFilters ? 'noindex,follow' : 'index,follow'}
      />
      <span aria-hidden="true" className="bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
      <Breadcrumbs className="col-span-full" items={[{ label: t('forum.breadcrumb'), to: paths.forum }]} />
      <header className="col-span-full grid items-end gap-x-10 gap-y-5 sm:grid-cols-[minmax(0,1fr)_auto]">
        <hgroup>
          <Eyebrow>{t('forum.list.eyebrow')}</Eyebrow>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink sm:text-5xl">{heading}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t('forum.list.description')}</p>
        </hgroup>
        <ButtonLink to={newThreadPath(category)} size="lg" className="shadow-pop">
          <Icon name="plus" className="h-5 w-5" />
          {t('forum.list.newDiscussion')}
        </ButtonLink>
      </header>

      <ForumChannels category={category} className="lg:sticky lg:top-24 lg:row-span-2 lg:self-start" />

      <section
        aria-labelledby="forum-channel-heading"
        aria-busy={list.loading}
        className="min-w-0 self-start overflow-hidden rounded-card border border-slate-200 bg-surface shadow-card lg:row-span-2"
      >
        <header className="grid gap-3 border-b border-slate-200 px-4 py-4">
          <h2 id="forum-channel-heading" className="flex items-center gap-3 text-lg font-bold text-ink">
            {category ? (
              <ChannelIcon category={category} />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.625rem] bg-accent-soft text-accent"
              >
                <Icon name="sparkles" className="h-[1.125rem] w-[1.125rem]" />
              </span>
            )}
            {channelName}
          </h2>
          <search>
            <SearchBar
              compact
              value={search}
              onSearch={(value) => setFilters({ q: value }, { replace: true })}
              label={t('forum.list.searchLabel')}
              placeholder={t('forum.list.searchPlaceholder')}
            />
          </search>
        </header>
        <QueryBoundary
          data={list.data}
          error={list.error}
          onRetry={list.reload}
          skeleton={<ListSkeleton />}
          errorTitle={t('forum.list.error')}
        >
          {(result) =>
            result.content.length === 0 ? (
              <EmptyState
                icon="chat"
                title={t('forum.list.emptyTitle')}
                description={hasFilters ? t('forum.list.emptyFiltered') : t('forum.list.empty')}
                action={
                  hasFilters || page > 1 ? (
                    <Link to={paths.forum} className="btn btn-secondary">
                      {t('forum.list.seeAll')}
                    </Link>
                  ) : (
                    <ButtonLink to={newThreadPath(category)}>{t('forum.list.createFirst')}</ButtonLink>
                  )
                }
              />
            ) : (
              <>
                <p role="status" className="px-4 pt-3 text-sm font-medium text-ink-muted">
                  {t('forum.list.count', { count: result.totalElements })}
                </p>
                <ul>
                  {result.content.map((discussion) => (
                    <li key={discussion.id}>
                      <ThreadItem discussion={discussion} />
                    </li>
                  ))}
                </ul>
                <Pagination page={page} totalPages={result.totalPages} buildHref={buildHref} />
              </>
            )
          }
        </QueryBoundary>
      </section>

      <aside
        aria-labelledby="forum-pick-heading"
        className="hidden self-start rounded-card border border-dashed border-accent-line bg-surface/70 px-8 py-10 text-center xl:col-start-3 xl:row-start-3 xl:grid xl:justify-items-center"
      >
        <Illustration {...illustrations.forum} className="w-full max-w-xs" />
        <h2 id="forum-pick-heading" className="mt-6 text-xl font-bold text-ink">
          {t('forum.list.pickTitle')}
        </h2>
        <p className="mt-2 max-w-sm leading-relaxed text-ink-muted">{t('forum.list.pickText')}</p>
      </aside>

      <ForumRules className="mt-6 lg:col-start-2 xl:col-start-3 xl:row-start-4 xl:mt-0" />
    </PageMain>
  )
}
