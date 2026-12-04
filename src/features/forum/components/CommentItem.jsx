import Avatar from '@/shared/components/Avatar'
import Badge from '@/shared/components/Badge'
import AuthorLink from '@/features/profile/components/AuthorLink'
import Button from '@/shared/components/Button'
import Icon from '@/shared/components/Icon'
import Time from '@/shared/components/Time'
import UserText from '@/shared/components/UserText'
import { cx } from '@/shared/utils/classNames'
import ReportButton from '@/features/reports/components/ReportButton'
import LikeButton from './LikeButton'
import { useI18n } from '@/shared/i18n/useI18n'
import { authorOf } from '../utils/author'

export default function CommentItem({ id, comment, canDelete, likePending, onToggleLike, onDelete }) {
  const { t } = useI18n()
  const author = authorOf(comment, t)
  return (
    <article
      id={id}
      tabIndex={-1}
      className={cx(
        'grid scroll-mt-24 grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-2xl border bg-surface p-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:px-5 sm:py-4',
        'border-slate-200',
      )}
    >
      <Avatar name={author.name} src={author.avatarUrl} className="row-span-4" />
      <header className="col-start-2 flex min-w-0 flex-wrap items-baseline gap-x-2">
        <AuthorLink id={author.id} name={author.name} className="truncate font-semibold text-ink" />
        <Time value={comment.createdAt} format="datetime" className="text-sm text-ink-muted" />
      </header>
      {comment.replyToAuthorName && (
        <p className="col-start-2 mt-1 truncate border-l-2 border-slate-300 pl-2 text-sm text-ink-muted dark:border-slate-600">
          <span className="sr-only">{t('forum.chat.repliesTo', { author: comment.replyToAuthorName })} </span>
          <strong aria-hidden="true" className="font-semibold text-ink-soft">
            {comment.replyToAuthorName}
          </strong>{' '}
          {comment.replyToExcerpt}
        </p>
      )}
      <UserText className="col-start-2 mt-1 leading-relaxed text-ink-soft">{comment.content}</UserText>
      {comment.held && (
        <p className="col-start-2 mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <Badge tone="amber">{t('forum.comments.held')}</Badge>
          {t('forum.comments.heldText')}
        </p>
      )}
      <footer className="col-start-2 mt-2 flex flex-wrap items-center gap-2">
        <LikeButton
          count={comment.likesCount}
          liked={comment.isLikedByCurrentUser}
          pending={likePending}
          onToggle={() => onToggleLike(comment)}
          label={t('forum.comments.like')}
        />
        <ReportButton
          targetType="COMMENT"
          targetId={comment.id}
          ownerId={comment.authorId}
          srLabel={t('reports.commentSr', { author: author.name })}
        />
        {canDelete && (
          <Button variant="ghost" size="sm" onClick={() => onDelete(comment)}>
            <Icon name="trash" className="h-4 w-4" />
            {t('forum.comments.delete')}
            <span className="sr-only">{t('forum.comments.deleteSr', { author: author.name })}</span>
          </Button>
        )}
      </footer>
    </article>
  )
}
