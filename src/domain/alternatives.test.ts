import { expect, test } from 'vitest'
import { exercises as all } from '../data/exercises'
import { getAlternatives } from './alternatives'
import type { Exercise } from './types'

const ids = (list: Exercise[]) => list.map((e) => e.id)

test('bench dolu: bench isteyenler elenir, aynı açı eklenir', () => {
  expect(ids(getAlternatives('C01', ['bench'], all, {}))).toEqual(['C04', 'C05', 'C06', 'C18', 'C19'])
})
test('kayıtlı sıra önce, tekrar yok', () => {
  const r = ids(getAlternatives('C01', [], all, { C01: ['C02', 'C19'] }))
  expect(r.slice(0, 4)).toEqual(['C02', 'C03', 'C04', 'C19'])
  expect(new Set(r).size).toBe(r.length)
  expect(r).not.toContain('C01')
})
test('elle eklenen harekette yalnızca bağlantılar', () => {
  const custom: Exercise = { id: 'x', name: 'Squat', equipment: '', needs: [], alternatives: [] }
  expect(ids(getAlternatives('x', [], [...all, custom], {}))).toEqual([])
  expect(ids(getAlternatives('x', [], [...all, custom], { x: ['C04'] }))).toEqual(['C04'])
})
