import { HOURGLASS_SECONDS } from '../utils/letterGame'
import { cx } from '@/shared/utils/classNames'

const WARNING_TIME = HOURGLASS_SECONDS * 1000

export default function Hourglass({ remaining, lastMinute = false, running, className }) {
  const warning = remaining <= WARNING_TIME || lastMinute
  const left = Math.max(0, Math.min(1, remaining / WARNING_TIME))
  const sandStyle = { transition: 'transform 0.2s linear' }

  return (
    <svg
      viewBox="0 0 48 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cx(
        'h-12 w-9 origin-center transition-transform duration-500 sm:h-16 sm:w-12',
        lastMinute && 'scale-125 sm:scale-150',
        running && (lastMinute ? 'animate-hourglass-urgent' : warning && 'animate-hourglass-shake'),
        className,
      )}
    >
      <rect x="6" y="2" width="36" height="6" rx="3" className="fill-brand-600" />
      <rect x="6" y="56" width="36" height="6" rx="3" className="fill-brand-600" />
      <path
        d="M11 8c0 13 9 16 9 24s-9 11-9 24h26c0-13-9-16-9-24s9-11 9-24z"
        className={cx('stroke-brand-600 transition-colors', warning ? 'fill-orange-50' : 'fill-accent-soft')}
        strokeWidth="2.5"
      />
      <path
        d="M14 13h20c-2 7-8 9-10 15-2-6-8-8-10-15z"
        className={warning ? 'fill-orange-500' : 'fill-amber-400'}
        style={{ ...sandStyle, transform: `scaleY(${left})`, transformOrigin: '24px 28px' }}
      />
      <path
        d="M13 55c1-8 7-11 11-12 4 1 10 4 11 12z"
        className={warning ? 'fill-orange-500' : 'fill-amber-400'}
        style={{ ...sandStyle, transform: `scaleY(${warning ? 1 - left : 0})`, transformOrigin: '24px 55px' }}
      />
      {warning && running && left > 0 && (
        <path d="M24 30v24" className="stroke-orange-500" strokeWidth="2" strokeDasharray="2 3" />
      )}
    </svg>
  )
}
