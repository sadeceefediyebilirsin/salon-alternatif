import { expect, test } from 'vitest'
import { exercises } from './exercises'

test('19 hareket, geçerli alternatifler', () => {
  expect(exercises).toHaveLength(19)
  const ids = new Set(exercises.map((e) => e.id))
  for (const e of exercises) {
    expect(e.alternatives).toHaveLength(3)
    for (const a of e.alternatives) {
      expect(ids.has(a)).toBe(true)
      expect(a).not.toBe(e.id)
    }
  }
})

test('ekipman gereksinimleri', () => {
  const needs = (id: string) => exercises.find((e) => e.id === id)!.needs
  for (const e of exercises) {
    const expected = ['C01', 'C07', 'C13'].includes(e.id) ? ['bench', 'rack']
      : ['C02', 'C03', 'C08', 'C09', 'C14', 'C17'].includes(e.id) ? ['bench']
      : ['C05', 'C11', 'C16', 'C18'].includes(e.id) ? ['cable'] : []
    expect(needs(e.id)).toEqual(expected)
  }
})
