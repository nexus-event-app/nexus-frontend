import { cx } from '@/shared/utils/classNames'
import Alert from '@/shared/components/Alert'
import Button from '@/shared/components/Button'
import FormField from '@/shared/components/FormField'
import { discussionCategories } from '@/shared/config/catalogs'
import { useForm } from '@/shared/hooks/useForm'
import { isShowcase } from '../config/channels'
import { validateDiscussion } from '../utils/validators'
import { useI18n } from '@/shared/i18n/useI18n'

export default function DiscussionForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  buttonSize = 'md',
  className,
  ...props
}) {
  const { t } = useI18n()
  const form = useForm({
    initialValues,
    validate: validateDiscussion,
    onSubmit: ({ title, content, category, demoUrl = '', repoUrl = '' }) =>
      onSubmit({
        title: title.trim(),
        content: content.trim(),
        category,
        demoUrl: isShowcase(category) ? demoUrl.trim() : '',
        repoUrl: isShowcase(category) ? repoUrl.trim() : '',
      }),
  })
  const showcase = isShowcase(form.values.category)

  return (
    <form onSubmit={form.handleSubmit} noValidate className={cx('space-y-5', className)} {...props}>
      <FormField
        {...form.getFieldProps('title')}
        label={t('forum.form.title')}
        placeholder={t('forum.form.titlePlaceholder')}
        maxLength={200}
        required
      />
      <FormField {...form.getFieldProps('category')} as="select" label={t('forum.form.category')} required>
        {discussionCategories.items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </FormField>
      <FormField
        {...form.getFieldProps('content')}
        as="textarea"
        rows={9}
        label={t('forum.form.content')}
        hint={t('forum.form.contentHint')}
        maxLength={10000}
        required
      />
      {showcase && (
        <fieldset className="form-grid">
          <legend className="col-span-full mb-1 text-sm font-semibold text-ink">{t('forum.detail.links')}</legend>
          <FormField
            {...form.getFieldProps('demoUrl')}
            className="field-half"
            type="url"
            inputMode="url"
            label={t('forum.form.demoUrl')}
            placeholder="https://"
            hint={t('forum.form.linksHint')}
            maxLength={500}
          />
          <FormField
            {...form.getFieldProps('repoUrl')}
            className="field-half"
            type="url"
            inputMode="url"
            label={t('forum.form.repoUrl')}
            placeholder="https://github.com/"
            maxLength={500}
          />
        </fieldset>
      )}
      <footer
        className={cx(
          'flex flex-col-reverse gap-3 sm:flex-row sm:justify-end',
          buttonSize === 'lg' && 'border-t border-slate-200 pt-6',
        )}
      >
        {onCancel && (
          <Button variant="secondary" size={buttonSize} onClick={onCancel} disabled={form.submitting}>
            {t('forum.form.cancel')}
          </Button>
        )}
        <Button
          type="submit"
          size={buttonSize}
          className={cx(buttonSize === 'lg' && 'shadow-pop')}
          loading={form.submitting}
        >
          {submitLabel}
        </Button>
      </footer>
      {form.formError && <Alert variant="error">{form.formError}</Alert>}
    </form>
  )
}
