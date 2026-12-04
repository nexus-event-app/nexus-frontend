import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Breadcrumbs from '@/shared/components/Breadcrumbs'
import Illustration from '@/shared/components/Illustration'
import { illustrations } from '@/shared/config/illustrations'
import Eyebrow from '@/shared/components/Eyebrow'
import PageMain from '@/shared/components/PageMain'
import Seo from '@/shared/components/Seo'
import { discussionCategories } from '@/shared/config/catalogs'
import { paths } from '@/shared/config/paths'
import { useI18n } from '@/shared/i18n/useI18n'
import ChannelChat from '../components/ChannelChat'
import ForumChannels from '../components/ForumChannels'
import { DEFAULT_CHANNEL, channelHref } from '../config/channels'
import ForumRules from '../components/ForumRules'
import { useChannelActivity } from '../hooks/useChannelActivity'
import { markChannelVisited } from '../utils/channelVisits'

const RULES_ID = 'normas-del-foro'

export default function ForumPage() {
  const { t } = useI18n()
  const [searchParams] = useSearchParams()
  const category = discussionCategories.fromSlug(searchParams.get('categoria')) || DEFAULT_CHANNEL
  const [visits, setVisits] = useState(0)
  const fresh = useChannelActivity(category, visits)
  const isDefault = category === DEFAULT_CHANNEL
  const channelName = discussionCategories.labelOf(category)

  const handleSeen = useCallback((seenCategory) => {
    markChannelVisited(seenCategory)
    setVisits((count) => count + 1)
  }, [])

  return (
    <PageMain className="page-container page-section relative isolate grid grid-cols-1 content-start gap-x-6 gap-y-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Seo
        title={isDefault ? t('forum.list.seoTitle') : t('forum.list.categoryHeading', { category: channelName })}
        description={t('forum.list.seoDescription')}
        path={channelHref(category)}
        robots={isDefault ? 'index,follow' : 'noindex,follow'}
      />
      <span aria-hidden="true" className="bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
      <Breadcrumbs className="col-span-full" items={[{ label: t('forum.breadcrumb'), to: paths.forum }]} />
      <header className="col-span-full grid items-end gap-x-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <hgroup>
          <Eyebrow>{t('forum.list.eyebrow')}</Eyebrow>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink sm:text-5xl">{t('forum.list.heading')}</h1>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-muted">{t('forum.list.description')}</p>
        </hgroup>
        <Illustration {...illustrations.forum} className="-mb-5 -mt-28 hidden xl:block" />
      </header>
      <ForumChannels category={category} fresh={fresh} className="lg:sticky lg:top-24 lg:self-start" />
      <ChannelChat category={category} rulesId={RULES_ID} onSeen={handleSeen} />
      <ForumRules id={RULES_ID} className="mt-8 lg:col-start-2" />
    </PageMain>
  )
}
