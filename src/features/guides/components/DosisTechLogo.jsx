import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

const TONES = {
  light: {
    text: 'text-brand-ink dark:text-white',
    mark: 'bg-[linear-gradient(transparent_55%,theme(colors.orange.300)_55%,theme(colors.orange.300)_90%,transparent_90%)] dark:bg-[linear-gradient(transparent_55%,theme(colors.orange.700)_55%,theme(colors.orange.700)_90%,transparent_90%)]',
  },
  onDark: {
    text: 'text-white',
    mark: 'bg-[linear-gradient(transparent_55%,theme(colors.orange.500)_55%,theme(colors.orange.500)_90%,transparent_90%)]',
  },
}

export default function DosisTechLogo({ tone = 'light', className = '' }) {
  const { t } = useI18n()
  const look = TONES[tone]

  return (
    <span className={cx('inline-flex items-center gap-[0.4em] font-bold leading-tight', look.text, className)}>
      <span
        aria-hidden="true"
        className="inline-flex h-[0.55em] w-[1.1em] shrink-0 -rotate-[35deg] overflow-hidden rounded-full shadow-[0_2px_0_rgba(0,0,0,0.2)] transition-transform duration-300 group-hover:-rotate-[10deg]"
      >
        <span className="flex-1 bg-orange-600" />
        <span className="flex-1 rounded-r-full border-2 border-l-0 border-orange-600 bg-white" />
      </span>
      <span>
        {t('home.highlights.guidesNameFirst')}{' '}
        <span className={cx('inline-block px-[0.15em]', look.mark)}>{t('home.highlights.guidesNameSecond')}</span>
      </span>
    </span>
  )
}
