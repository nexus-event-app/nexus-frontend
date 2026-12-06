import Icon from '@/shared/components/Icon'
import { LogoMark } from '@/shared/components/Logo'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { useTextMeasure } from '../hooks/useTextMeasure'
import { keyLabelSize } from '../utils/keyLabel'
import { KEY_ROWS } from '../utils/letterGame'

const DECORATION = [
  { before: [1.5], after: [1, 1, 1.5] },
  { before: [1.75], after: [1, 1, 1.25] },
  { before: [1.25, 1], after: [1, 1, 1, 2.75] },
]
const SPACE_ROW = { before: [1.25, 1.25, 1.25], after: [1.25, 1.25, 1.25, 1] }
const ROW_SHIFT = ['', 'ml-[calc(var(--key)*0.35)] lg:ml-0', 'ml-[calc(var(--key)*0.9)] lg:ml-0']

const FACES = {
  empty: 'bg-[#f1f5f9] text-[#0f172a] shadow-[0_0.4rem_0_#94a3b8,0_0.6rem_0.8rem_rgba(0,0,0,0.35)]',
  answered: 'bg-white text-[#0f172a] shadow-[0_0.4rem_0_#94a3b8,0_0.6rem_0.8rem_rgba(0,0,0,0.35)]',
  blank: 'bg-transparent shadow-[0_0.4rem_0_#3730a3,0_0.6rem_0.8rem_rgba(0,0,0,0.35)]',
  correct: 'bg-emerald-100 text-emerald-950 shadow-[0_0.4rem_0_#047857,0_0.6rem_0.8rem_rgba(0,0,0,0.35)]',
  wrong: 'bg-orange-100 text-orange-950 shadow-[0_0.4rem_0_#c2410c,0_0.6rem_0.8rem_rgba(0,0,0,0.35)]',
}
const DECORATIVE_FACE = 'bg-[#cbd5e1] shadow-[0_0.4rem_0_#64748b,0_0.6rem_0.8rem_rgba(0,0,0,0.35)]'

function width(units) {
  return { width: `calc(var(--key) * ${units} + var(--gap) * ${units - 1})` }
}

function DecorativeKeys({ units, keyPrefix }) {
  return units.map((size, position) => (
    <li
      key={`${keyPrefix}-${position}`}
      aria-hidden="true"
      style={width(size)}
      className={cx('hidden h-[var(--key)] shrink-0 rounded-[18%_18%_18%_18%/22%] lg:block', DECORATIVE_FACE)}
    />
  ))
}

function KeyFace({ look, answer, landing, revealing, measure }) {
  return (
    <span
      className={cx(
        'grid h-full w-full place-items-center overflow-hidden rounded-[inherit] p-[8%] text-center',
        FACES[look],
        revealing && 'animate-key-press',
      )}
    >
      {look === 'blank' ? (
        <LogoMark className={cx('h-full w-full', landing && 'animate-key-land')} />
      ) : (
        answer && (
          <span
            style={{ fontSize: keyLabelSize(answer, measure) }}
            className={cx(
              'line-clamp-3 max-w-full font-bold leading-[1.1] [hyphens:auto] [overflow-wrap:anywhere]',
              landing && 'animate-key-land',
            )}
          >
            {answer}
          </span>
        )
      )}
      {(look === 'correct' || look === 'wrong') && (
        <span
          className={cx(
            'absolute -right-[12%] -top-[12%] grid h-[42%] w-[42%] place-items-center rounded-full text-white shadow ring-2 ring-white',
            look === 'correct' ? 'bg-emerald-700' : 'bg-orange-700',
          )}
        >
          <Icon name={look === 'correct' ? 'check' : 'close'} className="h-[70%] w-[70%] stroke-[3]" />
        </span>
      )}
    </span>
  )
}

export default function Keyboard3D({ keys, reviewing, onReview, onPick, keyRef, overlay, className }) {
  const { t } = useI18n()
  const measure = useTextMeasure()
  const byLetter = new Map(keys.map((item) => [item.letter, item]))

  const renderKey = (letter) => {
    const item = byLetter.get(letter)
    if (!item) {
      return (
        <li
          key={letter}
          aria-hidden="true"
          className={cx('h-[var(--key)] w-[var(--key)] shrink-0 rounded-[18%]', DECORATIVE_FACE)}
        />
      )
    }
    const label = t(`game.key.${item.state}`, { letter })
    return (
      <li
        key={letter}
        ref={(element) => keyRef?.(letter, element)}
        className="relative h-[var(--key)] w-[var(--key)] shrink-0 rounded-[18%]"
      >
        {item.pickable ? (
          <button
            type="button"
            onClick={() => onPick(letter)}
            className={cx(
              'relative block h-full w-full rounded-[inherit] ring-2 ring-amber-300 transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white',
              !item.flipped && 'motion-safe:animate-pulse',
            )}
          >
            <span
              className={cx(
                'relative block h-full w-full rounded-[inherit] [transform-style:preserve-3d]',
                item.flipped && 'transition-transform duration-500',
              )}
              style={{ transform: item.flipped ? 'rotateY(180deg)' : 'none' }}
            >
              <span className="absolute inset-0 rounded-[inherit] [backface-visibility:hidden]">
                <KeyFace {...item} measure={measure} />
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 grid place-items-center rounded-[inherit] bg-amber-300 text-[clamp(0.9rem,2.2vw,1.75rem)] font-bold text-[#0f172a] shadow-[0_0.4rem_0_#b45309,0_0.6rem_0.8rem_rgba(0,0,0,0.35)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
              >
                {letter}
              </span>
            </span>
            <span className="sr-only">
              {label}. {item.flipped ? t('game.choose.answer', { letter }) : t('game.choose.flip')}
            </span>
          </button>
        ) : item.reviewable ? (
          <button
            type="button"
            aria-pressed={reviewing === letter}
            onClick={() => onReview(letter)}
            className={cx(
              'relative block h-full w-full rounded-[inherit] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300',
              reviewing === letter && 'ring-4 ring-amber-300',
            )}
          >
            <KeyFace {...item} measure={measure} />
            <span className="sr-only">
              {label}. {t('game.review.letter', { letter })}
            </span>
          </button>
        ) : (
          <>
            <KeyFace {...item} measure={measure} />
            <span className="sr-only">{label}</span>
          </>
        )}
      </li>
    )
  }

  return (
    <figure
      aria-labelledby="game-keyboard"
      className={cx(
        'relative m-0 grid justify-items-center [--gap:min(1vw,0.45rem)] [--key:min(7.2vw,3.4rem)] [--space:5] [perspective:70rem] lg:[--gap:min(0.6vw,0.6rem)] lg:[--key:min(4.6vw,4.25rem)] lg:[--space:6.5]',
        className,
      )}
    >
      <figcaption id="game-keyboard" className="sr-only">
        {t('game.keyboard')}
      </figcaption>
      {overlay}
      <ul className="grid gap-[calc(var(--gap)*1.6)] rounded-[1.75rem] bg-gradient-to-br from-brand-950 to-brand-900 p-[calc(var(--key)*0.4)] shadow-[0_1.1rem_0_#17153b,0_2.5rem_3rem_-0.5rem_rgba(30,27,75,0.45)] [transform:rotateX(24deg)] lg:[transform:rotateX(36deg)]">
        {KEY_ROWS.map((row, index) => (
          <li key={row[0]}>
            <ul className={cx('flex gap-[var(--gap)]', ROW_SHIFT[index])}>
              <DecorativeKeys units={DECORATION[index].before} keyPrefix={`${row[0]}-before`} />
              {row.map(renderKey)}
              <DecorativeKeys units={DECORATION[index].after} keyPrefix={`${row[0]}-after`} />
            </ul>
          </li>
        ))}
        <li aria-hidden="true">
          <ul className="flex justify-center gap-[var(--gap)]">
            <DecorativeKeys units={SPACE_ROW.before} keyPrefix="space-before" />
            <li
              className={cx('h-[var(--key)] shrink-0 rounded-[0.6rem]', DECORATIVE_FACE)}
              style={{ width: 'calc(var(--key) * var(--space) + var(--gap) * (var(--space) - 1))' }}
            />
            <DecorativeKeys units={SPACE_ROW.after} keyPrefix="space-after" />
          </ul>
        </li>
      </ul>
    </figure>
  )
}
