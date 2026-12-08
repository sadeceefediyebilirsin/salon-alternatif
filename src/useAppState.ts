import { useCallback, useEffect, useRef, useState } from 'react'
import { loadState, saveState } from './storage'
import type { AppState } from './domain/types'

export type Update = (f: (s: AppState) => AppState) => void

export function useAppState(): [AppState | null, Update, string | null] {
  const [state, setState] = useState<AppState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const current = useRef<AppState | null>(null)

  const reload = useCallback(() => {
    loadState().then(
      (s) => { current.current = s; setState(s) },
      () => setError('Kayıtlar okunamadı. Uygulamayı kapatıp yeniden aç.'),
    )
  }, [])

  useEffect(() => {
    void navigator.storage?.persist?.()
    reload()
    // Başka sekmede yapılan değişiklikler geri dönünce alınır.
    const onVisible = () => { if (document.visibilityState === 'visible') reload() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  const update = useCallback<Update>((f) => {
    if (!current.current) return
    current.current = { ...f(current.current), rev: (current.current.rev ?? 0) + 1 }
    setState(current.current)
    saveState(current.current).catch((e: Error) => {
      if (e.message !== 'stale') return setError('Son değişiklik kaydedilemedi. Verini dışa aktar.')
      setError('Kayıtlar başka bir pencerede değişmiş. Güncel hali yüklendi, son işlemi tekrarla.')
      reload()
    })
  }, [reload])

  return [state, update, error]
}
