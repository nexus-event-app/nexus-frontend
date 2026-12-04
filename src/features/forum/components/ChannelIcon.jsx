import Icon from '@/shared/components/Icon'
import { cx } from '@/shared/utils/classNames'
import { channelStyle } from '../config/channels'

export default function ChannelIcon({ category, className }) {
  const style = channelStyle(category)
  return (
    <span
      aria-hidden="true"
      className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.625rem]', style.tile, className)}
    >
      <Icon name={style.icon} className="h-[1.125rem] w-[1.125rem]" />
    </span>
  )
}
