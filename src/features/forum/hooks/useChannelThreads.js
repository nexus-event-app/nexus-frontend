import { useRequest } from '@/shared/hooks/useRequest'
import { discussionService } from '../services/discussionService'

const CHANNEL_THREADS = 10

export function useChannelThreads(category) {
  return useRequest(
    `channel-threads:${category}`,
    ({ signal }) => discussionService.list({ page: 0, size: CHANNEL_THREADS, category }, { signal }),
    { enabled: Boolean(category) },
  )
}
