import CheckboxField from '@/shared/components/CheckboxField'
import { useI18n } from '@/shared/i18n/useI18n'

export default function AchievementsField({ checked, onChange }) {
  const { t } = useI18n()

  return (
    <fieldset className="border-t border-slate-200 pt-8 [&>legend+*]:clear-left">
      <legend className="float-left mb-4 w-full text-lg font-bold text-ink">{t('profile.edit.achievements')}</legend>
      <CheckboxField
        name="showAchievements"
        checked={checked}
        onChange={onChange}
        label={t('profile.edit.showAchievements')}
        hint={t('profile.edit.showAchievementsHint')}
      />
    </fieldset>
  )
}
