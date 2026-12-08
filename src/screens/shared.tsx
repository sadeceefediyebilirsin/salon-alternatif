import { useState } from 'react'
import type { Screen } from '../App'
import type { AppState, Exercise } from '../domain/types'
import type { Update } from '../useAppState'

export type Props = { state: AppState; update: Update; go: (s: Screen) => void; all: Exercise[] }

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

export const nameOf = (all: Exercise[], id: string) => all.find((e) => e.id === id)?.name ?? id

/** Aynı adda hareket varsa onu, yoksa yeni bir elle eklenen hareket döndürür. */
export function findOrCreate(all: Exercise[], name: string): Exercise {
  const clean = name.trim()
  return all.find((e) => e.name.toLocaleLowerCase('tr') === clean.toLocaleLowerCase('tr'))
    ?? { id: newId(), name: clean, equipment: 'elle eklendi', needs: [], alternatives: [] }
}

export const withCustom = (s: AppState, e: Exercise, all: Exercise[]): AppState =>
  all.some((x) => x.id === e.id) ? s : { ...s, custom: [...s.custom, e] }

export function AddExercise({ all, update, onAdd }: Pick<Props, 'all' | 'update'> & { onAdd: (id: string) => void }) {
  const [name, setName] = useState('')
  return (
    <section>
      <label>
        Listeden ekle
        <select value="" onChange={(e) => onAdd(e.target.value)}>
          <option value="" disabled>Hareket seç</option>
          {all.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </label>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          const exercise = findOrCreate(all, name)
          update((s) => withCustom(s, exercise, all))
          onAdd(exercise.id)
          setName('')
        }}
      >
        <input aria-label="Elle hareket adı" placeholder="Listede yoksa adını yaz" value={name}
          onChange={(e) => setName(e.target.value)} />
        <button>Ekle</button>
      </form>
    </section>
  )
}
