import type { ProgramDay } from '../domain/types'
import { AddExercise, nameOf, type Props } from './shared'

export default function ProgramEditor({ state, update, go, all, dayId }: Props & { dayId: string }) {
  const day = state.days.find((d) => d.id === dayId)
  if (!day) return null

  const change = (f: (d: ProgramDay) => ProgramDay) =>
    update((s) => ({ ...s, days: s.days.map((d) => (d.id === dayId ? f(d) : d)) }))

  const move = (i: number, by: number) =>
    change((d) => {
      const ids = [...d.exerciseIds]
      const [x] = ids.splice(i, 1)
      ids.splice(i + by, 0, x)
      return { ...d, exerciseIds: ids }
    })

  return (
    <>
      <button onClick={() => go({ name: 'home' })}>‹ Geri</button>
      <label>
        Gün adı
        <input value={day.name} onChange={(e) => change((d) => ({ ...d, name: e.target.value }))} />
      </label>
      {day.exerciseIds.map((id, i) => (
        <div className="row" key={`${id}-${i}`}>
          <span className="grow">{nameOf(all, id)}</span>
          <button aria-label={`${nameOf(all, id)} yukarı`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
          <button aria-label={`${nameOf(all, id)} aşağı`} disabled={i === day.exerciseIds.length - 1}
            onClick={() => move(i, 1)}>↓</button>
          <button aria-label={`${nameOf(all, id)} sil`}
            onClick={() => change((d) => ({ ...d, exerciseIds: d.exerciseIds.filter((_, j) => j !== i) }))}>✕</button>
        </div>
      ))}
      <AddExercise all={all} update={update} onAdd={(id) => change((d) => ({ ...d, exerciseIds: [...d.exerciseIds, id] }))} />
      <button onClick={() => {
        if (!confirm('Bu gün silinsin mi?')) return
        update((s) => ({ ...s, days: s.days.filter((d) => d.id !== dayId) }))
        go({ name: 'home' })
      }}>Günü sil</button>
    </>
  )
}
