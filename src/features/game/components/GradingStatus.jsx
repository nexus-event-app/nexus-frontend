import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { PRIMARY_BUTTON } from './buttons'

export default function GradingStatus({ failed, onRetry }) {
  const { t } = useI18n()

  if (!failed) {
    return (
      <p role="status" className="flex items-center gap-2 font-bold text-ink-soft">
        <Icon name="clock" className="h-5 w-5 motion-safe:animate-pulse" />
        {t('game.grading.loading')}
      </p>
    )
  }

  return (
    <>
      <p role="alert" className="font-bold text-ink">
        {t('game.grading.failed')}
      </p>
      <button type="button" onClick={onRetry} className={PRIMARY_BUTTON}>
        {t('game.grading.retry')}
      </button>
    </>
  )
}
