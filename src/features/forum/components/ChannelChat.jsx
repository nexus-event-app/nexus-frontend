import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useRequireLogin } from '@/features/auth/hooks/useRequireLogin'
import SignInPrompt from '@/features/auth/components/SignInPrompt'
import VerifyEmailNotice from '@/features/auth/components/VerifyEmailNotice'
import Alert from '@/shared/components/Alert'
import Button from '@/shared/components/Button'
import ConfirmDialog from '@/shared/components/ConfirmDialog'
import ErrorState from '@/shared/components/ErrorState'
import Icon from '@/shared/components/Icon'
import ListSkeleton from '@/shared/components/ListSkeleton'
import { discussionCategories } from '@/shared/config/catalogs'
import { useAction } from '@/shared/hooks/useAction'
import { useToast } from '@/shared/hooks/useToast'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { daysSince, formatDate } from '@/shared/utils/date'
import { useCanManage } from '../hooks/useCanManage'
import { useChannelChat } from '../hooks/useChannelChat'
import { commentService } from '../services/commentService'
import { discussionService } from '../services/discussionService'
import { forumService } from '../services/forumService'
import { groupByDay, messageKey } from '../utils/chatMessages'
import ChannelIcon from './ChannelIcon'
import ChatComposer from './ChatComposer'
import ChatMessage from './ChatMessage'

const NEAR_BOTTOM_PX = 160

function serviceFor(message) {
  return message.kind === 'COMMENT' ? commentService : discussionService
}

function dayLabel(day, t) {
  const days = daysSince(`${day}T12:00:00`)
  if (days === 0) return t('forum.chat.today')
  if (days === 1) return t('forum.chat.yesterday')
  return formatDate(`${day}T12:00:00`)
}

export default function ChannelChat({ category, rulesId, onSeen, className }) {
  const { t } = useI18n()
  const { isAuthenticated, user } = useAuth()
  const requireLogin = useRequireLogin()
  const toast = useToast()
  const canManage = useCanManage()
  const chat = useChannelChat(category)
  const [replyState, setReplyState] = useState({ category, message: null })
  const [pendingDelete, setPendingDelete] = useState(null)
  const listRef = useRef(null)
  const stickToBottom = useRef(true)
  const olderAnchor = useRef(null)
  const channelName = discussionCategories.labelOf(category)
  const replyTo = replyState.category === category ? replyState.message : null
  const setReplyTo = (message) => setReplyState({ category, message })
  const lastKey = chat.messages.length ? messageKey(chat.messages.at(-1)) : null
  const firstKey = chat.messages.length ? messageKey(chat.messages[0]) : null

  useEffect(() => {
    stickToBottom.current = true
  }, [category])

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || !olderAnchor.current) return
    list.scrollTop = list.scrollHeight - olderAnchor.current
    olderAnchor.current = null
  }, [firstKey])

  useLayoutEffect(() => {
    const list = listRef.current
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight
  }, [lastKey, chat.loaded])

  useEffect(() => {
    if (chat.loaded) onSeen?.(category, lastKey)
  }, [chat.loaded, category, lastKey, onSeen])

  const handleScroll = (event) => {
    const list = event.currentTarget
    stickToBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_BOTTOM_PX
  }

  const handleLoadOlder = () => {
    const list = listRef.current
    if (list) olderAnchor.current = list.scrollHeight - list.scrollTop
    chat.loadOlder()
  }

  const [toggleLike, likePending] = useAction(async (message) => {
    const updated = await serviceFor(message).toggleLike(message.id)
    chat.update(message, { likesCount: updated.likesCount, likedByCurrentUser: updated.isLikedByCurrentUser })
  })

  const [deleteMessage, deletePending] = useAction(
    async (message) => {
      await serviceFor(message).remove(message.id)
      chat.remove(message)
      if (replyTo && (messageKey(replyTo) === messageKey(message) || message.kind === 'DISCUSSION')) setReplyTo(null)
      setPendingDelete(null)
    },
    { successMessage: t('forum.chat.deleted') },
  )

  const handleLike = (message) => {
    if (requireLogin(t('forum.detail.loginToLike'))) return
    toggleLike(message)
  }

  const handleReply = (message) => {
    if (requireLogin(t('forum.chat.loginToReply'))) return
    setReplyTo(message)
  }

  const handleSend = async (payload) => {
    const created = await forumService.post(payload)
    stickToBottom.current = true
    chat.add(created)
    setReplyTo(null)
    if (created.held) toast.info(t('forum.chat.held'))
  }

  const days = groupByDay(chat.messages)

  return (
    <section
      aria-labelledby="forum-chat-heading"
      className={cx(
        'flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-card',
        className,
      )}
    >
      <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
        <ChannelIcon category={category} />
        <hgroup className="min-w-0 flex-1">
          <h2 id="forum-chat-heading" className="text-lg font-bold text-ink">
            {channelName}
          </h2>
          <p className="text-sm text-ink-muted">{t(`forum.chat.descriptions.${category}`)}</p>
        </hgroup>
        <a
          href={`#${rulesId}`}
          className="inline-flex min-h-[2.75rem] shrink-0 items-center gap-2 rounded-full border border-slate-200 px-3 text-sm font-semibold text-accent hover:bg-accent-soft"
        >
          <Icon name="shield" className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">{t('forum.chat.rulesLink')}</span>
        </a>
      </header>

      {chat.error ? (
        <ErrorState className="m-5" error={chat.error} title={t('forum.chat.error')} onRetry={chat.reload} />
      ) : !chat.loaded ? (
        <ListSkeleton className="m-5" rows={4} />
      ) : (
        <ol
          ref={listRef}
          onScroll={handleScroll}
          tabIndex={0}
          aria-label={t('forum.chat.label', { channel: channelName })}
          className="h-[min(38rem,calc(100dvh-14rem))] min-h-[20rem] overflow-y-auto overscroll-contain px-1 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600 sm:px-3"
        >
          {chat.hasMore && (
            <li className="flex flex-col items-center gap-2 pb-2">
              <Button variant="secondary" size="sm" loading={chat.loadingOlder} onClick={handleLoadOlder}>
                {t('forum.chat.older')}
              </Button>
              {chat.olderError && <Alert variant="error">{t('forum.chat.olderError')}</Alert>}
            </li>
          )}
          {days.length === 0 && (
            <li className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                <Icon name="chat" className="h-6 w-6" />
              </span>
              <strong className="text-lg text-ink">{t('forum.chat.emptyTitle', { channel: channelName })}</strong>
              <span className="max-w-sm text-ink-muted">{t('forum.chat.emptyText')}</span>
            </li>
          )}
          {days.map(({ day, messages }) => (
            <li key={day}>
              <h3 className="my-2 flex items-center gap-3 px-3 text-xs font-bold text-ink-muted before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200">
                {dayLabel(day, t)}
              </h3>
              <ol>
                {messages.map((message) => (
                  <li key={messageKey(message)}>
                    <ChatMessage
                      message={message}
                      highlighted={replyTo !== null && messageKey(replyTo) === messageKey(message)}
                      canDelete={canManage(message.authorId)}
                      likePending={likePending}
                      onLike={handleLike}
                      onReply={handleReply}
                      onDelete={setPendingDelete}
                    />
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      )}

      <footer className="border-t border-slate-200 px-3 py-3 sm:px-5">
        {isAuthenticated && user?.emailVerified === false ? (
          <VerifyEmailNotice>{t('forum.chat.confirmEmail')}</VerifyEmailNotice>
        ) : isAuthenticated ? (
          <ChatComposer
            category={category}
            channelName={channelName}
            replyTo={replyTo}
            onCancelReply={() => setReplyTo(null)}
            onSend={handleSend}
          />
        ) : (
          <SignInPrompt>{t('forum.chat.signIn')}</SignInPrompt>
        )}
      </footer>

      {pendingDelete && (
        <ConfirmDialog
          title={t('forum.chat.deleteTitle')}
          message={
            pendingDelete.kind === 'DISCUSSION' ? t('forum.chat.deleteThreadMessage') : t('forum.chat.deleteMessage')
          }
          confirmLabel={t('forum.chat.deleteTitle')}
          pending={deletePending}
          onConfirm={() => deleteMessage(pendingDelete)}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </section>
  )
}
