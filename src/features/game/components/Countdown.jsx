import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

export default function Countdown({ step }) {
  const { t } = useI18n()
  const go = step === 0
  const label = go ? t('game.countdown.go') : String(step)

  return (
    <p
      role="timer"
      aria-live="assertive"
      aria-atomic="true"
      className="grid w-full max-w-2xl justify-items-center gap-3 py-2 text-center"
    >
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">{t('game.countdown.ready')}</span>
      <span className="relative grid h-36 w-36 place-items-center sm:h-44 sm:w-44">
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          focusable="false"
          className="absolute inset-0 h-full w-full -rotate-90"
        >
          <circle cx="60" cy="60" r="54" className="fill-brand-950 stroke-brand-800" strokeWidth="6" />
          <circle
            key={step}
            cx="60"
            cy="60"
            r="54"
            pathLength="100"
            strokeDasharray="100"
            strokeLinecap="round"
            className="fill-none stroke-amber-400 motion-safe:animate-countdown-ring"
            strokeWidth="6"
          />
        </svg>
        <span
          key={step}
          className={cx(
            'relative whitespace-nowrap font-bold text-white [text-shadow:0_0_18px_rgba(251,191,36,0.6)] motion-safe:animate-countdown-pop',
            go ? 'text-3xl sm:text-4xl' : 'font-mono text-6xl tabular-nums sm:text-7xl',
          )}
        >
          {label}
        </span>
      </span>
    </p>
  )
}
