import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'

const LETTER_COLORS = [
  'text-[#dc2626] [text-shadow:0_0.07em_0_#7f1d1d] dark:text-[#f87171] dark:[text-shadow:0_0.07em_0_#991b1b]',
  'text-[#15803d] [text-shadow:0_0.07em_0_#14532d] dark:text-[#4ade80] dark:[text-shadow:0_0.07em_0_#166534]',
  'text-[#b45309] [text-shadow:0_0.07em_0_#78350f] dark:text-[#fbbf24] dark:[text-shadow:0_0.07em_0_#92400e]',
]

function FestiveText({ text }) {
  let position = 0
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex flex-wrap justify-center gap-x-[0.3em]">
        {text.split(' ').map((word, wordIndex) => (
          <span key={wordIndex} className="inline-flex whitespace-nowrap">
            {[...word].map((letter, letterIndex) => {
              const index = position++
              return (
                <span
                  key={letterIndex}
                  style={{ animationDelay: `${index * 90}ms` }}
                  className={`inline-block animate-jingle ${LETTER_COLORS[index % LETTER_COLORS.length]}`}
                >
                  {letter}
                </span>
              )
            })}
          </span>
        ))}
      </span>
    </>
  )
}

export default function HeroHolidays({ className }) {
  const { t } = useI18n()

  return (
    <figure className={`${className} grid justify-items-center gap-3`}>
      <span aria-hidden="true" className="absolute inset-10 -z-10 rounded-full bg-brand-400/25 blur-3xl" />
      <img
        src="/images/navidad-portada.webp"
        alt=""
        width="900"
        height="657"
        decoding="async"
        className="w-full max-w-[26rem] animate-float lg:max-w-none"
      />
      <figcaption className="flex items-center gap-3 text-4xl font-bold tracking-tight sm:text-5xl">
        <Icon name="sparkles" aria-hidden="true" className="h-7 w-7 shrink-0 text-[#b45309] dark:text-[#fbbf24]" />
        <FestiveText text={t('home.hero.holidays')} />
        <Icon name="star" aria-hidden="true" className="h-7 w-7 shrink-0 text-[#dc2626] dark:text-[#f87171]" filled />
      </figcaption>
    </figure>
  )
}
