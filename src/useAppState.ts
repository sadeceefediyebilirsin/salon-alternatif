import { useCallback, useEffect, useRef, useState } from 'react'
import { loadState, saveState } from './storage'
import type { AppState } from './domain/types'

export type Update = (f: (s: AppState) => AppState) => void

export function useAppState(): [AppState | null, Update, string | null] {
  const [state, setState] = useState<AppState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const current = useRef<AppState | null>(null)

  useEffect(() => {
    void navigator.storage?.persist?.()
    loadState().then(
      (s) => { current.current = s; setState(s) },
      () => setError('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.'),
    )
  }, [])

  const update = useCallback<Update>((f) => {
    if (!current.current) return
    current.current = f(current.current)
    setState(current.current)
    saveState(current.current).catch(() => setError('Son değişiklik kaydedilemedi. Verini dışa aktar.'))
  }, [])

  return [state, update, error]
}
