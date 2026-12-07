import Icon from '@/shared/components/Icon'
import { LogoMark } from '@/shared/components/Logo'
import ShareButton from '@/shared/components/ShareButton'
import { useI18n } from '@/shared/i18n/useI18n'
import { cx } from '@/shared/utils/classNames'
import { formatPlayTime } from '../utils/letterGame'
import BadgeNotice from './BadgeNotice'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './buttons'
import ReviewCard from './ReviewCard'
import Stopwatch from './Stopwatch'

const COUNT_PILL =
  'inline-flex min-h-[2.5rem] items-center gap-2 rounded-full border border-slate-200 bg-surface font-bold text-ink shadow-card'

function CountPill({ tone, children }) {
  return (
    <li className={cx(COUNT_PILL, 'px-4')}>
      <span aria-hidden="true" className={cx('h-6 w-6 rounded-full', tone)} />
      {children}
    </li>
  )
}

export default function GameResult({
  passed,
  needed,
  nextLevel,
  totals,
  total,
  played,
  earnedBadge,
  review,
  onBack,
  onRetry,
  onPlayNext,
}) {
  const { t } = useI18n()
  const nextLevelName = nextLevel && t(`game.levels.${nextLevel}`)
  const offersNextLevel = passed && nextLevel

  return (
    <>
      <h3 className="sr-only">{passed ? t('game.result.passed') : t('game.result.almost')}</h3>
      <menu className="flex flex-wrap justify-center gap-2">
        <li>
          <button type="button" onClick={onBack} className={SECONDARY_BUTTON}>
            <Icon name="arrow-left" className="h-4 w-4" />
            {t('game.result.back')}
          </button>
        </li>
        {offersNextLevel && (
          <li>
            <button type="button" onClick={onPlayNext} className={PRIMARY_BUTTON}>
              {t('game.result.playNext', { level: nextLevelName })}
            </button>
          </li>
        )}
        <li>
          <button type="button" onClick={onRetry} className={offersNextLevel ? SECONDARY_BUTTON : PRIMARY_BUTTON}>
            {t('game.result.retry')}
          </button>
        </li>
        <li>
          <ShareButton
            title={t('game.title')}
            text={t('game.share.score', { correct: totals.correct, total, time: formatPlayTime(played) })}
          />
        </li>
      </menu>
      {review.question && (
        <ReviewCard
          question={review.question}
          entry={review.entry}
          letters={review.letters}
          onSelect={review.onSelect}
          onClose={review.onClose}
        />
      )}
      <Stopwatch played={played} />
      <ul className="flex flex-wrap justify-center gap-2">
        <CountPill tone="bg-emerald-700">{t('game.correctCount', { count: totals.correct })}</CountPill>
        <CountPill tone="bg-orange-700">{t('game.wrongCount', { count: totals.wrong })}</CountPill>
        <li className={cx(COUNT_PILL, 'pl-1.5 pr-4')}>
          <LogoMark className="h-7 w-7" />
          {t('game.blankCount', { count: totals.blank })}
        </li>
      </ul>
      <p className="text-ink-muted">
        {!passed
          ? t('game.result.needed', { needed })
          : nextLevel
            ? t('game.result.unlocked', { level: nextLevelName })
            : t('game.result.allDone')}
      </p>
      {earnedBadge && <BadgeNotice tier={earnedBadge} />}
      {!review.question && review.letters.length > 0 && (
        <p className="flex items-center gap-2 rounded-xl border border-amber-400 bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-950 shadow-[0_0.2rem_0_#d97706] sm:whitespace-nowrap dark:border-amber-300 dark:bg-amber-300">
          <Icon name="eye" className="h-5 w-5 shrink-0" />
          {t('game.review.hint')}
        </p>
      )}
    </>
  )
}
