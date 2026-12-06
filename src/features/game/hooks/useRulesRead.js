import { useCallback, useState } from 'react'

export const RULES_STORAGE_KEY = 'primercommit.c-de-commit.normas'

function readRulesRead() {
  try {
    return window.localStorage.getItem(RULES_STORAGE_KEY) === 'leidas'
  } catch {
    return false
  }
}

export function useRulesRead() {
  const [rulesRead, setRulesRead] = useState(readRulesRead)

  const markRulesRead = useCallback(() => {
    setRulesRead(true)
    try {
      window.localStorage.setItem(RULES_STORAGE_KEY, 'leidas')
    } catch {}
  }, [])

  return { rulesRead, markRulesRead }
}
