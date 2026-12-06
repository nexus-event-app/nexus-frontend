import Icon from '@/shared/components/Icon'
import { LogoMark } from '@/shared/components/Logo'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

const KEYCAP = 'relative grid h-7 w-7 shrink-0 sm:h-9 sm:w-9 place-items-center rounded-[0.6rem] font-bold'

const LEGEND = [
  {
    id: 'correct',
    face: 'bg-emerald-100 text-emerald-800 shadow-[0_0.25rem_0_#047857]',
    mark: <Icon name="check" className="h-4 w-4 stroke-[3] sm:h-5 sm:w-5" />,
  },
  {
    id: 'wrong',
    face: 'bg-orange-100 text-orange-800 shadow-[0_0.25rem_0_#c2410c]',
    mark: <Icon name="close" className="h-4 w-4 stroke-[3] sm:h-5 sm:w-5" />,
  },
  { id: 'blank', face: 'shadow-[0_0.25rem_0_#3730a3]', mark: <LogoMark className="h-full w-full" /> },
]

export default function GameRules({ rules, onRead, headingRef, className }) {
  const { t } = useI18n()

  return (
    <article
      aria-labelledby="game-rules-title"
      className={cx(
        'flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-card',
        className,
      )}
    >
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-5 py-4 text-white">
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
      </header>
      <ol className="grid flex-1 content-evenly gap-4 px-5 py-5 text-base leading-relaxed text-ink-soft sm:px-6">
        {rules.map((rule, position) => (
          <li key={rule} className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-3">
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded-lg bg-canvas font-mono text-sm font-bold text-accent-strong shadow-[0_0.2rem_0_#a5b4fc] ring-1 ring-slate-200"
            >
              {position + 1}
            </span>
            {rule}
          </li>
        ))}
      </ol>
      <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-canvas px-5 py-3">
        <ul
          aria-label={t('game.rules.legend.label')}
          className="flex w-full flex-nowrap justify-between gap-x-3 sm:w-auto sm:flex-wrap sm:justify-start sm:gap-x-5 sm:gap-y-3"
        >
          {LEGEND.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-1.5 text-xs font-bold leading-tight text-ink sm:gap-2 sm:text-sm"
            >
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
