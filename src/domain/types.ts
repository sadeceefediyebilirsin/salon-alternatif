export type Busy = 'bench' | 'rack' | 'cable'
export type Exercise = {
  id: string
  name: string
  angle?: 'flat' | 'incline' | 'decline'
  kind?: 'compound' | 'isolation'
  equipment: string
  needs: Busy[]
  alternatives: string[]
}
export type SetLog = { kg: number; reps: number }
export type Entry = { exerciseId: string; swappedFrom?: string; sets: SetLog[] }
export type Session = { id: string; startedAt: string; dayName: string; entries: Entry[]; finished: boolean }
export type ProgramDay = { id: string; name: string; exerciseIds: string[] }
export type AppState = {
  version: 1
  /** Her değişiklikte artar; eski bir kopyanın yeni kaydı ezmesini önler. */
  rev?: number
  days: ProgramDay[]
  custom: Exercise[]
  links: Record<string, string[]>
  sessions: Session[]
}
