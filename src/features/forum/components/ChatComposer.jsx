import { useEffect, useRef, useState } from 'react'
import Alert from '@/shared/components/Alert'
import Button from '@/shared/components/Button'
import FormField from '@/shared/components/FormField'
import Icon from '@/shared/components/Icon'
import { useForm } from '@/shared/hooks/useForm'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { isShowcase } from '../config/channels'
import { authorOf } from '../utils/author'
import { CHAT_MESSAGE_MAX, validateChatMessage } from '../utils/validators'

const INITIAL_VALUES = { content: '', demoUrl: '', repoUrl: '' }

export default function ChatComposer({ category, channelName, replyTo, onCancelReply, onSend, className }) {
  const { t } = useI18n()
  const inputRef = useRef(null)
  const [showLinks, setShowLinks] = useState(false)
  const linksAllowed = isShowcase(category) && !replyTo
  const replyAuthor = replyTo ? authorOf(replyTo, t).name : null

  const form = useForm({
    initialValues: INITIAL_VALUES,
    validate: (values) => validateChatMessage(linksAllowed && showLinks ? values : { content: values.content }),
    onSubmit: async (values) => {
      const withLinks = linksAllowed && showLinks
      await onSend({
        category,
        content: values.content.trim(),
        demoUrl: withLinks ? values.demoUrl.trim() : '',
        repoUrl: withLinks ? values.repoUrl.trim() : '',
        replyToKind: replyTo?.kind ?? null,
        replyToId: replyTo?.id ?? null,
      })
      form.reset()
      setShowLinks(false)
      inputRef.current?.focus()
    },
  })

  useEffect(() => {
    if (replyTo) inputRef.current?.focus()
  }, [replyTo])

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    event.currentTarget.form?.requestSubmit()
  }

  return (
    <form onSubmit={form.handleSubmit} noValidate className={cx('grid gap-2', className)}>
      {replyTo && (
        <p className="flex items-center gap-2 rounded-control bg-canvas py-1 pl-3 pr-1 text-sm text-ink-muted">
          <Icon name="chat" className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            {t('forum.chat.replyingTo')} <strong className="font-semibold text-ink">{replyAuthor}</strong>
          </span>
          <button
            type="button"
            onClick={onCancelReply}
            aria-label={t('forum.chat.cancelReply')}
            className="flex h-11 w-11 items-center justify-center rounded-control hover:bg-slate-100 hover:text-ink"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </p>
      )}
      <FormField
        {...form.getFieldProps('content')}
        ref={inputRef}
        as="textarea"
        rows={2}
        hideLabel
        label={t('forum.chat.inputLabel', { channel: channelName })}
        placeholder={t('forum.chat.placeholder', { channel: channelName })}
        maxLength={CHAT_MESSAGE_MAX}
        onKeyDown={handleKeyDown}
        required
        className="[&_textarea]:min-h-[3.25rem] [&_textarea]:resize-y"
      />
      {linksAllowed && showLinks && (
        <fieldset className="form-grid">
          <legend className="sr-only">{t('forum.chat.linksLegend')}</legend>
          <FormField
            {...form.getFieldProps('demoUrl')}
            type="url"
            inputMode="url"
            label={t('forum.form.demoUrl')}
            placeholder="https://"
            className="field-half"
          />
          <FormField
            {...form.getFieldProps('repoUrl')}
            type="url"
            inputMode="url"
            label={t('forum.form.repoUrl')}
            placeholder="https://github.com/…"
            className="field-half"
          />
        </fieldset>
      )}
      <footer className="flex flex-wrap items-center gap-2">
        <small className="mr-auto hidden text-xs text-ink-muted sm:block">{t('forum.chat.hint')}</small>
        {linksAllowed && (
          <Button variant="ghost" size="sm" aria-expanded={showLinks} onClick={() => setShowLinks((value) => !value)}>
            <Icon name="link" className="h-4 w-4" />
            {showLinks ? t('forum.chat.hideLinks') : t('forum.chat.addLinks')}
          </Button>
        )}
        <Button type="submit" loading={form.submitting} className="ml-auto sm:ml-0">
          <Icon name="arrow-right" className="h-4 w-4" />
          {form.submitting ? t('forum.chat.sending') : t('forum.chat.send')}
        </Button>
      </footer>
      {form.formError && <Alert variant="error">{form.formError}</Alert>}
    </form>
  )
}
