import Icon from '@/shared/components/Icon'
import { LogoMark } from '@/shared/components/Logo'
import { cx } from '@/shared/utils/classNames'
import { KEY_ROWS } from '../utils/letterGame'

const PREVIEW = {
  Q: 'correct',
  W: 'correct',
  E: 'wrong',
  R: 'blank',
  A: 'correct',
  S: 'blank',
  D: 'correct',
  Z: 'wrong',
}
const FACES = {
  empty: 'bg-[#f1f5f9] shadow-[0_0.2rem_0_#94a3b8]',
  correct: 'bg-emerald-100 shadow-[0_0.2rem_0_#047857]',
  wrong: 'bg-orange-100 shadow-[0_0.2rem_0_#c2410c]',
  blank: 'shadow-[0_0.2rem_0_#3730a3]',
}
const ROW_SHIFT = ['', 'ml-[0.4rem]', 'ml-[1.2rem]']

export default function MiniKeyboard({ className }) {
  return (
    <figure aria-hidden="true" className={cx('m-0 grid justify-items-center [perspective:40rem]', className)}>
      <span className="grid gap-1.5 rounded-2xl bg-gradient-to-br from-brand-950 to-brand-900 p-3 shadow-[0_0.5rem_0_#17153b] [transform:rotateX(28deg)] sm:gap-2 sm:p-4">
        {KEY_ROWS.map((row, index) => (
          <span key={row[0]} className={cx('flex gap-1 sm:gap-1.5', ROW_SHIFT[index])}>
            {row.map((letter) => {
              const look = PREVIEW[letter] ?? 'empty'
              return (
                <span
                  key={letter}
                  className={cx(
                    'relative grid h-4 w-4 place-items-center rounded-[0.25rem] min-[400px]:h-5 min-[400px]:w-5 sm:h-6 sm:w-6',
                    FACES[look],
                  )}
                >
                  {look === 'blank' && <LogoMark className="h-full w-full" />}
                  {(look === 'correct' || look === 'wrong') && (
                    <Icon
                      name={look === 'correct' ? 'check' : 'close'}
                      className={cx(
                        'h-2.5 w-2.5 stroke-[3] min-[400px]:h-3 min-[400px]:w-3',
                        look === 'correct' ? 'text-emerald-700' : 'text-orange-700',
                      )}
                    />
                  )}
                </span>
              )
            })}
          </span>
        ))}
        <span className="mx-auto h-4 w-24 min-[400px]:h-5 min-[400px]:w-28 rounded-[0.3rem] bg-[#cbd5e1] shadow-[0_0.2rem_0_#64748b] sm:h-6 sm:w-36" />
      </span>
    </figure>
  )
}
