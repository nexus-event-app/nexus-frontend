import { translate } from '@/shared/i18n/translate'
import { isShowcase } from '../config/channels'

const LINK_PATTERN = /^https:\/\/[^\s/]+\.[^\s/]+(\/\S*)?$/

export function validateDiscussion({ title, content, category, demoUrl = '', repoUrl = '' }) {
  const errors = {}
  const titleLength = title.trim().length
  const contentLength = content.trim().length
  if (titleLength < 5 || titleLength > 200) errors.title = translate('forum.validation.title')
  if (contentLength < 10 || contentLength > 10000) {
    errors.content = translate('forum.validation.content')
  }
  if (!category) errors.category = translate('forum.validation.category')
  if (isShowcase(category)) {
    if (demoUrl.trim() && !LINK_PATTERN.test(demoUrl.trim())) errors.demoUrl = translate('forum.validation.link')
    if (repoUrl.trim() && !LINK_PATTERN.test(repoUrl.trim())) errors.repoUrl = translate('forum.validation.link')
  }
  return errors
}

export function validateComment({ content }) {
  const length = content.trim().length
  if (length < 3 || length > 5000) {
    return { content: translate('forum.validation.comment') }
  }
  return {}
}

export const CHAT_MESSAGE_MAX = 5000

export function validateChatMessage({ content, demoUrl = '', repoUrl = '' }) {
  const errors = {}
  const text = content.trim()
  if (!text) errors.content = translate('forum.chat.emptyMessage')
  else if (text.length > CHAT_MESSAGE_MAX) errors.content = translate('forum.chat.longMessage')
  if (demoUrl.trim() && !LINK_PATTERN.test(demoUrl.trim())) errors.demoUrl = translate('forum.validation.link')
  if (repoUrl.trim() && !LINK_PATTERN.test(repoUrl.trim())) errors.repoUrl = translate('forum.validation.link')
  return errors
}
