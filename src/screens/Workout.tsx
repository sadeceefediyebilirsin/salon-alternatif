import { useState } from 'react'
import { parseNumber, prefill, swapExercise } from '../domain/workout'
import type { Entry, Session, SetLog } from '../domain/types'
import { AddExercise, nameOf, withCustom, type Props } from './shared'
import SwapSheet from './SwapSheet'

export default function Workout({ state, update, go, all, sessionId }: Props & { sessionId: string }) {
  const [swapping, setSwapping] = useState<number | null>(null)
  const session = state.sessions.find((s) => s.id === sessionId)
  if (!session) return null
  const previous = state.sessions.filter((s) => s.id !== sessionId)

  const change = (f: (s: Session) => Session) =>
    update((st) => ({ ...st, sessions: st.sessions.map((s) => (s.id === sessionId ? f(s) : s)) }))

  const setSets = (i: number, f: (sets: SetLog[]) => SetLog[]) =>
    change((s) => ({ ...s, entries: s.entries.map((e, j) => (j === i ? { ...e, sets: f(e.sets) } : e)) }))

  return (
    <>
      <button onClick={() => go({ name: 'home' })}>‹ Geri</button>
      <h1>{session.dayName}</h1>
      {session.entries.map((entry, i) => (
        <section key={`${i}-${entry.exerciseId}`}>
          <div className="row">
            <h2 className="grow">{nameOf(all, entry.exerciseId)}</h2>
            <button onClick={() => setSwapping(i)}>⇄ Dolu</button>
          </div>
          {entry.swappedFrom && <small>⇄ {nameOf(all, entry.swappedFrom)} yerine</small>}
          {entry.sets.map((s, n) => (
            <div className="row" key={n}>
              <span className="grow">Set {n + 1} · {s.kg} kg × {s.reps}</span>
              <button aria-label={`Set ${n + 1} sil`}
                onClick={() => setSets(i, (sets) => sets.filter((_, k) => k !== n))}>✕</button>
            </div>
          ))}
          <SetForm key={entry.sets.length} entry={entry} previous={previous}
            onSave={(set) => setSets(i, (sets) => [...sets, set])} />
        </section>
      ))}
      <AddExercise all={all} update={update}
        onAdd={(exerciseId) => change((s) => ({ ...s, entries: [...s.entries, { exerciseId, sets: [] }] }))} />
      <button className="primary" onClick={() => {
        change((s) => ({ ...s, finished: true }))
        go({ name: 'home' })
      }}>Bitir</button>
      {swapping !== null && (
        <SwapSheet state={state} all={all} previous={previous} exerciseId={session.entries[swapping].exerciseId}
          onClose={() => setSwapping(null)}
          onPick={(exercise) => {
            const oldId = session.entries[swapping].exerciseId
            update((st) => {
              const next = withCustom(st, exercise, all)
              const known = [...(all.find((e) => e.id === oldId)?.alternatives ?? []), ...(next.links[oldId] ?? [])]
              return known.includes(exercise.id)
                ? next
                : { ...next, links: { ...next.links, [oldId]: [...(next.links[oldId] ?? []), exercise.id] } }
            })
            change((s) => swapExercise(s, swapping, exercise.id))
            setSwapping(null)
          }} />
      )}
    </>
  )
}

function SetForm({ entry, previous, onSave }: { entry: Entry; previous: Session[]; onSave: (s: SetLog) => void }) {
  const ready = prefill(entry, previous)
  const [kg, setKg] = useState(ready ? String(ready.kg).replace('.', ',') : '')
  const [reps, setReps] = useState(ready ? String(ready.reps) : '')
  const weight = parseNumber(kg)
  const count = parseNumber(reps)
  const valid = weight !== null && count !== null && Number.isInteger(count) && count > 0
  return (
    <form className="row" onSubmit={(e) => {
      e.preventDefault()
      if (valid) onSave({ kg: weight, reps: count })
    }}>
      <input aria-label="kg" placeholder="kg" inputMode="decimal" value={kg}
        onFocus={(e) => e.target.select()} onChange={(e) => setKg(e.target.value)} />
      <span>×</span>
      <input aria-label="tekrar" placeholder="tekrar" inputMode="numeric" value={reps}
        onFocus={(e) => e.target.select()} onChange={(e) => setReps(e.target.value)} />
      <button className="primary" aria-label="Seti kaydet" disabled={!valid}>✓</button>
    </form>
  )
}
