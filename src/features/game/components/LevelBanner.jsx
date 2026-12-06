import Icon from '@/shared/components/Icon'
import { cx } from '@/shared/utils/classNames'

const SPARKS = [
  ['-9rem', '-4rem'],
  ['9rem', '-4.5rem'],
  ['-11rem', '2.5rem'],
  ['11rem', '3rem'],
  ['-4rem', '-6rem'],
  ['4.5rem', '5.5rem'],
]

export default function LevelBanner({ passed, children }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 grid place-items-center opacity-0 animate-level-banner"
    >
      <span className="relative grid place-items-center">
        {passed &&
          SPARKS.map(([x, y]) => (
            <span
              key={`${x}${y}`}
              className="absolute h-3 w-3 rounded-full bg-amber-300 opacity-0 shadow-[0_0_0.75rem_rgba(252,211,77,0.9)] animate-level-spark"
              style={{ '--spark-x': x, '--spark-y': y }}
            />
          ))}
        <span
          className={cx(
            'inline-flex items-center gap-3 whitespace-nowrap rounded-3xl px-5 py-2.5 text-2xl font-extrabold tracking-tight text-white ring-4 ring-white/80 sm:px-9 sm:py-4 sm:text-5xl',
            passed
              ? 'bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 shadow-[0_0_3rem_-0.25rem_rgba(16,185,129,0.85)]'
              : 'bg-gradient-to-br from-orange-500 via-orange-600 to-rose-700 shadow-[0_0_3rem_-0.25rem_rgba(249,115,22,0.85)]',
          )}
        >
          <Icon name={passed ? 'sparkles' : 'refresh'} className="h-7 w-7 sm:h-11 sm:w-11" />
          {children}
        </span>
      </span>
    </span>
  )
}
