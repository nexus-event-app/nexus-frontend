import { paths } from '@/shared/config/paths'
import { commentAnchor } from '@/features/notifications/utils/notificationEntry'

export function messageKey(message) {
  return `${message.kind}-${message.id}`
}

export function messageAnchor(message) {
  return `mensaje-${message.kind === 'COMMENT' ? 'respuesta' : 'tema'}-${message.id}`
}

export function messagePath(message) {
  const discussionPath = paths.discussionDetail({ id: message.discussionId, slug: message.discussionSlug })
  return message.kind === 'COMMENT' ? `${discussionPath}#${commentAnchor(message.id)}` : discussionPath
}

export function mergeMessages(...lists) {
  const byKey = new Map()
  for (const list of lists) {
    for (const message of list) byKey.set(messageKey(message), message)
  }
  return [...byKey.values()].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || messageKey(a).localeCompare(messageKey(b)),
  )
}

export function groupByDay(messages) {
  const days = []
  for (const message of messages) {
    const day = message.createdAt.slice(0, 10)
    const current = days.at(-1)
    if (current?.day === day) current.messages.push(message)
    else days.push({ day, messages: [message] })
  }
  return days
}

export function updateMessage(messages, target, patch) {
  return messages.map((message) => (messageKey(message) === messageKey(target) ? { ...message, ...patch } : message))
}

export function removeMessage(messages, target) {
  const key = messageKey(target)
  return messages.filter(
    (message) =>
      messageKey(message) !== key && !(target.kind === 'DISCUSSION' && message.discussionId === target.discussionId),
  )
}
