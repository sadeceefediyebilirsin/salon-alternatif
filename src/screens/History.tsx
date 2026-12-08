import { useState } from 'react'
import type { Session } from '../domain/types'
import { nameOf, type Props } from './shared'

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']

export default function History({ state, go, all }: Props) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [day, setDay] = useState<number | null>(null)
  const y = month.getFullYear()
  const m = month.getMonth()

  // Yerel saat bileşenleri kullanılır: gece antrenmanı UTC'ye kaymasın.
  const on = (d: number): Session[] =>
    state.sessions.filter((s) => {
      const at = new Date(s.startedAt)
      return at.getFullYear() === y && at.getMonth() === m && at.getDate() === d && s.entries.some((e) => e.sets.length)
    })
  const swapped = (list: Session[]) => list.some((s) => s.entries.some((e) => e.swappedFrom && e.sets.length))
  const shift = (by: number) => { setMonth(new Date(y, m + by, 1)); setDay(null) }

  return (
    <>
      <button onClick={() => go({ name: 'home' })}>‹ Geri</button>
      <div className="row">
        <button aria-label="Önceki ay" onClick={() => shift(-1)}>‹</button>
        <h2 className="grow">{MONTHS[m]} {y}</h2>
        <button aria-label="Sonraki ay" onClick={() => shift(1)}>›</button>
      </div>
      <div className="calendar">
        {['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((d) => <small key={d}>{d}</small>)}
        {Array.from({ length: (month.getDay() + 6) % 7 }, (_, i) => <span key={`empty-${i}`} />)}
        {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
          const d = i + 1
          const list = on(d)
          if (!list.length) return <span key={d}>{d}</span>
          return (
            <button key={d} className="trained" onClick={() => setDay(d)}
              aria-label={`${d} ${MONTHS[m]}, antrenman${swapped(list) ? ', değiştirme var' : ''}`}>
              {d}{swapped(list) && '⇄'}
            </button>
          )
        })}
      </div>
      {day !== null && on(day).map((s) => (
        <section key={s.id}>
          <h2>{s.dayName}</h2>
          {s.entries.filter((e) => e.sets.length).map((e, i) => (
            <div key={i}>
              <strong>{nameOf(all, e.exerciseId)}</strong>
              {e.swappedFrom && <p>⇄ {nameOf(all, e.swappedFrom)} → {nameOf(all, e.exerciseId)}</p>}
              <p>{e.sets.map((x) => `${x.kg} kg × ${x.reps}`).join(' · ')}</p>
            </div>
          ))}
        </section>
      ))}
    </>
  )
}
