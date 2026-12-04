const VISIT_PREFIX = 'primercommit:foro:visto:'
const FIRST_VISIT_KEY = 'primercommit:foro:primera-visita'

function read(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {}
}

export function firstForumVisit(now = new Date().toISOString()) {
  const stored = read(FIRST_VISIT_KEY)
  if (stored) return stored
  write(FIRST_VISIT_KEY, now)
  return now
}

export function lastChannelVisit(category) {
  return read(`${VISIT_PREFIX}${category}`)
}

export function markChannelVisited(category, at = new Date().toISOString()) {
  write(`${VISIT_PREFIX}${category}`, at)
}

export function hasNewActivity(lastActivity, lastVisit, firstVisit) {
  if (!lastActivity) return false
  const since = lastVisit ?? firstVisit
  return new Date(lastActivity) > new Date(since)
}
