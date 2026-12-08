import { useState } from 'react'
import { getAlternatives } from '../domain/alternatives'
import { lastSets } from '../domain/workout'
import type { AppState, Busy, Exercise, Session } from '../domain/types'
import { findOrCreate } from './shared'

const FILTERS: [Busy, string][] = [['bench', 'Bench dolu'], ['rack', 'Rack dolu'], ['cable', 'Kablo dolu']]

type Props = {
  state: AppState
  all: Exercise[]
  previous: Session[]
  exerciseId: string
  onPick: (e: Exercise) => void
  onClose: () => void
}

export default function SwapSheet({ state, all, previous, exerciseId, onPick, onClose }: Props) {
  const [busy, setBusy] = useState<Busy[]>([])
  const [name, setName] = useState('')
  const list = getAlternatives(exerciseId, busy, all, state.links)
  return (
    <div className="sheet" role="dialog" aria-label="Alternatif seç">
      <button onClick={onClose}>Kapat</button>
      <div className="row">
        {FILTERS.map(([key, label]) => (
          <button key={key} aria-pressed={busy.includes(key)}
            onClick={() => setBusy((b) => (b.includes(key) ? b.filter((x) => x !== key) : [...b, key]))}>
            {label}
          </button>
        ))}
      </div>
      {list.map((e) => {
        const last = lastSets(previous, e.id).at(-1)
        return (
          <button key={e.id} className="option" onClick={() => onPick(e)}>
            <strong>{e.name}</strong>
            <small>{e.equipment} · {last ? `son: ${last.kg} kg × ${last.reps}` : 'son: yok'}</small>
          </button>
        )
      })}
      {!list.length && <p>Uygun alternatif yok. Adını yaz, hatırlanır.</p>}
      <form className="row" onSubmit={(e) => {
        e.preventDefault()
        const picked = name.trim() && findOrCreate(all, name)
        if (picked && picked.id !== exerciseId) onPick(picked)
      }}>
        <input aria-label="Başka hareket" placeholder="Başka hareket yaz" value={name}
          onChange={(e) => setName(e.target.value)} />
        <button>Buna geç</button>
      </form>
    </div>
  )
}
