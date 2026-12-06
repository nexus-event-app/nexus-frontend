import { useCallback, useState } from 'react'
import { ALL_LEVEL_IDS } from '../data/levels'

export const GAME_STORAGE_KEY = 'primercommit.c-de-commit'

function readPassed() {
  try {
    const value = JSON.parse(window.localStorage.getItem(GAME_STORAGE_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((id) => ALL_LEVEL_IDS.includes(id)) : []
  } catch {
    return []
  }
}

export function useGameProgress() {
  const [passed, setPassed] = useState(readPassed)

  const markPassed = useCallback((levelId) => {
    setPassed((current) => {
      if (current.includes(levelId)) return current
      const next = [...current, levelId]
      try {
        window.localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [])

  return { passed, markPassed }
}
