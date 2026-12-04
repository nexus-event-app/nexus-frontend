import { useMemo } from 'react'
import { useRequest } from '@/shared/hooks/useRequest'
import { forumService } from '../services/forumService'
import { firstForumVisit, hasNewActivity, lastChannelVisit } from '../utils/channelVisits'

export function useChannelActivity(currentCategory, visitVersion = 0) {
  const { data } = useRequest(`forum-activity:${visitVersion}`, ({ signal }) => forumService.activity({ signal }))
  return useMemo(() => {
    if (!data) return new Set()
    const firstVisit = firstForumVisit()
    return new Set(
      Object.entries(data)
        .filter(([category]) => category !== currentCategory)
        .filter(([category, lastActivity]) => hasNewActivity(lastActivity, lastChannelVisit(category), firstVisit))
        .map(([category]) => category),
    )
  }, [data, currentCategory])
}
