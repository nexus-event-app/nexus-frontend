import { beforeEach, describe, expect, it } from 'vitest'
import { firstForumVisit, hasNewActivity, lastChannelVisit, markChannelVisited } from './channelVisits'

describe('channelVisits', () => {
  beforeEach(() => window.localStorage.clear())

  it('recuerda la primera visita al foro', () => {
    expect(firstForumVisit('2026-12-01T10:00:00.000Z')).toBe('2026-12-01T10:00:00.000Z')
    expect(firstForumVisit('2026-12-05T10:00:00.000Z')).toBe('2026-12-01T10:00:00.000Z')
  })

  it('guarda cuándo se miró cada tema', () => {
    markChannelVisited('GENERAL', '2026-12-04T09:00:00.000Z')
    expect(lastChannelVisit('GENERAL')).toBe('2026-12-04T09:00:00.000Z')
    expect(lastChannelVisit('RECURSOS')).toBeNull()
  })

  it('avisa solo si hay mensajes después de la última visita', () => {
    const first = '2026-12-01T00:00:00.000Z'
    expect(hasNewActivity('2026-12-04T10:00:00', '2026-12-04T11:00:00.000Z', first)).toBe(false)
    expect(hasNewActivity('2026-12-04T12:00:00', '2026-12-04T11:00:00.000Z', first)).toBe(true)
    expect(hasNewActivity('2026-11-30T12:00:00', null, first)).toBe(false)
    expect(hasNewActivity(undefined, null, first)).toBe(false)
  })
})
