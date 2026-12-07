import SignInPrompt from '@/features/auth/components/SignInPrompt'
import { useAuth } from '@/features/auth/hooks/useAuth'
import Icon from '@/shared/components/Icon'
import { paths } from '@/shared/config/paths'
import { Link } from '@/shared/i18n/router'
import { useI18n } from '@/shared/i18n/useI18n'

export default function BadgeNotice({ tier }) {
  const { t } = useI18n()
  const { user } = useAuth()

  if (!user) return <SignInPrompt className="w-full text-left">{t(`game.badge.signIn.${tier}`)}</SignInPrompt>

  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-amber-400 bg-amber-100 px-4 py-2 font-bold text-amber-950 dark:border-amber-300 dark:bg-amber-300">
      <Icon name="star" className="h-5 w-5 shrink-0" />
      {t(`game.badge.saved.${tier}`)}
      <Link
        to={paths.profile(user)}
        className="inline-flex min-h-[2.75rem] items-center underline decoration-2 underline-offset-4"
      >
        {t('game.badge.viewProfile')}
      </Link>
    </p>
  )
}
