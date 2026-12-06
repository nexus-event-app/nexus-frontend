import { useI18n } from '@/shared/i18n/useI18n'
import { formatPlayTime } from '../utils/letterGame'

export default function Stopwatch({ played }) {
  const { t } = useI18n()
  const seconds = Math.floor(played / 1000)
  const minutes = Math.floor(seconds / 60)

  return (
    <figure aria-labelledby="game-stopwatch" className="m-0 grid animate-card-in justify-items-center gap-2">
      <figcaption id="game-stopwatch" className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
        {t('game.stopwatch.label')}
      </figcaption>
      <time
        dateTime={`PT${minutes}M${seconds % 60}S`}
        className="relative inline-flex items-center gap-3 rounded-2xl border border-brand-700 bg-gradient-to-b from-brand-950 to-[#0b0a24] px-6 py-3 font-mono text-4xl font-bold tabular-nums tracking-wider text-emerald-300 shadow-[inset_0_2px_10px_rgba(0,0,0,0.6),0_10px_30px_-10px_rgba(30,27,75,0.6)] [text-shadow:0_0_12px_rgba(110,231,183,0.55)] sm:text-5xl"
      >
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.9)] motion-safe:animate-pulse"
        />
        {formatPlayTime(played)}
      </time>
      <p className="text-sm text-ink-muted">{t('game.stopwatch.help')}</p>
    </figure>
  )
}
