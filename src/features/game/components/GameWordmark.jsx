import { GAME_NAME } from '@/shared/config/gameName'
import { useI18n } from '@/shared/i18n/useI18n'

const KEY_LOOKS = {
  plain:
    'bg-gradient-to-b from-[#ffffff] to-[#e2e8f0] text-[#1e1b4b] shadow-[0_0.3rem_0_#94a3b8,0_0.6rem_1rem_rgba(15,23,42,0.25)]',
  accent:
    'bg-gradient-to-br from-[#a5b4fc] to-[#6366f1] text-[#ffffff] shadow-[0_0.3rem_0_#3730a3,0_0.6rem_1rem_rgba(15,23,42,0.25)]',
  gold: 'bg-gradient-to-br from-[#fef3c7] via-[#fbbf24] to-[#d97706] text-[#1e1b4b] shadow-[0_0.3rem_0_#b45309,0_0.6rem_1rem_rgba(15,23,42,0.25)]',
}

const SIZES = {
  md: 'h-11 w-[min(2.5rem,calc((100vw-6.75rem)/8))] rounded-xl text-xl min-[400px]:text-2xl sm:h-14 sm:w-12 sm:text-3xl',
  lg: 'h-12 w-[min(2.3rem,calc((100vw-3.75rem)/8))] rounded-xl text-2xl sm:h-[4.5rem] sm:w-16 sm:rounded-2xl sm:text-5xl',
}

function lookOf(index, count) {
  if (index === 0 || index === count - 1) return KEY_LOOKS.accent
  if (index === Math.floor((count - 1) / 2)) return KEY_LOOKS.gold
  return KEY_LOOKS.plain
}

export default function GameWordmark({ size = 'lg', className = '' }) {
  const { lang } = useI18n()
  const name = GAME_NAME[lang] ?? GAME_NAME.es
  const letters = [...name.toUpperCase()]

  return (
    <>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className={`inline-flex justify-center gap-1 sm:gap-2 ${className}`}>
        {letters.map((letter, index) => (
          <span key={index} className={index % 2 === 0 ? '-translate-y-1 -rotate-3' : 'translate-y-1 rotate-3'}>
            <span
              style={{ animationDelay: `${index * 70}ms` }}
              className={`grid animate-rise-in place-items-center font-bold leading-none ${SIZES[size]} ${lookOf(index, letters.length)}`}
            >
              {letter}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}
