import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { clear } from 'idb-keyval'
import { beforeEach, expect, test, vi } from 'vitest'
import App from './App'
import { emptyState, loadState, saveState } from './storage'
import type { Session } from './domain/types'

beforeEach(async () => { await clear() })
const user = () => userEvent.setup()
const click = async (name: string | RegExp) => user().click(await screen.findByRole('button', { name }))

const past: Session = {
  id: 'p', startedAt: new Date(2026, 0, 10, 23, 50).toISOString(), dayName: 'İtiş', finished: true,
  entries: [{ exerciseId: 'C02', swappedFrom: 'C01', sets: [{ kg: 24, reps: 10 }] }],
}
const seed = (extra = {}) => saveState({
  ...emptyState(), days: [{ id: 'd', name: 'İtiş', exerciseIds: ['C01'] }], ...extra,
})

test('gün oluştur, hareket ekle, sırala, sil', async () => {
  render(<App />)
  const u = user()
  await click('Yeni gün')
  await u.type(screen.getByLabelText('Gün adı'), 'İtiş')
  await u.selectOptions(screen.getByLabelText('Listeden ekle'), 'C01')
  await u.type(screen.getByLabelText('Elle hareket adı'), 'Shoulder Press')
  await click('Ekle')
  await click('Shoulder Press yukarı')
  let s = await loadState()
  expect(s.custom.map((e) => e.name)).toEqual(['Shoulder Press'])
  expect(s.days[0]).toMatchObject({ name: 'İtiş', exerciseIds: [s.custom[0].id, 'C01'] })
  await click('Barbell Bench Press sil')
  s = await loadState()
  expect(s.days[0].exerciseIds).toEqual([s.custom[0].id])
})

test('hazır değer tek dokunuşta kaydedilir, set silinir, bitir', async () => {
  await seed({ sessions: [{ ...past, entries: [{ exerciseId: 'C01', sets: [{ kg: 60, reps: 10 }] }] }] })
  render(<App />)
  await click('İtiş')
  await click('Seti kaydet')
  expect((await loadState()).sessions[1].entries[0].sets).toEqual([{ kg: 60, reps: 10 }])
  await click('Set 1 sil')
  expect((await loadState()).sessions[1].entries[0].sets).toEqual([])
  await click('Bitir')
  expect((await loadState()).sessions[1].finished).toBe(true)
})

test('virgüllü ağırlık', async () => {
  await seed()
  render(<App />)
  await click('İtiş')
  const u = user()
  await u.type(screen.getByLabelText('kg'), '22,5')
  await u.type(screen.getByLabelText('tekrar'), '8')
  await click('Seti kaydet')
  expect((await loadState()).sessions[0].entries[0].sets).toEqual([{ kg: 22.5, reps: 8 }])
})

test('değiştir: son değer, süzgeç, program aynı kalır, devam et', async () => {
  await seed({ sessions: [past] })
  const view = render(<App />)
  await click('İtiş')
  await click('⇄ Dolu')
  const sheet = within(screen.getByRole('dialog'))
  expect(sheet.getByRole('button', { name: /Dumbbell Bench Press.*24 kg × 10/ })).toBeInTheDocument()
  await click('Bench dolu')
  expect(sheet.queryByRole('button', { name: /Dumbbell Bench Press/ })).toBeNull()
  await click(/Machine Chest Press/)
  const s = await loadState()
  expect(s.days[0].exerciseIds).toEqual(['C01'])
  expect(s.sessions[1].entries[0]).toMatchObject({ exerciseId: 'C04', swappedFrom: 'C01' })
  view.unmount()
  render(<App />)
  await click(/^Devam et · [0-9]+ /)
  expect(screen.getByRole('heading', { name: 'Machine Chest Press' })).toBeInTheDocument()
})

test('alternatif yoksa elle yazılan ad hatırlanır', async () => {
  await seed({
    custom: [{ id: 'x', name: 'Squat', equipment: 'elle eklendi', needs: [], alternatives: [] }],
    days: [{ id: 'd', name: 'Bacak', exerciseIds: ['x'] }],
  })
  render(<App />)
  await click('Bacak')
  await click('⇄ Dolu')
  await user().type(screen.getByLabelText('Başka hareket'), 'Leg Press')
  await click('Buna geç')
  const s = await loadState()
  expect(s.links.x).toEqual([s.custom[1].id])
  expect(s.sessions[0].entries[0].exerciseId).toBe(s.custom[1].id)
})

test('serbest günde hareket eklenir', async () => {
  render(<App />)
  await click('Serbest gün')
  await user().selectOptions(screen.getByLabelText('Listeden ekle'), 'C06')
  expect(screen.getByRole('heading', { name: 'Push-up' })).toBeInTheDocument()
})

test('geçmiş: yerel güne yazılır, değiştirme görünür, ay değişir', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 1, 15) })
  await seed({ sessions: [past] })
  render(<App />)
  await click('Geçmiş')
  expect(screen.getByRole('heading', { name: 'Şubat 2026' })).toBeInTheDocument()
  await click('Önceki ay')
  await click('10 Ocak, antrenman, değiştirme var')
  expect(screen.getByText('⇄ Barbell Bench Press → Dumbbell Bench Press')).toBeInTheDocument()
  vi.useRealTimers()
})

test('dışa aktar JSON indirir', async () => {
  const create = vi.fn(() => 'blob:x')
  Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() })
  const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  render(<App />)
  await click('Dışa aktar')
  expect(create).toHaveBeenCalled()
  expect(spy).toHaveBeenCalled()
})

test('süren antrenman onaysız bitirilmez', async () => {
  await seed({ sessions: [{ ...past, entries: [{ exerciseId: 'C01', sets: [{ kg: 60, reps: 10 }] }] }] })
  render(<App />)
  await click('İtiş')
  await click('Seti kaydet')
  await click('‹ Geri')
  const ask = vi.spyOn(window, 'confirm').mockReturnValue(false)
  await click('İtiş')
  expect(ask).toHaveBeenCalled()
  const s = await loadState()
  expect(s.sessions).toHaveLength(2)
  expect(s.sessions[1].finished).toBe(false)
  ask.mockRestore()
})

test('iPhone: dışa aktarım paylaşım menüsünü kullanır', async () => {
  const share = vi.fn(async () => {})
  Object.assign(navigator, { share, canShare: () => true })
  render(<App />)
  await click('Dışa aktar')
  expect(share).toHaveBeenCalledWith({ files: [expect.any(File)] })
  Object.assign(navigator, { share: undefined, canShare: undefined })
})
