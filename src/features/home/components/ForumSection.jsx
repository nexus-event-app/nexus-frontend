import ChatPreviewMessage from '@/features/forum/components/ChatPreviewMessage'
import ForumChannels from '@/features/forum/components/ForumChannels'
import { useChannelActivity } from '@/features/forum/hooks/useChannelActivity'
import { forumService } from '@/features/forum/services/forumService'
import EmptyState from '@/shared/components/EmptyState'
import Icon from '@/shared/components/Icon'
import ListSkeleton from '@/shared/components/ListSkeleton'
import QueryBoundary from '@/shared/components/QueryBoundary'
import { paths } from '@/shared/config/paths'
import { useRequest } from '@/shared/hooks/useRequest'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'
import HomeSection from './HomeSection'

const LATEST_MESSAGES = 4
const MOBILE_MESSAGES = 3

export default function ForumSection() {
  const { t } = useI18n()
  const request = useRequest(`forum-latest:${LATEST_MESSAGES}`, ({ signal }) =>
    forumService.latest(LATEST_MESSAGES, { signal }),
  )
  const fresh = useChannelActivity(null)

  return (
    <HomeSection
      id="home-forum"
      eyebrow={t('home.forum.eyebrow')}
      title={t('home.forum.title')}
      description={t('home.forum.description')}
      linkTo={paths.forum}
      linkLabel={t('home.forum.link')}
      tinted
      className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:content-start lg:gap-x-8"
    >
      <ForumChannels category={null} fresh={fresh} className="mb-6 lg:mb-0" />
      <section
        aria-labelledby="home-forum-latest"
        className="min-w-0 self-start overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-card"
      >
        <h3 id="home-forum-latest" className="sr-only">
          {t('home.forum.latest')}
        </h3>
        <QueryBoundary
          data={request.data}
          error={request.error}
          onRetry={request.reload}
          skeleton={<ListSkeleton className="m-5" rows={3} />}
          errorTitle={t('home.forum.error')}
        >
          {(messages) =>
            messages.length === 0 ? (
              <EmptyState icon="chat" title={t('home.forum.emptyTitle')} description={t('home.forum.emptyText')} />
            ) : (
              <ol className="grid gap-1 p-2 sm:p-3">
                {messages.map((message, index) => (
                  <li
                    key={`${message.kind}-${message.id}`}
                    className={index >= MOBILE_MESSAGES ? 'hidden lg:block' : undefined}
                  >
                    <ChatPreviewMessage message={message} />
                  </li>
                ))}
              </ol>
            )
          }
        </QueryBoundary>
        <footer className="border-t border-slate-200 p-3 sm:px-5 sm:py-4">
          <Link
            to={paths.forum}
            className="group flex items-center gap-3 rounded-control focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <span
              aria-hidden="true"
              className="hidden flex-1 rounded-control border border-slate-300 px-3.5 py-3 text-ink-muted transition-colors group-hover:border-accent-line sm:block dark:border-slate-600"
            >
              {t('home.forum.placeholder')}
            </span>
            <span className="btn btn-primary inline-flex flex-1 items-center justify-center gap-2 sm:flex-none">
              <Icon name="chat" className="h-5 w-5" />
              {t('home.forum.create')}
            </span>
          </Link>
        </footer>
      </section>
    </HomeSection>
  )
}
