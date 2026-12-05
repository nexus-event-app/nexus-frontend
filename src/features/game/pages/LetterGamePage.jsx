import Breadcrumbs from '@/shared/components/Breadcrumbs'
import Eyebrow from '@/shared/components/Eyebrow'
import JsonLd from '@/shared/components/JsonLd'
import PageMain from '@/shared/components/PageMain'
import Seo from '@/shared/components/Seo'
import { absoluteUrl, siteConfig } from '@/shared/config/site'
import { paths } from '@/shared/config/paths'
import { localizePath } from '@/shared/i18n/languages'
import { useI18n } from '@/shared/i18n/useI18n'
import LetterGame from '../components/LetterGame'

export default function LetterGamePage() {
  const { t, lang } = useI18n()
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: t('game.title'),
    description: t('game.seoDescription'),
    inLanguage: lang,
    educationalLevel: t('game.levels.basics'),
    about: t('game.about'),
    url: absoluteUrl(localizePath(paths.game, lang)),
    provider: { '@type': 'Organization', name: siteConfig.name, url: absoluteUrl('/') },
    isAccessibleForFree: true,
  }

  return (
    <PageMain className="page-container page-section relative isolate">
      <Seo title={t('game.seoTitle')} description={t('game.seoDescription')} path={paths.game} />
      <JsonLd data={structuredData} />
      <span aria-hidden="true" className="bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
      <Breadcrumbs items={[{ label: t('game.title'), to: paths.game }]} />
      <header className="mt-6 text-center">
        <hgroup className="mx-auto max-w-2xl">
          <Eyebrow>{t('game.eyebrow')}</Eyebrow>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink sm:text-5xl">{t('game.title')}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('game.intro')}</p>
        </hgroup>
      </header>
      <LetterGame />
    </PageMain>
  )
}
