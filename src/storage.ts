import { get, set } from 'idb-keyval'
import type { AppState } from './domain/types'

const KEY = 'salon-alternatif'

export const emptyState = (): AppState => ({ version: 1, days: [], custom: [], links: {}, sessions: [] })

// Okuma hatası bilerek yukarı fırlar: boş durumla üzerine yazılmasın.
export async function loadState(): Promise<AppState> {
  return (await get<AppState>(KEY)) ?? emptyState()
}

export const saveState = (s: AppState): Promise<void> => set(KEY, s)

export const exportJson = (s: AppState): string => JSON.stringify(s, null, 2)
