import { Link } from '@/shared/i18n/router'
import Avatar from '@/shared/components/Avatar'
import Icon from '@/shared/components/Icon'
import Time from '@/shared/components/Time'
import { paths } from '@/shared/config/paths'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { authorOf } from '../utils/author'

export default function ThreadItem({ discussion, current = false, headingLevel = 'h3' }) {
  const { t } = useI18n()
  const Heading = headingLevel
  const author = authorOf(discussion, t)

  return (
    <article
      className={cx(
        'group relative grid gap-2 border-b border-slate-200 px-4 py-3.5 transition-colors last:border-b-0 hover:bg-canvas has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-inset has-[a:focus-visible]:ring-brand-600',
        current && 'bg-accent-soft shadow-[inset_3px_0_0_theme(colors.brand.600)] hover:bg-accent-soft',
      )}
    >
      <Heading className="text-[0.9375rem] font-bold leading-snug text-ink">
        <Link
          to={paths.discussionDetail(discussion)}
          aria-current={current ? 'page' : undefined}
          className="line-clamp-2 after:absolute after:inset-0 group-hover:text-accent focus-visible:ring-0 focus-visible:ring-offset-0"
        >
          {discussion.title}
        </Link>
      </Heading>
      <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-ink-muted">
        <Avatar name={author.name} src={author.avatarUrl} size="sm" />
        <span className="truncate font-medium text-ink-soft">{author.name}</span>
        <span aria-hidden="true">·</span>
        <Time value={discussion.createdAt} format="relative" />
        <span className="inline-flex items-center gap-1">
          <Icon name="chat" className="h-3.5 w-3.5" />
          {t('forum.card.replies', { count: discussion.commentCount })}
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon name="heart" className="h-3.5 w-3.5" />
          {discussion.likesCount}
          <span className="sr-only">{t('forum.card.likes')}</span>
        </span>
        {discussion.acceptedCommentId && (
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
            <Icon name="check-circle" className="h-3.5 w-3.5" />
            {t('forum.card.resolved')}
          </span>
        )}
      </p>
    </article>
  )
}
