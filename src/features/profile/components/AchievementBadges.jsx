import { achievementBadges } from '@/features/game/data/levels'
import { THEME_LOOKS } from '@/features/game/data/themeLooks'
import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'

const MEDALS = {
  silver:
    'bg-gradient-to-br from-[#f8fafc] via-[#cbd5e1] to-[#64748b] text-[#1e293b] ring-[#94a3b8] shadow-[0_0.2rem_0_#64748b]',
  gold: 'bg-gradient-to-br from-amber-100 via-amber-300 to-amber-600 text-amber-950 ring-amber-500 shadow-[0_0.2rem_0_#b45309]',
}

export default function AchievementBadges({ achievements, className }) {
  const { t } = useI18n()
  const badges = achievementBadges(achievements)
  if (badges.length === 0) return null

  return (
    <ul aria-label={t('profile.badges.title')} className={cx('flex flex-wrap justify-end gap-4', className)}>
      {badges.map((badge) => {
        const theme = t(`game.themes.${badge.themeId}`)
        return (
          <li key={badge.themeId} className="grid w-24 justify-items-center gap-1.5 text-center">
            <span
              aria-hidden="true"
              className={cx(
                'grid h-14 w-14 place-items-center rounded-full ring-2 ring-inset animate-rise-in',
                MEDALS[badge.tier],
              )}
            >
              <Icon name={THEME_LOOKS[badge.themeId].icon} className="h-7 w-7" />
            </span>
            <span className="sr-only">{t(`profile.badges.label.${badge.tier}`, { theme })}</span>
            <span aria-hidden="true" className="text-xs leading-tight text-ink-muted">
              <strong className="block text-sm text-ink">{t(`profile.badges.tiers.${badge.tier}`)}</strong>
              {theme}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
