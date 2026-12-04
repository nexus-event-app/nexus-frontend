import { Link } from '@/shared/i18n/router'
import Icon from '@/shared/components/Icon'
import { discussionCategories } from '@/shared/config/catalogs'
import { paths } from '@/shared/config/paths'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { CHANNEL_GROUPS } from '../config/channels'
import ChannelIcon from './ChannelIcon'

const SLUGS = Object.fromEntries(discussionCategories.items.map((item) => [item.value, item.slug]))

function channelHref(category) {
  return category ? `${paths.forum}?categoria=${SLUGS[category]}` : paths.forum
}

function ChannelLink({ category, active, children }) {
  return (
    <Link
      to={channelHref(category)}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'flex min-h-[2.75rem] items-center gap-3 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[0.9375rem] font-medium transition-colors',
        'border border-slate-200 bg-surface lg:border-transparent lg:bg-transparent',
        active
          ? '!border-accent-line !bg-accent-soft font-bold text-accent'
          : 'text-ink-soft hover:bg-slate-100 hover:text-ink',
      )}
    >
      {children}
    </Link>
  )
}

export default function ForumChannels({ category = '', className }) {
  const { t } = useI18n()
  return (
    <nav aria-label={t('forum.channels.label')} className={cx('min-w-0', className)}>
      <ul className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:gap-5 lg:overflow-visible lg:p-0">
        <li className="shrink-0">
          <ChannelLink category="" active={!category}>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.625rem] bg-accent-soft text-accent"
            >
              <Icon name="sparkles" className="h-[1.125rem] w-[1.125rem]" />
            </span>
            {t('forum.channels.all')}
          </ChannelLink>
        </li>
        {CHANNEL_GROUPS.map((group) => (
          <li key={group.id} className="flex shrink-0 gap-2 lg:grid lg:gap-1">
            <span
              id={`forum-group-${group.id}`}
              className="sr-only lg:not-sr-only lg:mb-1 lg:inline-flex lg:items-center lg:gap-2.5 lg:px-2.5 lg:text-xs lg:font-bold lg:uppercase lg:tracking-[0.2em] lg:text-accent"
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-600 ring-4 ring-accent-tint" />
              {t(`forum.channels.groups.${group.id}`)}
            </span>
            <ul aria-labelledby={`forum-group-${group.id}`} className="flex gap-2 lg:grid lg:gap-1">
              {group.channels.map((channel) => (
                <li key={channel} className="shrink-0">
                  <ChannelLink category={channel} active={category === channel}>
                    <ChannelIcon category={channel} />
                    {discussionCategories.labelOf(channel)}
                  </ChannelLink>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  )
}
