import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useRequest } from '@/shared/hooks/useRequest'
import { toApiError } from '@/shared/api/ApiError'
import { forumService } from '../services/forumService'
import { mergeMessages, removeMessage, updateMessage } from '../utils/chatMessages'

export const CHAT_REFRESH_MS = 25000

const EMPTY_OLDER = { category: null, messages: [], hasMore: null, loading: false, error: null }
const NO_MESSAGES = []

export function useChannelChat(category) {
  const { user } = useAuth()
  const latest = useRequest(`forum-chat:${category}:${user?.id ?? 'anon'}`, ({ signal }) =>
    forumService.channelMessages(category, {}, { signal }),
  )
  const [olderState, setOlderState] = useState(EMPTY_OLDER)
  const [sent, setSent] = useState({ category: null, messages: [] })
  const older = useMemo(
    () => (olderState.category === category ? olderState : { ...EMPTY_OLDER, category }),
    [olderState, category],
  )
  const ownSent = sent.category === category ? sent.messages : NO_MESSAGES
  const { reload, mutate } = latest

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') reload()
    }, CHAT_REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [reload])

  const messages = useMemo(
    () => (latest.data ? mergeMessages(older.messages, latest.data.messages, ownSent) : []),
    [latest.data, older.messages, ownSent],
  )
  const hasMore = older.hasMore ?? latest.data?.hasMore ?? false

  const loadOlder = useCallback(async () => {
    const before = messages[0]?.createdAt
    if (!before) return
    setOlderState({ ...older, loading: true, error: null })
    try {
      const page = await forumService.channelMessages(category, { before })
      setOlderState({
        category,
        messages: mergeMessages(page.messages, older.messages),
        hasMore: page.hasMore,
        loading: false,
        error: null,
      })
    } catch (error) {
      setOlderState({ ...older, loading: false, error: toApiError(error) })
    }
  }, [category, messages, older])

  const applyToAll = useCallback(
    (change) => {
      mutate((data) => ({ ...data, messages: change(data.messages) }))
      setOlderState((current) => ({ ...current, messages: change(current.messages) }))
      setSent((current) => ({ ...current, messages: change(current.messages) }))
    },
    [mutate],
  )

  const add = useCallback(
    (message) =>
      setSent((current) => ({
        category,
        messages: [...(current.category === category ? current.messages : []), message],
      })),
    [category],
  )
  const update = useCallback((target, patch) => applyToAll((list) => updateMessage(list, target, patch)), [applyToAll])
  const remove = useCallback((target) => applyToAll((list) => removeMessage(list, target)), [applyToAll])

  return {
    messages,
    loaded: Boolean(latest.data),
    error: latest.error,
    reload,
    hasMore,
    loadOlder,
    loadingOlder: older.loading,
    olderError: older.error,
    add,
    update,
    remove,
  }
}
