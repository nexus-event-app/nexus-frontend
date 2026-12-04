import { useParams } from 'react-router-dom'
import Breadcrumbs from '@/shared/components/Breadcrumbs'
import ErrorState from '@/shared/components/ErrorState'
import JsonLd from '@/shared/components/JsonLd'
import { detailFallback } from '@/shared/components/DetailFallback'
import PageMain from '@/shared/components/PageMain'
import Seo from '@/shared/components/Seo'
import { paths } from '@/shared/config/paths'
import { parseIdSlug } from '@/shared/utils/slug'
import { excerpt } from '@/shared/utils/text'
import { Link } from '@/shared/i18n/router'
import Icon from '@/shared/components/Icon'
import { discussionCategories } from '@/shared/config/catalogs'
import CommentsSection from '../components/CommentsSection'
import ForumChannels from '../components/ForumChannels'
import ForumRules from '../components/ForumRules'
import ChannelThreads from '../components/ChannelThreads'
import DiscussionArticle from '../components/DiscussionArticle'
import { useComments } from '../hooks/useComments'
import { useDiscussion } from '../hooks/useDiscussion'
import { buildDiscussionData } from '../utils/structuredData'
import { useI18n } from '@/shared/i18n/useI18n'

export default function DiscussionDetailPage() {
  const { t } = useI18n()
  const { idSlug } = useParams()
  const { id, slug } = parseIdSlug(idSlug)
  const request = useDiscussion(id)
  const comments = useComments(id)
  const discussion = request.data

  const fallback = detailFallback({
    id,
    slug,
    request: request,
    errorTitle: t('forum.detail.error'),
    canonicalPath: paths.discussionDetail,
  })
  if (fallback) return fallback

  const path = paths.discussionDetail(discussion)
  const channelName = discussionCategories.labelOf(discussion.category)
  const channelSlug = discussionCategories.items.find((item) => item.value === discussion.category)?.slug
  const channelPath = channelSlug ? `${paths.forum}?categoria=${channelSlug}` : paths.forum

  return (
    <PageMain className="page-container page-section relative isolate grid grid-cols-1 content-start gap-x-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,22rem)_minmax(0,1fr)]">
      <Seo
        title={discussion.title}
        description={excerpt(discussion.content, 160)}
        path={path}
        type="article"
        publishedTime={discussion.createdAt}
        modifiedTime={discussion.updatedAt}
        translated={false}
      />
      <JsonLd data={buildDiscussionData(discussion, comments.data)} />
      <span aria-hidden="true" className="bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
      <Breadcrumbs
        className="col-span-full"
        items={[
          { label: t('forum.breadcrumb'), to: paths.forum },
          { label: channelName, to: channelPath },
          { label: excerpt(discussion.title, 60), to: path },
        ]}
      />
      <Link
        to={channelPath}
        className="mt-4 inline-flex min-h-[2.75rem] items-center gap-2 justify-self-start font-semibold text-accent hover:underline lg:hidden"
      >
        <Icon name="arrow-left" className="h-4 w-4" />
        {t('forum.detail.backTo', { channel: channelName })}
      </Link>
      <DiscussionArticle
        className="mt-6 min-w-0 lg:col-start-2 lg:row-start-2 xl:col-start-3"
        discussion={discussion}
        commentCount={comments.data?.length ?? discussion.commentCount}
        onChange={(updated) => request.mutate(() => updated)}
      />
      <CommentsSection
        className="min-w-0 lg:col-start-2 lg:row-start-3 xl:col-start-3"
        discussion={discussion}
        comments={comments}
        onDiscussionChange={(updated) => request.mutate(() => updated)}
      />
      <ForumChannels
        category={discussion.category}
        className="hidden lg:sticky lg:top-24 lg:col-start-1 lg:row-span-3 lg:row-start-2 lg:mt-6 lg:block lg:self-start"
      />
      <ChannelThreads
        category={discussion.category}
        currentId={discussion.id}
        title={t('forum.detail.moreIn', { channel: channelName })}
        className="hidden xl:sticky xl:top-24 xl:col-start-2 xl:row-span-3 xl:row-start-2 xl:mt-6 xl:block xl:self-start"
      />
      <ForumRules className="mt-12 lg:col-start-2 xl:col-start-3" />
    </PageMain>
  )
}
