import Icon from '@/shared/components/Icon'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { MODES } from '../utils/letterGame'

const LEGEND = 'float-left mb-1 w-full text-xs font-bold uppercase tracking-[0.16em] text-brand-200'
const MODE_KEYS = { alphabet: ['A', 'B', 'C'], keyboard: ['Q', 'W', 'E'] }
const THEME_LOOKS = {
  general: { icon: 'sparkles', tile: 'bg-gradient-to-br from-amber-400 to-orange-500' },
  cyber: { icon: 'shield', tile: 'bg-gradient-to-br from-emerald-400 to-teal-600' },
  frontend: { icon: 'code', tile: 'bg-gradient-to-br from-sky-400 to-blue-600' },
  backend: { icon: 'server', tile: 'bg-gradient-to-br from-fuchsia-400 to-purple-600' },
}

function SettingSwitch({ id, label, help, checked, onChange }) {
  return (
    <p className="flex items-center justify-between gap-4">
      <span>
        <span id={`${id}-label`} className="block font-semibold text-white">
          {label}
        </span>
        <span id={`${id}-help`} className="block text-sm text-brand-100">
          {help}
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-help`}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-full"
      >
        <span
          aria-hidden="true"
          className={cx('h-7 w-12 rounded-full transition-colors', checked ? 'bg-amber-400' : 'bg-white/30')}
        />
        <span
          aria-hidden="true"
          className={cx(
            'absolute left-2 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </button>
    </p>
  )
}

function ThemeOption({ theme, selected, onSelect }) {
  const { t } = useI18n()
  const look = THEME_LOOKS[theme]
  return (
    <li>
      <label
        className={cx(
          'flex h-full min-h-[3.5rem] cursor-pointer flex-col items-start gap-2 rounded-2xl border-2 p-3 font-bold sm:flex-row sm:items-center sm:gap-3 transition-all has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-amber-300/60 sm:p-3',
          selected
            ? 'border-amber-400 bg-white/15 shadow-[0_0_1.5rem_-0.25rem_rgba(251,191,36,0.55)]'
            : 'border-white/15 bg-white/5 hover:-translate-y-0.5 hover:border-white/40',
        )}
      >
        <input
          type="radio"
          name="game-theme"
          value={theme}
          checked={selected}
          onChange={() => onSelect(theme)}
          className="sr-only"
        />
        <span
          aria-hidden="true"
          className={cx(
            'grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white shadow-lg sm:h-10 sm:w-10',
            look.tile,
          )}
        >
          <Icon name={look.icon} className="h-5 w-5" />
        </span>
        <span className="text-sm leading-tight sm:text-base">{t(`game.themes.${theme}`)}</span>
      </label>
    </li>
  )
}

function ModeOption({ mode, selected, onSelect }) {
  const { t } = useI18n()
  return (
    <li>
      <label
        className={cx(
          'flex h-full cursor-pointer flex-col items-start gap-3 rounded-2xl border-2 p-3 transition-all has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-amber-300/60 sm:p-4',
          selected
            ? 'border-amber-400 bg-white/10 shadow-[0_0_1.5rem_-0.25rem_rgba(251,191,36,0.55)]'
            : 'border-white/15 hover:border-white/40',
        )}
      >
        <span className="flex items-center gap-2">
          <input
            type="radio"
            name="game-mode"
            value={mode}
            checked={selected}
            onChange={() => onSelect(mode)}
            className="h-4 w-4 shrink-0 accent-amber-400"
          />
          <span className="font-bold">{t(`game.rules.modes.${mode}`)}</span>
        </span>
        <span aria-hidden="true" className="flex gap-1 sm:gap-1.5">
          {MODE_KEYS[mode].map((letter) => (
            <span
              key={letter}
              className={cx(
                'grid h-7 w-7 place-items-center rounded-lg font-mono text-sm font-bold text-brand-950 min-[400px]:h-9 min-[400px]:w-9 min-[400px]:text-base',
                selected ? 'bg-amber-300 shadow-[0_0.2rem_0_#b45309]' : 'bg-white/90 shadow-[0_0.2rem_0_#64748b]',
              )}
            >
              {letter}
            </span>
          ))}
        </span>
      </label>
    </li>
  )
}

export default function GameSetup({
  themes,
  theme,
  onThemeChange,
  mode,
  onModeChange,
  voice,
  onVoiceChange,
  voiceSupported,
  sounds,
  onSoundsChange,
  rulesHidden,
  onShowRules,
  showRulesButtonRef,
  onStart,
  className,
}) {
  const { t } = useI18n()

  return (
    <form
      aria-labelledby="game-setup-title"
      onSubmit={(event) => {
        event.preventDefault()
        onStart()
      }}
      className={cx(
        'relative isolate flex w-full flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-brand-700 bg-gradient-to-b from-brand-900 to-[#0b0a24] pb-5 text-white shadow-[0_1rem_2.5rem_-1rem_rgba(30,27,75,0.7)] sm:pb-6 [&>*:not(header)]:mx-5 sm:[&>*:not(header)]:mx-6',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-44 w-44 rounded-full bg-brand-500/30 blur-3xl"
      />
      <header className="relative isolate flex flex-wrap items-center justify-between gap-3 overflow-hidden border-b border-white/10 bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-5 py-3.5 sm:px-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-12 -z-10 h-36 w-36 rounded-full bg-emerald-300/25 blur-2xl"
        />
        <h3 id="game-setup-title" className="text-xl font-bold tracking-tight">
          {t('game.rules.setup')}
        </h3>
        {rulesHidden && (
          <button
            ref={showRulesButtonRef}
            type="button"
            onClick={onShowRules}
            className="inline-flex min-h-[2.75rem] items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-bold text-white ring-1 ring-white/30 transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70"
          >
            <Icon name="document" className="h-4 w-4" />
            {t('game.rules.show')}
          </button>
        )}
      </header>
      {themes.length > 1 && (
        <fieldset className="grid gap-3">
          <legend className={LEGEND}>{t('game.themes.label')}</legend>
          <ul className="grid grid-cols-2 gap-2 sm:gap-3">
            {themes.map((item) => (
              <ThemeOption key={item} theme={item} selected={theme === item} onSelect={onThemeChange} />
            ))}
          </ul>
        </fieldset>
      )}
      <fieldset className="grid gap-3">
        <legend className={LEGEND}>{t('game.rules.mode')}</legend>
        <ul className="grid grid-cols-2 gap-3">
          {MODES.map((item) => (
            <ModeOption key={item} mode={item} selected={mode === item} onSelect={onModeChange} />
          ))}
        </ul>
      </fieldset>
      {voiceSupported && (
        <SettingSwitch
          id="game-voice"
          label={t('game.rules.voiceLabel')}
          help={t('game.rules.voiceHelp')}
          checked={voice}
          onChange={onVoiceChange}
        />
      )}
      <SettingSwitch
        id="game-sounds"
        label={t('game.rules.soundsLabel')}
        help={t('game.rules.soundsHelp')}
        checked={sounds}
        onChange={onSoundsChange}
      />
      <button
        type="submit"
        className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 text-lg font-bold text-brand-950 shadow-[0_0.3rem_0_#b45309] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60 active:translate-y-[0.3rem] active:shadow-none sm:self-end"
      >
        <Icon name="play" className="h-5 w-5" />
        {t('game.rules.start')}
      </button>
    </form>
  )
}
