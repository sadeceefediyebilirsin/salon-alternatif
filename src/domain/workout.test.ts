import { expect, test } from 'vitest'
import { lastSets, parseNumber, prefill, swapExercise } from './workout'
import type { Entry, Session } from './types'

const session = (entries: Entry[], startedAt = '2026-12-01T10:00:00.000Z'): Session =>
  ({ id: startedAt, startedAt, dayName: 'Göğüs', entries, finished: false })
const s = session([{ exerciseId: 'C01', sets: [] }])
const withSet = session([{ exerciseId: 'C01', sets: [{ kg: 60, reps: 8 }] }])

test('parseNumber', () => {
  expect(parseNumber('22,5')).toBe(22.5)
  expect(parseNumber('0')).toBe(0)
  expect(parseNumber('')).toBeNull()
  expect(parseNumber('-5')).toBeNull()
  expect(parseNumber('abc')).toBeNull()
})
test('lastSets en yeni setli oturumu verir', () => {
  const old = session([{ exerciseId: 'C01', sets: [{ kg: 50, reps: 10 }] }], '2026-11-01T10:00:00.000Z')
  const empty = session([{ exerciseId: 'C01', sets: [] }], '2026-12-05T10:00:00.000Z')
  expect(lastSets([old, withSet, empty], 'C01')).toEqual([{ kg: 60, reps: 8 }])
  expect(lastSets([old], 'C02')).toEqual([])
})
test('prefill üç dal', () => {
  const past = [session([{ exerciseId: 'C01', sets: [{ kg: 50, reps: 10 }, { kg: 55, reps: 8 }] }])]
  const one = { exerciseId: 'C01', sets: [{ kg: 60, reps: 5 }] }
  expect(prefill(one, past)).toEqual({ kg: 60, reps: 5 }) // bugün farklı kaldırıldı
  expect(prefill({ exerciseId: 'C01', sets: [{ kg: 50, reps: 10 }] }, past)).toEqual({ kg: 55, reps: 8 })
  expect(prefill({ exerciseId: 'C01', sets: [] }, past)).toEqual({ kg: 50, reps: 10 })
  expect(prefill(one, [])).toEqual({ kg: 60, reps: 5 })
  expect(prefill({ exerciseId: 'C01', sets: [] }, [])).toBeNull()
})
test('setsiz giriş yerinde değişir', () => {
  expect(swapExercise(swapExercise(s, 0, 'C02'), 0, 'C04').entries)
    .toEqual([{ exerciseId: 'C04', swappedFrom: 'C01', sets: [] }])
})
test('asıl harekete dönünce iz silinir', () => {
  expect(swapExercise(swapExercise(s, 0, 'C02'), 0, 'C01').entries).toEqual([{ exerciseId: 'C01', sets: [] }])
})
test('seti olan giriş kalır, yenisi ardına eklenir', () => {
  const r = swapExercise(withSet, 0, 'C02')
  expect(r.entries.map((e) => e.exerciseId)).toEqual(['C01', 'C02'])
  expect(swapExercise(r, 1, 'C01').entries).toEqual(withSet.entries)
})
test('listedeki başka bir önceki girişle birleşmez', () => {
  const two = session([{ exerciseId: 'C02', sets: [] }, { exerciseId: 'C01', sets: [] }])
  expect(swapExercise(two, 1, 'C02').entries[1]).toEqual({ exerciseId: 'C02', swappedFrom: 'C01', sets: [] })
})
