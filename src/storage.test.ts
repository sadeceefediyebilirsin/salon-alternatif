import { clear } from 'idb-keyval'
import * as idb from 'idb-keyval'
import { beforeEach, expect, test, vi } from 'vitest'
import { emptyState, exportJson, loadState, saveState } from './storage'
import type { AppState } from './domain/types'

vi.mock('idb-keyval', async (original) => {
  const real = await original<typeof import('idb-keyval')>()
  return { ...real, get: vi.fn(real.get) }
})
beforeEach(() => clear())

const state: AppState = {
  ...emptyState(),
  sessions: [{ id: '1', startedAt: '2026-12-01T10:00:00.000Z', dayName: 'Göğüs', entries: [], finished: false }],
}

test('boş depo boş durum verir', async () => {
  expect(await loadState()).toEqual(emptyState())
})
test('yarım oturum geri gelir', async () => {
  await saveState(state)
  expect(await loadState()).toEqual(state)
})
test('dışa aktarım aynı veri', () => {
  expect(JSON.parse(exportJson(state))).toEqual(state)
})
test('okuma hatası boş duruma dönüşmez', async () => {
  vi.mocked(idb.get).mockRejectedValueOnce(new Error('bozuk'))
  await expect(loadState()).rejects.toThrow('bozuk')
})
test('eski kopya yeni kaydı ezemez', async () => {
  await saveState({ ...state, rev: 2 })
  await expect(saveState({ ...emptyState(), rev: 2 })).rejects.toThrow('stale')
  expect((await loadState()).sessions).toHaveLength(1)
})
