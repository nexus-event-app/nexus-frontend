import { http } from '@/shared/api/http'
import { compactParams } from '@/shared/api/params'

export const forumService = {
  channelMessages: (category, params, config) =>
    http
      .get(`/forum/channels/${category}/messages`, { params: compactParams(params), ...config })
      .then((response) => response.data),
  activity: (config) => http.get('/forum/channels/activity', config).then((response) => response.data),
  latest: (size, config) =>
    http.get('/forum/messages/latest', { params: { size }, ...config }).then((response) => response.data),
  post: (payload) => http.post('/forum/messages', payload).then((response) => response.data),
}
