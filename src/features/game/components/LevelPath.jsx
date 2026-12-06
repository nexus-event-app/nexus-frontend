import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { LEVEL_IDS } from '../data/levels'

const LOOKS = {
  current: {
    card: 'border-amber-400 bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 text-white shadow-[0_0_1.75rem_-0.5rem_rgba(251,191,36,0.6)]',
    keycap: 'bg-amber-400 text-brand-950 shadow-[0_0.25rem_0_#b45309]',
    examples: 'text-brand-100',
  },
  passed: {
    card: 'border-emerald-600 bg-surface text-ink hover:-translate-y-0.5 dark:border-emerald-400',
    keycap: 'bg-emerald-100 text-emerald-800 shadow-[0_0.25rem_0_#047857]',
    examples: 'text-ink-muted',
  },
  available: {
    card: 'border-accent-line bg-surface text-ink hover:-translate-y-0.5',
    keycap: 'bg-accent-soft text-accent-strong shadow-[0_0.25rem_0_#a5b4fc]',
    examples: 'text-ink-muted',
  },
  locked: {
    card: 'border-slate-200 bg-canvas text-ink-soft',
    keycap: 'bg-slate-200 text-slate-600 shadow-[0_0.25rem_0_#94a3b8] dark:bg-slate-700 dark:text-slate-200',
    examples: 'text-ink-muted',
  },
}

const CHIPS = {
  current: 'bg-amber-400 text-brand-950',
  passed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  available: 'bg-accent-soft text-accent-strong',
  locked: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100',
}

function Chip({ status }) {
  const { t } = useI18n()
  return (
    <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-bold', CHIPS[status])}>
      {t(`game.path.${status}`)}
    </span>
  )
}

export default function LevelPath({ current, passed, onSelect, className }) {
  const { t } = useI18n()
  const firstOpen = LEVEL_IDS.find((id) => !passed.includes(id))

  return (
    <ol aria-label={t('game.path.label')} className={cx('grid gap-3 sm:grid-cols-3', className)}>
      {LEVEL_IDS.map((id, index) => {
        const isPassed = passed.includes(id)
        const unlocked = isPassed || id === firstOpen
        const status = id === current ? 'current' : isPassed ? 'passed' : unlocked ? 'available' : 'locked'
        const look = LOOKS[status]
        const content = (
          <>
            <span
              aria-hidden="true"
              className={cx(
                'row-span-2 grid h-10 w-10 place-items-center rounded-[0.7rem] font-mono text-lg font-bold',
                look.keycap,
              )}
            >
              {isPassed ? (
                <Icon name="check" className="h-5 w-5 stroke-[3]" />
              ) : status === 'locked' ? (
                <Icon name="lock" className="h-5 w-5" />
              ) : (
                index + 1
              )}
            </span>
            <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <strong className="font-bold">{t(`game.levels.${id}`)}</strong>
              <span className="flex flex-wrap gap-1">
                {status === 'current' && <Chip status="current" />}
                {isPassed && <Chip status="passed" />}
                {status === 'available' && <Chip status="available" />}
                {status === 'locked' && <Chip status="locked" />}
              </span>
            </span>
            <span className={cx('text-sm', look.examples)}>{t(`home.game.examples.${id}`)}</span>
          </>
        )
        const card = cx(
          'grid h-full w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-2xl border-2 px-3 py-2.5 text-left transition-transform sm:px-4',
          look.card,
        )
        return (
          <li key={id}>
            {unlocked ? (
              <button
                type="button"
                aria-pressed={status === 'current'}
                onClick={() => onSelect(id)}
                className={cx(card, 'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70')}
              >
                {content}
              </button>
            ) : (
              <p className={card}>{content}</p>
            )}
          </li>
        )
      })}
    </ol>
  )
}
