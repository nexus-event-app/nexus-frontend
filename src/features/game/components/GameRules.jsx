import Icon from '@/shared/components/Icon'
import { LogoMark } from '@/shared/components/Logo'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

const KEYCAP = 'relative grid h-9 w-9 shrink-0 place-items-center rounded-[0.6rem] font-bold'

const LEGEND = [
  {
    id: 'correct',
    face: 'bg-emerald-100 text-emerald-800 shadow-[0_0.25rem_0_#047857]',
    mark: <Icon name="check" className="h-5 w-5 stroke-[3]" />,
  },
  {
    id: 'wrong',
    face: 'bg-orange-100 text-orange-800 shadow-[0_0.25rem_0_#c2410c]',
    mark: <Icon name="close" className="h-5 w-5 stroke-[3]" />,
  },
  { id: 'blank', face: 'shadow-[0_0.25rem_0_#3730a3]', mark: <LogoMark className="h-full w-full" /> },
]

export default function GameRules({ level, rules, onRead, headingRef, className }) {
  const { t } = useI18n()

  return (
    <article
      aria-labelledby="game-rules-title"
      className={cx(
        'flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-card',
        className,
      )}
    >
      <header className="relative isolate flex flex-wrap items-center justify-between gap-3 overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-5 py-4 text-white">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-12 -z-10 h-36 w-36 rounded-full bg-amber-400/25 blur-2xl"
        />
        <h3
          id="game-rules-title"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold tracking-tight focus:outline-none"
        >
          {t('game.rules.title')}
        </h3>
        <p className="inline-flex min-h-[2rem] items-center rounded-full bg-amber-400 px-3 text-sm font-bold text-brand-950">
          {t('game.rules.level', { level })}
        </p>
      </header>
      <ol className="grid gap-2 px-5 py-3.5 text-sm leading-snug text-ink-soft">
        {rules.map((rule, position) => (
          <li key={rule} className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-3">
            <span
              aria-hidden="true"
              className="grid h-7 w-7 place-items-center rounded-lg bg-canvas font-mono text-xs font-bold text-accent-strong shadow-[0_0.2rem_0_#a5b4fc] ring-1 ring-slate-200"
            >
              {position + 1}
            </span>
            {rule}
          </li>
        ))}
      </ol>
      <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-canvas px-5 py-3">
        <ul aria-label={t('game.rules.legend.label')} className="flex flex-wrap gap-x-5 gap-y-3">
          {LEGEND.map((item) => (
            <li key={item.id} className="flex items-center gap-2 text-sm font-bold text-ink">
              <span aria-hidden="true" className={cx(KEYCAP, item.face)}>
                {item.mark}
              </span>
              {t(`game.rules.legend.${item.id}`)}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onRead}
          className="inline-flex min-h-[2.75rem] items-center gap-2 rounded-2xl bg-brand-600 px-4 font-bold text-white shadow-[0_3px_0_#2e1a8a] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/40 active:translate-y-[3px] active:shadow-none"
        >
          <Icon name="check" className="h-4 w-4 stroke-[3]" />
          {t('game.rules.read')}
        </button>
      </footer>
    </article>
  )
}
