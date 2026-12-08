import type { Busy, Exercise } from './types'

export function getAlternatives(
  id: string,
  busy: Busy[],
  all: Exercise[],
  links: Record<string, string[]>,
): Exercise[] {
  const byId = new Map(all.map((e) => [e.id, e]))
  const source = byId.get(id)
  const sameAngle = source?.angle
    ? all.filter((e) => e.angle === source.angle)
        .sort((a, b) => Number(a.kind !== 'compound') - Number(b.kind !== 'compound'))
        .map((e) => e.id)
    : []
  const order = new Set([...(source?.alternatives ?? []), ...(links[id] ?? []), ...sameAngle])
  order.delete(id)
  return [...order].flatMap((x) => {
    const e = byId.get(x)
    return e && !e.needs.some((n) => busy.includes(n)) ? [e] : []
  })
}
