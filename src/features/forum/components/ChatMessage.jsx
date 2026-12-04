import { useState } from 'react'
import AuthorLink from '@/features/profile/components/AuthorLink'
import ReportButton from '@/features/reports/components/ReportButton'
import ActionMenu from '@/shared/components/ActionMenu'
import Avatar from '@/shared/components/Avatar'
import Badge from '@/shared/components/Badge'
import Icon from '@/shared/components/Icon'
import Time from '@/shared/components/Time'
import UserText from '@/shared/components/UserText'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { foldText } from '@/shared/utils/text'
import { authorOf } from '../utils/author'
import { messageAnchor, messagePath } from '../utils/chatMessages'
import LikeButton from './LikeButton'

const ACTION_CLASS =
  'inline-flex min-h-[2.75rem] items-center gap-1.5 rounded-control px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-slate-100 hover:text-ink'

export default function ChatMessage({
  message,
  highlighted = false,
  canDelete = false,
  likePending = false,
  onLike,
  onReply,
  onDelete,
}) {
  const { t } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const author = authorOf(message, t)
  const folded = foldText(message.content)
  const quoted = message.replyTo
  const quotedName = quoted
    ? quoted.authorDeleted
      ? t('forum.deletedAccount')
      : quoted.authorName || t('forum.user')
    : null

  return (
    <article
      id={messageAnchor(message)}
      tabIndex={-1}
      className={cx(
        'grid scroll-mt-4 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 rounded-2xl px-3 py-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:px-4',
        highlighted ? 'bg-accent-soft' : 'hover:bg-canvas',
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
      <Avatar name={author.name} src={author.avatarUrl} className="row-span-4" />
      <header className="col-start-2 flex min-w-0 flex-wrap items-baseline gap-x-2">
        <AuthorLink id={author.id} name={author.name} className="truncate font-bold text-ink" />
        <Link
          to={messagePath(message)}
          className="rounded text-xs text-ink-muted hover:text-accent hover:underline focus-visible:ring-2"
        >
          <Time value={message.createdAt} format="time" />
          <span className="sr-only">{t('forum.chat.openConversation')}</span>
        </Link>
        {message.held && <Badge tone="amber">{t('forum.chat.heldBadge')}</Badge>}
      </header>
      {message.title && <p className="col-start-2 mt-0.5 font-bold text-ink">{message.title}</p>}
      <UserText className="col-start-2 mt-0.5 leading-relaxed text-ink-soft">
        {folded && !expanded ? folded : message.content}
      </UserText>
      {folded && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="col-start-2 inline-flex min-h-[2.75rem] items-center gap-1 justify-self-start text-sm font-semibold text-accent hover:underline"
        >
          {expanded ? t('common.readLess') : t('common.readMore')}
          <Icon name="chevron-down" className={cx('h-4 w-4 transition-transform', expanded && 'rotate-180')} />
        </button>
      )}
      {message.held && <p className="col-start-2 mt-1 text-sm text-ink-muted">{t('forum.chat.heldText')}</p>}
      {(message.demoUrl || message.repoUrl) && (
        <ActionMenu className="col-start-2 mt-2">
          {message.demoUrl && (
            <a
              href={message.demoUrl}
              rel="noopener noreferrer nofollow ugc"
              className="btn btn-secondary inline-flex items-center gap-2"
            >
              <Icon name="external" className="h-4 w-4" />
              {t('forum.detail.demo')}
            </a>
          )}
          {message.repoUrl && (
            <a
              href={message.repoUrl}
              rel="noopener noreferrer nofollow ugc"
              className="btn btn-secondary inline-flex items-center gap-2"
            >
              <Icon name="code" className="h-4 w-4" />
              {t('forum.detail.code')}
            </a>
          )}
        </ActionMenu>
      )}
      {!message.held && (
        <ActionMenu className="col-start-2 mt-1.5 items-center">
          <LikeButton
            count={message.likesCount}
            liked={message.likedByCurrentUser}
            pending={likePending}
            onToggle={() => onLike(message)}
            label={t('forum.chat.like')}
          />
          <button type="button" className={ACTION_CLASS} onClick={() => onReply(message)}>
            <Icon name="chat" className="h-4 w-4" />
            {t('forum.chat.reply')}
            <span className="sr-only">{t('forum.chat.replySr', { author: author.name })}</span>
          </button>
          <ReportButton
            compact
            targetType={message.kind}
            targetId={message.id}
            ownerId={message.authorId}
            srLabel={t('reports.commentSr', { author: author.name })}
          />
          {canDelete && (
            <button type="button" className={ACTION_CLASS} onClick={() => onDelete(message)}>
              <Icon name="trash" className="h-4 w-4" />
              {t('forum.chat.delete')}
              <span className="sr-only">{t('forum.chat.deleteSr', { author: author.name })}</span>
            </button>
          )}
        </ActionMenu>
      )}
    </article>
  )
}
