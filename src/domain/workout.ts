import type { Entry, Session, SetLog } from './types'

export function lastSets(sessions: Session[], exerciseId: string): SetLog[] {
  const newest = [...sessions].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  for (const s of newest) {
    const sets = s.entries.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets)
    if (sets.length) return sets
  }
  return []
}

/** sessions: önceki oturumlar (süren oturum hariç). */
export function prefill(entry: Entry, sessions: Session[]): SetLog | null {
  return lastSets(sessions, entry.exerciseId)[entry.sets.length] ?? entry.sets.at(-1) ?? null
}

export function parseNumber(text: string): number | null {
  const t = text.trim().replace(',', '.')
  return /^\d+(\.\d*)?$/.test(t) ? Number(t) : null
}

export function swapExercise(s: Session, index: number, newId: string): Session {
  const old = s.entries[index]
  const entries = [...s.entries]
  const origin = old.swappedFrom ?? old.exerciseId
  const next: Entry = { exerciseId: newId, ...(origin !== newId && { swappedFrom: origin }), sets: [] }
  if (old.sets.length) entries.splice(index + 1, 0, next)
  else if (entries[index - 1]?.exerciseId === newId) entries.splice(index, 1)
  else entries[index] = next
  return { ...s, entries }
}
