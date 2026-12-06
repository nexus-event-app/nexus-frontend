import { useEffect, useState } from 'react'
import { createCanvasMeasure } from '../utils/keyLabel'

export function useTextMeasure() {
  const [measure, setMeasure] = useState(null)

  useEffect(() => {
    let active = true
    const ready = document.fonts?.ready ?? Promise.resolve()
    ready.then(() => {
      if (active) setMeasure(() => createCanvasMeasure())
    })
    return () => {
      active = false
    }
  }, [])

  return measure ?? undefined
}
