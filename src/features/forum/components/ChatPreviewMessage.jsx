import Avatar from '@/shared/components/Avatar'
import Icon from '@/shared/components/Icon'
import { discussionCategories } from '@/shared/config/catalogs'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { formatRelative, formatTime } from '@/shared/utils/date'
import { channelStyle } from '../config/channels'
import { authorOf } from '../utils/author'
import { messagePath } from '../utils/chatMessages'

export default function ChatPreviewMessage({ message, className }) {
  const { t } = useI18n()
  const author = authorOf(message, t)
  const quoted = message.replyTo
  const quotedName = quoted
    ? quoted.authorDeleted
      ? t('forum.deletedAccount')
      : quoted.authorName || t('forum.user')
    : null

  return (
    <article
      className={cx(
        'relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-canvas has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-brand-600',
        className,
      )}
    >
      {quoted && (
        <p className="col-span-full mb-1 ml-5 flex min-w-0 items-center gap-2 text-sm text-ink-muted">
          <span
            aria-hidden="true"
            className="mt-2 h-3 w-6 shrink-0 rounded-tl-lg border-l-2 border-t-2 border-slate-300 dark:border-slate-600"
          />
          <span className="sr-only">{t('forum.chat.repliesTo', { author: quotedName })}</span>
          <strong aria-hidden="true" className="shrink-0 font-semibold text-ink-soft">
            {quotedName}
          </strong>
          <span className="truncate">{quoted.excerpt}</span>
        </p>
      )}
      <Avatar name={author.name} src={author.avatarUrl} className="row-span-3" />
      <header className="col-start-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <strong className="truncate font-bold text-ink">{author.name}</strong>
        <span className={cx('rounded-full px-2 py-0.5 text-xs font-bold', channelStyle(message.category).tile)}>
          {discussionCategories.labelOf(message.category)}
        </span>
        <time dateTime={message.createdAt} className="inline-block text-xs text-ink-muted first-letter:uppercase">
          {`${formatRelative(message.createdAt)} · ${formatTime(message.createdAt)}`}
        </time>
      </header>
      <p className="col-start-2 mt-0.5 line-clamp-3 break-words leading-relaxed text-ink-soft">
        {message.title || message.content}
      </p>
      <p className="col-start-2 flex items-center gap-4 text-sm font-semibold text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="heart" className="h-4 w-4" />
          {message.likesCount}
          <span className="sr-only">{t('home.forum.likesSr')}</span>
        </span>
        <Link
          to={messagePath(message)}
          className="inline-flex min-h-[2.75rem] items-center gap-1.5 rounded-control hover:text-accent focus-visible:ring-0 focus-visible:ring-offset-0 after:absolute after:inset-0"
        >
          <Icon name="reply" className="h-4 w-4" />
          {t('home.forum.reply')}
          <span className="sr-only">{t('home.forum.replySr', { author: author.name })}</span>
        </Link>
      </p>
    </article>
  )
}
