import { Link } from '@/shared/i18n/router'
import { discussionCategories } from '@/shared/config/catalogs'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { CHANNEL_GROUPS, DEFAULT_CHANNEL, channelHref } from '../config/channels'
import ChannelIcon from './ChannelIcon'

function ChannelLink({ category, active, fresh, children }) {
  const { t } = useI18n()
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
      {fresh && (
        <span className="ml-auto flex items-center">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-accent-tint" />
          <span className="sr-only">{`, ${t('forum.chat.newActivity')}`}</span>
        </span>
      )}
    </Link>
  )
}

export default function ForumChannels({ category = DEFAULT_CHANNEL, fresh = new Set(), compact = false, className }) {
  const { t } = useI18n()
  return (
    <nav aria-label={t('forum.channels.label')} className={cx('min-w-0', className)}>
      <ul
        className={cx(
          'relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:overflow-visible lg:p-0',
          compact ? 'lg:gap-0' : 'lg:gap-5',
        )}
      >
        {CHANNEL_GROUPS.map((group) => (
          <li key={group.id} className={cx('flex shrink-0 gap-2 lg:grid', compact ? 'lg:gap-0' : 'lg:gap-1')}>
            <span
              id={`forum-group-${group.id}`}
              className={cx(
                'sr-only',
                !compact &&
                  'lg:not-sr-only lg:mb-1 lg:inline-flex lg:items-center lg:gap-2.5 lg:px-2.5 lg:text-xs lg:font-bold lg:uppercase lg:tracking-[0.2em] lg:text-accent',
              )}
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-600 ring-4 ring-accent-tint" />
              {t(`forum.channels.groups.${group.id}`)}
            </span>
            <ul
              aria-labelledby={`forum-group-${group.id}`}
              className={cx('flex gap-2 lg:grid', compact ? 'lg:gap-0' : 'lg:gap-1')}
            >
              {group.channels.map((channel) => (
                <li key={channel} className="shrink-0">
                  <ChannelLink category={channel} active={category === channel} fresh={fresh.has(channel)}>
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
