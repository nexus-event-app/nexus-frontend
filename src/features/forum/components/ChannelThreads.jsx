import { cx } from '@/shared/utils/classNames'
import ChannelIcon from './ChannelIcon'
import ThreadItem from './ThreadItem'
import { useChannelThreads } from '../hooks/useChannelThreads'

export default function ChannelThreads({ category, currentId, title, className }) {
  const threads = useChannelThreads(category)
  const items = threads.data?.content ?? []

  return (
    <aside
      aria-labelledby="channel-threads-heading"
      className={cx('overflow-hidden rounded-card border border-slate-200 bg-surface shadow-card', className)}
    >
      <h2
        id="channel-threads-heading"
        className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 text-base font-bold text-ink"
      >
        <ChannelIcon category={category} />
        {title}
      </h2>
      <ul aria-busy={threads.loading}>
        {items.map((discussion) => (
          <li key={discussion.id}>
            <ThreadItem discussion={discussion} current={discussion.id === currentId} />
          </li>
        ))}
      </ul>
    </aside>
  )
}
