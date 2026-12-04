import ChatPreviewMessage from '@/features/forum/components/ChatPreviewMessage'
import ForumChannels from '@/features/forum/components/ForumChannels'
import { useChannelActivity } from '@/features/forum/hooks/useChannelActivity'
import { forumService } from '@/features/forum/services/forumService'
import EmptyState from '@/shared/components/EmptyState'
import ListSkeleton from '@/shared/components/ListSkeleton'
import QueryBoundary from '@/shared/components/QueryBoundary'
import { illustrations } from '@/shared/config/illustrations'
import { paths } from '@/shared/config/paths'
import { useRequest } from '@/shared/hooks/useRequest'
import { useI18n } from '@/shared/i18n/useI18n'
import HomeSection from './HomeSection'

const LATEST_MESSAGES = 3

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
      headerIllustration={illustrations.forum}
      className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:content-start lg:gap-x-8"
    >
      <ForumChannels category={null} fresh={fresh} compact className="mb-6 lg:mb-0" />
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
                {messages.map((message) => (
                  <li key={`${message.kind}-${message.id}`}>
                    <ChatPreviewMessage message={message} />
                  </li>
                ))}
              </ol>
            )
          }
        </QueryBoundary>
      </section>
    </HomeSection>
  )
}
