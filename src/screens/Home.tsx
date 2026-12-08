import { exportJson } from '../storage'
import type { ProgramDay } from '../domain/types'
import { newId, type Props } from './shared'

export default function Home({ state, update, go }: Props) {
  const open = state.sessions.findLast((s) => !s.finished)

  function start(day?: ProgramDay) {
    if (open?.entries.some((e) => e.sets.length) && !confirm('Süren antrenman bitirilsin mi?')) return
    const id = newId()
    update((s) => ({
      ...s,
      sessions: [
        ...s.sessions.map((x) => ({ ...x, finished: true })),
        {
          id,
          startedAt: new Date().toISOString(),
          dayName: day?.name || 'Serbest gün',
          entries: (day?.exerciseIds ?? []).map((exerciseId) => ({ exerciseId, sets: [] })),
          finished: false,
        },
      ],
    }))
    go({ name: 'workout', sessionId: id })
  }

  function addDay() {
    const id = newId()
    update((s) => ({ ...s, days: [...s.days, { id, name: '', exerciseIds: [] }] }))
    go({ name: 'program', dayId: id })
  }

  function download() {
    const file = new File([exportJson(state)], 'salon-kayitlari.json', { type: 'application/json' })
    const link = () => {
      const url = URL.createObjectURL(file)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    }
    // iPhone ana ekran uygulamasında indirme bağlantısı güvenilir değil.
    if (!navigator.canShare?.({ files: [file] })) return link()
    navigator.share({ files: [file] }).catch((e: Error) => { if (e.name !== 'AbortError') link() })
  }

  return (
    <>
      <h1>Salon</h1>
      {open && <button className="primary" onClick={() => go({ name: 'workout', sessionId: open.id })}>
        Devam et · {new Date(open.startedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}
      </button>}
      <h2>Programım</h2>
      {state.days.map((d) => (
        <div className="row" key={d.id}>
          <button className="grow" onClick={() => start(d)}>{d.name || 'Adsız gün'}</button>
          <button aria-label={`${d.name} düzenle`} onClick={() => go({ name: 'program', dayId: d.id })}>Düzenle</button>
        </div>
      ))}
      <button onClick={addDay}>Yeni gün</button>
      <button onClick={() => start()}>Serbest gün</button>
      <button onClick={() => go({ name: 'history' })}>Geçmiş</button>
      <button onClick={download}>Dışa aktar</button>
    </>
  )
}
