import { useI18n } from '@/shared/i18n/useI18n'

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
      <figcaption className="text-center text-3xl font-bold tracking-tight text-brand-ink dark:text-white sm:text-4xl">
        {t('home.hero.holidays')}
      </figcaption>
    </figure>
  )
}
