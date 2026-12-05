import { Link } from '@/shared/i18n/router'
import { useAuth } from '@/features/auth/hooks/useAuth'
import Icon from '@/shared/components/Icon'
import Logo from '@/shared/components/Logo'
import Illustration from '@/shared/components/Illustration'
import { illustrations } from '@/shared/config/illustrations'
import { paths } from '@/shared/config/paths'
import { siteConfig } from '@/shared/config/site'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { mainNavigation } from './navigation'

const LEGAL_LINKS = [
  { labelKey: 'common.footer.legalNotice', to: paths.legalNotice },
  { labelKey: 'common.footer.privacy', to: paths.privacy },
  { labelKey: 'common.footer.cookies', to: paths.cookies },
]

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group relative inline-flex min-h-[2.75rem] items-center text-brand-100 transition-colors hover:text-white sm:min-h-0 sm:py-1.5"
    >
      {children}
      <Icon
        name="arrow-right"
        className="absolute -right-5 h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
      />
    </Link>
  )
}

function ColumnTitle({ centered = false, children }) {
  return (
    <h2
      className={cx(
        'flex items-center text-xs font-bold uppercase tracking-[0.2em] text-white',
        centered && 'sm:justify-center',
      )}
    >
      <span className={cx('flex items-center gap-2', centered && 'sm:relative sm:-mr-[0.2em]')}>
        <span
          aria-hidden="true"
          className={cx(
            'flex h-4 w-4 items-center justify-center rounded-full bg-white/15',
            centered && 'sm:absolute sm:right-full sm:mr-2',
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brand-200" />
        </span>
        {children}
      </span>
    </h2>
  )
}

function BackToTop() {
  const { t } = useI18n()
  const handleClick = () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    document.querySelector('header a[href]')?.focus({ preventScroll: true })
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      className="group inline-flex min-h-[2.75rem] items-center gap-2 rounded-full border border-white/25 bg-white/10 py-1.5 pl-4 pr-1.5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-white/15"
    >
      {t('common.footer.backToTop')}
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-700 transition-transform group-hover:-translate-y-0.5">
        <Icon name="arrow-right" className="h-4 w-4 -rotate-90" />
      </span>
    </button>
  )
}

export default function SiteFooter() {
  const { isAuthenticated, user } = useAuth()
  const { t } = useI18n()

  return (
    <footer className="page-gutter relative isolate grid gap-x-10 gap-y-6 overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 pt-8 text-white sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.6fr)_minmax(0,1fr)]">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-[30rem] w-[30rem] animate-drift-slow rounded-full bg-brand-500/30 blur-3xl"
      />

      <section aria-labelledby="footer-about" className="relative sm:col-span-2 lg:col-span-1 lg:pb-28 xl:pb-32">
        <h2 id="footer-about" className="sr-only">
          {siteConfig.name}
        </h2>
        <Logo inverse />
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-brand-100">
          {t('seo.tagline')}. {t('common.footer.description')}
        </p>
        <Illustration
          {...illustrations.footer}
          className="absolute bottom-0 left-0 hidden w-[12rem] lg:block xl:w-[14rem]"
        />
      </section>

      <nav aria-label={t('common.footer.exploreLabel')} className="w-fit lg:justify-self-center">
        <ColumnTitle centered>{t('common.footer.explore')}</ColumnTitle>
        <ul className="mt-3 grid grid-cols-[auto_auto] gap-x-10 sm:gap-x-14">
          {mainNavigation.map((item) => (
            <li key={item.to}>
              <FooterLink to={item.to}>{t(item.labelKey)}</FooterLink>
            </li>
          ))}
          <li>
            <FooterLink to={paths.guides}>{t('common.nav.guides')}</FooterLink>
          </li>
          <li>
            <FooterLink to={paths.game}>{t('game.footerLink')}</FooterLink>
          </li>
          <li>
            <FooterLink to={paths.contact}>{t('common.footer.contactLink')}</FooterLink>
          </li>
        </ul>
      </nav>

      <nav aria-label={t('common.footer.accountLabel')}>
        <ColumnTitle>{t('common.footer.account')}</ColumnTitle>
        <ul className="mt-3">
          {isAuthenticated ? (
            <>
              <li>
                <FooterLink to={paths.profile(user)}>{t('common.account.profile')}</FooterLink>
              </li>
              <li>
                <FooterLink to={paths.savedJobs}>{t('common.account.savedJobs')}</FooterLink>
              </li>
              <li>
                <FooterLink to={paths.notifications}>{t('notifications.title')}</FooterLink>
              </li>
              <li>
                <FooterLink to={paths.forum}>{t('common.footer.newDiscussion')}</FooterLink>
              </li>
            </>
          ) : (
            <>
              <li>
                <FooterLink to={paths.login}>{t('common.account.login')}</FooterLink>
              </li>
              <li>
                <FooterLink to={paths.register}>{t('common.account.register')}</FooterLink>
              </li>
            </>
          )}
        </ul>
      </nav>

      <span aria-hidden="true" className="col-span-full border-t border-white/15" />
      <p className="relative -mt-2 self-center text-center text-sm text-brand-100 sm:-mt-6 sm:pb-4 sm:text-left lg:whitespace-nowrap">
        {t('common.footer.copyright', { year: new Date().getFullYear(), name: siteConfig.name })}
      </p>
      <nav aria-label={t('common.footer.legalLabel')} className="relative -mt-4 self-center sm:-mt-6 sm:pb-4">
        <ul className="flex flex-wrap items-center justify-center gap-x-1 text-sm sm:justify-start">
          {LEGAL_LINKS.map((item, index) => (
            <li key={item.to} className="flex items-center gap-x-1">
              {index > 0 && (
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
              )}
              <Link
                to={item.to}
                className="inline-flex min-h-[2.75rem] items-center px-1 text-brand-100 underline-offset-4 transition-colors hover:text-white hover:underline sm:min-h-0"
              >
                {t(item.labelKey)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="relative -mt-2 flex justify-center self-center pb-6 sm:col-span-full sm:-mt-6 sm:justify-end sm:pb-4 lg:col-span-1 lg:col-start-3">
        <BackToTop />
      </p>
    </footer>
  )
}
