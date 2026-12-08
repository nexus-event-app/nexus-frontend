import '@fontsource/kaushan-script/latin-400.css'
import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'

export default function HeroHolidays({ className }) {
  const { t } = useI18n()

  return (
    <figure className={`${className} grid justify-items-center gap-1`}>
      <span aria-hidden="true" className="absolute inset-10 -z-10 rounded-full bg-brand-400/25 blur-3xl" />
      <img
        src="/images/navidad-portada.webp"
        alt=""
        width="900"
        height="657"
        decoding="async"
        className="w-full max-w-[26rem] animate-float lg:max-w-none"
      />
      <figcaption className="flex -rotate-3 items-center gap-2 py-2 sm:gap-3">
        <Icon
          name="sparkles"
          aria-hidden="true"
          className="h-5 w-5 shrink-0 sm:h-7 sm:w-7 text-[#d97706] dark:text-[#fbbf24]"
        />
        <span className="font-['Kaushan_Script',cursive] whitespace-nowrap text-[clamp(1.75rem,9vw,3rem)] leading-tight text-[#dc2626] [text-shadow:0_0.05em_0_#7f1d1d] dark:text-[#f87171] dark:[text-shadow:0_0.05em_0_#450a0a] sm:text-6xl">
          {t('home.hero.holidays')}
        </span>
        <Icon
          name="star"
          aria-hidden="true"
          className="h-5 w-5 shrink-0 sm:h-7 sm:w-7 text-[#d97706] dark:text-[#fbbf24]"
          filled
        />
      </figcaption>
    </figure>
  )
}
