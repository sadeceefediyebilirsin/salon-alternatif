import { useState } from 'react'
import { exercises } from './data/exercises'
import History from './screens/History'
import Home from './screens/Home'
import ProgramEditor from './screens/ProgramEditor'
import Workout from './screens/Workout'
import { useAppState } from './useAppState'

export type Screen =
  | { name: 'home' }
  | { name: 'history' }
  | { name: 'program'; dayId: string }
  | { name: 'workout'; sessionId: string }

export default function App() {
  const [state, update, error] = useAppState()
  const [screen, go] = useState<Screen>({ name: 'home' })
  if (!state) return <main>{error ?? 'Yükleniyor…'}</main>
  const props = { state, update, go, all: [...exercises, ...state.custom] }
  return (
    <main>
      {error && <p role="alert">{error}</p>}
      {screen.name === 'home' && <Home {...props} />}
      {screen.name === 'history' && <History {...props} />}
      {screen.name === 'program' && <ProgramEditor {...props} dayId={screen.dayId} />}
      {screen.name === 'workout' && <Workout {...props} sessionId={screen.sessionId} />}
    </main>
  )
}
