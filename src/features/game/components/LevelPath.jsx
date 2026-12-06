import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { LEVEL_IDS } from '../data/levels'

const LOOKS = {
  current: {
    card: 'border-amber-400 bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 text-white shadow-[0_0_1.75rem_-0.5rem_rgba(251,191,36,0.6)]',
    keycap: 'bg-amber-400 text-brand-950 shadow-[0_0.25rem_0_#b45309]',
    chip: 'bg-amber-400 text-brand-950',
    examples: 'text-brand-100',
  },
  passed: {
    card: 'border-emerald-600 bg-surface text-ink dark:border-emerald-400',
    keycap: 'bg-emerald-100 text-emerald-800 shadow-[0_0.25rem_0_#047857]',
    chip: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    examples: 'text-ink-muted',
  },
  locked: {
    card: 'border-slate-200 bg-canvas text-ink-soft',
    keycap: 'bg-slate-200 text-slate-600 shadow-[0_0.25rem_0_#94a3b8] dark:bg-slate-700 dark:text-slate-200',
    chip: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100',
    examples: 'text-ink-muted',
  },
}

export default function LevelPath({ current, passed, className }) {
  const { t } = useI18n()

  return (
    <ol aria-label={t('game.path.label')} className={cx('grid gap-3 sm:grid-cols-3', className)}>
      {LEVEL_IDS.map((id, index) => {
        const status = id === current ? 'current' : passed.includes(id) ? 'passed' : 'locked'
        const look = LOOKS[status]
        return (
          <li
            key={id}
            aria-current={status === 'current' ? 'step' : undefined}
            className={cx(
              'grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-2xl border-2 p-3 sm:p-4',
              look.card,
            )}
          >
            <span
              aria-hidden="true"
              className={cx(
                'row-span-2 grid h-11 w-11 place-items-center rounded-[0.7rem] font-mono text-lg font-bold',
                look.keycap,
              )}
            >
              {status === 'passed' ? (
                <Icon name="check" className="h-5 w-5 stroke-[3]" />
              ) : status === 'locked' ? (
                <Icon name="lock" className="h-5 w-5" />
              ) : (
                index + 1
              )}
            </span>
            <p className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <strong className="font-bold">{t(`game.levels.${id}`)}</strong>
              <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-bold', look.chip)}>
                {t(`game.path.${status}`)}
              </span>
            </p>
            <p className={cx('text-sm', look.examples)}>{t(`home.game.examples.${id}`)}</p>
          </li>
        )
      })}
    </ol>
  )
}
